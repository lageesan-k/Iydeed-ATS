'use client';

import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, useToast } from '@iydeed/ui';
import { resendCode, verifyEmail } from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';

type VerifyEmailFormProps = {
  email: string;
  onVerified: () => void;
  onChangeEmail: () => void;
};

export function VerifyEmailForm({ email, onVerified, onChangeEmail }: VerifyEmailFormProps) {
  const { showToast } = useToast();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  const code = digits.join('');

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCountdown((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCountdown]);

  function updateDigits(value: string, startAt: number) {
    const incoming = value.replace(/\D/g, '').slice(0, 6 - startAt).split('');
    if (!incoming.length) return;

    setDigits((current) => {
      const next = [...current];
      incoming.forEach((digit, offset) => {
        next[startAt + offset] = digit;
      });
      return next;
    });
    setError('');

    const focusIndex = Math.min(startAt + incoming.length, 5);
    inputs.current[focusIndex]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const next = [...pasted.padEnd(6, '').slice(0, 6)];
    setDigits(next);
    setError('');
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code');
      return;
    }

    setError('');
    setIsVerifying(true);
    try {
      await verifyEmail(email, code);
      showToast('Your email is verified', { tone: 'success' });
      onVerified();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'We could not verify your email. Please try again.',
      );
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    setIsResending(true);
    setError('');

    try {
      await resendCode(email);
      setDigits(['', '', '', '', '', '']);
      setResendCountdown(60);
      inputs.current[0]?.focus();
      showToast('A new verification code has been sent', { tone: 'success' });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 429) {
        setResendCountdown(60);
        showToast('Please wait before asking for a new code', { tone: 'warning' });
      } else {
        showToast(
          requestError instanceof Error
            ? requestError.message
            : 'We could not send a new code. Please try again.',
          { tone: 'danger' },
        );
      }
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <fieldset className="border-0 p-0">
        <legend className="mb-3 text-small font-medium text-text-body">OTP Code</legend>
        <div
          aria-label="6-digit verification code"
          className="flex justify-center gap-2 sm:gap-3"
          role="group"
        >
          {digits.map((digit, index) => (
            <input
              aria-label={`Digit ${index + 1} of 6`}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              className="h-12 w-10 rounded-control border border-border-strong bg-bg-card text-center text-lg font-semibold text-text-body outline-none transition focus:border-text-body focus:ring-1 focus:ring-text-body sm:h-12 sm:w-12"
              inputMode="numeric"
              key={index}
              maxLength={index === 0 ? 6 : 1}
              onChange={(event) => updateDigits(event.target.value, index)}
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
        {error && (
          <p className="mt-2 text-left text-small text-danger" role="alert">
            {error}
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-center gap-2 text-small text-text-secondary">
        <span>Didn’t receive the code?</span>
        <button
          className="font-medium text-text-secondary underline-offset-2 hover:underline disabled:cursor-not-allowed"
          disabled={isResending || resendCountdown > 0}
          onClick={handleResend}
          type="button"
        >
          {isResending ? 'Sending...' : 'Resend Code'}
        </button>
        {resendCountdown > 0 && (
          <span className="font-medium text-primary-brand">
            in 00:{String(resendCountdown).padStart(2, '0')}
          </span>
        )}
      </div>

      <Button
        className="min-h-12! w-full"
        loading={isVerifying}
        loadingLabel="Verifying..."
        type="submit"
      >
        Verify Email
        <ArrowRight aria-hidden="true" size={18} />
      </Button>

      <Button
        className="min-h-12! w-full"
        onClick={onChangeEmail}
        type="button"
        variant="secondary"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Change Email
      </Button>
    </form>
  );
}