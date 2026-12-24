'use client';

import { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button, useToast } from '@iydeed/ui';
import { useSavedJobs } from '../saved-jobs-context';

type SaveJobButtonProps = {
  jobId: string;
  jobTitle: string;
  variant?: 'icon' | 'button';
};

function currentReturnPath(): string {
  // Keep the pending sign-in destination same-origin and omit unrelated URL fragments.
  return `${window.location.pathname}${window.location.search}`;
}

export function SaveJobButton({ jobId, jobTitle, variant = 'icon' }: SaveJobButtonProps) {
  const { authState, loadState, savedJobIds, pendingJobIds, onSignInRequired, toggleSavedJob } =
    useSavedJobs();
  const { showToast } = useToast();
  const [isHandlingSignIn, setIsHandlingSignIn] = useState(false);

  const isSaved = loadState === 'ready' && savedJobIds.has(jobId);
  const isLoading = loadState === 'loading' || pendingJobIds.has(jobId) || isHandlingSignIn;
  const canRequestSignIn = authState === 'signedOut' && Boolean(onSignInRequired);
  const disabled =
    isLoading ||
    (authState === 'signedIn' && loadState !== 'ready') ||
    (authState === 'signedOut' && !onSignInRequired) ||
    authState === 'unavailable';
  const accessibleName =
    authState === 'signedOut'
      ? `Sign in to save ${jobTitle}`
      : authState === 'unavailable' || (authState === 'signedIn' && loadState === 'unavailable')
        ? `Saved jobs unavailable for ${jobTitle}`
        : loadState === 'loading'
          ? `Loading saved status for ${jobTitle}`
          : loadState === 'error'
            ? `Saved status unavailable for ${jobTitle}`
            : isSaved
              ? `Remove ${jobTitle} from saved jobs`
              : `Save ${jobTitle}`;
  const Icon = isSaved ? BookmarkCheck : Bookmark;

  async function handleClick() {
    if (canRequestSignIn && onSignInRequired) {
      setIsHandlingSignIn(true);
      try {
        const signInResult = onSignInRequired({ jobId, returnTo: currentReturnPath() });
        if (signInResult) await signInResult;
      } catch {
        showToast('Could not continue to sign in. Please try again.', { tone: 'danger' });
      } finally {
        setIsHandlingSignIn(false);
      }
      return;
    }

    try {
      const saved = await toggleSavedJob(jobId);
      if (saved === null) return;
      showToast(saved ? 'Job saved.' : 'Job removed from saved jobs.', { tone: 'success' });
    } catch {
      showToast(
        isSaved
          ? 'Could not remove this job from saved jobs. Please try again.'
          : 'Could not save this job. Please try again.',
        { tone: 'danger' },
      );
    }
  }

  return (
    <Button
      type="button"
      variant={variant === 'icon' ? 'text' : 'outline'}
      loading={isLoading}
      loadingLabel=""
      className={
        variant === 'icon' ? 'min-h-10 min-w-10 shrink-0 justify-center px-2' : 'min-h-11 shrink-0'
      }
      disabled={disabled}
      aria-label={accessibleName}
      aria-pressed={loadState === 'ready' ? isSaved : undefined}
      title={accessibleName}
      onClick={() => void handleClick()}
    >
      <span className="inline-flex items-center gap-2">
        <Icon aria-hidden="true" size={18} />
        {variant === 'button' && (isSaved ? 'Saved' : 'Save')}
      </span>
    </Button>
  );
}
