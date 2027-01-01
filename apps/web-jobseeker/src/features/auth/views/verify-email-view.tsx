'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Stepper } from '@iydeed/ui';
import { VerifyEmailForm } from '../components/verify-email-form';
import { ArrowLeft, CircleCheck, MailCheck } from 'lucide-react';

const STEPS = [{ label: 'Create Account' }, { label: 'Verify Email' }, { label: 'Setup Profile' }];

export function VerifyEmailView() {
  const router = useRouter();
  const email = useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem('signupEmail') ?? '',
    () => '',
  );
  const [isVerified, setIsVerified] = useState(false);

  function handleVerified() {
    sessionStorage.removeItem('signupEmail');
    setIsVerified(true);
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-5 bg-bg-page px-4 py-3 text-text-body sm:px-8">
      <Link
        className="inline-flex items-center gap-2 self-start rounded-control px-2 py-1 font-medium text-text-secondary transition-colors hover:text-primary-text sm:absolute sm:left-8 sm:top-5"
        href="/create-account"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Back
      </Link>

      <Image
        alt="iydeed"
        className="-my-4"
        height={65}
        priority
        src="/iydeed-logo.svg"
        width={160}
      />

      <div className="w-full max-w-md">
        <Stepper currentStep={1} label="Sign up progress" steps={STEPS} />
      </div>

      <section className="grid w-full max-w-[1040px] overflow-hidden rounded-dialog border border-border bg-bg-card shadow-menu md:grid-cols-[5fr_7fr]">
        <aside className="flex flex-col items-center justify-center gap-3 bg-primary-brand/25 px-8 py-10 text-center">
          <span className="mb-3 flex size-20 items-center justify-center rounded-card bg-bg-card/70 text-primary-brand">
            <MailCheck aria-hidden="true" size={40} />
          </span>
          <h1 className="text-section-heading">
            {isVerified ? 'Email Verified' : 'Verify Your Email'}
          </h1>
          <p className="max-w-60 text-text-secondary">
            {isVerified
              ? 'Your email address has been verified.'
              : email
                ? 'We sent a 6-digit verification code to'
                : 'No sign-up email was found. Go back to create your account.'}
          </p>
          {!isVerified && email && <p className="font-medium">{email}</p>}
          <span aria-hidden="true" className="mt-3 flex items-center">
            <span className="size-2.5 rounded-pill bg-primary-brand" />
            <span className="h-px w-3 bg-primary-brand" />
            <span className="size-2.5 rounded-pill bg-primary-brand" />
            <span className="h-px w-3 bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
          </span>
        </aside>

        <div className="flex flex-col justify-center px-6 py-7 sm:px-12">
          {isVerified ? (
            <div className="flex flex-col gap-4 text-center">
              <span className="mx-auto flex size-20 items-center justify-center rounded-card bg-green-50 text-green-600">
                <CircleCheck aria-hidden="true" size={48} strokeWidth={2.25} />
              </span>
              <h2 className="text-section-heading font-semibold">Your email is verified</h2>
              <p className="text-text-secondary">You can now sign in to your account.</p>
              <Link
                className="iy-button iy-button--primary inline-flex min-h-12 items-center justify-center"
                href="/sign-in"
              >
                Sign in
              </Link>
            </div>
          ) : email ? (
            <>
              <div className="mb-5 text-center">
                <h2 className="text-section-heading font-semibold">Enter Verification Code</h2>
                <p className="mt-2 text-text-secondary">
                  Please enter the 6-digit code we sent to your email.
                </p>
              </div>
              <VerifyEmailForm
                email={email}
                onChangeEmail={() => router.push('/create-account')}
                onVerified={handleVerified}
              />
            </>
          ) : (
            <Link
              className="iy-button iy-button--primary inline-flex min-h-12 items-center justify-center"
              href="/create-account"
            >
              Back to create account
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
