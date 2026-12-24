export const PUBLIC_JOBS_PAGE_SIZE = 20;
// Keep offset queries bounded; larger result sets will need cursor pagination.
export const MAX_PUBLIC_JOBS_PAGE = 10_000;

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

export const EXPERIENCE_LEVELS = [
  'No experience',
  'Less than 1 year',
  '1+ years',
  '2+ years',
  '3+ years',
  '5+ years',
  '10+ years',
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];
export type WorkMode = (typeof WORK_MODES)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const DEVELOPMENT_ORGANIZATION_ID = '00000000-0000-4000-8000-000000000001';
