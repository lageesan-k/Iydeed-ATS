import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { EnvironmentVariables } from '../config/env.validation';

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(config: ConfigService<EnvironmentVariables, true>) {
    super(config.get('REDIS_URL', { infer: true }));
    this.on('error', (error) => this.logger.error(`Redis connection error: ${error.message}`));
  }

  async onModuleDestroy(): Promise<void> {
    await this.quit();
  }
}
