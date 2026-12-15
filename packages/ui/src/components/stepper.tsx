import type { ReactNode } from 'react';

export type StepperStep = {
  label: string;
  description?: string;
};

export type StepperProps = {
  steps: StepperStep[];
  currentStep: number;
  label?: string;
  onStepChange?: (index: number) => void;
};

export function Stepper({ steps, currentStep, label = 'Progress', onStepChange }: StepperProps) {
  return (
    <nav className="iy-stepper" aria-label={label}>
      <ol>
        {steps.map((step, index) => {
          const state =
            index < currentStep ? 'complete' : index === currentStep ? 'current' : 'upcoming';
          const content: ReactNode = (
            <>
              <span className="iy-stepper__number" aria-hidden="true">
                {index < currentStep ? '✓' : index + 1}
              </span>
              <span className="iy-stepper__copy">
                <span className="iy-stepper__label">{step.label}</span>
                {step.description && (
                  <span className="iy-stepper__description">{step.description}</span>
                )}
              </span>
            </>
          );
          return (
            <li
              className={`iy-stepper__step iy-stepper__step--${state}`}
              key={`${step.label}-${index}`}
            >
              {index < steps.length - 1 && (
                <span className="iy-stepper__connector" aria-hidden="true" />
              )}
              {onStepChange && index < currentStep ? (
                <button
                  type="button"
                  className="iy-stepper__button"
                  onClick={() => onStepChange(index)}
                >
                  {content}
                </button>
              ) : (
                <span aria-current={state === 'current' ? 'step' : undefined}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
