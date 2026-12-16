import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { OrganizationJobsController } from './organization-jobs.controller';

@Module({
  providers: [JobsService],
  controllers: [OrganizationJobsController],
})
export class JobsModule {}
