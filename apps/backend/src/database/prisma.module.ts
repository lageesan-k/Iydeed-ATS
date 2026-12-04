import { Global, Module } from '@nestjs/common';
import { DatabaseHealthController } from './database-health.controller';
import { PrismaService } from './prisma.service';

/**
 * Everything about the database connection in one module.
 * @Global: register once in AppModule, then any module can use PrismaService.
 */
@Global()
@Module({
  controllers: [DatabaseHealthController],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
