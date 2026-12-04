import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * GET /health/db: proves the API can reach the database.
 * Development check only; the count will be removed before production.
 */
@Controller('health')
export class DatabaseHealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('db')
  async check(): Promise<{ database: string; organizations: number }> {
    await this.prisma.$queryRaw`SELECT 1`;
    const organizations = await this.prisma.organization.count();
    return { database: 'ok', organizations };
  }
}
