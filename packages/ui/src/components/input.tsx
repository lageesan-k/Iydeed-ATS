'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { FormLabel, useFieldError } from '../form-context';

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id?: string;
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
};

export function Input({
  id,
  label,
  helperText,
  error,
  leadingIcon,
  trailing,
  className = '',
  ...props
}: InputProps) {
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

  const control = (
    <input
      {...props}
      id={inputId}
      className={[
        'iy-control',
        leadingIcon ? 'iy-control--with-leading-icon' : '',
        trailing ? 'iy-control--with-trailing-icon' : '',
        fieldError ? 'iy-control--error' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-invalid={fieldError ? true : props['aria-invalid']}
      aria-describedby={describedBy}
    />
  );

  return (
    <div className="iy-field">
      <FormLabel htmlFor={inputId} required={props.required}>
        {label}
      </FormLabel>
      {leadingIcon || trailing ? (
        <div className="iy-control-wrap">
          {leadingIcon && (
            <span className="iy-control-wrap__leading" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          {control}
          {trailing && <span className="iy-control-wrap__trailing">{trailing}</span>}
        </div>
      ) : (
        control
      )}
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
