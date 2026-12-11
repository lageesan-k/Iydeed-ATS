'use client';

import { ErrorPage } from '@iydeed/ui';

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorPage homeHref="/" returnLabel="Back to Find jobs" onRetry={retry} />;
}
