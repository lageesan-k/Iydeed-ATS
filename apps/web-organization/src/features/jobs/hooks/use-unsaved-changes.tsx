'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Dialog } from '@iydeed/ui';

type UseUnsavedChangesOptions = {
  formId: string;
  onSaveDraft: (destination: string) => void;
};

export function useUnsavedChanges({ formId, onSaveDraft }: UseUnsavedChangesOptions) {
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [leaveHref, setLeaveHref] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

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

  const markDirty = useCallback(() => setDirty(true), []);
  const resetDirty = useCallback(() => setDirty(false), []);

  const dialog = (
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
        <Button
          onClick={() => {
            const destination = leaveHref;
            setDirty(false);
            setLeaveHref(null);
            if (destination) router.push(destination);
          }}
          type="button"
          variant="outline"
        >
          Leave without saving
        </Button>
        <Button
          form={formId}
          name="intent"
          onClick={() => {
            if (leaveHref) onSaveDraft(leaveHref);
            setLeaveHref(null);
          }}
          type="submit"
          value="draft"
        >
          Save draft
        </Button>
      </div>
    </Dialog>
  );

  return { dirty, markDirty, resetDirty, dialog };
}
