import type { ReactNode } from 'react';
import { ErrorPageShell } from './error-page-shell';

export type AccessDeniedPageProps = {
  homeHref: string;
  returnLabel?: string;
  title?: string;
  description?: ReactNode;
};

export function AccessDeniedPage({
  homeHref,
  returnLabel = 'Back to home',
  title = 'Access denied',
  description = "Your role doesn't have permission to view this page.",
}: AccessDeniedPageProps) {
  return (
    <ErrorPageShell
      code="403"
      title={title}
      description={description}
      actions={
        <a className="iy-button iy-button--primary" href={homeHref}>
          {returnLabel}
        </a>
      }
    />
  );
}
