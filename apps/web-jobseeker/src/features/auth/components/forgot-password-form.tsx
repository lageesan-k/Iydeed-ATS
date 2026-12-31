
'use client';

import {
  useRef,
  useState,
  useEffect,
  type FormEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { Button, Input, useToast } from '@iydeed/ui';
import {
  forgotPassword,
  resetPassword,
} from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';

type Step = 'email' | 'otp' | 'password';

type FieldErrors = Partial<
  Record<'email' | 'newPassword' | 'confirmPassword', string>
>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const { showToast } = useToast();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const code = digits.join('');

  async function handleRequestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = 'Enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }

    setErrors(nextErrors);
    setServerError('');

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await forgotPassword({ email: trimmedEmail });

      setEmail(trimmedEmail);
      setStep('otp');

      showToast(
        'If an account exists for this email, a reset code will be sent.',
        { tone: 'success' },
      );
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'We could not process your request. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateDigits(value: string, startAt: number) {
    const incoming = value
      .replace(/\D/g, '')
      .slice(0, 6 - startAt)
      .split('');

    if (!incoming.length) return;

    setDigits((current) => {
      const next = [...current];

      incoming.forEach((digit, offset) => {
        next[startAt + offset] = digit;
      });

      return next;
    });

    setServerError('');

    const focusIndex = Math.min(startAt + incoming.length, 5);
    inputs.current[focusIndex]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();

    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);

    if (!pasted) return;

    setDigits([
      ...pasted.split(''),
      ...Array(6 - pasted.length).fill(''),
    ]);

    setServerError('');
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  }

  function handleVerifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setServerError('Enter the 6-digit verification code.');
      return;
    }

    setServerError('');
    setStep('password');
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FieldErrors = {};

    if (!newPassword) {
      nextErrors.newPassword = 'Enter a new password';
    } else if (
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      nextErrors.newPassword =
        'Password must contain 8 to 128 characters';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your new password';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    setServerError('');

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await resetPassword({
        email,
        code,
        newPassword,
        newPasswordConfirmation: confirmPassword,
      });

      showToast('Your password has been reset successfully.', {
        tone: 'success',
      });

      router.replace('/sign-in');
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Password reset failed. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {step === 'email' && (
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={handleRequestCode}
        >
          <p className="text-small text-text-secondary">
            Enter your registered email address. We will send a
            password-reset code if an account exists.
          </p>

          {serverError && (
            <p className="iy-field__error" role="alert">
              {serverError}
            </p>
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

          <Button
            className="min-h-12! w-full"
            loading={isSubmitting}
            loadingLabel="Sending code..."
            type="submit"
          >
            Send Reset Code
            <ArrowRight aria-hidden="true" size={18} />
          </Button>
        </form>
      )}

      {step === 'otp' && (
        <form
          className="flex flex-col gap-5"
          noValidate
          onSubmit={handleVerifyCode}
        >
          <p className="text-small text-text-secondary">
            Enter the 6-digit password-reset code sent to {email}.
          </p>

          <fieldset className="border-0 p-0">
            <legend className="sr-only">Password reset code</legend>

            <div
              aria-label="6-digit reset code"
              className="flex justify-center gap-2 sm:gap-3"
              role="group"
            >
              {digits.map((digit, index) => (
                <input
                  aria-label={`Digit ${index + 1} of 6`}
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  className="h-12 w-10 rounded-control border border-border-strong bg-bg-card text-center text-lg font-semibold text-text-body outline-none focus:border-text-body focus:ring-1 focus:ring-text-body sm:w-12"
                  inputMode="numeric"
                  key={index}
                  maxLength={index === 0 ? 6 : 1}
                  onChange={(event) =>
                    updateDigits(event.target.value, index)
                  }
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  onPaste={handlePaste}
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  type="text"
                  value={digit}
                />
              ))}
            </div>
          </fieldset>

          {serverError && (
            <p className="iy-field__error" role="alert">
              {serverError}
            </p>
          )}

          <Button className="min-h-12! w-full" type="submit">
            Continue
            <ArrowRight aria-hidden="true" size={18} />
          </Button>

          <button
            className="text-small text-primary-text underline"
            onClick={() => {
              setStep('email');
              setDigits(['', '', '', '', '', '']);
              setServerError('');
            }}
            type="button"
          >
            Change email address
          </button>
        </form>
      )}

      {step === 'password' && (
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={handleResetPassword}
        >
          <p className="text-small text-text-secondary">
            Create a new password for your account.
          </p>

          {serverError && (
            <p className="iy-field__error" role="alert">
              {serverError}
            </p>
          )}

          <Input
            autoComplete="new-password"
            className="min-h-12!"
            error={errors.newPassword}
            label="New Password"
            leadingIcon={<LockKeyhole size={18} />}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="Enter new password"
            trailing={
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="flex"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            }
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
          />

          <Input
            autoComplete="new-password"
            className="min-h-12!"
            error={errors.confirmPassword}
            label="Confirm New Password"
            leadingIcon={<LockKeyhole size={18} />}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm new password"
            trailing={
              <button
                aria-label={
                  showConfirmPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                className="flex"
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
                type="button"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            }
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
          />

          <Button
            className="min-h-12! w-full"
            loading={isSubmitting}
            loadingLabel="Resetting password..."
            type="submit"
          >
            Reset Password
            <ArrowRight aria-hidden="true" size={18} />
          </Button>

          <button
            className="text-small text-primary-text underline"
            onClick={() => {
              setStep('otp');
              setServerError('');
            }}
            type="button"
          >
            Back to verification code
          </button>
        </form>
      )}

      <Button
        className="min-h-12! w-full"
        onClick={() => router.push('/sign-in')}
        type="button"
        variant="secondary"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Back to Sign In
      </Button>
    </div>
  );
}
