import type { ReactNode } from 'react';
import { Button } from '../components/button';
import { ErrorPageShell } from './error-page-shell';

export type ErrorPageProps = {
  homeHref: string;
  returnLabel?: string;
  title?: string;
  description?: ReactNode;
  retryLabel?: string;
  retryingLabel?: string;
  retrying?: boolean;
  onRetry: () => void;
};

export function ErrorPage({
  homeHref,
  returnLabel = 'Back to home',
  title = 'We couldn’t load this page',
  description = 'Try again, or return to a working page.',
  retryLabel = 'Try again',
  retryingLabel = 'Retrying…',
  retrying = false,
  onRetry,
}: ErrorPageProps) {
  return (
    <ErrorPageShell
      title={title}
      description={description}
      actions={
        <>
          <Button type="button" loading={retrying} loadingLabel={retryingLabel} onClick={onRetry}>
            {retryLabel}
          </Button>
          <a className="iy-button iy-button--outline" href={homeHref}>
            {returnLabel}
          </a>
        </>
      }
    />
  );
}
