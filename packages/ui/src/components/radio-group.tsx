'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import { useFieldError } from '../form-context';

export type RadioGroupOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type RadioGroupProps = {
  name: string;
  label: ReactNode;
  options: RadioGroupOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  orientation?: 'horizontal' | 'vertical';
};

export function RadioGroup({
  name,
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  required = false,
  helperText,
  error,
  orientation = 'vertical',
}: RadioGroupProps) {
  const generatedId = useId();
  const inheritedError = useFieldError(name);
  const fieldError = error ?? inheritedError;
  const helperId = `${generatedId}-helper`;
  const errorId = `${generatedId}-error`;
  const describedBy =
    [helperText ? helperId : undefined, fieldError ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <fieldset
      className="iy-radio-group"
      aria-describedby={describedBy}
      aria-invalid={fieldError ? true : undefined}
      aria-required={required || undefined}
    >
      <legend className="iy-field__label">
        {label}
        {required && (
          <span className="iy-field__required" aria-hidden="true">
            *
          </span>
        )}
      </legend>
      <div className={`iy-radio-group__options iy-radio-group__options--${orientation}`}>
        {options.map((option) => {
          const optionId = `${generatedId}-${option.value}`;
          return (
            <label className="iy-choice" htmlFor={optionId} key={option.value}>
              <input
                id={optionId}
                className="iy-choice__input"
                type="radio"
                name={name}
                required={required}
                value={option.value}
                checked={value === undefined ? undefined : value === option.value}
                defaultChecked={value === undefined ? defaultValue === option.value : undefined}
                onChange={() => onValueChange?.(option.value)}
                disabled={disabled || option.disabled}
              />
              <span className="iy-choice__label">{option.label}</span>
            </label>
          );
        })}
      </div>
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
    </fieldset>
  );
}
