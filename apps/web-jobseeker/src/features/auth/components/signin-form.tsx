'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LockKeyhole, Mail, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button, Checkbox, GoogleButton, Input } from '@iydeed/ui';
import { signin } from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';

type FieldErrors = Partial<Record<'email' | 'password', string>>;

function getSafeDestination(): string {
  const params = new URLSearchParams(window.location.search);
  const returnTo = params.get('returnTo');

  if (
    returnTo &&
    returnTo.startsWith('/') &&
    !returnTo.startsWith('//') &&
    !returnTo.includes('\\')
  ) {
    return returnTo;
  }

  return '/';
}

export function SigninForm() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = 'Enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      nextErrors.password = 'Enter your password';
    }

    setErrors(nextErrors);
    setServerError('');

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await signin({
        email: trimmedEmail,
        password,
        website: 'JOB_SEEKER',
      });

      const destination = getSafeDestination();
      router.replace(destination);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.message === 'Verify your email first'
      ) {
        sessionStorage.setItem('signupEmail', trimmedEmail);
        router.push('/verify-email');
        return;
      }

      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError('Sign in failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {serverError && (
        <div
          className="rounded-control border border-border bg-bg-card p-3"
          role="alert"
        >
          <p className="iy-field__error">{serverError}</p>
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
        autoComplete="current-password"
        className="min-h-12!"
        error={errors.password}
        label="Password"
        leadingIcon={<LockKeyhole size={18} />}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Enter your password"
        trailing={
          <button
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="flex"
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" size={18} />
            ) : (
              <Eye aria-hidden="true" size={18} />
            )}
          </button>
        }
        type={showPassword ? 'text' : 'password'}
        value={password}
      />

      <div className="flex items-center justify-between gap-3">
        <Checkbox
          checked={rememberMe}
          label="Remember me"
          onChange={(event) => setRememberMe(event.target.checked)}
        />

        <Link
          className="text-small font-medium text-primary-text hover:underline"
          href="/forgot-password"
        >
          Forgot Password?
        </Link>
      </div>

      <Button
        className="mt-1 min-h-12! w-full"
        loading={isSubmitting}
        loadingLabel="Signing in..."
        type="submit"
      >
        Sign In
        <ArrowRight aria-hidden="true" size={18} />
      </Button>

      <div className="flex items-center gap-3 text-small text-text-helper">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton className="min-h-12!" />

      <p className="text-center text-small text-text-secondary">
        Don't have an account?{' '}
        <Link
          className="font-semibold text-primary-text"
          href="/create-account"
        >
          Create Account
        </Link>
      </p>
    </form>
  );
}
