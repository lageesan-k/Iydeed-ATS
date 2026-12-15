import { Suspense } from 'react';
import { VerifyEmailView } from '@/features/auth/views/verify-email-view';

type VerifyEmailPageProps = {
  searchParams: Promise<{ email?: string }>;
};

async function VerifyEmailContent({ searchParams }: VerifyEmailPageProps) {
  const { email = '' } = await searchParams;

  return <VerifyEmailView email={email} />;
}

export default function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-bg-page" />}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}
