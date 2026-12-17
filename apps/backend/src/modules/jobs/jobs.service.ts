import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { EnvironmentVariables, NodeEnv } from '../../config/env.validation';
import { JobDraftSummaryResponse } from './dto/job-draft-summary.response';
import { OrganizationJobResponse } from './dto/organization-job.response';
import { SaveApplicationSettingsDto } from './dto/save-application-settings.dto';
import { SaveJobDetailsDto } from './dto/save-job-details.dto';
import { DEVELOPMENT_ORGANIZATION_ID } from './jobs.constants';

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async createDraft(dto: SaveJobDetailsDto): Promise<OrganizationJobResponse> {
    const organizationId = this.getDevelopmentOrganizationId();
    this.validateBusinessRules(dto);

    const job = await this.prisma.job.create({
      data: { organizationId, ...this.toJobData(dto), status: 'DRAFT' },
    });

    // TODO US-074: record the job-created activity.
    return OrganizationJobResponse.fromJob(job);
  }

  async saveDetails(jobId: string, dto: SaveJobDetailsDto): Promise<OrganizationJobResponse> {
    const organizationId = this.getDevelopmentOrganizationId();
    this.validateBusinessRules(dto);

    // Only a draft is edited here; a published job is changed through its own story later.
    const result = await this.prisma.job.updateMany({
      where: { id: jobId, organizationId, status: 'DRAFT' },
      data: this.toJobData(dto),
    });

    if (result.count === 0) throw new NotFoundException('Job not found');
    return this.getSavedDraft(jobId);
  }

  // Opens a saved draft in the Set Up Job wizard. A job details page (later) gets its own function.
  async getSavedDraft(jobId: string): Promise<OrganizationJobResponse> {
    const organizationId = this.getDevelopmentOrganizationId();
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, organizationId, status: 'DRAFT' },
      include: { questions: { orderBy: { position: 'asc' } } },
    });
    if (!job) throw new NotFoundException('Job not found');
    return OrganizationJobResponse.fromJob(job);
  }

  async saveApplicationSettings(
    jobId: string,
    dto: SaveApplicationSettingsDto,
  ): Promise<OrganizationJobResponse> {
    const organizationId = this.getDevelopmentOrganizationId();
    const job = await this.prisma.$transaction(async (transaction) => {
      const result = await transaction.job.updateMany({
        where: { id: jobId, organizationId, status: 'DRAFT' },
        data: {
          ...(dto.applicationMethod !== undefined
            ? { applicationMethod: dto.applicationMethod }
            : {}),
          ...(dto.externalApplicationUrl !== undefined
            ? { externalApplicationUrl: dto.externalApplicationUrl?.trim() || null }
            : {}),
        },
      });

      if (result.count === 0) throw new NotFoundException('Job not found');

      if (dto.questions !== undefined) {
        await transaction.jobQuestion.deleteMany({ where: { jobId } });
        if (dto.questions.length > 0) {
          await transaction.jobQuestion.createMany({
            data: dto.questions.map((question, index) => ({
              jobId,
              position: index + 1,
              text: question.text?.trim() ?? '',
              type: question.type ?? 'TEXT',
              required: question.required ?? false,
              options: question.type === 'MULTIPLE_CHOICE' ? (question.options ?? []) : [],
            })),
          });
        }
      }

      const savedJob = await transaction.job.findFirst({
        where: { id: jobId, organizationId, status: 'DRAFT' },
        include: { questions: { orderBy: { position: 'asc' } } },
      });
      if (!savedJob) throw new NotFoundException('Job not found');
      return savedJob;
    });

    return OrganizationJobResponse.fromJob(job);
  }

  // Newest first, so the dialog can offer the draft the member worked on last.
  async listDrafts(): Promise<JobDraftSummaryResponse[]> {
    const organizationId = this.getDevelopmentOrganizationId();
    const drafts = await this.prisma.job.findMany({
      where: { organizationId, status: 'DRAFT' },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, updatedAt: true },
      take: 20,
    });
    return drafts.map((draft) => JobDraftSummaryResponse.fromJob(draft));
  }

  private getDevelopmentOrganizationId(): string {
    if (this.config.get('NODE_ENV', { infer: true }) !== NodeEnv.Development) {
      throw new UnauthorizedException('Organization sign-in is required to manage jobs.');
    }
    // TODO US-031: resolve the organization from the signed-in member when auth is available.
    return DEVELOPMENT_ORGANIZATION_ID;
  }

  private validateBusinessRules(dto: SaveJobDetailsDto): void {
    if (
      dto.salaryMinimum !== undefined &&
      dto.salaryMinimum !== null &&
      dto.salaryMaximum !== undefined &&
      dto.salaryMaximum !== null &&
      dto.salaryMaximum < dto.salaryMinimum
    ) {
      throw new BadRequestException({
        message: 'Maximum salary cannot be below minimum salary',
        fieldErrors: { salaryMaximum: 'Maximum salary cannot be below minimum salary' },
      });
    }

    // The deadline is optional in a draft; when it is given it must be a real, future date.
    if (!dto.applicationDeadline) return;

    const deadlineDate = new Date(`${dto.applicationDeadline}T00:00:00.000Z`);
    if (
      Number.isNaN(deadlineDate.getTime()) ||
      deadlineDate.toISOString().slice(0, 10) !== dto.applicationDeadline
    ) {
      throw new BadRequestException({
        message: 'Application deadline must be a valid date',
        fieldErrors: { applicationDeadline: 'Enter a valid application deadline' },
      });
    }

    const timeZone = this.config.get('APP_TIMEZONE', { infer: true });
    const dateParts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date())
      .reduce<Record<string, string>>((parts, part) => {
        if (part.type !== 'literal') parts[part.type] = part.value;
        return parts;
      }, {});
    const today = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;

    if (dto.applicationDeadline <= today) {
      throw new BadRequestException({
        message: 'Application deadline must be in the future',
        fieldErrors: { applicationDeadline: 'Application deadline must be in the future' },
      });
    }
  }

  private toJobData(dto: SaveJobDetailsDto) {
    return {
      title: dto.title?.trim() ?? '',
      category: dto.category ?? null,
      location: dto.location?.trim() ?? '',
      workMode: dto.workMode ?? null,
      employmentType: dto.employmentType ?? null,
      numberOfVacancies: dto.numberOfVacancies ?? 1,
      salaryMinimum: dto.salaryMinimum ?? null,
      salaryMaximum: dto.salaryMaximum ?? null,
      showSalaryToJobSeekers: dto.showSalaryToJobSeekers ?? false,
      requiredExperience: dto.requiredExperience ?? null,
      description: dto.description?.trim() ?? '',
      responsibilities: cleanList(dto.responsibilities),
      requirements: cleanList(dto.requirements),
      preferredQualifications: cleanList(dto.preferredQualifications),
      benefits: cleanList(dto.benefits),
      applicationDeadline: dto.applicationDeadline
        ? new Date(`${dto.applicationDeadline}T00:00:00.000Z`)
        : null,
    };
  }
}

// Empty rows the user added but never filled are dropped.
function cleanList(items: string[] = []): string[] {
  return items.map((item) => item.trim()).filter(Boolean);
}
