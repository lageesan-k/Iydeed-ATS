import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../../config/env.validation';
import { PrismaService } from '../../database/prisma.service';
import { SavedJobResponse } from './dto/saved-job.response';
import { getTodayInAppTimezone } from './job-date';

@Injectable()
export class SavedJobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  // The seeker ID must come from a trusted server-side auth guard, never a request field.
  async saveForJobSeeker(jobSeekerId: string, jobId: string): Promise<void> {
    await this.requireVerifiedJobSeeker(jobSeekerId);

    const today = getTodayInAppTimezone(this.config.get('APP_TIMEZONE', { infer: true }));
    const eligibleJob = await this.prisma.job.findFirst({
      where: {
        id: jobId,
        status: 'PUBLISHED',
        OR: [{ applicationDeadline: null }, { applicationDeadline: { gte: today } }],
        organization: {
          is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
        },
      },
      select: { id: true },
    });

    if (!eligibleJob) throw new NotFoundException('Job not found');

    await this.prisma.savedJob.upsert({
      where: { jobSeekerId_jobId: { jobSeekerId, jobId } },
      create: { jobSeekerId, jobId },
      update: {},
    });
  }

  async listForJobSeeker(jobSeekerId: string): Promise<SavedJobResponse[]> {
    await this.requireVerifiedJobSeeker(jobSeekerId);

    // The verified seeker ID scopes retrieval; a future controller must derive it from auth.
    // TODO US-014: Confirm private-posting policy; omit restricted job data until then.
    const savedJobs = await this.prisma.savedJob.findMany({
      where: {
        jobSeekerId,
        job: {
          is: {
            status: { in: ['PUBLISHED', 'CLOSED'] },
            organization: {
              is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
            },
          },
        },
      },
      select: {
        savedAt: true,
        job: {
          select: {
            id: true,
            title: true,
            category: true,
            location: true,
            employmentType: true,
            workMode: true,
            status: true,
            applicationDeadline: true,
            organization: { select: { displayName: true, industry: true } },
          },
        },
      },
      // Save time, not publication time, defines recency; job ID stabilizes ties.
      orderBy: [{ savedAt: 'desc' }, { jobId: 'asc' }],
    });

    const today = getTodayInAppTimezone(this.config.get('APP_TIMEZONE', { infer: true }));
    // A CLOSED job remains listed, but only a published job before its app-local deadline is available.
    return savedJobs.map(({ savedAt, job }) => ({
      id: job.id,
      title: job.title,
      category: job.category,
      location: job.location,
      employmentType: job.employmentType,
      workMode: job.workMode,
      savedAt,
      acceptingApplications:
        job.status === 'PUBLISHED' &&
        (job.applicationDeadline === null || job.applicationDeadline >= today),
      organization: job.organization,
    }));
  }

  async unsaveForJobSeeker(jobSeekerId: string, jobId: string): Promise<void> {
    await this.requireVerifiedJobSeeker(jobSeekerId);
    await this.prisma.savedJob.deleteMany({ where: { jobSeekerId, jobId } });
  }

  private async requireVerifiedJobSeeker(jobSeekerId: string): Promise<void> {
    const user = await this.prisma.appUser.findFirst({
      where: { id: jobSeekerId, accountType: 'JOB_SEEKER', status: 'VERIFIED' },
      select: { id: true },
    });

    if (!user) throw new ForbiddenException('A verified job seeker account is required');
  }
}
