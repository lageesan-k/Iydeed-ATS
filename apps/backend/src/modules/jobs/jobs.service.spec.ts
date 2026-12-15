import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { Job } from '../../generated/prisma/client';
import type { EnvironmentVariables } from '../../config/env.validation';
import { PrismaService } from '../../database/prisma.service';
import { SaveJobDetailsDto } from './dto/save-job-details.dto';
import { DEVELOPMENT_ORGANIZATION_ID } from './jobs.constants';
import { JobsService } from './jobs.service';

function futureDate() {
  return new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function validDetails(): SaveJobDetailsDto {
  return {
    title: 'Product Designer',
    category: 'Design',
    location: 'Colombo',
    workMode: 'HYBRID',
    employmentType: 'FULL_TIME',
    numberOfVacancies: 1,
    salaryMinimum: 100000,
    salaryMaximum: 150000,
    showSalaryToJobSeekers: false,
    summary: '',
    responsibilities: '',
    requiredQualifications: '',
    requiredSkills: '',
    requiredExperience: '',
    applicationDeadline: futureDate(),
  };
}

function savedJob(details: SaveJobDetailsDto): Job {
  const now = new Date();
  return {
    id: '00000000-0000-4000-8000-000000000002',
    organizationId: DEVELOPMENT_ORGANIZATION_ID,
    title: details.title,
    category: details.category,
    location: details.location,
    workMode: details.workMode,
    employmentType: details.employmentType,
    numberOfVacancies: details.numberOfVacancies,
    salaryMinimum: null,
    salaryMaximum: null,
    showSalaryToJobSeekers: details.showSalaryToJobSeekers,
    summary: details.summary ?? '',
    responsibilities: details.responsibilities ?? '',
    requiredQualifications: details.requiredQualifications ?? '',
    requiredSkills: details.requiredSkills ?? '',
    requiredExperience: details.requiredExperience ?? '',
    applicationDeadline: new Date(`${details.applicationDeadline}T00:00:00.000Z`),
    status: 'DRAFT',
    createdAt: now,
    updatedAt: now,
  };
}

describe('JobsService', () => {
  const createJob = jest.fn();
  const updateJob = jest.fn();
  const findJob = jest.fn();
  const prisma = {
    job: {
      create: createJob,
      updateMany: updateJob,
      findFirst: findJob,
    },
  } as unknown as PrismaService;
  const config = new ConfigService<EnvironmentVariables, true>({
    NODE_ENV: 'development',
    APP_TIMEZONE: 'Asia/Colombo',
  });
  const service = new JobsService(prisma, config);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('refuses a maximum salary below the minimum', async () => {
    const details = validDetails();
    details.salaryMaximum = 99999;

    await expect(service.createDraft(details)).rejects.toBeInstanceOf(BadRequestException);
    expect(createJob).not.toHaveBeenCalled();
  });

  it('refuses a deadline that is today in the configured app timezone', async () => {
    const details = validDetails();
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date())
      .reduce<Record<string, string>>((parts, part) => {
        if (part.type !== 'literal') parts[part.type] = part.value;
        return parts;
      }, {});
    details.applicationDeadline = `${today.year}-${today.month}-${today.day}`;

    await expect(service.createDraft(details)).rejects.toBeInstanceOf(BadRequestException);
    expect(createJob).not.toHaveBeenCalled();
  });

  it('refuses impossible calendar dates', async () => {
    const details = validDetails();
    details.applicationDeadline = '2027-02-31';

    await expect(service.createDraft(details)).rejects.toBeInstanceOf(BadRequestException);
    expect(createJob).not.toHaveBeenCalled();
  });

  it('rejects fewer than one vacancy during DTO validation', async () => {
    const details = validDetails();
    details.numberOfVacancies = 0;
    const errors = await validate(plainToInstance(SaveJobDetailsDto, details));

    expect(errors.map((error) => error.property)).toContain('numberOfVacancies');
  });

  it('creates a draft under the development organization', async () => {
    const details = validDetails();
    const job = savedJob(details);
    createJob.mockResolvedValue(job);

    const response = await service.createDraft(details);

    expect(createJob).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          organizationId: DEVELOPMENT_ORGANIZATION_ID,
          numberOfVacancies: 1,
        }),
      }),
    );
    expect(response.status).toBe('DRAFT');
    expect(response.id).toBe(job.id);
  });

  it('updates and reloads the same organization-owned draft', async () => {
    const details = validDetails();
    const job = savedJob(details);
    updateJob.mockResolvedValue({ count: 1 });
    findJob.mockResolvedValue(job);

    const response = await service.saveDetails(job.id, details);

    expect(updateJob).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: job.id, organizationId: DEVELOPMENT_ORGANIZATION_ID },
      }),
    );
    expect(findJob).toHaveBeenCalledWith({
      where: { id: job.id, organizationId: DEVELOPMENT_ORGANIZATION_ID },
    });
    expect(response.id).toBe(job.id);
  });
});
