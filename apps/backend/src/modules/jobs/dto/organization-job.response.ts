import type { Job } from '../../../generated/prisma/client';

export class OrganizationJobResponse {
  id!: string;
  status!: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  title!: string;
  category!: string;
  location!: string;
  workMode!: string;
  employmentType!: string;
  numberOfVacancies!: number;
  salaryMinimum!: number | null;
  salaryMaximum!: number | null;
  showSalaryToJobSeekers!: boolean;
  summary!: string;
  responsibilities!: string;
  requiredQualifications!: string;
  requiredSkills!: string;
  requiredExperience!: string;
  applicationDeadline!: string;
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
      summary: job.summary,
      responsibilities: job.responsibilities,
      requiredQualifications: job.requiredQualifications,
      requiredSkills: job.requiredSkills,
      requiredExperience: job.requiredExperience,
      applicationDeadline: job.applicationDeadline.toISOString().slice(0, 10),
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    };
  }
}
