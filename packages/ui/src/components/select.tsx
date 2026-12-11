'use client';

import { useId } from 'react';
import type { ReactNode, SelectHTMLAttributes } from 'react';
import { FormLabel, useFieldError } from '../form-context';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type FieldProps = {
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
};

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> &
  FieldProps & {
    id?: string;
    options: SelectOption[];
    placeholder?: string;
  };

export function Select({
  id,
  label,
  helperText,
  error,
  options,
  placeholder,
  className = '',
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const inheritedError = useFieldError(props.name ?? selectId);
  const fieldError = error ?? inheritedError;
  const helperId = `${selectId}-helper`;
  const errorId = `${selectId}-error`;
  const describedBy =
    [props['aria-describedby'], helperText ? helperId : undefined, fieldError ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="iy-field">
      <FormLabel htmlFor={selectId} required={props.required}>
        {label}
      </FormLabel>
      <select
        {...props}
        id={selectId}
        className={`iy-control iy-select${fieldError ? ' iy-control--error' : ''}${className ? ` ${className}` : ''}`}
        aria-invalid={fieldError ? true : props['aria-invalid']}
        aria-describedby={describedBy}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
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

export type MultiSelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'id' | 'children' | 'value' | 'defaultValue' | 'onChange' | 'multiple' | 'size'
> &
  FieldProps & {
    id?: string;
    options: SelectOption[];
    values: string[];
    onValuesChange: (values: string[]) => void;
    size?: number;
  };

export function MultiSelect({
  id,
  label,
  helperText,
  error,
  options,
  values,
  onValuesChange,
  size = 4,
  className = '',
  ...props
}: MultiSelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const inheritedError = useFieldError(props.name ?? selectId);
  const fieldError = error ?? inheritedError;
  const helperId = `${selectId}-helper`;
  const errorId = `${selectId}-error`;
  const describedBy =
    [props['aria-describedby'], helperText ? helperId : undefined, fieldError ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="iy-field">
      <FormLabel htmlFor={selectId} required={props.required}>
        {label}
      </FormLabel>
      <select
        {...props}
        id={selectId}
        multiple
        size={size}
        value={values}
        onChange={(event) =>
          onValuesChange(Array.from(event.currentTarget.selectedOptions, (option) => option.value))
        }
        className={`iy-control iy-select iy-multiselect${fieldError ? ' iy-control--error' : ''}${className ? ` ${className}` : ''}`}
        aria-invalid={fieldError ? true : props['aria-invalid']}
        aria-describedby={describedBy}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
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
