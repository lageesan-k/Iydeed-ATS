'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useFormUIState } from '../form-context';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'text';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  loadingLabel?: string;
  children: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    loading = false,
    loadingLabel,
    disabled,
    className = '',
    children,
    ...props
  },
  ref,
) {
  const formState = useFormUIState();
  const isSubmitButton = props.type === undefined || props.type === 'submit';
  const isLoading = loading || (isSubmitButton && formState.isSubmitting);
  const displayedLoadingLabel =
    loadingLabel ?? (isSubmitButton ? formState.submittingLabel : 'Loading');

  return (
    <button
      {...props}
      ref={ref}
      className={`iy-button iy-button--${variant}${className ? ` ${className}` : ''}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
    >
      {isLoading && <span className="iy-spinner iy-spinner--inline" aria-hidden="true" />}
      <span>{isLoading ? displayedLoadingLabel : children}</span>
    </button>
  );
});
