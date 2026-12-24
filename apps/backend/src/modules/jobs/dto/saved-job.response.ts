export class SavedJobResponse {
  id!: string;
  title!: string;
  category!: string | null;
  location!: string;
  employmentType!: string | null;
  workMode!: string | null;
  savedAt!: Date;
  acceptingApplications!: boolean;
  organization!: {
    displayName: string;
    industry: string | null;
  };
}
