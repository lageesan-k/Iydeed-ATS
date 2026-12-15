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
    <aside className="fixed inset-x-0 top-16 z-40 h-12 overflow-x-auto border-b border-border bg-bg-card px-2 py-1 md:bottom-0 md:left-0 md:right-auto md:top-16 md:h-auto md:w-60 md:overflow-x-hidden md:overflow-y-auto md:border-b-0 md:border-r md:px-3 md:py-5">
      <nav
        aria-label="Organization navigation"
        className="flex h-full flex-row items-center gap-2 md:flex-col md:items-stretch md:gap-0"
      >
        {sections.map((section, index) => (
          <div
            key={section.title}
            className={
              index === 0
                ? 'flex h-full shrink-0 items-center md:block md:h-auto'
                : 'flex h-full shrink-0 items-center border-l border-border pl-2 md:mt-4 md:block md:h-auto md:border-l-0 md:border-t md:pl-0 md:pt-4'
            }
          >
            <p className="hidden text-caption font-medium uppercase tracking-wide text-text-helper md:mb-2 md:block md:px-3">
              {section.title}
            </p>
            <ul className="flex h-full items-center gap-1 md:h-auto md:flex-col md:items-stretch md:gap-0.5">
              {section.links.map(({ label, href, icon: Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);

                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 whitespace-nowrap rounded-control px-2 py-1.5 text-small transition-colors md:gap-3 md:px-3 md:py-2 md:text-body ${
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
