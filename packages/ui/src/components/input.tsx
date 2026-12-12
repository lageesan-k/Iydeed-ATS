'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { FormLabel, useFieldError } from '../form-context';

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id?: string;
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
};

export function Input({ id, label, helperText, error, className = '', ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inheritedError = useFieldError(props.name ?? inputId);
  const fieldError = error ?? inheritedError;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy =
    [props['aria-describedby'], helperText ? helperId : undefined, fieldError ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="iy-field">
      <FormLabel htmlFor={inputId} required={props.required}>
        {label}
      </FormLabel>
      <input
        {...props}
        id={inputId}
        className={`iy-control${fieldError ? ' iy-control--error' : ''}${className ? ` ${className}` : ''}`}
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
