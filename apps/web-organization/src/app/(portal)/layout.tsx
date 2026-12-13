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
      <Sidebar role={role} />
      <main className="ml-60 h-screen overflow-y-auto pt-16">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
