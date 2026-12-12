import type { ReactNode } from 'react';

export type LoadingStateProps = {
  label?: string;
  children?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
};

export function LoadingState({ label = 'Loading', children, size = 'md' }: LoadingStateProps) {
  return (
    <div className="iy-loading-state" role="status" aria-live="polite">
      <span className={`iy-spinner iy-spinner--${size}`} aria-hidden="true" />
      <span>{children ?? label}</span>
    </div>
  );
}
