'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { isActivePath, type NavigationLink } from './navigation-links';

type MobileMenuProps = {
  links: NavigationLink[];
  pathname: string;
};

// Below the md breakpoint the main links move into this menu.
export function MobileMenu({ links, pathname }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-controls="mobile-menu"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="flex h-10 w-10 items-center justify-center rounded-control text-text-body hover:bg-bg-section"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
      </button>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main navigation"
          className="absolute inset-x-0 top-16 z-40 flex flex-col border-b border-border bg-bg-page px-4 py-2 shadow-menu"
        >
          {links.map(({ label, href, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-control px-3 py-3 text-body text-text-body no-underline ${
                  active ? 'bg-bg-section font-semibold' : 'font-medium'
                }`}
                onClick={() => setOpen(false)}
              >
                {Icon && <Icon aria-hidden="true" size={18} strokeWidth={1.75} />}
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
