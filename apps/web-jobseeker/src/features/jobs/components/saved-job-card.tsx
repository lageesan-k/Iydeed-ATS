import Link from 'next/link';
import { Avatar, Button, formatDate } from '@iydeed/ui';
import { BriefcaseBusiness, MapPin } from 'lucide-react';
import type { SavedJobListItem } from '../types';
import { getJobDetailsPath } from '../job-details-url';
import { SaveJobButton } from './save-job-button';

const employmentTypeLabels: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

const workModeLabels: Record<string, string> = {
  ON_SITE: 'On-site',
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
};

export function SavedJobCard({ job }: { job: SavedJobListItem }) {
  const jobDetails = [
    job.employmentType
      ? employmentTypeLabels[job.employmentType] ?? job.employmentType
      : null,
    job.workMode ? workModeLabels[job.workMode] ?? job.workMode : null,
  ].filter((value): value is string => value !== null);

  return (
    <li>
      <article className="flex items-start gap-5 rounded-card border border-border bg-bg-card p-6 shadow-card">
        <Link
          href={getJobDetailsPath(job.id)}
          className="flex min-w-0 flex-1 items-start gap-4 text-text-body no-underline"
        >
          <Avatar
            name={job.organization.displayName}
            alt={`${job.organization.displayName} logo`}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="break-words text-small text-text-secondary">
              {job.organization.displayName}
            </p>
            <h2 className="mt-1 break-words text-card-title font-semibold hover:text-primary-text">
              {job.title}
            </h2>
            {job.category && (
              <p className="mt-2 break-words text-small text-text-secondary">{job.category}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-small text-text-secondary">
              <span className="inline-flex items-center gap-2">
                <MapPin aria-hidden="true" size={16} strokeWidth={1.75} />
                {job.location || 'Location not provided'}
              </span>
              {jobDetails.length > 0 && (
                <span className="inline-flex items-center gap-2">
                  <BriefcaseBusiness aria-hidden="true" size={16} strokeWidth={1.75} />
                  {jobDetails.join(' · ')}
                </span>
              )}
            </div>
            <p className="mt-4 text-caption text-text-helper">
              Saved {formatDate(job.savedAt)}
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 flex-col items-end gap-3">
          <span className="rounded-control border border-border px-3 py-1 text-small font-medium text-text-body">
            {job.acceptingApplications ? 'Available' : 'Applications closed'}
          </span>
          <div className="flex items-center gap-2">
            {job.acceptingApplications && (
              <Button
                type="button"
                disabled
                aria-describedby={`apply-unavailable-${job.id}`}
                title="Application flow is not connected yet"
              >
                Apply
              </Button>
            )}
            <SaveJobButton jobId={job.id} jobTitle={job.title} />
          </div>
          {job.acceptingApplications && (
            <span id={`apply-unavailable-${job.id}`} className="sr-only">
              Application flow is not connected yet.
            </span>
          )}
        </div>
      </article>
    </li>
  );
}
