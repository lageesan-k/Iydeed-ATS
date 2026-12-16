import type { Job } from '../../../generated/prisma/client';

export class OrganizationJobResponse {
  id!: string;
  status!: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  title!: string;
  category!: string | null;
  location!: string;
  workMode!: string | null;
  employmentType!: string | null;
  numberOfVacancies!: number;
  salaryMinimum!: number | null;
  salaryMaximum!: number | null;
  showSalaryToJobSeekers!: boolean;
  requiredExperience!: string | null;
  description!: string;
  responsibilities!: string[];
  requirements!: string[];
  preferredQualifications!: string[];
  benefits!: string[];
  applicationDeadline!: string | null;
  createdAt!: string;
  updatedAt!: string;

  static fromJob(job: Job): OrganizationJobResponse {
    return {
      id: job.id,
      status: job.status,
      title: job.title,
      category: job.category,
      location: job.location,
      workMode: job.workMode,
      employmentType: job.employmentType,
      numberOfVacancies: job.numberOfVacancies,
      salaryMinimum: job.salaryMinimum === null ? null : Number(job.salaryMinimum),
      salaryMaximum: job.salaryMaximum === null ? null : Number(job.salaryMaximum),
      showSalaryToJobSeekers: job.showSalaryToJobSeekers,
      requiredExperience: job.requiredExperience,
      description: job.description,
      responsibilities: job.responsibilities,
      requirements: job.requirements,
      preferredQualifications: job.preferredQualifications,
      benefits: job.benefits,
      applicationDeadline: job.applicationDeadline?.toISOString().slice(0, 10) ?? null,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    };
  }
}
