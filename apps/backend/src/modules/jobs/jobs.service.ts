import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { EnvironmentVariables, NodeEnv } from '../../config/env.validation';
import { OrganizationJobResponse } from './dto/organization-job.response';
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
      data: {
        organizationId,
        title: dto.title.trim(),
        category: dto.category,
        location: dto.location.trim(),
        workMode: dto.workMode,
        employmentType: dto.employmentType,
        numberOfVacancies: dto.numberOfVacancies,
        salaryMinimum: dto.salaryMinimum ?? null,
        salaryMaximum: dto.salaryMaximum ?? null,
        showSalaryToJobSeekers: dto.showSalaryToJobSeekers,
        summary: dto.summary ?? '',
        responsibilities: dto.responsibilities ?? '',
        requiredQualifications: dto.requiredQualifications ?? '',
        requiredSkills: dto.requiredSkills ?? '',
        requiredExperience: dto.requiredExperience ?? '',
        applicationDeadline: this.toDatabaseDate(dto.applicationDeadline),
        status: 'DRAFT',
      },
    });

    // TODO US-074: record the job-created activity.
    return OrganizationJobResponse.fromJob(job);
  }

  async saveDetails(jobId: string, dto: SaveJobDetailsDto): Promise<OrganizationJobResponse> {
    const organizationId = this.getDevelopmentOrganizationId();
    this.validateBusinessRules(dto);

    const result = await this.prisma.job.updateMany({
      where: { id: jobId, organizationId },
      data: {
        title: dto.title.trim(),
        category: dto.category,
        location: dto.location.trim(),
        workMode: dto.workMode,
        employmentType: dto.employmentType,
        numberOfVacancies: dto.numberOfVacancies,
        salaryMinimum: dto.salaryMinimum ?? null,
        salaryMaximum: dto.salaryMaximum ?? null,
        showSalaryToJobSeekers: dto.showSalaryToJobSeekers,
        summary: dto.summary ?? '',
        responsibilities: dto.responsibilities ?? '',
        requiredQualifications: dto.requiredQualifications ?? '',
        requiredSkills: dto.requiredSkills ?? '',
        requiredExperience: dto.requiredExperience ?? '',
        applicationDeadline: this.toDatabaseDate(dto.applicationDeadline),
      },
    });

    if (result.count === 0) throw new NotFoundException('Job not found');
    return this.getJob(jobId);
  }

  async getJob(jobId: string): Promise<OrganizationJobResponse> {
    const organizationId = this.getDevelopmentOrganizationId();
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, organizationId },
    });
    if (!job) throw new NotFoundException('Job not found');
    return OrganizationJobResponse.fromJob(job);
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

  private toDatabaseDate(date: string): Date {
    return new Date(`${date}T00:00:00.000Z`);
  }
}
