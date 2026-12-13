'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { adminSections, memberSections, type OrganizationRole } from './sidebar-links';

interface SidebarProps {
  role: OrganizationRole;
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  // An Organization Admin never has a job role, so admins see only the admin links.
  const sections = role === 'ORGANIZATION_ADMIN' ? adminSections : memberSections;

  return (
    <aside className="fixed bottom-0 left-0 top-16 w-60 overflow-y-auto border-r border-border bg-bg-card px-3 py-5">
      <nav aria-label="Organization navigation" className="flex flex-col">
        {sections.map((section, index) => (
          <div
            key={section.title}
            className={index === 0 ? undefined : 'mt-4 border-t border-border pt-4'}
          >
            <p className="mb-2 px-3 text-caption font-medium uppercase tracking-wide text-text-helper">
              {section.title}
            </p>
            <ul className="flex flex-col gap-0.5">
              {section.links.map(({ label, href, icon: Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);

                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-control px-3 py-2 text-body transition-colors ${
                        isActive
                          ? 'bg-bg-section font-semibold text-text-body'
                          : 'text-text-secondary hover:bg-bg-section hover:text-text-body'
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
