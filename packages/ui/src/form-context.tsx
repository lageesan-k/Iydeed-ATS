'use client';

import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type FormFieldErrors = Record<string, string>;

type FormUIState = {
  errors: FormFieldErrors;
  isSubmitting: boolean;
  submittingLabel: string;
};

export const FormUIContext = createContext<FormUIState | null>(null);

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

export function FormLabel({
  children,
  htmlFor,
  required = false,
}: {
  children: ReactNode;
  htmlFor: string;
  required?: boolean;
}) {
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
