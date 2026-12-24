'use client';

import Link from 'next/link';
import { Button } from '@iydeed/ui';

export default function JobDetailsError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <section className="mx-auto w-full max-w-screen-md px-8 py-16" role="alert">
      <div className="rounded-card border border-danger-border bg-danger-bg p-8">
        <h1 className="text-section-heading text-danger-text">Job details unavailable</h1>
        <p className="mt-3 text-body text-danger-text">
          We could not load this job. Try again, or return to Find jobs.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Button type="button" onClick={retry}>
            Try again
          </Button>
          <Link
            href="/jobs"
            className="iy-button iy-button--outline inline-flex"
          >
            Back to Find jobs
          </Link>
        </div>
      </div>
    </section>
  );
}
