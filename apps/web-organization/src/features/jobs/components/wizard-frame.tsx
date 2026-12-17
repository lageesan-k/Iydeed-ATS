'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { PageHeader, Stepper } from '@iydeed/ui';

const wizardSteps = [
  { label: 'Job Details' },
  { label: 'Application Settings & Questions' },
  { label: 'Interview Configuration' },
  { label: 'Recruitment Team Assignment' },
  { label: 'Preview & Publish' },
];

type WizardFrameProps = {
  currentStep: number;
  description: string;
};

export function WizardFrame({ currentStep, description }: WizardFrameProps) {
  return (
    <>
      <PageHeader
        actions={
          <Link className="iy-button iy-button--outline" href="/my-jobs">
            <X aria-hidden="true" size={16} />
            Cancel
          </Link>
        }
        breadcrumbs={[{ label: 'My Jobs', href: '/my-jobs' }, { label: 'Set Up Job' }]}
        description={description}
        renderLink={({ href, children }) => <Link href={href}>{children}</Link>}
        title="Set Up Job"
      />
      <div className="-mt-6">
        <Stepper currentStep={currentStep} label="Job opening steps" steps={wizardSteps} />
      </div>
    </>
  );
}
