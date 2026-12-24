import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement as h } from 'react';
import { SearchResults } from '../src/features/jobs/components/search-results';

afterEach(cleanup);

describe('SearchResults', () => {
  it('shows loading and unavailable-sort states separately', () => {
    const loading = render(
      h(SearchResults, {
        results: { status: 'loading' },
        page: 1,
        onPageChange: () => undefined,
        onClearFilters: () => undefined,
      }),
    );
    assert.ok(screen.getByText('Loading matching jobs…'));

    loading.rerender(
      h(SearchResults, {
        results: { status: 'unavailable' },
        page: 1,
        onPageChange: () => undefined,
        onClearFilters: () => undefined,
      }),
    );
    assert.ok(
      screen.getByText('Choose “Deadline soonest” to search while newest sorting is unavailable.'),
    );
  });

  it('shows API errors instead of an empty-results state', () => {
    render(
      h(SearchResults, {
        results: { status: 'error', message: 'Search service unavailable.' },
        page: 1,
        onPageChange: () => undefined,
        onClearFilters: () => undefined,
      }),
    );

    assert.ok(screen.getByRole('alert'));
    assert.ok(screen.getByText('Search service unavailable.'));
    assert.equal(screen.queryByText('No jobs match your search'), null);
  });

  it('renders a successful empty state and clears filters on request', () => {
    let cleared = false;
    render(
      h(SearchResults, {
        results: {
          status: 'success',
          jobs: [],
          totalCount: 0,
          page: 1,
          pageSize: 20,
        },
        page: 1,
        onPageChange: () => undefined,
        onClearFilters: () => {
          cleared = true;
        },
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    assert.equal(cleared, true);
  });

  it('uses the server-clamped page when changing pages', () => {
    const requestedPages: number[] = [];
    render(
      h(SearchResults, {
        results: {
          status: 'success',
          jobs: [],
          totalCount: 45,
          page: 2,
          pageSize: 20,
        },
        page: 10_000,
        onPageChange: (page) => requestedPages.push(page),
        onClearFilters: () => undefined,
      }),
    );

    assert.ok(screen.getByText('Page 2 of 3'));
    fireEvent.click(screen.getByRole('button', { name: /Previous/ }));
    fireEvent.click(screen.getByRole('button', { name: /Next/ }));
    assert.deepEqual(requestedPages, [1, 3]);
  });
});
