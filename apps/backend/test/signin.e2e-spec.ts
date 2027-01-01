
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import { RedisService } from '../src/database/redis.service';
import { PasswordService } from '../src/modules/auth/services/password.service';

describe('Sign in (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let redis: RedisService;
  let passwordService: PasswordService;

  let email: string;

  const password = 'TestPass123';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    await app.init();

    prisma = app.get(PrismaService);
    redis = app.get(RedisService);
    passwordService = app.get(PasswordService);
  });

  beforeEach(() => {
    email = `signin-${randomUUID()}@example.com`;
  });

  afterEach(async () => {
    await prisma.appUser.deleteMany({
      where: { email },
    });

    const emailHash = await import('node:crypto').then(({ createHash }) =>
      createHash('sha256').update(email).digest('hex'),
    );

    await redis.del(
      `signin:attempts:${emailHash}`,
      `signin:locked:${emailHash}`,
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a deactivated account even when the password is correct', async () => {
    const passwordHash = await passwordService.hash(password);

    await prisma.appUser.create({
      data: {
        email,
        passwordHash,
        accountType: 'JOB_SEEKER',
        status: 'DEACTIVATED',
        termsAcceptedAt: new Date(),
      },
    });

    const response = await request(app.getHttpServer())
      .post('/v1/auth/signin')
      .send({
        email,
        password,
        website: 'JOB_SEEKER',
      })
      .expect(400);

    expect(response.body.message).toBe('Your account has been deactivated');

    const sessions = await prisma.session.findMany({
      where: {
        user: { email },
      },
    });

    expect(sessions).toHaveLength(0);
  });
});
