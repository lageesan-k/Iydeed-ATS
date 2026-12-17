import { Suspense } from 'react';
import { ApplicationSettingsView } from '@/features/jobs/views/application-settings-view';

type ApplicationSettingsPageProps = {
  params: Promise<{ jobId: string }>;
};

async function ApplicationSettingsContent({ params }: ApplicationSettingsPageProps) {
  const { jobId } = await params;
  return <ApplicationSettingsView jobId={jobId} />;
}

export default function ApplicationSettingsPage({ params }: ApplicationSettingsPageProps) {
  return (
    <Suspense fallback={null}>
      <ApplicationSettingsContent params={params} />
    </Suspense>
  );
}
