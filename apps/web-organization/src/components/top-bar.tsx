'use client';

import Link from 'next/link';
import { Avatar, ProfileMenu } from '@iydeed/ui';
import type { OrganizationRole } from './sidebar-links';

interface TopBarProps {
  organizationName?: string;
  logoUrl?: string;
  userName?: string;
  avatarSrc?: string;
  role?: OrganizationRole;
}

export default function TopBar({
  organizationName,
  logoUrl,
  userName,
  avatarSrc,
  role = 'ORGANIZATION_ADMIN',
}: TopBarProps) {
  const displayOrganizationName = organizationName?.trim() || 'iydeed';
  const displayUserName = userName?.trim() || 'Account';
  const roleLabel = role === 'ORGANIZATION_ADMIN' ? 'Organization Admin' : 'Organization Member';

  const profileItems = [
    { label: 'My account', href: '/account' },
    { label: 'Sign out', href: '/sign-out' },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-bg-card px-6">
      <div className="flex items-center gap-3">
        <Avatar
          name={displayOrganizationName}
          src={logoUrl}
          alt={`${displayOrganizationName} logo`}
          size="md"
        />
        <span className="text-body font-semibold text-text-body">{displayOrganizationName}</span>
      </div>

      <div className="flex items-center gap-6">
        <button
          type="button"
          aria-label="Messages"
          className="flex h-10 w-10 items-center justify-center rounded-control text-text-secondary transition-colors hover:bg-bg-selected hover:text-text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="flex h-10 w-10 items-center justify-center rounded-control text-text-secondary transition-colors hover:bg-bg-selected hover:text-text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
        </button>

        <ProfileMenu
          name={displayUserName}
          avatarSrc={avatarSrc}
          items={profileItems}
          renderLink={({ href, children, onClick }) => (
            <Link href={href} onClick={onClick}>
              {children}
            </Link>
          )}
          footer={<span className="text-body text-text-secondary">{roleLabel}</span>}
        />
      </div>
    </header>
  );
}
