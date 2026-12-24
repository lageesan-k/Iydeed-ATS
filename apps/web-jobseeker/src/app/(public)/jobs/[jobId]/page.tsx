import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api-client';
import { getPublicJobDetails } from '@/features/jobs/job-details-api';
import type { PublicJobDetails } from '@/features/jobs/job-details-types';
import { JobDetailsView } from '@/features/jobs/views/job-details-view';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  if (!UUID_PATTERN.test(jobId)) notFound();

  let job: PublicJobDetails;
  try {
    job = await getPublicJobDetails(jobId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return <JobDetailsView job={job} />;
}
