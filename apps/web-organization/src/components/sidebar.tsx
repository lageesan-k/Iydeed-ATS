'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { adminLinks, memberLinks, type OrganizationRole } from './sidebar-links';

interface SidebarProps {
  role?: OrganizationRole;
  isJobTeamMember?: boolean;
}

export default function Sidebar({
  role = 'ORGANIZATION_ADMIN',
  isJobTeamMember = false,
}: SidebarProps) {
  const pathname = usePathname();

  const links =
    role === 'ORGANIZATION_ADMIN'
      ? isJobTeamMember
        ? [...adminLinks, ...memberLinks]
        : adminLinks
      : memberLinks;
  const uniqueLinks = Array.from(new Map(links.map((link) => [link.href, link])).values());

  return (
    <aside className="fixed bottom-0 left-0 top-16 w-64 overflow-y-auto border-r border-border bg-bg-card px-4 py-6">
      <nav aria-label="Organization navigation" className="flex flex-col gap-2">
        {uniqueLinks.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={`rounded-control px-6 py-3 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text ${
                isActive
                  ? 'bg-bg-selected text-primary-text'
                  : 'text-text-body hover:bg-bg-selected'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
