
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import { RedisService } from '../src/database/redis.service';
import {
  EmailMessage,
  EmailService,
} from '../src/shared/notifications/email/email.service';

describe('Session management (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let redis: RedisService;

  let email: string;

  const password = 'TestPass123';
  const newPassword = 'NewPass123';

  const sentEmails: EmailMessage[] = [];

  const emailServiceMock = {
    send: jest.fn(async (message: EmailMessage) => {
      sentEmails.push(message);
    }),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EmailService)
      .useValue(emailServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    await app.init();

    prisma = app.get(PrismaService);
    redis = app.get(RedisService);
  });

  beforeEach(() => {
    email = `session-${randomUUID()}@example.com`;
    sentEmails.length = 0;
    emailServiceMock.send.mockClear();
  });

  afterEach(async () => {
    await prisma.appUser.deleteMany({
      where: { email },
    });

    await redis.del(
      `verify:${email}`,
      `verify-attempts:${email}`,
      `verify-cooldown:${email}`,
      `verify-resends:${email}`,
      `password-reset:${email}`,
      `password-reset-attempts:${email}`,
      `password-reset-cooldown:${email}`,
      `password-reset-resends:${email}`,
    );
  });

  afterAll(async () => {
    await app.close();
  });

  async function createVerifiedAccount(): Promise<void> {
    await request(app.getHttpServer())
      .post('/v1/auth/signup')
      .send({
        email,
        password,
        confirmPassword: password,
      })
      .expect(201);

    const verificationCode = sentEmails[0]?.text.match(/\b\d{6}\b/)?.[0];

    if (!verificationCode) {
      throw new Error('Verification code was not included in the email');
    }

    await request(app.getHttpServer())
      .post('/v1/auth/verify-email')
      .send({
        email,
        code: verificationCode,
      })
      .expect(200);

    sentEmails.length = 0;
    emailServiceMock.send.mockClear();
  }

  async function signIn(): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password,
        website: 'JOB_SEEKER',
      })
      .expect(200);

    // Supertest's TypeScript declaration may describe this header as a string,
    // although Node returns multiple Set-Cookie headers as an array.
    const setCookieHeader = response.headers['set-cookie'] as
      | string[]
      | string
      | undefined;

    const cookies = Array.isArray(setCookieHeader)
      ? setCookieHeader
      : setCookieHeader
        ? [setCookieHeader]
        : [];

    const cookie = cookies.find((item) =>
      item.startsWith('iydeed_session='),
    );

    if (!cookie) {
      throw new Error('Session cookie was not returned after sign in');
    }

    return cookie.split(';')[0];
  }

  it('creates a session and allows access to the protected /me endpoint', async () => {
    await createVerifiedAccount();

    const cookie = await signIn();

    const response = await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', cookie)
      .expect(200);

    expect(response.body.user.email).toBe(email);
  });

  it('rejects access to the protected endpoint without a session', async () => {
    await createVerifiedAccount();

    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .expect(401);
  });

  it('signs out the current session and prevents further access', async () => {
    await createVerifiedAccount();

    const cookie = await signIn();

    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', cookie)
      .expect(200);

    await request(app.getHttpServer())
      .post('/v1/auth/signout')
      .set('Cookie', cookie)
      .expect(200);

    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', cookie)
      .expect(401);

    const sessions = await prisma.session.findMany({
      where: {
        user: { email },
      },
    });

    expect(sessions).toHaveLength(0);
  });

  it('changes the password and invalidates sessions on all devices', async () => {
    await createVerifiedAccount();

    const firstCookie = await signIn();
    const secondCookie = await signIn();

    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', firstCookie)
      .expect(200);

    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', secondCookie)
      .expect(200);

    const response = await request(app.getHttpServer())
      .post('/v1/auth/change-password')
      .set('Cookie', firstCookie)
      .send({
        currentPassword: password,
        newPassword,
        newPasswordConfirmation: newPassword,
      })
      .expect(200);

    expect(response.body.message).toBe(
      'Password changed successfully. Please sign in again.',
    );

    // Both previously active sessions should now be invalid.
    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', firstCookie)
      .expect(401);

    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', secondCookie)
      .expect(401);

    const remainingSessions = await prisma.session.findMany({
      where: {
        user: { email },
      },
    });

    expect(remainingSessions).toHaveLength(0);

    // New password should work.
    await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password: newPassword,
        website: 'JOB_SEEKER',
      })
      .expect(200);

    // Old password should not work.
    await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password,
        website: 'JOB_SEEKER',
      })
      .expect(400);
  });

  it('rejects password change when the current password is incorrect', async () => {
    await createVerifiedAccount();

    const cookie = await signIn();

    await request(app.getHttpServer())
      .post('/v1/auth/change-password')
      .set('Cookie', cookie)
      .send({
        currentPassword: 'WrongPass123',
        newPassword,
        newPasswordConfirmation: newPassword,
      })
      .expect(400);

    // Original session should remain valid.
    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', cookie)
      .expect(200);

    // Original password should still work.
    await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password,
        website: 'JOB_SEEKER',
      })
      .expect(200);
  });

  it('rejects password change when the confirmation does not match', async () => {
    await createVerifiedAccount();

    const cookie = await signIn();

    await request(app.getHttpServer())
      .post('/v1/auth/change-password')
      .set('Cookie', cookie)
      .send({
        currentPassword: password,
        newPassword,
        newPasswordConfirmation: 'DifferentPass123',
      })
      .expect(400);

    // Session should remain valid because password change failed.
    await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Cookie', cookie)
      .expect(200);
  });
});
