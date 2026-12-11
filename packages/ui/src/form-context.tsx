'use client';

import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';

export type FormFieldErrors = Record<string, string>;

export type FormUIState = {
  errors: FormFieldErrors;
  isSubmitting: boolean;
  submittingLabel: string;
};

export const FormUIContext = createContext<FormUIState | null>(null);

export type UnsavedFormsContextValue = {
  registerDirtyForm: (id: string, isDirty: boolean) => void;
  requestNavigation: (navigate: () => void) => void;
};

export const UnsavedFormsContext = createContext<UnsavedFormsContextValue | null>(null);

export function useFieldError(name?: string): string | undefined {
  const form = useContext(FormUIContext);
  return name ? form?.errors[name] : undefined;
}

export function useFormUIState(): FormUIState {
  return (
    useContext(FormUIContext) ?? {
      errors: {},
      isSubmitting: false,
      submittingLabel: 'Submitting…',
    }
  );
}

export function useRegisterDirtyForm(id: string, isDirty: boolean): void {
  const context = useContext(UnsavedFormsContext);
  if (!context) {
    throw new Error('CommonForm must be used within an UnsavedChangesProvider.');
  }

  useEffect(() => {
    context.registerDirtyForm(id, isDirty);
    return () => context.registerDirtyForm(id, false);
  }, [context, id, isDirty]);
}

export function useUnsavedNavigation(): (navigate: () => void) => void {
  const context = useContext(UnsavedFormsContext);
  if (!context) {
    throw new Error('useUnsavedNavigation must be used within an UnsavedChangesProvider.');
  }
  return context.requestNavigation;
}

export type FormLabelProps = {
  children: ReactNode;
  htmlFor: string;
  required?: boolean;
};

export function FormLabel({ children, htmlFor, required = false }: FormLabelProps) {
  return (
    <label className="iy-field__label" htmlFor={htmlFor}>
      {children}
      {required && (
        <span className="iy-field__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
