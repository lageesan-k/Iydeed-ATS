'use client';

import { useId, useState } from 'react';
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';
import { useFieldError } from '../form-context';

export type FileUploadProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'id'
> & {
  id?: string;
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  onFilesSelected?: (files: FileList | null) => void;
};

export function FileUpload({
  id,
  label,
  helperText,
  error,
  onFilesSelected,
  className = '',
  ...props
}: FileUploadProps) {
  const generatedId = useId();
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const inputId = id ?? generatedId;
  const inheritedError = useFieldError(props.name ?? inputId);
  const fieldError = error ?? inheritedError;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy =
    [props['aria-describedby'], helperText ? helperId : undefined, fieldError ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.currentTarget.files;
    setSelectedNames(files ? Array.from(files, (file) => file.name) : []);
    onFilesSelected?.(files);
  };

  return (
    <div className="iy-field">
      <label
        className={`iy-file-upload${props.disabled ? ' iy-file-upload--disabled' : ''}${className ? ` ${className}` : ''}`}
        htmlFor={inputId}
      >
        <input
          {...props}
          id={inputId}
          type="file"
          className="iy-file-upload__input"
          onChange={handleChange}
          aria-invalid={fieldError ? true : props['aria-invalid']}
          aria-describedby={describedBy}
        />
        <span className="iy-file-upload__button">Choose file</span>
        <span>
          {selectedNames.length > 0 ? selectedNames.join(', ') : label}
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
