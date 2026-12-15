'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Stepper, useToast } from '@iydeed/ui';
import {
  createEmptyJobDetails,
  JobDetailsForm,
  toJobDetailsFormValues,
} from '../components/job-details-form';
import type { JobDetailsFormValues } from '../components/job-details-form';
import { createOrganizationJob, getOrganizationJob, saveOrganizationJobDetails } from '../api';
import type { OrganizationJobResponse, SaveJobDetailsRequest } from '../types';

const wizardSteps = [
  { label: 'Job details' },
  { label: 'Application settings' },
  { label: 'Interview configuration' },
  { label: 'Recruitment team' },
  { label: 'Preview & publish' },
];

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

type JobWizardViewProps = {
  jobId?: string;
};

export function JobWizardView({ jobId }: JobWizardViewProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [details, setDetails] = useState<JobDetailsFormValues>(createEmptyJobDetails);
  const [loading, setLoading] = useState(Boolean(jobId));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const handleJobLoaded = useCallback((job: OrganizationJobResponse) => {
    setDetails(toJobDetailsFormValues(job));
    setLoadError(null);
  }, []);

  const handleLoadError = useCallback(
    (error: unknown) => {
      const message = getErrorMessage(error);
      setLoadError(message);
      showToast(`Could not load this draft: ${message}`, { tone: 'danger' });
    },
    [showToast],
  );

  useEffect(() => {
    if (!jobId) return;

    let active = true;
    getOrganizationJob(jobId)
      .then((job) => {
        if (active) handleJobLoaded(job);
      })
      .catch((error: unknown) => {
        if (active) handleLoadError(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [handleJobLoaded, handleLoadError, jobId]);

  async function saveDraft(values: SaveJobDetailsRequest) {
    setSaving(true);
    try {
      if (jobId) {
        await saveOrganizationJobDetails(jobId, values);
        showToast('Draft saved successfully.', { tone: 'success' });
        return;
      }

      const savedJob = await createOrganizationJob(values);

      showToast('Draft saved successfully.', { tone: 'success' });
      router.replace(`/jobs/${encodeURIComponent(savedJob.id)}/edit`);
    } catch (error) {
      showToast(`Could not save this draft: ${getErrorMessage(error)}`, { tone: 'danger' });
    } finally {
      setSaving(false);
    }
  }

  async function updateDraft(values: SaveJobDetailsRequest) {
    if (!jobId) return;

    setSaving(true);
    try {
      await saveOrganizationJobDetails(jobId, values);
      showToast('Draft updated successfully.', { tone: 'success' });
    } catch (error) {
      showToast(`Could not update this draft: ${getErrorMessage(error)}`, { tone: 'danger' });
    } finally {
      setSaving(false);
    }
  }

  function retryLoad() {
    if (!jobId) return;
    setLoading(true);
    setLoadError(null);
    void getOrganizationJob(jobId)
      .then(handleJobLoaded)
      .catch(handleLoadError)
      .finally(() => setLoading(false));
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-section-heading text-text-body">Create job opening</h1>
          <p className="text-body text-text-secondary">
            Set up a new role for your organization. You can save a draft and finish it later.
          </p>
        </div>
      </header>

      <section className="px-2 py-1">
        <Stepper steps={wizardSteps} currentStep={0} label="Job opening steps" />
      </section>

      {loading ? (
        <section className="rounded-card border border-border bg-bg-card p-6 shadow-card">
          <p className="py-8 text-center text-body text-text-secondary" role="status">
            Loading job details...
          </p>
        </section>
      ) : loadError ? (
        <section className="space-y-4 rounded-card border border-danger-border bg-danger-bg p-5">
          <p className="text-body text-danger-text" role="alert">
            {loadError}
          </p>
          <Button type="button" variant="secondary" onClick={retryLoad}>
            Try again
          </Button>
        </section>
      ) : (
        <JobDetailsForm
          key={jobId ?? 'new'}
          initialValues={details}
          isExistingDraft={Boolean(jobId)}
          saving={saving}
          onSave={saveDraft}
          onUpdate={updateDraft}
        />
      )}
    </div>
  );
}
