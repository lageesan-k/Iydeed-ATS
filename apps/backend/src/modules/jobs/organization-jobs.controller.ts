import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { SaveJobDetailsDto } from './dto/save-job-details.dto';
import { JobDraftSummaryResponse } from './dto/job-draft-summary.response';
import { OrganizationJobResponse } from './dto/organization-job.response';
import { SaveApplicationSettingsDto } from './dto/save-application-settings.dto';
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

  // TODO US-105: add @JobAction('job.edit') when job permissions are available.
  @Patch(':jobId/application-settings')
  saveApplicationSettings(
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @Body() dto: SaveApplicationSettingsDto,
  ): Promise<OrganizationJobResponse> {
    return this.jobsService.saveApplicationSettings(jobId, dto);
  }

  @Get('drafts')
  listDrafts(): Promise<JobDraftSummaryResponse[]> {
    return this.jobsService.listDrafts();
  }

  @Get('drafts/:jobId')
  getSavedDraft(@Param('jobId', ParseUUIDPipe) jobId: string): Promise<OrganizationJobResponse> {
    return this.jobsService.getSavedDraft(jobId);
  }
}
