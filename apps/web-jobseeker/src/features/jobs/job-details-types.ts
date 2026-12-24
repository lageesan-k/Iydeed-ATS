export type JobStatus = 'PUBLISHED' | 'CLOSED';

export type PublicJobDetails = {
  id: string;
  status: JobStatus;
  title: string;
  category: string | null;
  employmentType: string | null;
  workMode: string | null;
  location: string;
  numberOfVacancies: number;
  applicationDeadline: string | null;
  acceptingApplications: boolean;
  publishedAt: null;
  summary: string;
  responsibilities: string[];
  requiredQualifications: string[];
  preferredQualifications: string[];
  requiredSkills: null;
  requiredExperience: string | null;
  applicationRequirements: {
    cvRequired: boolean | null;
    requiredDocuments: string[] | null;
    hasAdditionalQuestions: boolean | null;
  };
  salary?: {
    minimum: number | null;
    maximum: number | null;
  };
  organization: {
    displayName: string;
    industry: string | null;
    location: {
      city: string | null;
      province: string | null;
      countryCode: string;
    };
    websiteUrl: string | null;
    logoUrl: null;
  };
};
