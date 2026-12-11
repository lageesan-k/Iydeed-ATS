'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ConfirmDialog } from './components/confirm-dialog';
import { UnsavedFormsContext } from './form-context';

export type UnsavedChangesProviderProps = {
  children: ReactNode;
};

export function UnsavedChangesProvider({ children }: UnsavedChangesProviderProps) {
  const [dirtyForms, setDirtyForms] = useState<Record<string, true>>({});
  const [promptOpen, setPromptOpen] = useState(false);
  const pendingNavigationRef = useRef<(() => void) | null>(null);
  const bypassLinkRef = useRef<HTMLAnchorElement | null>(null);
  const allowBeforeUnloadRef = useRef(false);
  const hasDirtyForms = Object.keys(dirtyForms).length > 0;

  const registerDirtyForm = useCallback((id: string, isDirty: boolean) => {
    setDirtyForms((current) => {
      if (isDirty) {
        return current[id] ? current : { ...current, [id]: true };
      }
      if (!current[id]) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  const requestNavigation = useCallback(
    (navigate: () => void) => {
      if (!hasDirtyForms) {
        navigate();
        return;
      }
      if (pendingNavigationRef.current) return;
      pendingNavigationRef.current = navigate;
      setPromptOpen(true);
    },
    [hasDirtyForms],
  );

  useEffect(() => {
    if (!hasDirtyForms) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (allowBeforeUnloadRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      if (bypassLinkRef.current === link) {
        bypassLinkRef.current = null;
        return;
      }
      if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      requestNavigation(() => {
        bypassLinkRef.current = link;
        allowBeforeUnloadRef.current = true;
        link.click();
        window.setTimeout(() => {
          if (bypassLinkRef.current === link) bypassLinkRef.current = null;
          allowBeforeUnloadRef.current = false;
        }, 1000);
      });
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleDocumentClick, true);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleDocumentClick, true);
    };
  }, [hasDirtyForms, requestNavigation]);

  const closePrompt = (open: boolean) => {
    if (!open) {
      pendingNavigationRef.current = null;
      setPromptOpen(false);
    }
  };

  const leaveWithoutSaving = () => {
    const navigate = pendingNavigationRef.current;
    pendingNavigationRef.current = null;
    setPromptOpen(false);
    navigate?.();
  };

  const contextValue = useMemo(
    () => ({ registerDirtyForm, requestNavigation }),
    [registerDirtyForm, requestNavigation],
  );

  return (
    <UnsavedFormsContext.Provider value={contextValue}>
      {children}
      <ConfirmDialog
        open={promptOpen}
        onOpenChange={closePrompt}
        title="Unsaved changes"
        description="You have unsaved changes. If you leave now, they will be lost."
        cancelLabel="Stay on page"
        confirmLabel="Leave without saving"
        danger
        onConfirm={leaveWithoutSaving}
      />
    </UnsavedFormsContext.Provider>
  );
}
