'use client';

import { Fragment, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEventHandler, ReactNode } from 'react';
import { Avatar } from './components/avatar';

export type ProfileMenuItem = {
  label: string;
  href: string;
};

type ProfileMenuLinkProps = {
  href: string;
  children: ReactNode;
  onClick: MouseEventHandler<HTMLAnchorElement>;
};

export type ProfileMenuProps = {
  name: string;
  subtitle?: string;
  avatarSrc?: string;
  avatarAlt?: string;
  items: ProfileMenuItem[];
  footer?: ReactNode;
  renderLink?: (props: ProfileMenuLinkProps) => ReactNode;
};

export function ProfileMenu({
  name,
  subtitle,
  avatarSrc,
  avatarAlt,
  items,
  footer,
  renderLink,
}: ProfileMenuProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div className="iy-profile-menu" ref={menuRef} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className="iy-profile-menu__trigger"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        <Avatar name={name} src={avatarSrc} alt={avatarAlt ?? ''} size="sm" />
        <span className="iy-profile-menu__trigger-text">
          <span className="iy-profile-menu__name">{name}</span>
          {subtitle && <span className="iy-profile-menu__subtitle">{subtitle}</span>}
        </span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="iy-profile-menu__panel" id={menuId}>
          <div className="iy-profile-menu__identity">
            <Avatar name={name} src={avatarSrc} alt={avatarAlt ?? ''} />
            <span className="iy-profile-menu__trigger-text">
              <strong>{name}</strong>
              {subtitle && <span className="iy-profile-menu__subtitle">{subtitle}</span>}
            </span>
          </div>
          <nav aria-label={`${name} profile menu`}>
            {items.map((item) => {
              const linkProps = {
                href: item.href,
                children: item.label,
                onClick: () => setOpen(false),
              };

              return (
                <Fragment key={`${item.href}-${item.label}`}>
                  {renderLink ? (
                    renderLink(linkProps)
                  ) : (
                    <a href={item.href} onClick={linkProps.onClick}>
                      {item.label}
                    </a>
                  )}
                </Fragment>
              );
            })}
          </nav>
          {footer && <div className="iy-profile-menu__footer">{footer}</div>}
        </div>
      )}
    </div>
  );
}
