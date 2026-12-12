'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';

export type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  closeLabel?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  closeLabel = 'Close dialog',
  initialFocusRef,
  fallbackFocusRef,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const generatedId = useId();
  const titleId = `${generatedId}-title`;
  const descriptionId = `${generatedId}-description`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      restoreFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      initialFocusRef?.current?.focus();
    }
    if (!open && dialog.open) {
      dialog.close();
      const returnTarget = restoreFocusRef.current?.isConnected
        ? restoreFocusRef.current
        : fallbackFocusRef?.current;
      if (returnTarget?.isConnected) returnTarget.focus();
      restoreFocusRef.current = null;
    }
  }, [fallbackFocusRef, initialFocusRef, open]);

  return (
    <dialog
      ref={dialogRef}
      className="iy-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onOpenChange(false);
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        if (open) onOpenChange(false);
      }}
    >
      <div className="iy-dialog__header">
        <h2 id={titleId}>{title}</h2>
        <button
          className="iy-dialog__close"
          type="button"
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {description && (
        <p className="iy-dialog__description" id={descriptionId}>
          {description}
        </p>
      )}
      {children && <div className="iy-dialog__body">{children}</div>}
    </dialog>
  );
}
