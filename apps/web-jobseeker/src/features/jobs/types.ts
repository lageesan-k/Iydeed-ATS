export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
export type WorkMode = 'ON_SITE' | 'REMOTE' | 'HYBRID';

export type JobCardData = {
  id: string;
  title: string;
  category: string | null;
  location: string;
  employmentType: EmploymentType | null;
  workMode: WorkMode | null;
  applicationDeadline: string | null;
  organization: {
    displayName: string;
    industry: string | null;
  };
};

export type PublicJobsPage = {
  items: JobCardData[];
  total: number;
  page: number;
  pageSize: number;
  sort: 'newest' | 'deadlineSoonest';
};

export type SavedJobListItem = {
  id: string;
  title: string;
  category: string | null;
  location: string;
  employmentType: EmploymentType | null;
  workMode: WorkMode | null;
  savedAt: string;
  acceptingApplications: boolean;
  organization: {
    displayName: string;
    industry: string | null;
  };
};
