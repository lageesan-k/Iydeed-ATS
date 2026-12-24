import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement as h } from 'react';
import { SearchFilter } from '../src/features/jobs/components/search-filter';
import { jobFilters } from '../src/features/jobs/search-url';

afterEach(cleanup);

describe('SearchFilter', () => {
  it('only offers predefined values for enum filters', () => {
    const selected: Array<[string, boolean]> = [];
    render(
      h(SearchFilter, {
        filter: jobFilters[2],
        selectedValues: [],
        onToggle: (_key, value, checked) => selected.push([value, checked]),
        onAdd: () => undefined,
      }),
    );

    fireEvent.click(screen.getByLabelText('Full-time'));
    assert.deepEqual(selected, [['FULL_TIME', true]]);
    assert.equal(screen.queryByLabelText('Add employment type'), null);
  });

  it('retains free-form input for text-based filters', () => {
    const added: string[] = [];
    render(
      h(SearchFilter, {
        filter: jobFilters[1],
        selectedValues: [],
        onToggle: () => undefined,
        onAdd: (_key, value) => added.push(value),
      }),
    );

    fireEvent.change(screen.getByLabelText('Add location'), {
      target: { value: 'Kandy' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add location filter' }));
    assert.deepEqual(added, ['Kandy']);
  });
});
