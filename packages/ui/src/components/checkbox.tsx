'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { useFieldError } from '../form-context';

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> & {
  id?: string;
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
};

export function Checkbox({
  id,
  label,
  helperText,
  error,
  className = '',
  ...props
}: CheckboxProps) {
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
    <div className="iy-choice-field">
      <label className="iy-choice" htmlFor={inputId}>
        <input
          {...props}
          id={inputId}
          type="checkbox"
          className={`iy-choice__input${className ? ` ${className}` : ''}`}
          aria-invalid={fieldError ? true : props['aria-invalid']}
          aria-describedby={describedBy}
        />
        <span className="iy-choice__label">
          {label}
          {props.required && (
            <span className="iy-field__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </label>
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
