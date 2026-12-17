import { Suspense } from 'react';
import type { ReactNode } from 'react';
import TopBar from '@/components/top-bar';
import Sidebar from '@/components/sidebar';

interface PortalLayoutProps {
  children: ReactNode;
}

export default function PortalLayout({ children }: PortalLayoutProps) {
  // TODO US-031: replace with the signed-in user's role from GET /v1/auth/me
  // TODO US-031: if not signed in, redirect to /sign-in
  const role = 'ORGANIZATION_ADMIN';

  return (
    <div className="relative h-screen overflow-hidden bg-bg-page">
      <TopBar role={role} />
      <Suspense fallback={null}>
        <Sidebar role={role} />
      </Suspense>
      <main className="ml-0 h-screen overflow-y-auto pt-28 md:ml-60 md:pt-16">
        <div className="p-3 sm:p-4 md:p-6">{children}</div>
      </main>
    </div>
  );
}
