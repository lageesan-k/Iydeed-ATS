'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, GoogleButton, Input } from '@iydeed/ui';
import { signup } from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';

type FieldErrors = Partial<Record<'email' | 'password' | 'confirmPassword', string>>;

function validate(email: string, password: string, confirmPassword: string): FieldErrors {
  const errors: FieldErrors = {};

  if (!email) {
    errors.email = 'Enter your email address';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address';
  }

  if (!password) {
    errors.password = 'Enter a password';
  } else if (
    password.length < 8 ||
    password.length > 128 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    errors.password = 'Use 8 to 128 characters, including uppercase, lowercase and a number';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
}

type ShowPasswordProps = {
  shown: boolean;
  onToggle: () => void;
  label: string;
};

function ShowPassword({ shown, onToggle, label }: ShowPasswordProps) {
  return (
    <button
      aria-label={`${shown ? 'Hide' : 'Show'} ${label}`}
      className="flex"
      onClick={onToggle}
      type="button"
    >
      {shown ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
    </button>
  );
}

type ServerError = {
  message: string;
  alreadyRegistered: boolean;
};

export function CreateAccountForm() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const nextErrors = validate(trimmedEmail, password, confirmPassword);

    setErrors(nextErrors);
    setServerError(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signup({ email: trimmedEmail, password, confirmPassword });

      // Kept out of the URL so the email does not end up in browser history or logs.
      sessionStorage.setItem('signupEmail', result.email);
      router.push('/verify-email');
    } catch (error) {
      setServerError({
        message: error instanceof Error ? error.message : 'Sign up failed. Please try again.',
        alreadyRegistered: error instanceof ApiError && error.status === 409,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {serverError && (
        <div className="rounded-control border border-border bg-bg-card p-3" role="alert">
          <p className="iy-field__error">{serverError.message}</p>
          {serverError.alreadyRegistered && (
            <Link className="font-medium text-primary-text underline" href="/sign-in">
              Sign in instead
            </Link>
          )}
        </div>
      )}

      <Input
        autoComplete="email"
        className="min-h-12!"
        error={errors.email}
        label="Email Address"
        leadingIcon={<Mail size={18} />}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email"
        type="email"
        value={email}
      />

      <Input
        autoComplete="new-password"
        className="min-h-12!"
        error={errors.password}
        label="Password"
        leadingIcon={<LockKeyhole size={18} />}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Create a password"
        trailing={
          <ShowPassword
            label="password"
            onToggle={() => setShowPassword(!showPassword)}
            shown={showPassword}
          />
        }
        type={showPassword ? 'text' : 'password'}
        value={password}
      />

      <Input
        autoComplete="new-password"
        className="min-h-12!"
        error={errors.confirmPassword}
        label="Confirm Password"
        leadingIcon={<LockKeyhole size={18} />}
        onChange={(event) => setConfirmPassword(event.target.value)}
        placeholder="Confirm your password"
        trailing={
          <ShowPassword
            label="confirm password"
            onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
            shown={showConfirmPassword}
          />
        }
        type={showConfirmPassword ? 'text' : 'password'}
        value={confirmPassword}
      />

      <Button
        className="mt-1 min-h-12! w-full"
        loading={isSubmitting}
        loadingLabel="Creating account…"
        type="submit"
      >
        Create Account
        <ArrowRight aria-hidden="true" size={18} />
      </Button>

      <div className="flex items-center gap-3 text-small text-text-helper">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton className="min-h-12!" />

      <p className="text-center text-small text-text-secondary">
        Already have an account?{' '}
        <Link className="font-semibold text-primary-text" href="/sign-in">
          Sign In
        </Link>
      </p>
    </form>
  );
}
