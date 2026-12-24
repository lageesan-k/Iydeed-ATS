'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { Button, Checkbox, Input } from '@iydeed/ui';
import type { JobFilterKey } from '../search-url';
import type { jobFilters } from '../search-url';

type FilterDefinition = (typeof jobFilters)[number];

type SearchFilterProps = {
  filter: FilterDefinition;
  selectedValues: readonly string[];
  onToggle: (key: JobFilterKey, value: string, selected: boolean) => void;
  onAdd: (key: JobFilterKey, value: string) => void;
};

function optionId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function SearchFilter({ filter, selectedValues, onToggle, onAdd }: SearchFilterProps) {
  const [newValue, setNewValue] = useState('');
  // Keep applied free-form values visible even when no facet options are available.
  const options = [
    ...filter.options,
    ...selectedValues
      .filter((value) => !filter.options.some((option) => option.value === value))
      .map((value) => ({ value, label: value })),
  ];

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = newValue.trim();
    if (value) {
      onAdd(filter.key, value);
      setNewValue('');
    }
  }

  return (
    <details className="relative">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-control border border-border-strong bg-bg-card px-3 py-2 text-small font-medium text-text-body">
        <span className="min-w-0 truncate">{filter.label}</span>
        <span className="flex shrink-0 items-center gap-2 text-text-secondary">
          {selectedValues.length > 0 && (
            <span className="rounded-pill bg-bg-selected px-2 py-0.5 text-caption text-primary-text">
              {selectedValues.length}
            </span>
          )}
          <ChevronDown aria-hidden="true" size={16} />
        </span>
      </summary>
      <div className="absolute left-0 top-full z-20 mt-2 w-72 rounded-card border border-border bg-bg-card p-4 shadow-menu">
        {options.length > 0 && (
          <fieldset className="flex max-h-60 flex-col gap-2 overflow-y-auto">
            <legend className="mb-2 text-small font-semibold text-text-body">
              Select {filter.label.toLowerCase()}
            </legend>
            {options.map((option) => (
              <Checkbox
                key={option.value}
                id={`${filter.key}-${optionId(option.value)}`}
                label={option.label}
                checked={selectedValues.includes(option.value)}
                onChange={(event) =>
                  onToggle(filter.key, option.value, event.currentTarget.checked)
                }
              />
            ))}
          </fieldset>
        )}
        {filter.options.length === 0 && (
          <form className="mt-3 flex items-end gap-2" onSubmit={handleAdd}>
            <div className="min-w-0 flex-1">
              <Input
                label={`Add ${filter.label.toLowerCase()}`}
                value={newValue}
                onChange={(event) => setNewValue(event.target.value)}
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className="flex shrink-0 items-center gap-1"
              aria-label={`Add ${filter.label.toLowerCase()} filter`}
            >
              <Plus aria-hidden="true" size={16} />
              Add
            </Button>
          </form>
        )}
      </div>
    </details>
  );
}
