import { apiClient } from '@/lib/api-client';
import type {
  JobDraftSummary,
  OrganizationJobResponse,
  SaveApplicationSettingsRequest,
  SaveJobDetailsRequest,
} from './types';

const ORGANIZATION_JOBS_ENDPOINT = '/v1/organization/jobs';

export function createOrganizationJob(details: SaveJobDetailsRequest) {
  return apiClient.post<OrganizationJobResponse>(ORGANIZATION_JOBS_ENDPOINT, details);
}

export function saveOrganizationJobDetails(jobId: string, details: SaveJobDetailsRequest) {
  return apiClient.patch<OrganizationJobResponse>(
    `${ORGANIZATION_JOBS_ENDPOINT}/${encodeURIComponent(jobId)}/details`,
    details,
  );
}

export function saveApplicationSettings(jobId: string, settings: SaveApplicationSettingsRequest) {
  return apiClient.patch<OrganizationJobResponse>(
    `${ORGANIZATION_JOBS_ENDPOINT}/${encodeURIComponent(jobId)}/application-settings`,
    settings,
  );
}

export function getSavedDraft(jobId: string) {
  return apiClient.get<OrganizationJobResponse>(
    `${ORGANIZATION_JOBS_ENDPOINT}/drafts/${encodeURIComponent(jobId)}`,
  );
}

export function listDraftJobs() {
  return apiClient.get<JobDraftSummary[]>(`${ORGANIZATION_JOBS_ENDPOINT}/drafts`);
}
