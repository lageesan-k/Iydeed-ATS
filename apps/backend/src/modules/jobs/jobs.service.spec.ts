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
    requiredExperience: '2+ years',
    description: '',
    responsibilities: [],
    requirements: [],
    preferredQualifications: [],
    benefits: [],
    applicationDeadline: futureDate(),
  };
}

function savedJob(details: SaveJobDetailsDto): Job {
  const now = new Date();
  return {
    id: '00000000-0000-4000-8000-000000000002',
    organizationId: DEVELOPMENT_ORGANIZATION_ID,
    title: details.title ?? '',
    category: details.category ?? null,
    location: details.location ?? '',
    workMode: details.workMode ?? null,
    employmentType: details.employmentType ?? null,
    numberOfVacancies: details.numberOfVacancies ?? 1,
    salaryMinimum: null,
    salaryMaximum: null,
    showSalaryToJobSeekers: details.showSalaryToJobSeekers ?? false,
    requiredExperience: details.requiredExperience ?? null,
    description: details.description ?? '',
    responsibilities: details.responsibilities ?? [],
    requirements: details.requirements ?? [],
    preferredQualifications: details.preferredQualifications ?? [],
    benefits: details.benefits ?? [],
    applicationDeadline: details.applicationDeadline
      ? new Date(`${details.applicationDeadline}T00:00:00.000Z`)
      : null,
    status: 'DRAFT',
    createdAt: now,
    updatedAt: now,
  };
}

describe('JobsService', () => {
  const createJob = jest.fn();
  const updateJob = jest.fn();
  const findJob = jest.fn();
  const findJobs = jest.fn();
  const deleteJobs = jest.fn();
  const prisma = {
    job: {
      create: createJob,
      updateMany: updateJob,
      findFirst: findJob,
      findMany: findJobs,
      deleteMany: deleteJobs,
    },
    // Runs the queued calls in order, like Prisma does inside one transaction.
    $transaction: (calls: Promise<unknown>[]) => Promise.all(calls),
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

  it('saves a half-filled draft with empty fields stored as empty', async () => {
    const details: SaveJobDetailsDto = { title: 'Frontend Developer' };
    createJob.mockResolvedValue(savedJob(details));

    const errors = await validate(plainToInstance(SaveJobDetailsDto, details));
    await service.createDraft(details);

    expect(errors).toHaveLength(0);
    expect(createJob).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: 'Frontend Developer',
          category: null,
          location: '',
          workMode: null,
          applicationDeadline: null,
          status: 'DRAFT',
        }),
      }),
    );
  });

  it('lists only this organization drafts, newest first', async () => {
    const updatedAt = new Date('2026-12-16T10:00:00.000Z');
    findJobs.mockResolvedValue([{ id: 'draft-1', title: 'Designer', updatedAt }]);

    const drafts = await service.listDrafts();

    expect(findJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: DEVELOPMENT_ORGANIZATION_ID, status: 'DRAFT' },
        orderBy: { updatedAt: 'desc' },
      }),
    );
    expect(drafts).toEqual([
      { id: 'draft-1', title: 'Designer', updatedAt: '2026-12-16T10:00:00.000Z' },
    ]);
  });

  it('replaces the old draft when a new draft is created', async () => {
    const details = validDetails();
    createJob.mockResolvedValue(savedJob(details));

    await service.createDraft(details);

    expect(deleteJobs).toHaveBeenCalledWith({
      where: { organizationId: DEVELOPMENT_ORGANIZATION_ID, status: 'DRAFT' },
    });
    expect(createJob).toHaveBeenCalled();
  });

  it('trims list items and drops empty rows', async () => {
    const details = validDetails();
    details.responsibilities = ['  Build the UI  ', '', '   '];
    details.benefits = ['Medical insurance'];
    createJob.mockResolvedValue(savedJob(details));

    await service.createDraft(details);

    expect(createJob).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          responsibilities: ['Build the UI'],
          benefits: ['Medical insurance'],
        }),
      }),
    );
  });

  it('rejects an unknown required experience during DTO validation', async () => {
    const details = Object.assign(validDetails(), { requiredExperience: '7 years' });
    const errors = await validate(plainToInstance(SaveJobDetailsDto, details));

    expect(errors.map((error) => error.property)).toContain('requiredExperience');
  });

  it('updates and reloads the same organization-owned draft', async () => {
    const details = validDetails();
    const job = savedJob(details);
    updateJob.mockResolvedValue({ count: 1 });
    findJob.mockResolvedValue(job);

    const response = await service.saveDetails(job.id, details);

    expect(updateJob).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: job.id, organizationId: DEVELOPMENT_ORGANIZATION_ID, status: 'DRAFT' },
      }),
    );
    expect(findJob).toHaveBeenCalledWith({
      where: { id: job.id, organizationId: DEVELOPMENT_ORGANIZATION_ID, status: 'DRAFT' },
    });
    expect(response.id).toBe(job.id);
  });
});
