'use client';

import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell } from 'lucide-react';
import { ProfileMenu } from '@iydeed/ui';
import { MobileMenu } from './mobile-menu';
import { isActivePath, signedInLinks, signedOutLinks } from './navigation-links';

export type TopBarProps = {
  signedIn?: boolean;
};

const profileItems = [
  { label: 'Profile', href: '/profile' },
  { label: 'Settings', href: '/settings' },
  // TODO US-031: Sign out is an action (ends the session), not a page
  { label: 'Sign out', href: '/sign-out' },
];

function NavigationMenus({ links }: { links: typeof signedOutLinks }) {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-6">
      <MobileMenu links={links} pathname={pathname} />
      <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
        {links.map((link) => {
          const active = isActivePath(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={`border-b-2 py-4 text-body text-text-body no-underline ${
                active ? 'border-primary-brand font-bold' : 'border-transparent font-medium'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function NavigationFallback({ links }: { links: typeof signedOutLinks }) {
  return (
    <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="border-b-2 border-transparent py-4 text-body text-text-body no-underline"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function TopBar({ signedIn = false }: TopBarProps) {
  const links = signedIn ? signedInLinks : signedOutLinks;

  return (
    <header className="flex h-16 items-center border-b border-border bg-bg-page px-4 sm:px-8">
      <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Link href="/" aria-label="iydeed home" className="flex items-center rounded-control">
            <Image
              src="/iydeed-logo.svg"
              alt="iydeed"
              width={195}
              height={79}
              className="h-10 w-auto"
              priority
            />
          </Link>
          <Suspense fallback={<NavigationFallback links={links} />}>
            <NavigationMenus links={links} />
          </Suspense>
        </div>

        {signedIn ? (
          <div className="flex items-center gap-2 sm:gap-4">
            {/* TODO US-108: the bell opens the notification list */}
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-control text-text-secondary transition-colors hover:bg-bg-section hover:text-text-body"
            >
              <Bell aria-hidden="true" size={20} strokeWidth={1.75} />
            </button>
            {/* TODO US-031: the name and photo come from GET /v1/auth/me */}
            <ProfileMenu
              name="Job seeker"
              items={profileItems}
              avatarAlt=""
              renderLink={({ href, children, onClick }) => (
                <Link href={href} onClick={onClick}>
                  {children}
                </Link>
              )}
            />
          </div>
        ) : (
          <nav aria-label="Account" className="flex items-center gap-4 sm:gap-6">
            <Link href="/sign-in" className="text-body font-medium text-text-body no-underline">
              Sign in
            </Link>
            <Link
              href="/create-account"
              className="text-body font-semibold text-primary-text no-underline"
            >
              Create account
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
