'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Avatar } from './components/avatar';

export type ProfileMenuItem = {
  label: string;
  href: string;
};

export type ProfileMenuProps = {
  name: string;
  avatarSrc?: string;
  avatarAlt?: string;
  items: ProfileMenuItem[];
  footer?: ReactNode;
};

export function ProfileMenu({ name, avatarSrc, avatarAlt, items, footer }: ProfileMenuProps) {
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
        <span>{name}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="iy-profile-menu__panel" id={menuId}>
          <div className="iy-profile-menu__identity">
            <Avatar name={name} src={avatarSrc} alt={avatarAlt ?? ''} />
            <strong>{name}</strong>
          </div>
          <nav aria-label={`${name} profile menu`}>
            {items.map((item) => (
              <a href={item.href} key={`${item.href}-${item.label}`} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            ))}
          </nav>
          {footer && <div className="iy-profile-menu__footer">{footer}</div>}
        </div>
      )}
    </div>
  );
}
