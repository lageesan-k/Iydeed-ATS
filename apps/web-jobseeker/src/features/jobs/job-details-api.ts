import { apiRequest } from '@/lib/api-client';
import type { PublicJobDetails } from './job-details-types';

export function getPublicJobDetails(jobId: string): Promise<PublicJobDetails> {
  return apiRequest<PublicJobDetails>(`/v1/jobs/${encodeURIComponent(jobId)}`, {
    cache: 'no-store',
  });
}
