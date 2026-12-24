import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { PublicJobDetailsResponse } from './dto/public-job-details.response';
import { PublicJobSearchQueryDto } from './dto/public-job-search.query';
import { PublicJobsPageResponse } from './dto/public-jobs-page.response';
import { PublicJobsService } from './public-jobs.service';

// These read routes are public; the service enforces visibility and response projections.
@Controller('jobs')
export class PublicJobsController {
  constructor(private readonly publicJobsService: PublicJobsService) {}

  @Get()
  search(@Query() query: PublicJobSearchQueryDto): Promise<PublicJobsPageResponse> {
    return this.publicJobsService.search(query);
  }

  @Get(':jobId')
  getDetails(
    @Param('jobId', ParseUUIDPipe) jobId: string,
  ): Promise<PublicJobDetailsResponse> {
    return this.publicJobsService.getDetails(jobId);
  }
}
