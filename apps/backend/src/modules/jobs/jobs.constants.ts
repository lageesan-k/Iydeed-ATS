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

export const APPLICATION_METHODS = ['IYDEED', 'EXTERNAL'] as const;
export const QUESTION_TYPES = ['YES_NO', 'MULTIPLE_CHOICE', 'TEXT'] as const;
export const MAX_QUESTIONS = 10;
export const MAX_OPTIONS = 10;

export type JobCategory = (typeof JOB_CATEGORIES)[number];
export type WorkMode = (typeof WORK_MODES)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];
export type ApplicationMethod = (typeof APPLICATION_METHODS)[number];
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const DEVELOPMENT_ORGANIZATION_ID = '00000000-0000-4000-8000-000000000001';
