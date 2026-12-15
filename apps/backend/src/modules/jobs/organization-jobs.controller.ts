import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { SaveJobDetailsDto } from './dto/save-job-details.dto';
import { OrganizationJobResponse } from './dto/organization-job.response';
import { JobsService } from './jobs.service';

@Controller('organization/jobs')
export class OrganizationJobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  createDraft(@Body() dto: SaveJobDetailsDto): Promise<OrganizationJobResponse> {
    return this.jobsService.createDraft(dto);
  }

  @Patch(':jobId/details')
  saveDetails(
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @Body() dto: SaveJobDetailsDto,
  ): Promise<OrganizationJobResponse> {
    return this.jobsService.saveDetails(jobId, dto);
  }

  @Get(':jobId')
  getJob(@Param('jobId', ParseUUIDPipe) jobId: string): Promise<OrganizationJobResponse> {
    return this.jobsService.getJob(jobId);
  }
}
