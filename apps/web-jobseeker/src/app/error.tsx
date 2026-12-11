'use client';

import { useEffect, useRef, useTransition } from 'react';
import { ErrorPage } from '@iydeed/ui';

type AppErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorBoundary({ reset }: AppErrorProps) {
  const [retrying, startTransition] = useTransition();
  const retryRequested = useRef(false);

  useEffect(() => {
    if (!retrying) retryRequested.current = false;
  }, [retrying]);

  const retry = () => {
    if (retryRequested.current || retrying) return;
    retryRequested.current = true;
    startTransition(() => reset());
  };

  return (
    <ErrorPage homeHref="/" returnLabel="Back to Find jobs" retrying={retrying} onRetry={retry} />
  );
}
