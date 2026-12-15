import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, FileText, ListChecks, Search, UserPlus } from 'lucide-react';
import { Stepper } from '@iydeed/ui';
import { CreateAccountForm } from '../components/create-account-form';

const STEPS = [{ label: 'Create Account' }, { label: 'Verify Email' }, { label: 'Setup Profile' }];

const BENEFITS = [
  { icon: Search, text: 'Discover roles from verified companies' },
  { icon: FileText, text: 'Apply quickly with your saved profile' },
  { icon: ListChecks, text: 'Track your applications and interviews' },
];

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

      <Image alt="iydeed" height={65} priority src="/iydeed-logo.svg" width={160} />

      <div className="w-full max-w-md">
        <Stepper currentStep={0} label="Sign up progress" steps={STEPS} />
      </div>

      <section className="grid w-full max-w-[1040px] overflow-hidden rounded-dialog border border-border bg-bg-card shadow-menu md:grid-cols-[5fr_7fr]">
        <aside className="relative isolate flex flex-col justify-center overflow-hidden bg-linear-to-br from-primary-brand to-primary px-8 py-7 text-on-primary sm:px-10">
          <span
            aria-hidden="true"
            className="absolute -right-16 -top-16 -z-10 size-56 rounded-pill bg-on-primary/10"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-20 -left-12 -z-10 size-48 rounded-pill bg-on-primary/10"
          />

          <div className="flex max-w-sm flex-col gap-8">
            <div className="flex flex-col gap-4">
              <span className="flex size-12 items-center justify-center rounded-card bg-on-primary/15 ring-1 ring-on-primary/30">
                <UserPlus aria-hidden="true" size={24} />
              </span>
              <h1 className="text-page-heading">Create Your Account</h1>
              <p className="text-reading text-on-primary/90">
                Join iydeed to find jobs that match your skills and apply in minutes.
              </p>
            </div>

            <ul className="hidden flex-col divide-y divide-on-primary/15 rounded-card bg-on-primary/10 ring-1 ring-on-primary/20 backdrop-blur-sm md:flex">
              {BENEFITS.map(({ icon: Icon, text }) => (
                <li className="flex items-center gap-3 px-4 py-3 text-body font-medium" key={text}>
                  <Icon aria-hidden="true" className="shrink-0" size={18} />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex flex-col justify-center px-6 py-7 sm:px-12">
          <CreateAccountForm />
        </div>
      </section>
    </main>
  );
}
