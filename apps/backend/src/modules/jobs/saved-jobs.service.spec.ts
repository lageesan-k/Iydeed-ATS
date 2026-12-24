import { ConfigService } from '@nestjs/config';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { EnvironmentVariables } from '../../config/env.validation';
import { PrismaService } from '../../database/prisma.service';
import { SavedJobsService } from './saved-jobs.service';

describe('SavedJobsService', () => {
  const findUser = jest.fn();
  const findJob = jest.fn();
  const upsertSavedJob = jest.fn();
  const findSavedJobs = jest.fn();
  const deleteSavedJobs = jest.fn();
  const prisma = {
    appUser: { findFirst: findUser },
    job: { findFirst: findJob },
    savedJob: {
      upsert: upsertSavedJob,
      findMany: findSavedJobs,
      deleteMany: deleteSavedJobs,
    },
  } as unknown as PrismaService;
  const config = new ConfigService<EnvironmentVariables, true>({
    APP_TIMEZONE: 'Asia/Colombo',
  });
  const service = new SavedJobsService(prisma, config);

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-23T20:00:00.000Z'));
    findUser.mockReset().mockResolvedValue({ id: 'seeker-1' });
    findJob.mockReset().mockResolvedValue({ id: 'job-1' });
    upsertSavedJob.mockReset().mockResolvedValue({});
    findSavedJobs.mockReset().mockResolvedValue([]);
    deleteSavedJobs.mockReset().mockResolvedValue({ count: 1 });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('only saves published jobs at eligible organizations with a current deadline', async () => {
    await service.saveForJobSeeker('seeker-1', 'job-1');

    expect(findUser).toHaveBeenCalledWith({
      where: { id: 'seeker-1', accountType: 'JOB_SEEKER', status: 'VERIFIED' },
      select: { id: true },
    });
    expect(findJob).toHaveBeenCalledWith({
      where: {
        id: 'job-1',
        status: 'PUBLISHED',
        OR: [
          { applicationDeadline: null },
          { applicationDeadline: { gte: new Date('2026-12-24T00:00:00.000Z') } },
        ],
        organization: {
          is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
        },
      },
      select: { id: true },
    });
  });

  it('uses the composite key for an idempotent save without resetting savedAt', async () => {
    await service.saveForJobSeeker('seeker-1', 'job-1');
    await service.saveForJobSeeker('seeker-1', 'job-1');

    expect(upsertSavedJob).toHaveBeenCalledTimes(2);
    expect(upsertSavedJob).toHaveBeenCalledWith({
      where: { jobSeekerId_jobId: { jobSeekerId: 'seeker-1', jobId: 'job-1' } },
      create: { jobSeekerId: 'seeker-1', jobId: 'job-1' },
      update: {},
    });
  });

  it('rejects saves for jobs that are closed, expired, private, or missing', async () => {
    findJob.mockResolvedValue(null);

    await expect(service.saveForJobSeeker('seeker-1', 'job-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(upsertSavedJob).not.toHaveBeenCalled();
  });

  it('requires a verified job seeker before saving or removing', async () => {
    findUser.mockResolvedValue(null);

    await expect(service.saveForJobSeeker('seeker-1', 'job-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(service.unsaveForJobSeeker('seeker-1', 'job-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(service.listForJobSeeker('seeker-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(findJob).not.toHaveBeenCalled();
    expect(upsertSavedJob).not.toHaveBeenCalled();
    expect(findSavedJobs).not.toHaveBeenCalled();
    expect(deleteSavedJobs).not.toHaveBeenCalled();
  });

  it('lists only public saved jobs by save time and computes application availability', async () => {
    findSavedJobs.mockResolvedValue([
      {
        savedAt: new Date('2026-12-24T11:00:00.000Z'),
        job: {
          id: 'closed-job',
          title: 'Closed role',
          category: 'Design',
          location: 'Colombo',
          employmentType: 'FULL_TIME',
          workMode: 'HYBRID',
          status: 'CLOSED',
          applicationDeadline: new Date('2026-12-31T00:00:00.000Z'),
          organization: { displayName: 'Acme', industry: 'Technology' },
        },
      },
      {
        savedAt: new Date('2026-12-24T10:00:00.000Z'),
        job: {
          id: 'expired-job',
          title: 'Expired role',
          category: null,
          location: 'Remote',
          employmentType: 'CONTRACT',
          workMode: 'REMOTE',
          status: 'PUBLISHED',
          applicationDeadline: new Date('2026-12-23T00:00:00.000Z'),
          organization: { displayName: 'Beta', industry: null },
        },
      },
      {
        savedAt: new Date('2026-12-24T09:00:00.000Z'),
        job: {
          id: 'available-job',
          title: 'Available role',
          category: 'Engineering',
          location: 'Kandy',
          employmentType: 'PART_TIME',
          workMode: 'ON_SITE',
          status: 'PUBLISHED',
          applicationDeadline: new Date('2026-12-24T00:00:00.000Z'),
          organization: { displayName: 'Gamma', industry: 'Technology' },
        },
      },
      {
        savedAt: new Date('2026-12-24T08:00:00.000Z'),
        job: {
          id: 'future-job',
          title: 'Future role',
          category: null,
          location: 'Remote',
          employmentType: 'FULL_TIME',
          workMode: 'REMOTE',
          status: 'PUBLISHED',
          applicationDeadline: new Date('2026-12-31T00:00:00.000Z'),
          organization: { displayName: 'Delta', industry: null },
        },
      },
      {
        savedAt: new Date('2026-12-24T07:00:00.000Z'),
        job: {
          id: 'no-deadline-job',
          title: 'Open-ended role',
          category: null,
          location: 'Remote',
          employmentType: 'CONTRACT',
          workMode: 'REMOTE',
          status: 'PUBLISHED',
          applicationDeadline: null,
          organization: { displayName: 'Epsilon', industry: null },
        },
      },
    ]);

    const result = await service.listForJobSeeker('seeker-1');

    expect(findSavedJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          jobSeekerId: 'seeker-1',
          job: {
            is: {
              status: { in: ['PUBLISHED', 'CLOSED'] },
              organization: {
                is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
              },
            },
          },
        },
        orderBy: [{ savedAt: 'desc' }, { jobId: 'asc' }],
      }),
    );
    expect(findSavedJobs.mock.calls[0][0].select).toEqual({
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
    });
    expect(result.map(({ id }) => id)).toEqual([
      'closed-job',
      'expired-job',
      'available-job',
      'future-job',
      'no-deadline-job',
    ]);
    expect(result.map(({ acceptingApplications }) => acceptingApplications)).toEqual([
      false,
      false,
      true,
      true,
      true,
    ]);
    expect(result[0].savedAt).toEqual(new Date('2026-12-24T11:00:00.000Z'));
    expect(result[0].organization).toEqual({ displayName: 'Acme', industry: 'Technology' });
  });

  it('removes saves without checking whether the job is still open', async () => {
    await service.unsaveForJobSeeker('seeker-1', 'job-1');

    expect(deleteSavedJobs).toHaveBeenCalledWith({
      where: { jobSeekerId: 'seeker-1', jobId: 'job-1' },
    });
    expect(findJob).not.toHaveBeenCalled();
  });
});
