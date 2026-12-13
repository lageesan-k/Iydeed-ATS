import type { LucideIcon } from 'lucide-react';
import {
  BriefcaseBusiness,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  CreditCard,
  House,
  LayoutGrid,
  ListChecks,
  ScrollText,
  Settings as SettingsIcon,
  Star,
  Users,
  UsersRound,
} from 'lucide-react';

export type OrganizationRole = 'ORGANIZATION_ADMIN' | 'ORGANIZATION_MEMBER';

export interface SidebarLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface SidebarSection {
  title: string;
  links: SidebarLink[];
}

export const adminSections: SidebarSection[] = [
  {
    title: 'Workspace',
    links: [
      { label: 'Overview', href: '/overview', icon: House },
      { label: 'Hiring requests', href: '/hiring-requests', icon: ClipboardList },
      { label: 'Jobs', href: '/jobs', icon: BriefcaseBusiness },
      { label: 'Applicants', href: '/applicants', icon: Users },
      { label: 'Talent pool', href: '/talent-pool', icon: Star },
    ],
  },
  {
    title: 'Organization',
    links: [{ label: 'Team', href: '/team', icon: UsersRound }],
  },
  {
    title: 'Insights',
    links: [{ label: 'Analytics', href: '/analytics', icon: ChartColumn }],
  },
  {
    title: 'Billing',
    links: [{ label: 'Subscription & Billing', href: '/subscription', icon: CreditCard }],
  },
  {
    title: 'System',
    links: [
      { label: 'Audit logs', href: '/audit-logs', icon: ScrollText },
      { label: 'Settings', href: '/settings', icon: SettingsIcon },
    ],
  },
];

export const memberSections: SidebarSection[] = [
  {
    title: 'Workspace',
    links: [
      { label: 'Workspace', href: '/workspace', icon: LayoutGrid },
      { label: 'My jobs', href: '/my-jobs', icon: BriefcaseBusiness },
      { label: 'My interviews', href: '/my-interviews', icon: CalendarDays },
      { label: 'My tasks', href: '/my-tasks', icon: ListChecks },
      { label: 'Talent pool', href: '/talent-pool', icon: Star },
    ],
  },
  {
    title: 'Insights',
    links: [{ label: 'Analytics', href: '/analytics', icon: ChartColumn }],
  },
];
