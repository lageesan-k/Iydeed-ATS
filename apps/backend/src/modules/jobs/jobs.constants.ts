export const JOB_CATEGORIES = [
  'Design',
  'Software Engineering',
  'Marketing',
  'Sales',
  'Finance',
  'Human Resources',
  'Operations',
  'Other',
] as const;

export const WORK_MODES = ['ON_SITE', 'REMOTE', 'HYBRID'] as const;
export const EMPLOYMENT_TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];
export type WorkMode = (typeof WORK_MODES)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const DEVELOPMENT_ORGANIZATION_ID = '00000000-0000-4000-8000-000000000001';
