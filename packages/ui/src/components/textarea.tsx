'use client';

import { useId } from 'react';
import type { ReactNode, TextareaHTMLAttributes } from 'react';
import { FormLabel, useFieldError } from '../form-context';

export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & {
  id?: string;
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
};

export function Textarea({
  id,
  label,
  helperText,
  error,
  className = '',
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const inheritedError = useFieldError(props.name ?? textareaId);
  const fieldError = error ?? inheritedError;
  const helperId = `${textareaId}-helper`;
  const errorId = `${textareaId}-error`;
  const describedBy =
    [props['aria-describedby'], helperText ? helperId : undefined, fieldError ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="iy-field">
      <FormLabel htmlFor={textareaId} required={props.required}>
        {label}
      </FormLabel>
      <textarea
        {...props}
        id={textareaId}
        className={`iy-control iy-textarea${fieldError ? ' iy-control--error' : ''}${className ? ` ${className}` : ''}`}
        aria-invalid={fieldError ? true : props['aria-invalid']}
        aria-describedby={describedBy}
      />
      {helperText && (
        <div className="iy-field__helper" id={helperId}>
          {helperText}
        </div>
      )}
      {fieldError && (
        <div className="iy-field__error" id={errorId} role="alert">
          {fieldError}
        </div>
      )}
    </div>
  );
}
