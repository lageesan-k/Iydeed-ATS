import { Bookmark, BriefcaseBusiness, Building2, type LucideIcon } from 'lucide-react';

export type NavigationLink = { label: string; href: string; icon?: LucideIcon };

export const signedOutLinks: NavigationLink[] = [
  { label: 'Find Jobs', href: '/' },
  { label: 'Companies', href: '/companies', icon: Building2 },
];

export const signedInLinks: NavigationLink[] = [
  { label: 'Find Jobs', href: '/' },
  { label: 'Saved Jobs', href: '/saved-jobs', icon: Bookmark },
  { label: 'Companies', href: '/companies', icon: Building2 },
  { label: 'My Applications', href: '/applications', icon: BriefcaseBusiness },
];

// "/" is active only on the home page; other links also cover their sub-pages.
export function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
