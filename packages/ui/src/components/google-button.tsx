'use client';

import { useId } from 'react';
import { Button } from './button';

export type GoogleButtonProps = {
  disabled?: boolean;
  className?: string;
};

export function GoogleButton({ disabled = true, className = '' }: GoogleButtonProps) {
  const tooltipId = useId();

  const button = (
    <Button className={`w-full ${className}`} disabled={disabled} type="button" variant="outline">
      <span aria-hidden="true" className="font-bold">
        G
      </span>
      Continue with Google
    </Button>
  );

  if (!disabled) {
    return button;
  }

  return (
    <span aria-describedby={tooltipId} className="group relative inline-flex w-full" tabIndex={0}>
      {button}
      <span
        className="absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-control border border-border bg-bg-card px-3 py-2 text-caption text-text-body shadow-card group-hover:block group-focus:block"
        id={tooltipId}
        role="tooltip"
      >
        Coming soon
      </span>
    </span>
  );
}
