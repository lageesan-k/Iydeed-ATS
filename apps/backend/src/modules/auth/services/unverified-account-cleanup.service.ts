import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class UnverifiedAccountCleanupService {
  private readonly logger = new Logger(UnverifiedAccountCleanupService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async deleteExpiredUnverifiedAccounts(): Promise<void> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const result = await this.prisma.appUser.deleteMany({
      where: {
        status: 'NOT_VERIFIED',
        createdAt: { lt: sevenDaysAgo },
      },
    });

    if (result.count > 0) {
      this.logger.log(`Deleted ${result.count} expired unverified account(s).`);
    }
  }
}
