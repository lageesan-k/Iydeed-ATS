import { Suspense } from 'react';
import { JobWizardView } from '@/features/jobs/views/job-wizard-view';

type EditJobPageProps = {
  params: Promise<{ jobId: string }>;
};

async function EditJobContent({ params }: EditJobPageProps) {
  const { jobId } = await params;
  return <JobWizardView jobId={jobId} />;
}

export default function EditJobPage({ params }: EditJobPageProps) {
  return (
    <Suspense fallback={null}>
      <EditJobContent params={params} />
    </Suspense>
  );
}
