'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { useFieldError } from '../form-context';

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> & {
  id?: string;
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
};

export function Switch({ id, label, helperText, error, className = '', ...props }: SwitchProps) {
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
    <div className="iy-switch-field">
      <label className={`iy-switch${className ? ` ${className}` : ''}`} htmlFor={inputId}>
        <input
          {...props}
          id={inputId}
          className="iy-switch__input"
          type="checkbox"
          role="switch"
          aria-invalid={fieldError ? true : props['aria-invalid']}
          aria-describedby={describedBy}
        />
        <span className="iy-switch__track" aria-hidden="true">
          <span />
        </span>
        <span>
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
