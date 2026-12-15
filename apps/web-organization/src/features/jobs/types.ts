export type JobCategory =
  | 'Design'
  | 'Software Engineering'
  | 'Marketing'
  | 'Sales'
  | 'Finance'
  | 'Human Resources'
  | 'Operations'
  | 'Other';

export type WorkMode = 'ON_SITE' | 'REMOTE' | 'HYBRID';

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';

export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';

export type SaveJobDetailsRequest = {
  title: string;
  category: JobCategory;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  numberOfVacancies: number;
  salaryMinimum: number | null;
  salaryMaximum: number | null;
  showSalaryToJobSeekers: boolean;
  summary: string;
  responsibilities: string;
  requiredQualifications: string;
  requiredSkills: string;
  requiredExperience: string;
  applicationDeadline: string;
};

export type OrganizationJobResponse = SaveJobDetailsRequest & {
  id: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
};
