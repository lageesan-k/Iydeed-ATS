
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
import { SessionService } from '../src/modules/auth/services/session.service';

describe('Password reset (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let redis: RedisService;
  let sessionService: SessionService;

  let email: string;

  const oldPassword = 'TestPass123';
  const newPassword = 'NewPass123';

  const sentEmails: EmailMessage[] = [];

  const emailServiceMock = {
    send: jest.fn(async (message: EmailMessage) => {
      sentEmails.push(message);
    }),
  };

  const genericResponse =
    'If an account exists with this email, password reset instructions have been sent.';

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
    sessionService = app.get(SessionService);
  });

  beforeEach(() => {
    email = `password-reset-${randomUUID()}@example.com`;
    sentEmails.length = 0;
    emailServiceMock.send.mockClear();
  });

  afterEach(async () => {
    await prisma.appUser.deleteMany({ where: { email } });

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
        password: oldPassword,
        confirmPassword: oldPassword,
      })
      .expect(201);

    const verificationCode = sentEmails[0]?.text.match(/\b\d{6}\b/)?.[0];

    if (!verificationCode) {
      throw new Error('Verification code was not included in the email');
    }

    await request(app.getHttpServer())
      .post('/v1/auth/verify-email')
      .send({ email, code: verificationCode })
      .expect(200);

    sentEmails.length = 0;
    emailServiceMock.send.mockClear();
  }

  async function requestPasswordReset(): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/v1/auth/forgot-password')
      .send({ email })
      .expect(200);

    expect(response.body.message).toBe(genericResponse);

    const resetCode = sentEmails[0]?.text.match(/\b\d{6}\b/)?.[0];

    if (!resetCode) {
      throw new Error('Password reset code was not included in the email');
    }

    return resetCode;
  }

  it('returns the same response for existing and unknown email addresses', async () => {
    await createVerifiedAccount();

    const existingResponse = await request(app.getHttpServer())
      .post('/v1/auth/forgot-password')
      .send({ email })
      .expect(200);

    const unknownEmail = `unknown-${randomUUID()}@example.com`;

    const unknownResponse = await request(app.getHttpServer())
      .post('/v1/auth/forgot-password')
      .send({ email: unknownEmail })
      .expect(200);

    expect(existingResponse.body.message).toBe(genericResponse);
    expect(unknownResponse.body.message).toBe(genericResponse);
  });

  it('resets the password with a correct OTP, sends confirmation email, and verifies new credentials', async () => {
    await createVerifiedAccount();

    const resetCode = await requestPasswordReset();

    const response = await request(app.getHttpServer())
      .post('/v1/auth/reset-password')
      .send({
        email,
        code: resetCode,
        newPassword,
        newPasswordConfirmation: newPassword,
      })
      .expect(200);

    expect(response.body.message).toBe(
      'Password reset successful. Please sign in again.',
    );

    expect(emailServiceMock.send).toHaveBeenCalledTimes(2);

    const confirmationEmail = sentEmails.find(
      (message) => message.subject === 'Your iydeed password was changed',
    );

    expect(confirmationEmail).toBeDefined();
    expect(confirmationEmail?.to).toBe(email);

    // Verify that the new password can sign in.
    await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password: newPassword,
        website: 'JOB_SEEKER',
      })
      .expect(200);

    // Verify that the old password can no longer sign in.
    await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password: oldPassword,
        website: 'JOB_SEEKER',
      })
      .expect(400);
  });

  it('rejects incorrect OTP attempts and invalidates the code after five attempts', async () => {
    await createVerifiedAccount();

    const correctCode = await requestPasswordReset();
    const wrongCode = correctCode === '000000' ? '000001' : '000000';

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app.getHttpServer())
        .post('/v1/auth/reset-password')
        .send({
          email,
          code: wrongCode,
          newPassword,
          newPasswordConfirmation: newPassword,
        })
        .expect(400);
    }

    await request(app.getHttpServer())
      .post('/v1/auth/reset-password')
      .send({
        email,
        code: correctCode,
        newPassword,
        newPasswordConfirmation: newPassword,
      })
      .expect(400);
  });

  it('rejects a reset request when the OTP is no longer available', async () => {
    await createVerifiedAccount();

    const resetCode = await requestPasswordReset();

    await redis.del(`password-reset:${email}`);

    await request(app.getHttpServer())
      .post('/v1/auth/reset-password')
      .send({
        email,
        code: resetCode,
        newPassword,
        newPasswordConfirmation: newPassword,
      })
      .expect(400);
  });

  it('rejects another reset code request within the 60-second cooldown', async () => {
    await createVerifiedAccount();

    await requestPasswordReset();

    await request(app.getHttpServer())
      .post('/v1/auth/forgot-password')
      .send({ email })
      .expect(429);
  });

  it('enforces the maximum of five reset requests per hour', async () => {
    await createVerifiedAccount();

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app.getHttpServer())
        .post('/v1/auth/forgot-password')
        .send({ email })
        .expect(200);

      // Clear cooldown to test the hourly limit independently.
      await redis.del(`password-reset-cooldown:${email}`);
    }

    await request(app.getHttpServer())
      .post('/v1/auth/forgot-password')
      .send({ email })
      .expect(429);
  });

  it('invalidates all existing sessions after resetting the password', async () => {
    await createVerifiedAccount();

    const user = await prisma.appUser.findUniqueOrThrow({
      where: { email },
    });

    const firstSession = await sessionService.createSession(user.id);
    const secondSession = await sessionService.createSession(user.id);

    const resetCode = await requestPasswordReset();

    await request(app.getHttpServer())
      .post('/v1/auth/reset-password')
      .send({
        email,
        code: resetCode,
        newPassword,
        newPasswordConfirmation: newPassword,
      })
      .expect(200);

    const remainingSessions = await prisma.session.findMany({
      where: {
        user: { email },
      },
    });

    expect(remainingSessions).toHaveLength(0);

    expect(
      await sessionService.validateSession(firstSession.token),
    ).toBeNull();

    expect(
      await sessionService.validateSession(secondSession.token),
    ).toBeNull();
  });

  it('rejects reset when the password confirmation does not match', async () => {
    await createVerifiedAccount();

    const resetCode = await requestPasswordReset();

    await request(app.getHttpServer())
      .post('/v1/auth/reset-password')
      .send({
        email,
        code: resetCode,
        newPassword,
        newPasswordConfirmation: 'DifferentPass123',
      })
      .expect(400);
  });
});
