import { Suspense } from 'react';
import { SearchResultsView } from '@/features/jobs/views/search-results-view';

function SearchResultsFallback() {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-8 py-8" aria-busy="true">
      <p className="text-body text-text-secondary">Loading job search…</p>
    </section>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<SearchResultsFallback />}>
      <SearchResultsView />
    </Suspense>
  );
}
