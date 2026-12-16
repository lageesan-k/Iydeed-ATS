import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { Stepper } from '@iydeed/ui';
import { CreateAccountForm } from '../components/create-account-form';

const STEPS = [{ label: 'Create Account' }, { label: 'Verify Email' }, { label: 'Setup Profile' }];

export function CreateAccountView() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-5 bg-bg-page px-4 py-3 text-text-body sm:px-8">
      <Link
        className="inline-flex items-center gap-2 self-start rounded-control px-2 py-1 font-medium text-text-secondary transition-colors hover:text-primary-text sm:absolute sm:left-8 sm:top-5"
        href="/"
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
        <Stepper currentStep={0} label="Sign up progress" steps={STEPS} />
      </div>

      <section className="grid w-full max-w-[1040px] overflow-hidden rounded-dialog border border-border bg-bg-card shadow-menu md:grid-cols-[5fr_7fr]">
        <aside className="flex flex-col items-center justify-center gap-3 bg-primary-brand/25 px-8 py-10 text-center">
          <span className="mb-3 flex size-20 items-center justify-center rounded-card bg-bg-card/70 text-primary-brand">
            <UserPlus aria-hidden="true" size={40} />
          </span>
          <h1 className="text-section-heading">Create Your Account</h1>
          <p className="max-w-60 text-text-secondary">
            Get started with your iydeed ATS workspace.
          </p>
          <span aria-hidden="true" className="mt-3 flex items-center">
            <span className="size-2.5 rounded-pill bg-primary-brand" />
            <span className="h-px w-3 bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
            <span className="h-px w-3 bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
          </span>
        </aside>

        <div className="flex flex-col justify-center px-6 py-7 sm:px-12">
          <CreateAccountForm />
        </div>
      </section>
    </main>
  );
}
