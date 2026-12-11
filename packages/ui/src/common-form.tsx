'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type {
  FocusEvent,
  FocusEventHandler,
  FormEvent,
  FormEventHandler,
  FormHTMLAttributes,
  ReactNode,
} from 'react';
import { useToast } from './components/toast';
import { FormUIContext, useRegisterDirtyForm } from './form-context';
import type { FormFieldErrors } from './form-context';

export type CommonFormRenderState = {
  isDirty: boolean;
  isSubmitting: boolean;
  formError: string | null;
  resetBaseline: () => void;
};

export type CommonFormSubmitHelpers = {
  setFieldErrors: (errors: FormFieldErrors) => void;
  setFormError: (message: string | null) => void;
};

export type CommonFormProps = Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'onSubmit'> & {
  children: ReactNode | ((state: CommonFormRenderState) => ReactNode);
  onSubmit: (data: FormData, helpers: CommonFormSubmitHelpers) => void | Promise<void>;
  successMessage?: ReactNode | ((data: FormData) => ReactNode);
  submittingLabel?: string;
};

type ValidatableControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function isValidatableControl(element: Element): element is ValidatableControl {
  return (
    (element instanceof HTMLInputElement ||
      element instanceof HTMLSelectElement ||
      element instanceof HTMLTextAreaElement) &&
    element.willValidate
  );
}

function fieldKey(control: ValidatableControl): string {
  return control.name || control.id;
}

function validationMessage(control: ValidatableControl): string | undefined {
  const validity = control.validity;
  if (validity.valid) return undefined;
  if (validity.valueMissing) return 'This field is required.';
  if (validity.typeMismatch && control instanceof HTMLInputElement) {
    if (control.type === 'email') return 'Enter a valid email address.';
    if (control.type === 'url') return 'Enter a valid URL.';
  }
  if (validity.patternMismatch) return 'Use the required format.';
  if (
    validity.tooShort &&
    (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)
  ) {
    return `Enter at least ${control.minLength} characters.`;
  }
  if (
    validity.tooLong &&
    (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)
  ) {
    return `Enter no more than ${control.maxLength} characters.`;
  }
  if (validity.rangeUnderflow && 'min' in control)
    return `Enter a value on or after ${control.min}.`;
  if (validity.rangeOverflow && 'max' in control)
    return `Enter a value on or before ${control.max}.`;
  if (validity.stepMismatch) return 'Enter a value that matches the required interval.';
  if (validity.badInput) return 'Enter a valid value.';
  if (validity.customError) return control.validationMessage;
  return 'Check this value and try again.';
}

function getControls(form: HTMLFormElement): ValidatableControl[] {
  return Array.from(form.elements).filter(isValidatableControl);
}

function getFormSnapshot(data: FormData): string {
  const entries = Array.from(data.entries()).map(([key, value]) => [
    key,
    typeof value === 'string'
      ? `text:${value}`
      : `file:${value.name}:${value.size}:${value.type}:${value.lastModified}`,
  ]);
  return JSON.stringify(entries);
}

export function CommonForm({
  children,
  onSubmit,
  successMessage = 'Changes saved successfully.',
  submittingLabel = 'Saving…',
  className = '',
  onBlurCapture: onBlurCaptureProp,
  onChangeCapture: onChangeCaptureProp,
  ...formProps
}: CommonFormProps) {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const baselineRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const errorsRef = useRef<FormFieldErrors>({});
  const serverErrorsRef = useRef<FormFieldErrors>({});
  const formErrorRef = useRef<string | null>(null);
  const [errors, setErrors] = useState<FormFieldErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormErrorState] = useState<string | null>(null);
  const { showToast } = useToast();

  useRegisterDirtyForm(formId, isDirty);

  const updateDirtyState = useCallback((form: HTMLFormElement) => {
    const currentSnapshot = getFormSnapshot(new FormData(form));
    if (baselineRef.current === null) {
      baselineRef.current = currentSnapshot;
      setIsDirty(false);
      return;
    }
    setIsDirty(currentSnapshot !== baselineRef.current);
  }, []);

  useEffect(() => {
    if (formRef.current) {
      baselineRef.current = getFormSnapshot(new FormData(formRef.current));
    }
  }, []);

  const resetBaseline = useCallback(() => {
    const form = formRef.current;
    if (!form) return;
    baselineRef.current = getFormSnapshot(new FormData(form));
    setIsDirty(false);
  }, []);

  const updateErrors = (next: FormFieldErrors) => {
    errorsRef.current = next;
    setErrors(next);
  };

  const setFormError = (message: string | null) => {
    formErrorRef.current = message;
    setFormErrorState(message);
  };

  const validateAll = (form: HTMLFormElement) => {
    const nextErrors: FormFieldErrors = {};
    let firstInvalid: ValidatableControl | undefined;

    for (const control of getControls(form)) {
      const key = fieldKey(control);
      if (!key) continue;
      const message = validationMessage(control) ?? serverErrorsRef.current[key];
      if (message) {
        nextErrors[key] = message;
        firstInvalid ??= control;
      }
    }

    return { errors: nextErrors, firstInvalid };
  };

  const handleBlurCapture: FocusEventHandler<HTMLFormElement> = (event) => {
    const target = event.target;
    if (!(target instanceof Element) || !isValidatableControl(target)) return;
    const key = fieldKey(target);
    if (!key) return;

    const message = validationMessage(target) ?? serverErrorsRef.current[key];
    const nextErrors = { ...errorsRef.current };
    if (message) nextErrors[key] = message;
    else delete nextErrors[key];
    updateErrors(nextErrors);
  };

  const handleChangeCapture: FormEventHandler<HTMLFormElement> = (event) => {
    const form = event.currentTarget;
    updateDirtyState(form);

    const target = event.target;
    if (!(target instanceof Element) || !isValidatableControl(target)) return;
    const key = fieldKey(target);
    if (!key) return;

    if (serverErrorsRef.current[key]) {
      const nextServerErrors = { ...serverErrorsRef.current };
      delete nextServerErrors[key];
      serverErrorsRef.current = nextServerErrors;
    }

    const message = validationMessage(target);
    const nextErrors = { ...errorsRef.current };
    if (message) nextErrors[key] = message;
    else delete nextErrors[key];
    updateErrors(nextErrors);
    if (formErrorRef.current) setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const form = event.currentTarget;
    const validation = validateAll(form);
    updateErrors(validation.errors);
    if (validation.firstInvalid) {
      validation.firstInvalid.focus();
      return;
    }

    setFormError(null);
    serverErrorsRef.current = {};
    submittingRef.current = true;
    setIsSubmitting(true);

    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const baselineSnapshot = getFormSnapshot(new FormData(form));
    const data =
      submitter instanceof HTMLElement ? new FormData(form, submitter) : new FormData(form);
    const submissionErrors: { fields: FormFieldErrors; form: string | null } = {
      fields: {},
      form: null,
    };

    try {
      await onSubmit(data, {
        setFieldErrors: (nextErrors) => {
          const controls = getControls(form);
          const availableFields = new Set(controls.map(fieldKey));
          const mappedErrors: FormFieldErrors = {};
          const unmappedMessages: string[] = [];
          for (const [field, message] of Object.entries(nextErrors)) {
            if (availableFields.has(field)) mappedErrors[field] = message;
            else unmappedMessages.push(message);
          }
          submissionErrors.fields = mappedErrors;
          serverErrorsRef.current = mappedErrors;
          updateErrors(mappedErrors);
          if (unmappedMessages.length > 0) {
            const message = `Some server errors could not be matched to fields: ${unmappedMessages.join(' ')}`;
            submissionErrors.form = message;
            setFormError(message);
          }
        },
        setFormError: (message) => {
          submissionErrors.form = message;
          setFormError(message);
        },
      });

      if (Object.keys(submissionErrors.fields).length > 0 || submissionErrors.form) return;

      baselineRef.current = baselineSnapshot;
      updateDirtyState(form);
      const message = typeof successMessage === 'function' ? successMessage(data) : successMessage;
      if (message) showToast(message, { tone: 'success' });
    } catch (reason) {
      const message =
        reason instanceof Error && reason.message.trim()
          ? reason.message
          : 'We could not save your changes.';
      setFormError(`${message} Your entries are still here. Please try again.`);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const renderedChildren =
    typeof children === 'function'
      ? children({ isDirty, isSubmitting, formError, resetBaseline })
      : children;

  return (
    <FormUIContext.Provider value={{ errors, isSubmitting, submittingLabel }}>
      <form
        {...formProps}
        ref={formRef}
        noValidate
        className={`iy-form${className ? ` ${className}` : ''}`}
        aria-busy={isSubmitting || undefined}
        onSubmit={handleSubmit}
        onBlurCapture={(event) => {
          handleBlurCapture(event);
          onBlurCaptureProp?.(event);
        }}
        onChangeCapture={(event) => {
          handleChangeCapture(event);
          onChangeCaptureProp?.(event);
        }}
      >
        {formError && (
          <div className="iy-form-error" role="alert">
            {formError}
          </div>
        )}
        {renderedChildren}
      </form>
    </FormUIContext.Provider>
  );
}
