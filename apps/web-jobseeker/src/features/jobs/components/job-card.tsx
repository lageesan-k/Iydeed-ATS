import Link from 'next/link';
import { Avatar } from '@iydeed/ui';
import { BriefcaseBusiness, MapPin } from 'lucide-react';
import type { EmploymentType, JobCardData, WorkMode } from '../types';
import { getJobDetailsPath } from '../job-details-url';
import { SaveJobButton } from './save-job-button';

const employmentTypeLabels: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

const workModeLabels: Record<WorkMode, string> = {
  ON_SITE: 'On-site',
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
};

export function JobCard({ job }: { job: JobCardData }) {
  return (
    <li>
      <article className="flex h-full gap-3 rounded-card border border-border bg-bg-card p-5 text-text-body shadow-card transition-colors hover:border-primary-brand sm:p-6">
        <Link
          href={getJobDetailsPath(job.id)}
          className="group flex min-w-0 flex-1 flex-col gap-5 text-text-body no-underline"
        >
          <div className="flex items-start gap-4">
            <Avatar
              name={job.organization.displayName}
              alt={`${job.organization.displayName} logo`}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="break-words text-small text-text-secondary">
                {job.organization.displayName}
              </p>
              <h3 className="mt-1 break-words text-card-title font-semibold group-hover:text-primary-text">
                {job.title}
              </h3>
              <p className="mt-2 break-words text-small text-text-secondary">
                {job.category ?? 'Category not provided'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-3 border-t border-border pt-4 text-small text-text-secondary">
            <span className="inline-flex items-center gap-2">
              <MapPin aria-hidden="true" size={16} strokeWidth={1.75} />
              <span>{job.location}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <BriefcaseBusiness aria-hidden="true" size={16} strokeWidth={1.75} />
              <span>
                {job.employmentType
                  ? employmentTypeLabels[job.employmentType]
                  : 'Employment type not provided'}
                {' · '}
                {job.workMode ? workModeLabels[job.workMode] : 'Work mode not provided'}
              </span>
            </span>
          </div>
        </Link>
        <SaveJobButton jobId={job.id} jobTitle={job.title} />
      </article>
    </li>
  );
}
