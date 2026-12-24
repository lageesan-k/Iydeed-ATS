import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, render, screen } from '@testing-library/react';
import { ToastProvider } from '@iydeed/ui';
import { createElement as h } from 'react';
import { LatestJobsSection } from '../src/features/jobs/components/latest-jobs-section';
import { SavedJobsProvider } from '../src/features/jobs/saved-jobs-context';
import type { JobCardData } from '../src/features/jobs/types';

function job(index: number): JobCardData {
  return {
    id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
    title: `Role ${index}`,
    category: index % 2 === 0 ? null : 'Design',
    location: 'Colombo',
    employmentType: index % 2 === 0 ? null : 'FULL_TIME',
    workMode: index % 2 === 0 ? null : 'HYBRID',
    applicationDeadline: null,
    organization: { displayName: `Organization ${index}`, industry: null },
  };
}

function renderLatest(jobs: readonly JobCardData[] | null) {
  return render(
    h(ToastProvider, {
      children: h(SavedJobsProvider, {
        children: h(LatestJobsSection, { jobs, findJobsHref: '/jobs' }),
      }),
    }),
  );
}

afterEach(cleanup);

describe('LatestJobsSection', () => {
  it('renders the provided order and shows no more than eight jobs', () => {
    renderLatest(Array.from({ length: 10 }, (_, index) => job(index + 1)));

    const cards = screen.getAllByRole('link', { name: /Role \d+/ });
    assert.equal(cards.length, 8);
    assert.match(cards[0].textContent ?? '', /Role 1/);
    assert.match(cards[7].textContent ?? '', /Role 8/);
    assert.equal(screen.queryByText('Role 9'), null);
  });

  it('distinguishes a pending feed from a successfully empty feed', () => {
    const pending = renderLatest(null);
    assert.ok(
      screen.getByText('Latest jobs will appear here when the public jobs API is connected.'),
    );

    pending.unmount();
    renderLatest([]);
    assert.ok(screen.getByText('No open jobs right now.'));
  });
});
