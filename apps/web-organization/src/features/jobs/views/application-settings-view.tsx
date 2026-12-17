'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, useToast } from '@iydeed/ui';
import { ApiError } from '@/lib/api-client';
import {
  ApplicationSettingsForm,
  createEmptyApplicationSettings,
} from '../components/application-settings-form';
import type { ApplicationSettingsValues } from '../components/application-settings-form';
import { QuestionsPreview } from '../components/questions-preview';
import { useUnsavedChanges } from '../hooks/use-unsaved-changes';
import { WizardFrame } from '../components/wizard-frame';
import { getSavedDraft, saveApplicationSettings } from '../api';
import type { OrganizationJobResponse, SaveApplicationSettingsRequest } from '../types';
import type { SaveIntent } from '../components/job-details-form';

type ApplicationSettingsViewProps = {
  jobId: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function toSettingsValues(job: OrganizationJobResponse): ApplicationSettingsValues {
  return {
    applicationMethod: job.applicationMethod,
    externalApplicationUrl: job.externalApplicationUrl,
    questions: [...job.questions]
      .sort((left, right) => left.position - right.position)
      .map(({ text, type, required, options }) => ({ text, type, required, options })),
  };
}

function toJobDescription(job: OrganizationJobResponse) {
  return [job.title, job.category].filter(Boolean).join(' · ') || 'New job opening';
}

export function ApplicationSettingsView({ jobId }: ApplicationSettingsViewProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const formId = useId();
  const goAfterSaveRef = useRef<string | null>(null);
  const [values, setValues] = useState<ApplicationSettingsValues>(createEmptyApplicationSettings);
  const [jobDescription, setJobDescription] = useState('New job opening');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const { dirty, markDirty, resetDirty, dialog } = useUnsavedChanges({
    formId,
    onSaveDraft: (destination) => {
      goAfterSaveRef.current = destination;
    },
  });

  const handleJobLoaded = useCallback((job: OrganizationJobResponse) => {
    setValues(toSettingsValues(job));
    setJobDescription(toJobDescription(job));
    setLoadError(null);
  }, []);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    getSavedDraft(jobId)
      .then(handleJobLoaded)
      .catch((error: unknown) => setLoadError(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, [handleJobLoaded, jobId]);

  useEffect(() => {
    let active = true;
    getSavedDraft(jobId)
      .then((job) => active && handleJobLoaded(job))
      .catch((error: unknown) => active && setLoadError(getErrorMessage(error)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [handleJobLoaded, jobId]);

  async function save(settings: SaveApplicationSettingsRequest, intent: SaveIntent) {
    setSaving(true);
    setServerErrors({});
    try {
      await saveApplicationSettings(jobId, settings);
      setValues(settings);
      resetDirty();
      showToast(
        intent === 'continue'
          ? 'Application settings saved. Interview configuration is coming next.'
          : 'Draft saved.',
        { tone: 'success' },
      );

      const goAfterSave = goAfterSaveRef.current;
      goAfterSaveRef.current = null;
      if (goAfterSave) {
        router.push(goAfterSave);
      }
      // TODO: Navigate to interview configuration when the next wizard step is implemented.
    } catch (error) {
      goAfterSaveRef.current = null;
      if (error instanceof ApiError) setServerErrors(error.fieldErrors);
      showToast(`Could not save application settings: ${getErrorMessage(error)}`, {
        tone: 'danger',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-10">
      <WizardFrame currentStep={1} description={jobDescription} />

      {loading ? (
        <p
          className="rounded-card border border-border bg-bg-card p-10 text-center text-text-secondary"
          role="status"
        >
          Loading application settings…
        </p>
      ) : loadError ? (
        <section
          className="flex flex-col items-start gap-4 rounded-card border border-border bg-bg-card p-6"
          role="alert"
        >
          <p className="iy-field__error">{loadError}</p>
          <Button onClick={retryLoad} type="button" variant="secondary">
            Try again
          </Button>
        </section>
      ) : (
        <>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
            <ApplicationSettingsForm
              id={formId}
              initialValues={values}
              key={jobId}
              onEdit={() => {
                setServerErrors({});
                markDirty();
              }}
              onInvalid={() => {
                goAfterSaveRef.current = null;
              }}
              onSubmit={(settings, intent) => void save(settings, intent)}
              onValuesChange={setValues}
              serverErrors={serverErrors}
            />
            <QuestionsPreview values={values} />
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <Link
              className="iy-button iy-button--outline"
              href={`/create-job/${encodeURIComponent(jobId)}`}
            >
              <ArrowLeft aria-hidden="true" size={16} />
              Back
            </Link>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <p className="mr-auto text-small text-text-helper sm:mr-0">
                Save a draft anytime. Questions are optional.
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
            </div>
          </footer>
        </>
      )}
      {dialog}
    </div>
  );
}
