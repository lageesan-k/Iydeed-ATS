import type { ReactNode } from 'react';
import TopBar from '@/components/top-bar';
import Sidebar from '@/components/sidebar';

interface PortalLayoutProps {
  children: ReactNode;
}

export default function PortalLayout({ children }: PortalLayoutProps) {
  const role = 'ORGANIZATION_ADMIN';
  const isJobTeamMember = false;

  return (
    <div className="relative h-screen overflow-hidden bg-bg-page">
      <TopBar role={role} />
      <Sidebar role={role} isJobTeamMember={isJobTeamMember} />
      <main className="ml-64 h-screen overflow-y-auto bg-bg-page pt-16">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
