import { apiClient } from '@/lib/api-client';
import type { OrganizationJobResponse, SaveJobDetailsRequest } from './types';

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

export function getOrganizationJob(jobId: string) {
  return apiClient.get<OrganizationJobResponse>(
    `${ORGANIZATION_JOBS_ENDPOINT}/${encodeURIComponent(jobId)}`,
  );
}
