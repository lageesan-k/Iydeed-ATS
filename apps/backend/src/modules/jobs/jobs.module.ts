import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { OrganizationJobsController } from './organization-jobs.controller';
import { PublicJobsController } from './public-jobs.controller';
import { PublicJobsService } from './public-jobs.service';
import { SavedJobsService } from './saved-jobs.service';

@Module({
  providers: [JobsService, PublicJobsService, SavedJobsService],
  controllers: [OrganizationJobsController, PublicJobsController],
  exports: [SavedJobsService],
})
export class JobsModule {}
