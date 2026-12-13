export interface SidebarLink {
  label: string;
  href: string;
}

export type OrganizationRole = 'ORGANIZATION_ADMIN' | 'ORGANIZATION_MEMBER';

export const adminLinks: SidebarLink[] = [
  { label: 'Overview', href: '/overview' },
  { label: 'Hiring requests', href: '/hiring-requests' },
  { label: 'Jobs', href: '/jobs' },
  { label: 'Applicants', href: '/applicants' },
  { label: 'Talent pool', href: '/talent-pool' },
  { label: 'Analytics', href: '/analytics' },
  { label: 'Team', href: '/team' },
  { label: 'Audit logs', href: '/audit-logs' },
  { label: 'Subscription & Billing', href: '/billing' },
  { label: 'Settings', href: '/settings' },
];

export const memberLinks: SidebarLink[] = [
  { label: 'Workspace', href: '/workspace' },
  { label: 'My jobs', href: '/my-jobs' },
  { label: 'My interviews', href: '/my-interviews' },
  { label: 'My tasks', href: '/my-tasks' },
  { label: 'Talent pool', href: '/talent-pool' },
  { label: 'Analytics', href: '/analytics' },
];
