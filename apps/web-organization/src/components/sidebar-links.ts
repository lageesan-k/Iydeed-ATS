import type { LucideIcon } from 'lucide-react';
import {
  BriefcaseBusiness,
  Building2,
  Calendar,
  ChartColumn,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  House,
  List,
  MessageSquareText,
  ScrollText,
  Settings as SettingsIcon,
  SquareCheckBig,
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
      { label: 'Overview', href: '/workspace', icon: House },
      { label: 'My Tasks', href: '/my-tasks', icon: SquareCheckBig },
      { label: 'My Jobs', href: '/my-jobs', icon: Calendar },
      { label: 'Recent Activity', href: '/recent-activity', icon: Clock },
    ],
  },
  {
    title: 'Recruitment Activities',
    links: [
      { label: 'Application Screening', href: '/screening', icon: FileText },
      { label: 'Shortlist Review', href: '/shortlist', icon: List },
      { label: 'Interview Scheduling', href: '/interview-scheduling', icon: Calendar },
      { label: 'My Interviews', href: '/my-interviews', icon: Users },
      { label: 'Interview Feedback & Evaluation', href: '/feedback', icon: MessageSquareText },
      { label: 'Offers', href: '/offers', icon: ClipboardCheck },
      { label: 'Hiring & Onboarding', href: '/onboarding', icon: UsersRound },
      { label: 'Talent Pool', href: '/talent-pool', icon: Star },
    ],
  },
  {
    title: 'Organization',
    links: [{ label: 'Organization Profile', href: '/organization-profile', icon: Building2 }],
  },
  {
    title: 'Insights',
    links: [{ label: 'Analytics', href: '/analytics', icon: ChartColumn }],
  },
];
