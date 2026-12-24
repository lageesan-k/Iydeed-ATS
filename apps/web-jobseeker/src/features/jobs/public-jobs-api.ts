import { apiRequest } from '@/lib/api-client';
import type { PublicJobsPage } from './types';

export function getPublicJobs(
  query: URLSearchParams,
  signal?: AbortSignal,
): Promise<PublicJobsPage> {
  return apiRequest<PublicJobsPage>(`/v1/jobs?${query.toString()}`, {
    cache: 'no-store',
    signal,
  });
}
