import { ArrowLeft, ArrowRight, BriefcaseBusiness } from 'lucide-react';
import { Button, EmptyState } from '@iydeed/ui';
import type { JobCardData } from '../types';
import { JOBS_PER_PAGE } from '../search-url';
import { JobCard } from './job-card';

export type SearchResultsState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'error'; message: string }
  | {
      status: 'success';
      jobs: readonly JobCardData[];
      totalCount: number;
      page: number;
      pageSize: number;
    };

type SearchResultsProps = {
  results: SearchResultsState;
  page: number;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
};

export function SearchResults({ results, page, onPageChange, onClearFilters }: SearchResultsProps) {
  const totalCount = results.status === 'success' ? results.totalCount : null;
  const displayedPage = results.status === 'success' ? results.page : page;
  const pageSize = results.status === 'success' ? results.pageSize : JOBS_PER_PAGE;
  const totalPages = totalCount === null ? null : Math.max(1, Math.ceil(totalCount / pageSize));
  const firstResult = totalCount ? (displayedPage - 1) * pageSize + 1 : 0;
  const lastResult = totalCount ? Math.min(displayedPage * pageSize, totalCount) : 0;

  return (
    <section aria-labelledby="job-results-heading">
      <div className="mb-4 flex items-center justify-between gap-6">
        <div>
          <h2 id="job-results-heading" className="text-section-heading text-text-body">
            Job results
          </h2>
          {results.status === 'success' ? (
            <p className="mt-1 text-small text-text-secondary">
              {firstResult}–{lastResult} of {totalCount} {totalCount === 1 ? 'job' : 'jobs'}
            </p>
          ) : results.status === 'error' ? (
            <p className="mt-1 text-small text-danger-text">Results could not be loaded.</p>
          ) : results.status === 'unavailable' ? (
            <p className="mt-1 text-small text-text-secondary">
              Newest sorting is unavailable until publication dates are available.
            </p>
          ) : (
            <p className="mt-1 text-small text-text-secondary">Loading results…</p>
          )}
        </div>
      </div>

      {results.status === 'loading' ? (
        <p
          className="rounded-card border border-border bg-bg-section p-6 text-body text-text-secondary"
          role="status"
        >
          Loading matching jobs…
        </p>
      ) : results.status === 'unavailable' ? (
        <p
          className="rounded-card border border-border bg-bg-section p-6 text-body text-text-secondary"
          role="status"
        >
          Choose “Deadline soonest” to search while newest sorting is unavailable.
        </p>
      ) : results.status === 'error' ? (
        <p
          className="rounded-card border border-danger-border bg-danger-bg p-6 text-body text-danger-text"
          role="alert"
        >
          {results.message}
        </p>
      ) : results.totalCount === 0 ? (
        <EmptyState
          title="No jobs match your search"
          description="Try changing your keyword or clearing the filters."
          icon={<BriefcaseBusiness size={24} strokeWidth={1.75} />}
          action={
            <Button type="button" variant="outline" onClick={onClearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : results.jobs.length === 0 ? (
        <p className="rounded-card border border-border bg-bg-section p-6 text-body text-text-secondary">
          No jobs are available on this page. Try another page.
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-4">
          {results.jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </ul>
      )}

      <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Job results pages">
        <Button
          type="button"
          variant="outline"
          disabled={displayedPage <= 1}
          onClick={() => onPageChange(displayedPage - 1)}
        >
          <span className="inline-flex items-center gap-2">
            <ArrowLeft aria-hidden="true" size={16} />
            Previous
          </span>
        </Button>
        <span className="text-small text-text-secondary">
          Page {displayedPage}
          {totalPages === null ? '' : ` of ${totalPages}`}
        </span>
        <Button
          type="button"
          variant="outline"
          disabled={totalPages === null || displayedPage >= totalPages}
          onClick={() => onPageChange(displayedPage + 1)}
        >
          <span className="inline-flex items-center gap-2">
            Next
            <ArrowRight aria-hidden="true" size={16} />
          </span>
        </Button>
      </nav>
    </section>
  );
}
