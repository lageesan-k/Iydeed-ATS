export class PublicJobCardResponse {
  id!: string;
  title!: string;
  category!: string | null;
  location!: string;
  employmentType!: string | null;
  workMode!: string | null;
  applicationDeadline!: string | null;
  organization!: {
    displayName: string;
    industry: string | null;
  };
}

export class PublicJobsPageResponse {
  items!: PublicJobCardResponse[];
  total!: number;
  page!: number;
  pageSize!: number;
  sort!: 'newest' | 'deadlineSoonest';
}
