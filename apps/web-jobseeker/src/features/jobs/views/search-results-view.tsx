'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Select } from '@iydeed/ui';
import { X } from 'lucide-react';
import { ApiError } from '@/lib/api-client';
import { JobSearchForm } from '../components/job-search-form';
import { SearchFilter } from '../components/search-filter';
import { SearchResults } from '../components/search-results';
import type { SearchResultsState } from '../components/search-results';
import { getPublicJobs } from '../public-jobs-api';
import {
  clearFilterValues,
  getDeadlineJobsQuery,
  getFilterOptionLabel,
  getPageNumber,
  getSort,
  jobFilters,
  jobsHref,
  removeFilterValue,
  setFilterValue,
} from '../search-url';
import type { JobFilterKey } from '../search-url';

function preservedSearchParams(parameters: URLSearchParams): Array<[string, string]> {
  return Array.from(parameters.entries()).filter(
    ([key]) => key !== 'keyword' && key !== 'location' && key !== 'page',
  );
}

export function SearchResultsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parameters = new URLSearchParams(searchParams.toString());
  const query = searchParams.toString();
  const currentPage = getPageNumber(parameters);
  const sort = getSort(parameters);
  const keyword = parameters.get('keyword') ?? '';
  const locations = parameters.getAll('location');
  const location = locations[0] ?? '';
  const hasFilters = jobFilters.some(({ key }) => parameters.getAll(key).length > 0);
  const [requestState, setRequestState] = useState<{
    query: string;
    results: SearchResultsState;
  } | null>(null);
  const results: SearchResultsState =
    sort !== 'deadlineSoonest'
      ? { status: 'unavailable' }
      : requestState?.query === query
        ? requestState.results
        : { status: 'loading' };

  useEffect(() => {
    if (getSort(new URLSearchParams(query)) !== 'deadlineSoonest') {
      return;
    }

    const controller = new AbortController();
    let active = true;
    void getPublicJobs(getDeadlineJobsQuery(new URLSearchParams(query)), controller.signal)
      .then((response) => {
        if (!active) return;
        setRequestState({
          query,
          results: {
            status: 'success',
            jobs: response.items,
            totalCount: response.total,
            page: response.page,
            pageSize: response.pageSize,
          },
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setRequestState({
          query,
          results: {
            status: 'error',
            message:
              error instanceof ApiError
                ? error.message
                : 'Job results could not be loaded. Please try again.',
          },
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [query]);

  function commit(next: URLSearchParams) {
    // Push committed query changes so browser Back and Forward restore the results state.
    router.push(jobsHref(next), { scroll: false });
  }

  function toggleFilter(key: JobFilterKey, value: string, selected: boolean) {
    commit(setFilterValue(parameters, key, value, selected));
  }

  function addFilter(key: JobFilterKey, value: string) {
    const next = new URLSearchParams(parameters);
    if (!next.getAll(key).includes(value)) next.append(key, value);
    next.delete('page');
    commit(next);
  }

  function removeChip(key: JobFilterKey, value: string) {
    commit(removeFilterValue(parameters, key, value));
  }

  function clearFilters() {
    commit(clearFilterValues(parameters));
  }

  function changeSort(value: string) {
    const next = new URLSearchParams(parameters);
    next.set('sort', value);
    next.delete('page');
    commit(next);
  }

  function changePage(page: number) {
    if (page < 1) return;
    const next = new URLSearchParams(parameters);
    next.set('page', String(page));
    commit(next);
  }

  const filterChips = jobFilters.flatMap(({ key, label }) =>
    parameters.getAll(key).map((value) => ({
      key,
      label,
      value: getFilterOptionLabel(key, value),
      rawValue: value,
    })),
  );

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-8 py-8">
      <header className="mb-8">
        <h1 className="text-page-heading text-text-body">Find jobs</h1>
      </header>

      <JobSearchForm
        key={query}
        initialKeyword={keyword}
        initialLocation={location}
        initialLocationValues={locations}
        preservedParams={preservedSearchParams(parameters)}
        submitLabel="Find Jobs"
      />

      <section className="mt-8" aria-labelledby="job-filters-heading">
        <h2 id="job-filters-heading" className="sr-only">
          Filter jobs
        </h2>
        <div className="grid grid-cols-6 gap-3">
          {jobFilters.map((filter) => (
            <SearchFilter
              key={filter.key}
              filter={filter}
              selectedValues={parameters.getAll(filter.key)}
              onToggle={toggleFilter}
              onAdd={addFilter}
            />
          ))}
        </div>

        {filterChips.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Applied filters">
            {filterChips.map(({ key, label, value, rawValue }) => (
              <span
                key={`${key}-${rawValue}`}
                className="inline-flex items-center gap-2 rounded-pill border border-border bg-bg-selected px-3 py-1.5 text-small text-text-body"
              >
                <span>
                  {label}: {value}
                </span>
                <button
                  type="button"
                  className="rounded-circle text-text-secondary hover:text-text-body"
                  aria-label={`Remove ${label} filter ${value}`}
                  onClick={() => removeChip(key, rawValue)}
                >
                  <X aria-hidden="true" size={14} />
                </button>
              </span>
            ))}
            {hasFilters && (
              <Button type="button" variant="text" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        )}
      </section>

      <div className="mb-5 mt-8 flex items-end justify-between gap-6">
        <p className="text-body text-text-secondary">
          {keyword ? `Search: ${keyword}` : 'Browse open jobs'}
        </p>
        <Select
          label="Sort by"
          value={sort}
          onChange={(event) => changeSort(event.currentTarget.value)}
          options={[
            { value: 'newest', label: 'Newest' },
            { value: 'deadlineSoonest', label: 'Deadline soonest' },
          ]}
        />
      </div>

      <SearchResults
        results={results}
        page={currentPage}
        onPageChange={changePage}
        onClearFilters={clearFilters}
      />
    </section>
  );
}
