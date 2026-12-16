'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, X } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  Dialog,
  PageHeader,
  Stepper,
  formatDate,
  useToast,
} from '@iydeed/ui';
import { ApiError } from '@/lib/api-client';
import {
  createEmptyJobDetails,
  JobDetailsForm,
  toJobDetailsFormValues,
} from '../components/job-details-form';
import type {
  JobDetailsFieldErrors,
  JobDetailsFormValues,
  SaveIntent,
} from '../components/job-details-form';
import {
  createOrganizationJob,
  getSavedDraft,
  listDraftJobs,
  saveOrganizationJobDetails,
} from '../api';
import type { JobDraftSummary, OrganizationJobResponse, SaveJobDetailsRequest } from '../types';

const wizardSteps = [
  { label: 'Job Details' },
  { label: 'Application Settings & Questions' },
  { label: 'Interview Configuration' },
  { label: 'Recruitment Team Assignment' },
  { label: 'Preview & Publish' },
];

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function describeJob(job: OrganizationJobResponse) {
  return [job.title, job.category].filter(Boolean).join(' · ');
}

type JobWizardViewProps = {
  jobId?: string;
};

export function JobWizardView({ jobId }: JobWizardViewProps) {
  const router = useRouter();
  const { showToast } = useToast();
  // Unique per page: Next.js keeps the previous page mounted (hidden), so a fixed id would repeat.
  const formId = useId();
  const [details, setDetails] = useState<JobDetailsFormValues>(createEmptyJobDetails);
  const [jobSummary, setJobSummary] = useState('');
  const [loading, setLoading] = useState(Boolean(jobId));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<JobDetailsFieldErrors>({});
  // True when the form has changes that are not saved yet.
  const [dirty, setDirty] = useState(false);
  // The newest saved draft, offered when a new job is started.
  const [latestDraft, setLatestDraft] = useState<JobDraftSummary | null>(null);
  // Where the member wanted to go when they had unsaved changes (opens the leave dialog).
  const [leaveHref, setLeaveHref] = useState<string | null>(null);
  // Where to go once "Save draft" in the leave dialog has saved.
  const goAfterSaveRef = useRef<string | null>(null);

  const handleJobLoaded = useCallback((job: OrganizationJobResponse) => {
    setDetails(toJobDetailsFormValues(job));
    setJobSummary(describeJob(job));
    setLoadError(null);
  }, []);

  // Saved draft: load it. Loading already starts as true when there is a jobId.
  useEffect(() => {
    if (!jobId) return;
    let active = true;
    getSavedDraft(jobId)
      .then((job) => active && handleJobLoaded(job))
      .catch((error: unknown) => active && setLoadError(getErrorMessage(error)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [handleJobLoaded, jobId]);

  // New job: if a draft exists, ask whether to continue it or start new.
  useEffect(() => {
    if (jobId) return;
    let active = true;
    listDraftJobs()
      .then((drafts) => active && setLatestDraft(drafts[0] ?? null))
      // The question is only a shortcut; without it the member simply starts a new job.
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [jobId]);

  // Unsaved changes: closing or refreshing the tab shows the browser's own warning.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Unsaved changes: any link inside the app (sidebar, breadcrumb, Cancel) opens the leave dialog.
  // shortcut: the browser Back button is not caught; add it if members lose work that way.
  useEffect(() => {
    if (!dirty) return;
    const catchLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element | null)?.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank') return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      setLeaveHref(`${url.pathname}${url.search}`);
    };
    document.addEventListener('click', catchLink, true);
    return () => document.removeEventListener('click', catchLink, true);
  }, [dirty]);

  function retryLoad(id: string) {
    setLoading(true);
    setLoadError(null);
    getSavedDraft(id)
      .then(handleJobLoaded)
      .catch((error: unknown) => setLoadError(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }

  async function saveJob(values: SaveJobDetailsRequest, intent: SaveIntent) {
    setSaving(true);
    setServerErrors({});
    try {
      const job = jobId
        ? await saveOrganizationJobDetails(jobId, values)
        : await createOrganizationJob(values);
      setDirty(false);
      setJobSummary(describeJob(job));
      showToast(intent === 'continue' ? 'Job details saved.' : 'Draft saved.', {
        tone: 'success',
      });

      const goAfterSave = goAfterSaveRef.current;
      goAfterSaveRef.current = null;
      if (goAfterSave) {
        router.push(goAfterSave);
      } else if (!jobId) {
        // The first save gives the draft its own address, so a refresh keeps it.
        router.replace(`/create-job/${encodeURIComponent(job.id)}`);
      }
      // TODO US-059: when intent is 'continue', open Application Settings & Questions.
    } catch (error) {
      goAfterSaveRef.current = null;
      if (error instanceof ApiError) setServerErrors(error.fieldErrors);
      showToast(`Could not save this job: ${getErrorMessage(error)}`, { tone: 'danger' });
    } finally {
      setSaving(false);
    }
  }

  function leaveWithoutSaving() {
    const href = leaveHref;
    setDirty(false);
    setLeaveHref(null);
    if (href) router.push(href);
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-10">
      <PageHeader
        actions={
          <Link className="iy-button iy-button--outline" href="/my-jobs">
            <X aria-hidden="true" size={16} />
            Cancel
          </Link>
        }
        breadcrumbs={[{ label: 'My Jobs', href: '/my-jobs' }, { label: 'Set Up Job' }]}
        // TODO US-031: add the organization name once /auth/me provides it.
        description={jobSummary || 'New job opening'}
        renderLink={({ href, children }) => <Link href={href}>{children}</Link>}
        title="Set Up Job"
      />

      {/* The shared page header already adds space below itself. */}
      <div className="-mt-6">
        <Stepper currentStep={0} label="Job opening steps" steps={wizardSteps} />
      </div>

      {loading ? (
        <p
          className="rounded-card border border-border bg-bg-card p-10 text-center text-text-secondary"
          role="status"
        >
          Loading job details…
        </p>
      ) : loadError ? (
        <section
          className="flex flex-col items-start gap-4 rounded-card border border-border bg-bg-card p-6"
          role="alert"
        >
          <p className="iy-field__error">{loadError}</p>
          {jobId && (
            <Button onClick={() => retryLoad(jobId)} type="button" variant="secondary">
              Try again
            </Button>
          )}
        </section>
      ) : (
        <>
          <JobDetailsForm
            id={formId}
            initialValues={details}
            key={jobId ?? 'new'}
            onEdit={() => setDirty(true)}
            onInvalid={() => {
              goAfterSaveRef.current = null;
            }}
            onSubmit={(values, intent) => void saveJob(values, intent)}
            serverErrors={serverErrors}
          />

          <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
            <p className="mr-auto text-small text-text-helper sm:mr-0">
              Save a draft anytime. Fields marked * are needed to continue.
            </p>
            <Button
              disabled={!dirty || saving}
              form={formId}
              name="intent"
              type="submit"
              value="draft"
              variant="outline"
            >
              Save as Draft
            </Button>
            <Button
              form={formId}
              loading={saving}
              loadingLabel="Saving…"
              name="intent"
              type="submit"
              value="continue"
            >
              Continue
              <ArrowRight aria-hidden="true" size={16} />
            </Button>
          </footer>
        </>
      )}

      <ConfirmDialog
        cancelLabel="Start new"
        confirmLabel="Continue draft"
        description={
          latestDraft &&
          `"${latestDraft.title || 'Untitled job'}" was last saved on ${formatDate(latestDraft.updatedAt)}. You can keep one draft at a time: if you start a new job, saving it replaces this draft.`
        }
        onConfirm={() => {
          if (latestDraft) router.push(`/create-job/${encodeURIComponent(latestDraft.id)}`);
        }}
        onOpenChange={(open) => {
          if (!open) setLatestDraft(null);
        }}
        open={latestDraft !== null}
        title="Continue your draft?"
      />

      <Dialog
        description="You have changes that are not saved yet."
        onOpenChange={(open) => {
          if (!open) setLeaveHref(null);
        }}
        open={leaveHref !== null}
        title="Save this job as a draft?"
      >
        <div className="iy-dialog__actions">
          <Button onClick={() => setLeaveHref(null)} type="button" variant="text">
            Keep editing
          </Button>
          <Button onClick={leaveWithoutSaving} type="button" variant="outline">
            Leave without saving
          </Button>
          <Button
            form={formId}
            name="intent"
            onClick={() => {
              goAfterSaveRef.current = leaveHref;
              setLeaveHref(null);
            }}
            type="submit"
            value="draft"
          >
            Save draft
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
