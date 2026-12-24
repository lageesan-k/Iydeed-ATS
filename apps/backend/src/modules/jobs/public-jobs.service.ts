import { Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '../../generated/prisma/client';
import { EnvironmentVariables } from '../../config/env.validation';
import { PrismaService } from '../../database/prisma.service';
import { PublicJobSearchQueryDto } from './dto/public-job-search.query';
import { PublicJobDetailsResponse } from './dto/public-job-details.response';
import { PublicJobCardResponse, PublicJobsPageResponse } from './dto/public-jobs-page.response';
import { PUBLIC_JOBS_PAGE_SIZE } from './jobs.constants';
import { getTodayInAppTimezone } from './job-date';

@Injectable()
export class PublicJobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async search(query: PublicJobSearchQueryDto): Promise<PublicJobsPageResponse> {
    const sort = query.sort ?? 'newest';
    if (sort === 'newest') {
      // TODO US-010: Enable this sort when jobs have a publication timestamp.
      throw new NotImplementedException(
        'Newest sorting is unavailable until jobs have a publication timestamp.',
      );
    }

    const requestedPage = query.page ?? 1;
    // Listings require eligible published jobs with no deadline or one on/after APP_TIMEZONE today.
    const today = getTodayInAppTimezone(this.config.get('APP_TIMEZONE', { infer: true }));
    const filters: Prisma.JobWhereInput[] = [
      {
        OR: [{ applicationDeadline: null }, { applicationDeadline: { gte: today } }],
      },
      {
        organization: {
          is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
        },
      },
    ];

    const categories = uniqueValues(query.category);
    if (categories.length > 0) filters.push({ category: { in: categories } });

    const employmentTypes = uniqueValues(query.employmentType);
    if (employmentTypes.length > 0) {
      filters.push({ employmentType: { in: employmentTypes } });
    }

    const workModes = uniqueValues(query.workMode);
    if (workModes.length > 0) filters.push({ workMode: { in: workModes } });

    // TODO US-010: Expand matching when skills and keywords are available in the schema.
    const keyword = query.keyword?.trim();
    if (keyword) {
      filters.push({
        OR: [
          { title: { contains: keyword, mode: 'insensitive' } },
          {
            organization: {
              is: { displayName: { contains: keyword, mode: 'insensitive' } },
            },
          },
        ],
      });
    }

    const locations = uniqueValues(query.location);
    if (locations.length > 0) {
      filters.push({
        OR: locations.map((location) => ({
          location: { contains: location, mode: 'insensitive' },
        })),
      });
    }

    const organizations = uniqueValues(query.organization);
    if (organizations.length > 0) {
      filters.push({
        OR: organizations.map((organization) => ({
          organization: {
            is: { displayName: { contains: organization, mode: 'insensitive' } },
          },
        })),
      });
    }

    const industries = uniqueValues(query.industry);
    if (industries.length > 0) {
      filters.push({
        OR: industries.map((industry) => ({
          organization: {
            is: { industry: { contains: industry, mode: 'insensitive' } },
          },
        })),
      });
    }

    // Separate filter groups are ANDed; values within each group are ORed or matched with `in`.
    const where: Prisma.JobWhereInput = { status: 'PUBLISHED', AND: filters };
    const total = await this.prisma.job.count({ where });
    const lastPage = Math.max(1, Math.ceil(total / PUBLIC_JOBS_PAGE_SIZE));
    const page = Math.min(requestedPage, lastPage);
    const jobs =
      total === 0
        ? []
        : await this.prisma.job.findMany({
            where,
            select: {
              id: true,
              title: true,
              category: true,
              location: true,
              employmentType: true,
              workMode: true,
              applicationDeadline: true,
              organization: { select: { displayName: true, industry: true } },
            },
            orderBy: [{ applicationDeadline: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }],
            skip: (page - 1) * PUBLIC_JOBS_PAGE_SIZE,
            take: PUBLIC_JOBS_PAGE_SIZE,
          });

    return {
      items: jobs.map((job) => this.toPublicJobCard(job)),
      total,
      page,
      pageSize: PUBLIC_JOBS_PAGE_SIZE,
      sort,
    };
  }

  async getDetails(jobId: string): Promise<PublicJobDetailsResponse> {
    // Closed and expired jobs stay readable; application availability is reported separately.
    const job = await this.prisma.job.findFirst({
      where: {
        id: jobId,
        status: { in: ['PUBLISHED', 'CLOSED'] },
        organization: {
          is: { registrationStatus: 'APPROVED', operationalStatus: 'ACTIVE' },
        },
      },
      select: {
        id: true,
        status: true,
        title: true,
        category: true,
        employmentType: true,
        workMode: true,
        location: true,
        numberOfVacancies: true,
        applicationDeadline: true,
        description: true,
        responsibilities: true,
        requirements: true,
        preferredQualifications: true,
        requiredExperience: true,
        salaryMinimum: true,
        salaryMaximum: true,
        showSalaryToJobSeekers: true,
        organization: {
          select: {
            displayName: true,
            industry: true,
            websiteUrl: true,
            // Registration street and postal fields are intentionally excluded from public details.
            city: true,
            province: true,
            countryCode: true,
          },
        },
      },
    });

    if (!job || (job.status !== 'PUBLISHED' && job.status !== 'CLOSED')) {
      throw new NotFoundException('Job not found');
    }

    // Fields missing from the schema remain unknown; publication dates are not inferred from audit timestamps.
    const response: PublicJobDetailsResponse = {
      id: job.id,
      status: job.status,
      title: job.title,
      category: job.category,
      employmentType: job.employmentType,
      workMode: job.workMode,
      location: job.location,
      numberOfVacancies: job.numberOfVacancies,
      applicationDeadline: job.applicationDeadline?.toISOString().slice(0, 10) ?? null,
      acceptingApplications:
        job.status === 'PUBLISHED' &&
        (job.applicationDeadline === null ||
          job.applicationDeadline >=
            getTodayInAppTimezone(this.config.get('APP_TIMEZONE', { infer: true }))),
      publishedAt: null,
      summary: job.description,
      responsibilities: job.responsibilities,
      requiredQualifications: job.requirements,
      preferredQualifications: job.preferredQualifications,
      requiredSkills: null,
      requiredExperience: job.requiredExperience,
      applicationRequirements: {
        cvRequired: null,
        requiredDocuments: null,
        hasAdditionalQuestions: null,
      },
      organization: {
        displayName: job.organization.displayName,
        industry: job.organization.industry,
        location: {
          city: job.organization.city,
          province: job.organization.province,
          countryCode: job.organization.countryCode,
        },
        websiteUrl: job.organization.websiteUrl,
        logoUrl: null,
      },
    };

    // Do not return salary values unless the organization opted in.
    if (job.showSalaryToJobSeekers && (job.salaryMinimum !== null || job.salaryMaximum !== null)) {
      response.salary = {
        minimum: job.salaryMinimum === null ? null : Number(job.salaryMinimum),
        maximum: job.salaryMaximum === null ? null : Number(job.salaryMaximum),
      };
    }

    return response;
  }

  private toPublicJobCard(job: {
    id: string;
    title: string;
    category: string | null;
    location: string;
    employmentType: string | null;
    workMode: string | null;
    applicationDeadline: Date | null;
    organization: { displayName: string; industry: string | null };
  }): PublicJobCardResponse {
    return {
      id: job.id,
      title: job.title,
      category: job.category,
      location: job.location,
      employmentType: job.employmentType,
      workMode: job.workMode,
      applicationDeadline: job.applicationDeadline?.toISOString().slice(0, 10) ?? null,
      organization: {
        displayName: job.organization.displayName,
        industry: job.organization.industry,
      },
    };
  }
}

function uniqueValues<T extends string>(values: readonly T[] | undefined): T[] {
  return [...new Set(values ?? [])];
}
