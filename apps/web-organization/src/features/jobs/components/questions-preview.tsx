'use client';

import { Checkbox, Input, RadioGroup, StatusBadge } from '@iydeed/ui';
import type { ApplicationSettingsValues } from './application-settings-form';

type QuestionsPreviewProps = {
  values: ApplicationSettingsValues;
};

export function QuestionsPreview({ values }: QuestionsPreviewProps) {
  return (
    <aside className="h-fit rounded-card border border-border bg-bg-card p-6">
      <header className="mb-5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-card-title">Candidate Preview</h2>
          <StatusBadge tone="neutral">Preview</StatusBadge>
        </div>
        <p className="text-small text-text-secondary">
          This is how the application section will appear to candidates.
        </p>
      </header>

      {values.applicationMethod === 'EXTERNAL' ? (
        <div className="flex flex-col gap-2 rounded-control border border-border bg-bg-page p-4">
          <h3 className="text-body font-semibold">Apply through the company website</h3>
          {values.externalApplicationUrl ? (
            <p className="break-all text-small text-text-secondary">
              {values.externalApplicationUrl}
            </p>
          ) : (
            <p className="text-small text-text-helper">Add a website URL to preview it here.</p>
          )}
        </div>
      ) : values.questions.length === 0 ? (
        <p className="rounded-control border border-dashed border-border p-4 text-small text-text-helper">
          Your screening questions will appear here as you add them.
        </p>
      ) : (
        <ol className="flex flex-col gap-5">
          {values.questions.map((question, index) => (
            <li className="flex flex-col gap-3" key={index}>
              <h3 className="text-body font-medium text-text-body">
                {question.text || `Question ${index + 1}`}
                {question.required && (
                  <span className="ml-1 text-danger" aria-label="required">
                    *
                  </span>
                )}
              </h3>
              {question.type === 'YES_NO' ? (
                <RadioGroup
                  label={<span className="sr-only">Answer to Question {index + 1}</span>}
                  name={`preview-question-${index}`}
                  options={[
                    { value: 'yes', label: 'Yes', disabled: true },
                    { value: 'no', label: 'No', disabled: true },
                  ]}
                />
              ) : question.type === 'MULTIPLE_CHOICE' ? (
                <div className="flex flex-col gap-2">
                  {question.options.map((option, optionIndex) => (
                    <Checkbox
                      disabled
                      key={optionIndex}
                      label={option || `Option ${optionIndex + 1}`}
                    />
                  ))}
                </div>
              ) : (
                <Input
                  disabled
                  label={<span className="sr-only">Answer to Question {index + 1}</span>}
                  placeholder="Your answer"
                />
              )}
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
