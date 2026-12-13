'use client';

import { ErrorPage } from '@iydeed/ui';

// TODO US-031: label is "Back to Workspace" for Organization Members
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorPage homeHref="/" returnLabel="Back to Overview" onRetry={retry} />;
}
