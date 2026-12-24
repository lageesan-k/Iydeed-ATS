'use client';

import Link from 'next/link';
import { Button, useToast } from '@iydeed/ui';
import { Copy } from 'lucide-react';
import { getCanonicalJobUrl } from '../job-details-url';
import { SaveJobButton } from './save-job-button';

export type ApplicationActionState = 'unavailable' | 'notApplied' | 'applied';

type JobDetailsActionsProps = {
  jobId: string;
  jobTitle: string;
  acceptingApplications: boolean;
  applicationState?: ApplicationActionState;
  applyHref?: string;
  applicationHref?: string;
};

export function JobDetailsActions({
  jobId,
  jobTitle,
  acceptingApplications,
  applicationState = 'unavailable',
  applyHref,
  applicationHref,
}: JobDetailsActionsProps) {
  const { showToast } = useToast();
  // TODO US-011: Supply application state and destinations from the authenticated application flow.
  const applicationHrefForState =
    applicationState === 'applied'
      ? applicationHref
      : acceptingApplications && applicationState === 'notApplied'
        ? applyHref
        : undefined;
  const applicationLabel = applicationState === 'applied' ? 'Applied' : 'Apply';

  async function copyLink() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access unavailable');
      await navigator.clipboard.writeText(getCanonicalJobUrl(window.location.href, jobId));
      showToast('Job link copied.', { tone: 'success' });
    } catch {
      showToast('Could not copy the job link. Please try again.', { tone: 'danger' });
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-3">
        {applicationHrefForState ? (
          <Link href={applicationHrefForState} className="iy-button iy-button--primary">
            {applicationLabel}
          </Link>
        ) : (
          <Button type="button" disabled>
            {applicationLabel}
          </Button>
        )}
        <SaveJobButton jobId={jobId} jobTitle={jobTitle} variant="button" />
        <Button type="button" variant="text" onClick={copyLink}>
          <span className="inline-flex items-center gap-2">
            <Copy aria-hidden="true" size={16} />
            Copy link
          </span>
        </Button>
      </div>
      <p className="text-caption text-text-helper" role="status">
        {acceptingApplications
          ? 'Sign-in, application and saved-job actions are not connected yet.'
          : 'Applications are closed for this position.'}
      </p>
    </div>
  );
}
