'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GoogleButton } from '@iydeed/ui';
import { signup } from '@/features/auth/api';

type FieldErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export function CreateAccountForm() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FieldErrors = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = 'Enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      nextErrors.password = 'Enter a password';
    } else if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      nextErrors.password =
        'Use at least 8 characters, including uppercase, lowercase and a number';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    setServerError('');

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signup({
        email: normalizedEmail,
        password,
        confirmPassword,
      });

      router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Signup failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {serverError && (
        <div
          aria-live="polite"
          className="rounded-card border border-border bg-bg-section p-4"
          role="alert"
        >
          <p className="iy-field__error">{serverError}</p>
          <Link className="text-primary underline" href="/sign-in">
            Sign in
          </Link>
        </div>
      )}

      <label className="iy-field">
        <span className="iy-field__label">Email address</span>

        <div className="relative">
          <Mail
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            size={18}
          />
          <input
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            className="iy-control iy-control--with-leading-icon"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            type="email"
            value={email}
          />
        </div>

        {errors.email && (
          <span className="iy-field__error" id="signup-email-error">
            {errors.email}
          </span>
        )}
      </label>

      <label className="iy-field">
        <span className="iy-field__label">Password</span>

        <div className="relative">
          <LockKeyhole
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            size={18}
          />
          <input
            aria-describedby={errors.password ? 'signup-password-error' : undefined}
            aria-invalid={Boolean(errors.password)}
            autoComplete="new-password"
            className="iy-control iy-control--with-leading-icon iy-control--with-trailing-icon"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            type={showPassword ? 'text' : 'password'}
            value={password}
          />
          <button
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
            onClick={() => setShowPassword(!showPassword)}
            type="button"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" size={18} />
            ) : (
              <Eye aria-hidden="true" size={18} />
            )}
          </button>
        </div>

        {errors.password && (
          <span className="iy-field__error" id="signup-password-error">
            {errors.password}
          </span>
        )}
      </label>

      <label className="iy-field">
        <span className="iy-field__label">Confirm password</span>

        <div className="relative">
          <LockKeyhole
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            size={18}
          />
          <input
            aria-describedby={errors.confirmPassword ? 'signup-confirm-password-error' : undefined}
            aria-invalid={Boolean(errors.confirmPassword)}
            autoComplete="new-password"
            className="iy-control iy-control--with-leading-icon iy-control--with-trailing-icon"
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm your password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
          />
          <button
            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            type="button"
          >
            {showConfirmPassword ? (
              <EyeOff aria-hidden="true" size={18} />
            ) : (
              <Eye aria-hidden="true" size={18} />
            )}
          </button>
        </div>

        {errors.confirmPassword && (
          <span className="iy-field__error" id="signup-confirm-password-error">
            {errors.confirmPassword}
          </span>
        )}
      </label>

      <button className="iy-button iy-button--primary" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </button>

      <div className="flex items-center gap-3 text-text-secondary">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <span>or</span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton />
    </form>
  );
}
