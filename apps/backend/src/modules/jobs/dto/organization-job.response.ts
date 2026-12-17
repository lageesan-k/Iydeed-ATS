import type { Job, JobQuestion } from '../../../generated/prisma/client';
import { JobQuestionResponse } from './job-question.response';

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
  applicationMethod!: Job['applicationMethod'];
  externalApplicationUrl!: string | null;
  questions!: JobQuestionResponse[];
  createdAt!: string;
  updatedAt!: string;

  static fromJob(job: Job & { questions?: JobQuestion[] }): OrganizationJobResponse {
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
      applicationMethod: job.applicationMethod,
      externalApplicationUrl: job.externalApplicationUrl,
      questions: (job.questions ?? []).map((question) =>
        JobQuestionResponse.fromQuestion(question),
      ),
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    };
  }
}
