import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types';
import { PrismaService } from '../src/database/prisma.service';
import { AppModule } from '../src/app.module';
import { UnverifiedAccountCleanupService } from '../src/modules/auth/services/unverified-account-cleanup.service';

describe('Unverified account cleanup (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cleanupService: UnverifiedAccountCleanupService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    cleanupService = app.get(UnverifiedAccountCleanupService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('deletes 8-day-old unverified accounts and keeps 6-day-old and verified accounts', async () => {
    const suffix = randomUUID();
    const oldEmail = `cleanup-old-${suffix}@example.com`;
    const recentEmail = `cleanup-recent-${suffix}@example.com`;
    const verifiedEmail = `cleanup-verified-${suffix}@example.com`;
    const now = Date.now();

    const oldDate = new Date(now - 8 * 24 * 60 * 60 * 1000);
    const recentDate = new Date(now - 6 * 24 * 60 * 60 * 1000);

    const emails = [oldEmail, recentEmail, verifiedEmail];

    try {
      await prisma.appUser.createMany({
        data: [
          {
            email: oldEmail,
            passwordHash: 'test-hash',
            accountType: 'JOB_SEEKER',
            status: 'NOT_VERIFIED',
            termsAcceptedAt: oldDate,
            createdAt: oldDate,
          },
          {
            email: recentEmail,
            passwordHash: 'test-hash',
            accountType: 'JOB_SEEKER',
            status: 'NOT_VERIFIED',
            termsAcceptedAt: recentDate,
            createdAt: recentDate,
          },
          {
            email: verifiedEmail,
            passwordHash: 'test-hash',
            accountType: 'JOB_SEEKER',
            status: 'VERIFIED',
            termsAcceptedAt: oldDate,
            createdAt: oldDate,
          },
        ],
      });

      await cleanupService.deleteExpiredUnverifiedAccounts();

      const remaining = await prisma.appUser.findMany({
        where: { email: { in: emails } },
        select: { email: true },
      });

      expect(remaining.map((user) => user.email).sort()).toEqual(
        [recentEmail, verifiedEmail].sort(),
      );
    } finally {
      await prisma.appUser.deleteMany({
        where: { email: { in: emails } },
      });
    }
  });
});
