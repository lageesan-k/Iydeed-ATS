import { Suspense } from 'react';
import { JobWizardView } from '@/features/jobs/views/job-wizard-view';

type ContinueJobPageProps = {
  params: Promise<{ jobId: string }>;
};

// Reading params is dynamic, so it waits inside Suspense (cacheComponents is on).
async function ContinueJobContent({ params }: ContinueJobPageProps) {
  const { jobId } = await params;
  return <JobWizardView jobId={jobId} />;
}

export default function ContinueJobPage({ params }: ContinueJobPageProps) {
  return (
    <Suspense fallback={null}>
      <ContinueJobContent params={params} />
    </Suspense>
  );
}
