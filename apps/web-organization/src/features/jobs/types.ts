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

export type ExperienceLevel =
  | 'No experience'
  | 'Less than 1 year'
  | '1+ years'
  | '2+ years'
  | '3+ years'
  | '5+ years'
  | '10+ years';

export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';
export type ApplicationMethod = 'IYDEED' | 'EXTERNAL';
export type QuestionType = 'YES_NO' | 'MULTIPLE_CHOICE' | 'TEXT';

export type JobQuestion = {
  id: string;
  position: number;
  text: string;
  type: QuestionType;
  required: boolean;
  options: string[];
};

export type SaveApplicationQuestion = Omit<JobQuestion, 'id' | 'position'>;

export type SaveApplicationSettingsRequest = {
  applicationMethod: ApplicationMethod;
  externalApplicationUrl: string | null;
  questions: SaveApplicationQuestion[];
};

// A draft may be half-filled: empty choices are null, empty text is ''.
export type SaveJobDetailsRequest = {
  title: string;
  category: JobCategory | null;
  location: string;
  workMode: WorkMode | null;
  employmentType: EmploymentType | null;
  numberOfVacancies: number;
  salaryMinimum: number | null;
  salaryMaximum: number | null;
  showSalaryToJobSeekers: boolean;
  requiredExperience: ExperienceLevel | null;
  description: string;
  responsibilities: string[];
  requirements: string[];
  preferredQualifications: string[];
  benefits: string[];
  applicationDeadline: string | null;
};

export type OrganizationJobResponse = SaveJobDetailsRequest & {
  id: string;
  status: JobStatus;
  applicationMethod: ApplicationMethod;
  externalApplicationUrl: string | null;
  questions: JobQuestion[];
  createdAt: string;
  updatedAt: string;
};

export type JobDraftSummary = {
  id: string;
  title: string;
  updatedAt: string;
};
