import type { ReactNode } from 'react';
import { ErrorPageShell } from './error-page-shell';

export type NotFoundPageProps = {
  homeHref: string;
  returnLabel?: string;
  title?: string;
  description?: ReactNode;
};

export function NotFoundPage({
  homeHref,
  returnLabel = 'Back to home',
  title = 'Page not found',
  description = 'This page may have moved, or the address may be incorrect.',
}: NotFoundPageProps) {
  return (
    <ErrorPageShell
      code="404"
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
