'use client';

import { useState } from 'react';

export type AvatarProps = {
  name: string;
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
}

export function Avatar({ name, src, alt, size = 'md' }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);
  const accessibleName = alt === undefined ? name : alt;
  const decorative = accessibleName.length === 0;
  return (
    <span
      className={`iy-avatar iy-avatar--${size}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : accessibleName}
      aria-hidden={decorative || undefined}
      title={name}
    >
      {showImage ? (
        <img src={src ?? ''} alt="" aria-hidden="true" onError={() => setFailedSrc(src ?? null)} />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}
