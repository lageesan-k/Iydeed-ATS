import Link from 'next/link';
import { Avatar, formatDate } from '@iydeed/ui';
import { BriefcaseBusiness, Building2, MapPin } from 'lucide-react';
import { JobDetailsActions } from '../components/job-details-actions';
import type { PublicJobDetails } from '../job-details-types';
import { getSafeExternalUrl } from '../job-details-url';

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

function countryName(countryCode: string): string {
  return new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) ?? countryCode;
}

function organizationLocation(job: PublicJobDetails): string {
  const { city, province, countryCode } = job.organization.location;
  return [city, province, countryName(countryCode)].filter(Boolean).join(', ');
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('en').format(amount);
}

function salaryLabel(job: PublicJobDetails): string | null {
  if (!job.salary) return null;
  const { minimum, maximum } = job.salary;
  if (minimum !== null && maximum !== null) {
    return `${formatAmount(minimum)} – ${formatAmount(maximum)}`;
  }
  if (minimum !== null) return `From ${formatAmount(minimum)}`;
  if (maximum !== null) return `Up to ${formatAmount(maximum)}`;
  return null;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-border py-3 last:border-b-0">
      <dt className="text-small text-text-secondary">{label}</dt>
      <dd className="text-right text-small font-medium text-text-body">{value}</dd>
    </div>
  );
}

function ContentList({ items }: { items: readonly string[] }) {
  return items.length > 0 ? (
    <ul className="list-disc space-y-2 pl-5 text-body text-text-secondary">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ul>
  ) : (
    <p className="text-body text-text-helper">Not provided.</p>
  );
}

function confirmation(value: boolean | null): string {
  if (value === null) return 'Not provided';
  return value ? 'Yes' : 'No';
}

function documentRequirement(value: string[] | null): string {
  if (value === null) return 'Not provided';
  return value.length > 0 ? value.join(', ') : 'None';
}

export function JobDetailsView({ job }: { job: PublicJobDetails }) {
  const websiteUrl = getSafeExternalUrl(job.organization.websiteUrl);
  const jobSalary = salaryLabel(job);
  const location = organizationLocation(job);

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-8 py-8" aria-labelledby="job-title">
      <Link
        href="/jobs"
        className="inline-flex items-center rounded-control text-small font-medium text-primary-text no-underline hover:underline"
      >
        Back to Find jobs
      </Link>

      {!job.acceptingApplications && (
        <aside
          className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-bg-section p-5"
          aria-label="Position closed"
          role="status"
        >
          <p className="font-semibold text-text-body">
            This position is no longer accepting applications.
          </p>
          <Link
            href="/jobs"
            className="inline-flex min-h-11 items-center rounded-control border border-border-strong bg-bg-card px-4 py-2 text-small font-semibold text-text-body underline"
          >
            Browse other jobs
          </Link>
        </aside>
      )}

      <header className="mt-5 rounded-card border border-border bg-bg-card p-6 shadow-card">
        <div className="flex items-start justify-between gap-8">
          <div className="flex min-w-0 items-start gap-5">
            <Avatar
              name={job.organization.displayName}
              src={job.organization.logoUrl ?? undefined}
              alt={`${job.organization.displayName} logo`}
              size="lg"
            />
            <div className="min-w-0">
              <p className="break-words text-body text-text-secondary">
                {job.organization.displayName}
              </p>
              <h1 id="job-title" className="mt-2 break-words text-page-heading text-text-body">
                {job.title}
              </h1>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-small text-text-secondary">
                <span className="inline-flex items-center gap-2">
                  <MapPin aria-hidden="true" size={16} />
                  {job.location || 'Job location not provided'}
                </span>
                <span className="inline-flex items-center gap-2">
                  <BriefcaseBusiness aria-hidden="true" size={16} />
                  {job.employmentType
                    ? (employmentTypeLabels[job.employmentType] ?? job.employmentType)
                    : 'Employment type not provided'}
                </span>
                <span>
                  {job.workMode
                    ? (workModeLabels[job.workMode] ?? job.workMode)
                    : 'Work mode not provided'}
                </span>
              </div>
            </div>
          </div>
          <JobDetailsActions
            jobId={job.id}
            jobTitle={job.title}
            acceptingApplications={job.acceptingApplications}
          />
        </div>
      </header>

      <div className="mt-6 grid grid-cols-3 items-start gap-6">
        <div className="col-span-2 flex flex-col gap-6">
          <section
            className="rounded-card border border-border bg-bg-card p-6"
            aria-labelledby="description-heading"
          >
            <h2 id="description-heading" className="text-section-heading text-text-body">
              Description
            </h2>
            <div className="mt-5">
              <h3 className="text-card-title font-semibold text-text-body">Summary</h3>
              <p className="mt-2 whitespace-pre-line text-body text-text-secondary">
                {job.summary || 'Not provided.'}
              </p>
            </div>
            <div className="mt-6">
              <h3 className="text-card-title font-semibold text-text-body">Responsibilities</h3>
              <div className="mt-2">
                <ContentList items={job.responsibilities} />
              </div>
            </div>
            <div className="mt-6">
              <h3 className="text-card-title font-semibold text-text-body">
                Required qualifications
              </h3>
              <div className="mt-2">
                <ContentList items={job.requiredQualifications} />
              </div>
            </div>
            <div className="mt-6">
              <h3 className="text-card-title font-semibold text-text-body">Required skills</h3>
              <p className="mt-2 text-body text-text-helper">
                {job.requiredSkills ?? 'Not provided.'}
              </p>
            </div>
            <div className="mt-6">
              <h3 className="text-card-title font-semibold text-text-body">Experience</h3>
              <p className="mt-2 text-body text-text-secondary">
                {job.requiredExperience ?? 'Not provided.'}
              </p>
            </div>
            {job.preferredQualifications.length > 0 && (
              <div className="mt-6">
                <h3 className="text-card-title font-semibold text-text-body">
                  Preferred qualifications
                </h3>
                <div className="mt-2">
                  <ContentList items={job.preferredQualifications} />
                </div>
              </div>
            )}
          </section>

          <section
            className="rounded-card border border-border bg-bg-card p-6"
            aria-labelledby="application-requirements-heading"
          >
            <h2
              id="application-requirements-heading"
              className="text-section-heading text-text-body"
            >
              Application requirements
            </h2>
            <dl className="mt-4">
              <InfoRow
                label="CV required"
                value={confirmation(job.applicationRequirements.cvRequired)}
              />
              <InfoRow
                label="Required documents"
                value={documentRequirement(job.applicationRequirements.requiredDocuments)}
              />
              <InfoRow
                label="Additional questions"
                value={confirmation(job.applicationRequirements.hasAdditionalQuestions)}
              />
            </dl>
          </section>
        </div>

        <aside className="flex flex-col gap-6" aria-label="Job and organization information">
          <section className="rounded-card border border-border bg-bg-card p-6">
            <h2 className="text-card-title font-semibold text-text-body">Job information</h2>
            <dl className="mt-3">
              <InfoRow label="Category" value={job.category ?? 'Not provided'} />
              <InfoRow
                label="Employment type"
                value={
                  job.employmentType
                    ? (employmentTypeLabels[job.employmentType] ?? job.employmentType)
                    : 'Not provided'
                }
              />
              <InfoRow
                label="Work mode"
                value={
                  job.workMode ? (workModeLabels[job.workMode] ?? job.workMode) : 'Not provided'
                }
              />
              <InfoRow label="Job location" value={job.location || 'Not provided'} />
              <InfoRow label="Vacancies" value={String(job.numberOfVacancies)} />
              <InfoRow
                label="Posted"
                value={
                  job.publishedAt ? formatDate(job.publishedAt) : 'Publication date unavailable'
                }
              />
              <InfoRow
                label="Application deadline"
                value={
                  job.applicationDeadline
                    ? formatDate(job.applicationDeadline)
                    : 'No deadline provided'
                }
              />
              {jobSalary && <InfoRow label="Salary (currency not specified)" value={jobSalary} />}
            </dl>
          </section>

          <section className="rounded-card border border-border bg-bg-card p-6">
            <h2 className="text-card-title font-semibold text-text-body">Organization</h2>
            <div className="mt-4 flex items-center gap-3">
              <Building2 aria-hidden="true" className="text-text-secondary" size={20} />
              <p className="break-words font-semibold text-text-body">
                {job.organization.displayName}
              </p>
            </div>
            <dl className="mt-3">
              <InfoRow label="Industry" value={job.organization.industry ?? 'Not provided'} />
              <InfoRow label="Location" value={location || 'Not provided'} />
              <div className="flex items-start justify-between gap-6 border-b border-border py-3">
                <dt className="text-small text-text-secondary">Website</dt>
                <dd className="text-right text-small font-medium text-text-body">
                  {websiteUrl ? (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-primary-text underline"
                    >
                      Visit website
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-caption text-text-helper">
              Company page is unavailable until company profiles are connected.
            </p>
          </section>
        </aside>
      </div>
    </section>
  );
}
