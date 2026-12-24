'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button, LoadingState } from '@iydeed/ui';
import { SavedJobCard } from '../components/saved-job-card';
import { useSavedJobs } from '../saved-jobs-context';

// TODO US-014: Connect this page to the authenticated saved-jobs API.
export function SavedJobsView() {
  const {
    authState,
    loadState,
    savedJobs,
    needsRefresh,
    refreshSavedJobs,
  } = useSavedJobs();

  useEffect(() => {
    if (authState === 'signedIn' && needsRefresh) void refreshSavedJobs();
  }, [authState, needsRefresh, refreshSavedJobs]);

  if (authState === 'signedOut') {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-8 py-12">
        <h1 className="text-page-heading text-text-body">Saved jobs</h1>
        <p className="mt-4 rounded-card border border-border bg-bg-card p-6 text-body text-text-secondary">
          Sign in to view your saved jobs.
        </p>
      </section>
    );
  }

  if (authState === 'unavailable' || loadState === 'unavailable') {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-8 py-12">
        <h1 className="text-page-heading text-text-body">Saved jobs</h1>
        <p className="mt-4 rounded-card border border-border bg-bg-card p-6 text-body text-text-secondary">
          Saved jobs are unavailable until sign-in and saved-job access are connected.
        </p>
      </section>
    );
  }

  if (loadState === 'loading') {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-8 py-12" aria-busy="true">
        <h1 className="text-page-heading text-text-body">Saved jobs</h1>
        <div className="mt-6">
          <LoadingState label="Loading saved jobs…" />
        </div>
      </section>
    );
  }

  if (loadState === 'error') {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-8 py-12">
        <h1 className="text-page-heading text-text-body">Saved jobs</h1>
        <div
          className="mt-6 rounded-card border border-border bg-bg-card p-6"
          role="alert"
        >
          <p className="text-body text-text-secondary">
            Saved jobs could not be loaded. Your list has not been changed.
          </p>
          <Button className="mt-4" type="button" onClick={() => void refreshSavedJobs()}>
            Try again
          </Button>
        </div>
      </section>
    );
  }

  if (savedJobs.length === 0) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-8 py-12">
        <header className="flex items-end justify-between gap-6">
          <h1 className="text-page-heading text-text-body">Saved jobs</h1>
          <p className="text-body text-text-secondary">0 jobs</p>
        </header>
        <div className="mt-6 rounded-card border border-border bg-bg-card p-8">
          <h2 className="text-section-heading text-text-body">No saved jobs yet</h2>
          <p className="mt-2 text-body text-text-secondary">
            Save jobs you’re interested in to find them here.
          </p>
          <Link href="/jobs" className="iy-button iy-button--primary mt-5 inline-flex">
            Find jobs
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-8 py-12">
      <header className="flex items-end justify-between gap-6">
        <h1 className="text-page-heading text-text-body">Saved jobs</h1>
        <p className="text-body text-text-secondary">
          {savedJobs.length} {savedJobs.length === 1 ? 'job' : 'jobs'}
        </p>
      </header>
      <p className="mt-4 text-small text-text-secondary">
        Application actions are not connected yet.
      </p>
      <ul className="mt-6 flex flex-col gap-4">
        {savedJobs.map((job) => (
          <SavedJobCard key={job.id} job={job} />
        ))}
      </ul>
    </section>
  );
}
