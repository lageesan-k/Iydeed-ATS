import { Bookmark, BriefcaseBusiness, Building2, type LucideIcon } from 'lucide-react';

export type NavigationLink = { label: string; href: string; icon?: LucideIcon };

export const signedOutLinks: NavigationLink[] = [
  { label: 'Find Jobs', href: '/jobs' },
  { label: 'Companies', href: '/companies', icon: Building2 },
];

export const signedInLinks: NavigationLink[] = [
  { label: 'Find Jobs', href: '/jobs' },
  { label: 'Saved Jobs', href: '/saved-jobs', icon: Bookmark },
  { label: 'Companies', href: '/companies', icon: Building2 },
  { label: 'My Applications', href: '/applications', icon: BriefcaseBusiness },
];

// Find Jobs covers both the home page and the results page.
export function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/jobs') {
    return pathname === '/' || pathname === href || pathname.startsWith(`${href}/`);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
