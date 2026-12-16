'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Bell, MessageSquare } from 'lucide-react';
import { Avatar, ProfileMenu } from '@iydeed/ui';
import type { OrganizationRole } from './sidebar-links';

// TODO US-031: organizationName, logoUrl, userName, avatarSrc and role come from GET /v1/auth/me
interface TopBarProps {
  organizationName?: string;
  logoUrl?: string;
  userName?: string;
  avatarSrc?: string;
  role: OrganizationRole;
}

const iconButtonClass =
  'flex h-10 w-10 items-center justify-center rounded-control text-text-secondary transition-colors hover:bg-bg-section hover:text-text-body';

export default function TopBar({
  organizationName,
  logoUrl,
  userName,
  avatarSrc,
  role,
}: TopBarProps) {
  const displayOrganizationName = organizationName?.trim() || 'Organization';
  const displayUserName = userName?.trim() || 'Account';
  const roleLabel = role === 'ORGANIZATION_ADMIN' ? 'Organization Admin' : 'Organization Member';

  const profileItems = [
    { label: 'My account', href: '/account' },
    // TODO US-031: Sign out is an action (end the session), not a page
    { label: 'Sign out', href: '/sign-out' },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-bg-card px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <Link href="/" aria-label="iydeed home" className="flex items-center rounded-control">
          <Image src="/iydeed-logo.svg" alt="iydeed" width={92} height={24} priority />
        </Link>
        <span className="h-6 w-px bg-border" aria-hidden="true" />
        <span className="hidden text-body text-text-secondary md:inline">
          Organization Workspace
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-1 sm:gap-2 md:gap-4">
        <div className="flex min-w-0 items-center gap-1 rounded-control border border-border px-2 py-1.5 sm:gap-2 sm:px-3">
          <Avatar
            name={displayOrganizationName}
            src={logoUrl}
            alt={`${displayOrganizationName} logo`}
            size="sm"
          />
          <span className="hidden max-w-36 truncate text-body font-semibold text-text-body sm:block">
            {displayOrganizationName}
          </span>
        </div>

        {/* TODO US-123: the messages icon opens my conversations */}
        <button type="button" aria-label="Messages" className={`${iconButtonClass} hidden md:flex`}>
          <MessageSquare size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>

        {/* TODO US-108: the bell opens the notification list. Unread dot: a small bg-primary-brand dot
            on top of Bell, shown only when there are unread notifications (not the BellDot icon). */}
        <button
          type="button"
          aria-label="Notifications"
          className={`${iconButtonClass} hidden md:flex`}
        >
          <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <ProfileMenu
          name={displayUserName}
          subtitle={roleLabel}
          avatarSrc={avatarSrc}
          items={profileItems}
          renderLink={({ href, children, onClick }) => (
            <Link href={href} onClick={onClick}>
              {children}
            </Link>
          )}
        />
      </div>
    </header>
  );
}
