'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProfileMenu } from '@iydeed/ui';

export type TopBarProps = {
  signedIn?: boolean;
};

function isActivePath(pathname: string, href: string) {
  if (pathname === href) return true;
  return pathname.startsWith(`${href}/`);
}

export function TopBar({ signedIn = false }: TopBarProps) {
  const pathname = usePathname();

  const signedOutLinks = [
    { label: 'Find jobs', href: '/jobs' },
    { label: 'Companies', href: '/companies' },
  ];

  const signedInLinks = [
    { label: 'Find jobs', href: '/jobs' },
    { label: 'Saved jobs', href: '/saved-jobs' },
    { label: 'Companies', href: '/companies' },
    { label: 'My applications', href: '/applications' },
  ];

  const navigationLinks = signedIn ? signedInLinks : signedOutLinks;

  const profileItems = [
    { label: 'Profile', href: '/profile' },
    { label: 'Settings', href: '/settings' },
  ];

  return (
    <header className="flex h-16 items-center border-b border-border bg-bg-page px-8">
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

          <nav aria-label="Main navigation" className="flex items-center gap-6">
            {navigationLinks.map((item) => {
              const active = isActivePath(pathname, item.href);
              const exactMatch = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={exactMatch ? 'page' : undefined}
                  className={
                    active
                      ? 'border-b-2 border-primary-brand py-4 text-body font-bold text-text-body no-underline'
                      : 'border-b-2 border-transparent py-4 text-body font-medium text-text-body no-underline'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {signedIn ? (
          <div className="flex items-center gap-4">
            <span
              role="img"
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-control text-text-secondary"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </span>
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
          <nav aria-label="Account navigation" className="flex items-center gap-6">
            <Link href="/signin" className="text-body font-medium text-text-body no-underline">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-control text-body font-semibold text-primary-text no-underline"
            >
              Create account
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
