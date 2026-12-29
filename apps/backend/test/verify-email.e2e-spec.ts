import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import { RedisService } from '../src/database/redis.service';
import { EmailMessage, EmailService } from '../src/shared/notifications/email/email.service';

describe('Email verification (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let redis: RedisService;
  let email: string;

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
    email = `verify-${randomUUID()}@example.com`;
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
    );
  });

  afterAll(async () => {
    await app.close();
  });

  async function signupAndGetCode(): Promise<string> {
    await request(app.getHttpServer())
      .post('/v1/auth/signup')
      .send({
        email,
        password: 'TestPass123',
        confirmPassword: 'TestPass123',
      })
      .expect(201);

    expect(emailServiceMock.send).toHaveBeenCalledTimes(1);

    const match = sentEmails[0]?.text.match(/\b\d{6}\b/);
    if (!match) throw new Error('Verification code was not included in the email');

    return match[0];
  }

  it('verifies a correct code and marks the account VERIFIED', async () => {
    const code = await signupAndGetCode();

    const response = await request(app.getHttpServer())
      .post('/v1/auth/verify-email')
      .send({ email, code })
      .expect(200);

    expect(response.body).toEqual({ email, status: 'VERIFIED' });

    const user = await prisma.appUser.findUnique({ where: { email } });
    expect(user?.status).toBe('VERIFIED');
  });

  it('rejects wrong codes and invalidates the code after five wrong attempts', async () => {
    const correctCode = await signupAndGetCode();
    const wrongCode = correctCode === '000000' ? '000001' : '000000';

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app.getHttpServer())
        .post('/v1/auth/verify-email')
        .send({ email, code: wrongCode })
        .expect(400);
    }

    await request(app.getHttpServer())
      .post('/v1/auth/verify-email')
      .send({ email, code: correctCode })
      .expect(400);
  });

  it('returns 409 when an already verified account is verified again', async () => {
    const code = await signupAndGetCode();

    await request(app.getHttpServer())
      .post('/v1/auth/verify-email')
      .send({ email, code })
      .expect(200);

    await request(app.getHttpServer())
      .post('/v1/auth/verify-email')
      .send({ email, code })
      .expect(409);
  });

  it('allows one resend and rejects another within the 60-second cooldown', async () => {
    await signupAndGetCode();

    // Signup starts the initial 60-second cooldown; clear it to exercise a resend.
    await redis.del(`verify-cooldown:${email}`);

    const firstResend = await request(app.getHttpServer())
      .post('/v1/auth/resend-code')
      .send({ email })
      .expect(200);

    expect(firstResend.body.message).toBe(
      'If this email is waiting for verification, a new code has been sent',
    );

    await request(app.getHttpServer()).post('/v1/auth/resend-code').send({ email }).expect(429);
  });

  it('returns the same success message for an unknown email', async () => {
    const unknownEmail = `unknown-${randomUUID()}@example.com`;

    const response = await request(app.getHttpServer())
      .post('/v1/auth/resend-code')
      .send({ email: unknownEmail })
      .expect(200);

    expect(response.body.message).toBe(
      'If this email is waiting for verification, a new code has been sent',
    );
  });
});
