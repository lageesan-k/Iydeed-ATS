'use client';
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { Button, Input, Select, Switch } from '@iydeed/ui';
import type { QuestionType, SaveApplicationQuestion } from '../types';
import type { QuestionErrors } from './application-settings-form';

type QuestionCardProps = {
  index: number;
  total: number;
  question: SaveApplicationQuestion;
  errors: QuestionErrors;
  onChange: (question: SaveApplicationQuestion) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDropFrom: (from: number) => void;
};

export function QuestionCard({
  index,
  total,
  question,
  errors,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDropFrom,
}: QuestionCardProps) {
  function updateType(type: QuestionType) {
    onChange({
      ...question,
      type,
      options:
        type === 'MULTIPLE_CHOICE'
          ? question.options.length > 0
            ? question.options
            : ['', '']
          : [],
    });
  }

  return (
    <section
      className="flex flex-col gap-4 rounded-control border border-border bg-bg-page p-4"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        if (!event.dataTransfer.types.includes('text/plain')) return;
        const from = Number(event.dataTransfer.getData('text/plain'));
        if (Number.isInteger(from)) onDropFrom(from);
      }}
    >
      <header className="flex items-center gap-2">
        <Button
          aria-label={`Drag to reorder Question ${index + 1}`}
          className="cursor-grab px-2"
          draggable
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', String(index));
          }}
          type="button"
          variant="text"
        >
          <GripVertical aria-hidden="true" size={18} />
        </Button>
        <h3 className="mr-auto text-body font-semibold">Question {index + 1}</h3>
        <Button
          aria-label={`Move Question ${index + 1} up`}
          disabled={index === 0}
          onClick={onMoveUp}
          type="button"
          variant="text"
        >
          <ArrowUp aria-hidden="true" size={16} />
          <span className="sr-only">Move up</span>
        </Button>
        <Button
          aria-label={`Move Question ${index + 1} down`}
          disabled={index === total - 1}
          onClick={onMoveDown}
          type="button"
          variant="text"
        >
          <ArrowDown aria-hidden="true" size={16} />
          <span className="sr-only">Move down</span>
        </Button>
        <Button
          aria-label={`Delete Question ${index + 1}`}
          onClick={onDelete}
          type="button"
          variant="text"
        >
          <Trash2 aria-hidden="true" size={16} />
        </Button>
      </header>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <Input
          error={errors.text}
          label="Question text"
          maxLength={300}
          onChange={(event) => onChange({ ...question, text: event.target.value })}
          placeholder="e.g. How many years of experience do you have?"
          value={question.text}
        />
        <Select
          label="Answer type"
          onChange={(event) => updateType(event.target.value as QuestionType)}
          options={[
            { value: 'YES_NO', label: 'Yes / No' },
            { value: 'MULTIPLE_CHOICE', label: 'Multiple choice' },
            { value: 'TEXT', label: 'Text answer' },
          ]}
          value={question.type}
        />
      </div>

      {question.type === 'MULTIPLE_CHOICE' && (
        <fieldset className="flex flex-col gap-3">
          <legend className="iy-field__label">Answer options</legend>
          {question.options.map((option, optionIndex) => (
            <div className="grid grid-cols-[1fr_auto] items-start gap-2" key={optionIndex}>
              <Input
                error={errors.optionErrors?.[optionIndex]}
                label={<span className="sr-only">Option {optionIndex + 1}</span>}
                maxLength={100}
                onChange={(event) => {
                  const options = [...question.options];
                  options[optionIndex] = event.target.value;
                  onChange({ ...question, options });
                }}
                placeholder={`Option ${optionIndex + 1}`}
                value={option}
              />
              <Button
                aria-label={`Remove option ${optionIndex + 1}`}
                className="mt-1"
                onClick={() =>
                  onChange({
                    ...question,
                    options: question.options.filter((_, position) => position !== optionIndex),
                  })
                }
                type="button"
                variant="text"
              >
                <X aria-hidden="true" size={16} />
              </Button>
            </div>
          ))}
          {errors.options && <p className="iy-field__error">{errors.options}</p>}
          <Button
            className="self-start"
            disabled={question.options.length >= 10}
            onClick={() => onChange({ ...question, options: [...question.options, ''] })}
            type="button"
            variant="outline"
          >
            <Plus aria-hidden="true" size={16} />
            Add option
          </Button>
        </fieldset>
      )}

      <Switch
        checked={question.required}
        label="Required"
        onChange={(event) => onChange({ ...question, required: event.target.checked })}
      />
    </section>
  );
}
