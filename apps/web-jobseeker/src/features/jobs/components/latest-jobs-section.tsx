import Link from 'next/link';
import { ArrowRight, BriefcaseBusiness } from 'lucide-react';
import { EmptyState } from '@iydeed/ui';
import { JobCard } from './job-card';
import type { JobCardData } from '../types';

type LatestJobsSectionProps = {
  jobs: readonly JobCardData[] | null;
  findJobsHref?: string;
};

export function LatestJobsSection({ jobs, findJobsHref }: LatestJobsSectionProps) {
  // Keep the API order; the current contract has no publication date to sort by.
  const latestJobs = jobs === null ? null : jobs.slice(0, 8);

  return (
    <section aria-labelledby="latest-jobs-heading">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 id="latest-jobs-heading" className="text-section-heading text-text-body">
          Latest jobs
        </h2>
        {findJobsHref ? (
          <Link
            href={findJobsHref}
            className="inline-flex items-center gap-2 rounded-control text-body font-semibold text-primary-text no-underline hover:underline"
          >
            View all jobs
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        ) : (
          <span className="text-small text-text-helper">Search all open jobs</span>
        )}
      </div>

      {latestJobs === null ? (
        <p
          className="rounded-card border border-border bg-bg-section p-6 text-body text-text-secondary"
          role="status"
        >
          Latest jobs will appear here when the public jobs API is connected.
        </p>
      ) : latestJobs.length === 0 ? (
        <EmptyState
          title="No open jobs right now."
          description="Check back soon for new opportunities."
          icon={<BriefcaseBusiness size={24} strokeWidth={1.75} />}
          action={
            findJobsHref ? (
              <Link
                href={findJobsHref}
                className="rounded-control font-semibold text-primary-text no-underline hover:underline"
              >
                View all jobs
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {latestJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </ul>
      )}
    </section>
  );
}
