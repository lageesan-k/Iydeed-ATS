'use client';

import { useState, type FormEvent } from 'react';
import { RadioGroup, Input, Button } from '@iydeed/ui';
import type {
  ApplicationMethod,
  QuestionType,
  SaveApplicationSettingsRequest,
  SaveApplicationQuestion,
} from '../types';
import type { SaveIntent } from './job-details-form';
import { QuestionCard } from './question-card';

export type ApplicationSettingsValues = SaveApplicationSettingsRequest;

export type QuestionErrors = {
  text?: string;
  options?: string;
  optionErrors?: (string | undefined)[];
};

export type ApplicationSettingsErrors = {
  applicationMethod?: string;
  externalApplicationUrl?: string;
  questions?: string;
  questionErrors: QuestionErrors[];
};

type ApplicationSettingsFormProps = {
  id: string;
  initialValues: ApplicationSettingsValues;
  serverErrors?: Record<string, string>;
  onEdit?: () => void;
  onInvalid?: () => void;
  onValuesChange?: (values: ApplicationSettingsValues) => void;
  onSubmit: (settings: SaveApplicationSettingsRequest, intent: SaveIntent) => void;
};

const cardClass = 'flex flex-col gap-6 rounded-card border border-border bg-bg-card p-6';

export function createEmptyApplicationSettings(): ApplicationSettingsValues {
  return {
    applicationMethod: 'IYDEED',
    externalApplicationUrl: null,
    questions: [],
  };
}

function isHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function validate(
  values: ApplicationSettingsValues,
  intent: SaveIntent,
): ApplicationSettingsErrors {
  const errors: ApplicationSettingsErrors = { questionErrors: [] };
  const url = values.externalApplicationUrl?.trim() ?? '';

  if (url.length > 500) errors.externalApplicationUrl = 'Use 500 characters or fewer.';
  else if (url && !isHttpsUrl(url)) {
    errors.externalApplicationUrl = 'Enter a valid website URL beginning with https://.';
  } else if (intent === 'continue' && values.applicationMethod === 'EXTERNAL' && !url) {
    errors.externalApplicationUrl = 'Enter the external application URL.';
  }

  if (values.questions.length > 10) errors.questions = 'Add no more than 10 questions.';

  values.questions.forEach((question, index) => {
    const questionErrors: QuestionErrors = {};
    if (question.text.length > 300) questionErrors.text = 'Use 300 characters or fewer.';
    else if (
      intent === 'continue' &&
      values.applicationMethod === 'IYDEED' &&
      !question.text.trim()
    ) {
      questionErrors.text = 'Enter a question.';
    }

    if (question.options.length > 10) questionErrors.options = 'Add no more than 10 options.';
    questionErrors.optionErrors = question.options.map((option) =>
      option.length > 100 ? 'Use 100 characters or fewer.' : undefined,
    );

    if (
      intent === 'continue' &&
      values.applicationMethod === 'IYDEED' &&
      question.type === 'MULTIPLE_CHOICE'
    ) {
      const nonEmptyOptions = question.options.filter((option) => option.trim());
      if (nonEmptyOptions.length < 2) {
        questionErrors.options = 'Add at least 2 non-empty options.';
      }
      question.options.forEach((option, optionIndex) => {
        if (!option.trim()) {
          questionErrors.optionErrors![optionIndex] = 'Enter an option.';
        }
      });
    }

    errors.questionErrors[index] = questionErrors;
  });

  return errors;
}

function serverError(
  errors: Record<string, string>,
  field: string,
  questionIndex?: number,
  optionIndex?: number,
) {
  if (questionIndex === undefined) return errors[field];
  if (optionIndex !== undefined) {
    return errors[`questions.${questionIndex}.options.${optionIndex}`];
  }
  return errors[`questions.${questionIndex}.${field}`];
}

export function ApplicationSettingsForm({
  id,
  initialValues,
  serverErrors = {},
  onEdit,
  onInvalid,
  onValuesChange,
  onSubmit,
}: ApplicationSettingsFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<ApplicationSettingsErrors>({ questionErrors: [] });

  function updateValues(next: ApplicationSettingsValues) {
    setValues(next);
    onValuesChange?.(next);
    setErrors({ questionErrors: [] });
    onEdit?.();
  }

  function updateQuestion(index: number, question: SaveApplicationQuestion) {
    updateValues({
      ...values,
      questions: values.questions.map((current, position) =>
        position === index ? question : current,
      ),
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent: SaveIntent = submitter?.value === 'continue' ? 'continue' : 'draft';
    const nextErrors = validate(values, intent);
    setErrors(nextErrors);
    const invalid =
      Object.keys(nextErrors).some(
        (key) =>
          key !== 'questionErrors' && Boolean(nextErrors[key as keyof ApplicationSettingsErrors]),
      ) ||
      nextErrors.questionErrors.some(
        (question) =>
          Boolean(question.text || question.options) || question.optionErrors?.some(Boolean),
      );
    if (invalid) {
      onInvalid?.();
      return;
    }

    onSubmit(
      {
        ...values,
        externalApplicationUrl: values.externalApplicationUrl?.trim() || null,
        questions: values.questions.map((question) => ({
          ...question,
          text: question.text.trim(),
          options:
            question.type === 'MULTIPLE_CHOICE'
              ? question.options.map((option) => option.trim())
              : [],
        })),
      },
      intent,
    );
  }

  function reorderQuestions(from: number, to: number) {
    if (to < 0 || to >= values.questions.length || from === to) return;
    const questions = [...values.questions];
    const [moved] = questions.splice(from, 1);
    questions.splice(to, 0, moved);
    updateValues({ ...values, questions });
  }

  const methodOptions = [
    {
      value: 'IYDEED',
      label: (
        <span className="flex flex-col gap-1 rounded-control border border-border p-4">
          <strong className="text-body text-text-body">Apply through iydeed ATS</strong>
          <span className="text-small text-text-secondary">
            Candidates apply here and are tracked inside iydeed.
          </span>
        </span>
      ),
    },
    {
      value: 'EXTERNAL',
      label: (
        <span className="flex flex-col gap-1 rounded-control border border-border p-4">
          <strong className="text-body text-text-body">Apply Through Website</strong>
          <span className="text-small text-text-secondary">
            Send candidates to your company’s application website.
          </span>
        </span>
      ),
    },
  ];

  return (
    <form className="flex flex-col gap-6" id={id} noValidate onSubmit={handleSubmit}>
      <section className={cardClass}>
        <header className="flex flex-col gap-1">
          <h2 className="text-card-title">Application Settings</h2>
          <p className="text-small text-text-secondary">
            Choose where candidates will complete their application.
          </p>
        </header>

        <RadioGroup
          error={errors.applicationMethod ?? serverErrors.applicationMethod}
          label="Application Method"
          name="applicationMethod"
          onValueChange={(value) =>
            updateValues({ ...values, applicationMethod: value as ApplicationMethod })
          }
          options={methodOptions}
          value={values.applicationMethod}
        />

        {values.applicationMethod === 'EXTERNAL' && (
          <Input
            error={errors.externalApplicationUrl ?? serverErrors.externalApplicationUrl}
            label="External Application URL"
            maxLength={500}
            onChange={(event) =>
              updateValues({ ...values, externalApplicationUrl: event.target.value })
            }
            placeholder="https://careers.example.com/apply"
            type="url"
            value={values.externalApplicationUrl ?? ''}
          />
        )}
      </section>

      {values.applicationMethod === 'IYDEED' && (
        <section className={cardClass}>
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-card-title">Additional Questions</h2>
              <p className="text-small text-text-secondary">
                Ask optional screening questions. Add up to 10.
              </p>
            </div>
            <Button
              disabled={values.questions.length >= 10}
              onClick={() =>
                updateValues({
                  ...values,
                  questions: [
                    ...values.questions,
                    { text: '', type: 'TEXT' as QuestionType, required: false, options: [] },
                  ],
                })
              }
              type="button"
              variant="outline"
            >
              + Add Question
            </Button>
          </header>
          {errors.questions && <p className="iy-field__error">{errors.questions}</p>}
          {values.questions.length === 0 ? (
            <p className="text-small text-text-helper">No additional questions added.</p>
          ) : (
            <ol className="flex flex-col gap-4">
              {values.questions.map((question, index) => (
                <li key={index}>
                  <QuestionCard
                    errors={{
                      text:
                        errors.questionErrors[index]?.text ??
                        serverError(serverErrors, 'text', index),
                      options:
                        errors.questionErrors[index]?.options ??
                        serverError(serverErrors, 'options', index),
                      optionErrors:
                        errors.questionErrors[index]?.optionErrors ??
                        question.options.map((_, optionIndex) =>
                          serverError(serverErrors, 'options', index, optionIndex),
                        ),
                    }}
                    index={index}
                    onChange={(next) => updateQuestion(index, next)}
                    onDelete={() =>
                      updateValues({
                        ...values,
                        questions: values.questions.filter((_, position) => position !== index),
                      })
                    }
                    onDropFrom={(from) => reorderQuestions(from, index)}
                    onMoveUp={() => reorderQuestions(index, index - 1)}
                    onMoveDown={() => reorderQuestions(index, index + 1)}
                    question={question}
                    total={values.questions.length}
                  />
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </form>
  );
}
