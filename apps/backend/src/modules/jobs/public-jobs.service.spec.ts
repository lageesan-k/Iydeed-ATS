import { ConfigService } from '@nestjs/config';
import { NotFoundException, NotImplementedException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import type { EnvironmentVariables } from '../../config/env.validation';
import { PrismaService } from '../../database/prisma.service';
import { PublicJobSearchQueryDto } from './dto/public-job-search.query';
import { PublicJobsService } from './public-jobs.service';

describe('PublicJobsService', () => {
  const findJobs = jest.fn();
  const countJobs = jest.fn();
  const findJob = jest.fn();
  const prisma = {
    job: { findMany: findJobs, count: countJobs, findFirst: findJob },
  } as unknown as PrismaService;
  const config = new ConfigService<EnvironmentVariables, true>({
    APP_TIMEZONE: 'Asia/Colombo',
  });
  const service = new PublicJobsService(prisma, config);

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-23T20:00:00.000Z'));
    findJobs.mockReset().mockResolvedValue([]);
    countJobs.mockReset().mockResolvedValue(0);
    findJob.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('applies public eligibility, all filter groups, counts, and deadline pagination', async () => {
    countJobs.mockResolvedValue(21);
    const query = plainToInstance(PublicJobSearchQueryDto, {
      keyword: ' software ',
      location: ['Colombo', 'Kandy'],
      category: ['Design', 'Sales'],
      employmentType: ['FULL_TIME'],
      workMode: ['HYBRID', 'REMOTE'],
      organization: ['Acme'],
      industry: ['Technology'],
      sort: 'deadlineSoonest',
      page: '2',
    });

    await service.search(query);

    expect(findJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: 'PUBLISHED',
          AND: expect.arrayContaining([
            {
              OR: [
                { applicationDeadline: null },
                { applicationDeadline: { gte: new Date('2026-12-24T00:00:00.000Z') } },
              ],
            },
            {
              organization: {
                is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
              },
            },
            { category: { in: ['Design', 'Sales'] } },
            { employmentType: { in: ['FULL_TIME'] } },
            { workMode: { in: ['HYBRID', 'REMOTE'] } },
            {
              OR: [
                { title: { contains: 'software', mode: 'insensitive' } },
                {
                  organization: {
                    is: { displayName: { contains: 'software', mode: 'insensitive' } },
                  },
                },
              ],
            },
            {
              OR: [
                { location: { contains: 'Colombo', mode: 'insensitive' } },
                { location: { contains: 'Kandy', mode: 'insensitive' } },
              ],
            },
            {
              OR: [
                {
                  organization: {
                    is: { displayName: { contains: 'Acme', mode: 'insensitive' } },
                  },
                },
              ],
            },
            {
              OR: [
                {
                  organization: {
                    is: { industry: { contains: 'Technology', mode: 'insensitive' } },
                  },
                },
              ],
            },
          ]),
        },
        orderBy: [{ applicationDeadline: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }],
        skip: 20,
        take: 20,
      }),
    );
    expect(countJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: 'PUBLISHED',
          AND: expect.arrayContaining([
            {
              OR: [
                { applicationDeadline: null },
                { applicationDeadline: { gte: new Date('2026-12-24T00:00:00.000Z') } },
              ],
            },
          ]),
        },
      }),
    );
  });

  it('clamps pages past the last result page and avoids oversized offsets', async () => {
    countJobs.mockResolvedValue(21);
    findJobs.mockResolvedValue([]);

    const result = await service.search(
      plainToInstance(PublicJobSearchQueryDto, { sort: 'deadlineSoonest', page: '10000' }),
    );

    expect(findJobs).toHaveBeenCalledWith(expect.objectContaining({ skip: 20, take: 20 }));
    expect(result).toMatchObject({ total: 21, page: 2, pageSize: 20 });
  });

  it('skips the page query when there are no matching jobs', async () => {
    countJobs.mockResolvedValue(0);

    const result = await service.search(
      plainToInstance(PublicJobSearchQueryDto, { sort: 'deadlineSoonest', page: '10000' }),
    );

    expect(findJobs).not.toHaveBeenCalled();
    expect(result).toMatchObject({ items: [], total: 0, page: 1, pageSize: 20 });
  });

  it('returns only public card fields and the total matching count', async () => {
    findJobs.mockResolvedValue([
      {
        id: 'job-1',
        title: 'Product Designer',
        category: 'Design',
        location: 'Colombo',
        employmentType: 'FULL_TIME',
        workMode: 'HYBRID',
        applicationDeadline: new Date('2026-12-31T00:00:00.000Z'),
        organization: { displayName: 'Acme', industry: 'Technology' },
      },
    ]);
    countJobs.mockResolvedValue(1);

    const result = await service.search(
      plainToInstance(PublicJobSearchQueryDto, { sort: 'deadlineSoonest' }),
    );

    expect(result).toEqual({
      items: [
        {
          id: 'job-1',
          title: 'Product Designer',
          category: 'Design',
          location: 'Colombo',
          employmentType: 'FULL_TIME',
          workMode: 'HYBRID',
          applicationDeadline: '2026-12-31',
          organization: { displayName: 'Acme', industry: 'Technology' },
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
      sort: 'deadlineSoonest',
    });
  });

  it('does not fake newest ordering when publication dates are unavailable', async () => {
    await expect(
      service.search(plainToInstance(PublicJobSearchQueryDto, {})),
    ).rejects.toBeInstanceOf(NotImplementedException);
    expect(findJobs).not.toHaveBeenCalled();
    expect(countJobs).not.toHaveBeenCalled();
  });

  it('returns closed jobs without applying the listing deadline filter', async () => {
    findJob.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000001',
      status: 'CLOSED',
      title: 'Product Designer',
      category: 'Design',
      employmentType: 'FULL_TIME',
      workMode: 'HYBRID',
      location: 'Colombo',
      numberOfVacancies: 2,
      applicationDeadline: new Date('2020-01-01T00:00:00.000Z'),
      description: 'Build accessible product experiences.',
      responsibilities: ['Partner with engineering'],
      requirements: ['Portfolio required'],
      preferredQualifications: [],
      requiredExperience: '3+ years',
      salaryMinimum: { toString: () => '100000' },
      salaryMaximum: { toString: () => '150000' },
      showSalaryToJobSeekers: true,
      organization: {
        displayName: 'Acme',
        industry: 'Technology',
        websiteUrl: 'https://acme.example',
        city: 'Colombo',
        province: 'Western',
        countryCode: 'LK',
      },
    });

    const result = await service.getDetails('00000000-0000-4000-8000-000000000001');

    expect(findJob).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: '00000000-0000-4000-8000-000000000001',
          status: { in: ['PUBLISHED', 'CLOSED'] },
          organization: {
            is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
          },
        },
        select: expect.objectContaining({
          organization: {
            select: expect.objectContaining({
              city: true,
              province: true,
              countryCode: true,
            }),
          },
        }),
      }),
    );
    expect(result.status).toBe('CLOSED');
    expect(result.applicationDeadline).toBe('2020-01-01');
    expect(result.acceptingApplications).toBe(false);
    expect(result.salary).toEqual({ minimum: 100000, maximum: 150000 });
    expect(result.publishedAt).toBeNull();
    expect(result.organization.logoUrl).toBeNull();
    expect(result.organization.location).toEqual({
      city: 'Colombo',
      province: 'Western',
      countryCode: 'LK',
    });
  });

  it('does not include hidden salary values in the public response', async () => {
    findJob.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000002',
      status: 'PUBLISHED',
      title: 'Designer',
      category: null,
      employmentType: null,
      workMode: null,
      location: 'Remote',
      numberOfVacancies: 1,
      applicationDeadline: null,
      description: '',
      responsibilities: [],
      requirements: [],
      preferredQualifications: [],
      requiredExperience: null,
      salaryMinimum: { toString: () => '90000' },
      salaryMaximum: { toString: () => '120000' },
      showSalaryToJobSeekers: false,
      organization: {
        displayName: 'Acme',
        industry: null,
        websiteUrl: null,
        city: null,
        province: null,
        countryCode: 'LK',
      },
    });

    const result = await service.getDetails('00000000-0000-4000-8000-000000000002');

    expect(result).not.toHaveProperty('salary');
    expect(result.acceptingApplications).toBe(true);
  });

  it('reports application availability using status and the app-timezone deadline date', async () => {
    const cases: Array<{
      name: string;
      status: 'PUBLISHED' | 'CLOSED';
      deadline: Date | null;
      expected: boolean;
    }> = [
      {
        name: 'closed before its future deadline',
        status: 'CLOSED',
        deadline: new Date('2026-12-31T00:00:00.000Z'),
        expected: false,
      },
      {
        name: 'published with a deadline before today in the app timezone',
        status: 'PUBLISHED',
        deadline: new Date('2026-12-23T00:00:00.000Z'),
        expected: false,
      },
      {
        name: 'published with a deadline today in the app timezone',
        status: 'PUBLISHED',
        deadline: new Date('2026-12-24T00:00:00.000Z'),
        expected: true,
      },
      {
        name: 'published with a future deadline',
        status: 'PUBLISHED',
        deadline: new Date('2026-12-31T00:00:00.000Z'),
        expected: true,
      },
      {
        name: 'published without a deadline',
        status: 'PUBLISHED',
        deadline: null,
        expected: true,
      },
    ];

    for (const testCase of cases) {
      findJob.mockResolvedValue({
        id: '00000000-0000-4000-8000-000000000004',
        status: testCase.status,
        title: 'Designer',
        category: null,
        employmentType: null,
        workMode: null,
        location: 'Remote',
        numberOfVacancies: 1,
        applicationDeadline: testCase.deadline,
        description: '',
        responsibilities: [],
        requirements: [],
        preferredQualifications: [],
        requiredExperience: null,
        salaryMinimum: null,
        salaryMaximum: null,
        showSalaryToJobSeekers: false,
        organization: {
          displayName: 'Acme',
          industry: null,
          websiteUrl: null,
          city: null,
          province: null,
          countryCode: 'LK',
        },
      });

      const result = await service.getDetails('00000000-0000-4000-8000-000000000004');
      expect(result.acceptingApplications).toBe(testCase.expected);
    }
  });

  it('does not expose jobs that fail public eligibility', async () => {
    findJob.mockResolvedValue(null);

    await expect(service.getDetails('00000000-0000-4000-8000-000000000003')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
