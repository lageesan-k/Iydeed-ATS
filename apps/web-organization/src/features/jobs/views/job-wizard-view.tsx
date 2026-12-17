'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Button, ConfirmDialog, formatDate, useToast } from '@iydeed/ui';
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
import { useUnsavedChanges } from '../hooks/use-unsaved-changes';
import { WizardFrame } from '../components/wizard-frame';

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
  // The newest saved draft, offered when a new job is started.
  const [latestDraft, setLatestDraft] = useState<JobDraftSummary | null>(null);
  // Where to go once "Save draft" in the leave dialog has saved.
  const goAfterSaveRef = useRef<string | null>(null);
  const { dirty, markDirty, resetDirty, dialog } = useUnsavedChanges({
    formId,
    onSaveDraft: (destination) => {
      goAfterSaveRef.current = destination;
    },
  });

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
      resetDirty();
      setJobSummary(describeJob(job));
      showToast(intent === 'continue' ? 'Job details saved.' : 'Draft saved.', {
        tone: 'success',
      });

      const goAfterSave = goAfterSaveRef.current;
      goAfterSaveRef.current = null;
      if (goAfterSave) {
        router.push(goAfterSave);
      } else if (intent === 'continue') {
        const nextStep = `/create-job/${encodeURIComponent(job.id)}/application-settings`;
        if (jobId) router.push(nextStep);
        else router.replace(nextStep);
      } else if (!jobId) {
        // The first save gives the draft its own address, so a refresh keeps it.
        router.replace(`/create-job/${encodeURIComponent(job.id)}`);
      }
    } catch (error) {
      goAfterSaveRef.current = null;
      if (error instanceof ApiError) setServerErrors(error.fieldErrors);
      showToast(`Could not save this job: ${getErrorMessage(error)}`, { tone: 'danger' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-10">
      <WizardFrame currentStep={0} description={jobSummary || 'New job opening'} />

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
            onEdit={markDirty}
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
          `"${latestDraft.title || 'Untitled job'}" was last saved on ${formatDate(latestDraft.updatedAt)}. Continue editing it, or start a separate job; this draft will remain saved.`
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

      {dialog}
    </div>
  );
}
