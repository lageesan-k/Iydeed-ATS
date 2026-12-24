import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '@iydeed/ui';
import { createElement as h } from 'react';
import { JobDetailsActions } from '../src/features/jobs/components/job-details-actions';
import { JobCard } from '../src/features/jobs/components/job-card';
import { SaveJobButton } from '../src/features/jobs/components/save-job-button';
import {
  SavedJobsProvider,
  type PendingSaveIntent,
  type SavedJobsApi,
} from '../src/features/jobs/saved-jobs-context';
import { getJobDetailsPath } from '../src/features/jobs/job-details-url';
import type { ReactNode } from 'react';
import type { JobCardData, SavedJobListItem } from '../src/features/jobs/types';

const job: JobCardData = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Product Designer',
  category: 'Design',
  location: 'Colombo',
  employmentType: 'FULL_TIME',
  workMode: 'HYBRID',
  applicationDeadline: '2026-12-31',
  organization: { displayName: 'Acme', industry: 'Technology' },
};

const savedJob: SavedJobListItem = {
  id: job.id,
  title: job.title,
  category: job.category,
  location: job.location,
  employmentType: job.employmentType,
  workMode: job.workMode,
  savedAt: '2026-12-20T12:00:00.000Z',
  acceptingApplications: true,
  organization: { displayName: job.organization.displayName, industry: 'Technology' },
};

function testApi(overrides: Partial<SavedJobsApi> = {}): SavedJobsApi {
  return {
    listSavedJobs: async () => [],
    saveJob: async () => undefined,
    unsaveJob: async () => undefined,
    ...overrides,
  };
}

function renderWithSavedJobs(
  children: ReactNode,
  options: {
    authState?: 'unavailable' | 'signedOut' | 'signedIn';
    api?: SavedJobsApi;
    onSignInRequired?: (intent: PendingSaveIntent) => void;
  } = {},
) {
  return render(
    h(ToastProvider, {
      children: h(SavedJobsProvider, { ...options, children }),
    }),
  );
}

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/jobs?keyword=qa');
});

describe('SaveJobButton', () => {
  it('is disabled and does not claim a save when auth and persistence are unavailable', () => {
    renderWithSavedJobs(h(SaveJobButton, { jobId: job.id, jobTitle: job.title }));

    const button = screen.getByRole('button', {
      name: `Saved jobs unavailable for ${job.title}`,
    });
    assert.equal(button.hasAttribute('disabled'), true);
    fireEvent.click(button);
    assert.equal(screen.queryByText('Job saved.'), null);
  });

  it('disables the control while saved state is loading', async () => {
    let finishLoad: ((jobs: readonly SavedJobListItem[]) => void) | undefined;
    const api = testApi({
      listSavedJobs: () =>
        new Promise<readonly SavedJobListItem[]>((resolve) => {
          finishLoad = resolve;
        }),
    });
    renderWithSavedJobs(h(SaveJobButton, { jobId: job.id, jobTitle: job.title }), {
      authState: 'signedIn',
      api,
    });

    const button = screen.getByRole('button', {
      name: `Loading saved status for ${job.title}`,
    });
    assert.equal(button.hasAttribute('disabled'), true);
    assert.equal(button.getAttribute('aria-busy'), 'true');

    await act(async () => {
      finishLoad?.([]);
    });
    await screen.findByRole('button', { name: `Save ${job.title}` });
  });

  it('passes a pending save intent to the future sign-in flow without a success toast', () => {
    const requests: PendingSaveIntent[] = [];
    renderWithSavedJobs(h(SaveJobButton, { jobId: job.id, jobTitle: job.title }), {
      authState: 'signedOut',
      onSignInRequired: (intent) => {
        requests.push(intent);
      },
    });

    fireEvent.click(screen.getByRole('button', { name: `Sign in to save ${job.title}` }));
    assert.deepEqual(requests, [{ jobId: job.id, returnTo: '/jobs?keyword=qa' }]);
    assert.equal(screen.queryByText('Job saved.'), null);
  });

  it('shares save and unsave changes and confirms only completed operations', async () => {
    const saved: string[] = [];
    const api = testApi({
      saveJob: async (jobId) => {
        saved.push(jobId);
      },
      unsaveJob: async (jobId) => {
        saved.splice(saved.indexOf(jobId), 1);
      },
      listSavedJobs: async () => saved.map(() => savedJob),
    });
    renderWithSavedJobs(
      h(
        'div',
        null,
        h(SaveJobButton, { jobId: job.id, jobTitle: job.title }),
        h(SaveJobButton, { jobId: job.id, jobTitle: job.title }),
      ),
      { authState: 'signedIn', api },
    );

    const buttons = await screen.findAllByRole('button', { name: `Save ${job.title}` });
    fireEvent.click(buttons[0]);
    await waitFor(() => {
      assert.equal(buttons[0].getAttribute('aria-pressed'), 'true');
      assert.equal(buttons[1].getAttribute('aria-pressed'), 'true');
    });
    assert.equal(screen.getByText('Job saved.').textContent, 'Job saved.');

    fireEvent.click(buttons[1]);
    await waitFor(() => {
      assert.equal(buttons[0].getAttribute('aria-pressed'), 'false');
      assert.equal(buttons[1].getAttribute('aria-pressed'), 'false');
    });
    assert.equal(
      screen.getByText('Job removed from saved jobs.').textContent,
      'Job removed from saved jobs.',
    );
  });

  it('keeps state unsaved and shows failure feedback when saving fails', async () => {
    const api = testApi({
      saveJob: async () => {
        throw new Error('request failed');
      },
    });
    renderWithSavedJobs(h(SaveJobButton, { jobId: job.id, jobTitle: job.title }), {
      authState: 'signedIn',
      api,
    });

    const button = await screen.findByRole('button', { name: `Save ${job.title}` });
    fireEvent.click(button);
    await screen.findByRole('alert');
    assert.equal(button.getAttribute('aria-pressed'), 'false');
    assert.equal(screen.queryByText('Job saved.'), null);
  });

  it('keeps a pending save disabled across controls for the same job', async () => {
    let finishSave: (() => void) | undefined;
    const api = testApi({
      saveJob: () =>
        new Promise<void>((resolve) => {
          finishSave = resolve;
        }),
    });
    renderWithSavedJobs(
      h(
        'div',
        null,
        h(SaveJobButton, { jobId: job.id, jobTitle: job.title }),
        h(SaveJobButton, { jobId: job.id, jobTitle: job.title }),
      ),
      { authState: 'signedIn', api },
    );

    const buttons = await screen.findAllByRole('button', { name: `Save ${job.title}` });
    fireEvent.click(buttons[0]);
    await waitFor(() => {
      assert.equal(buttons[0].hasAttribute('disabled'), true);
      assert.equal(buttons[1].hasAttribute('disabled'), true);
      assert.equal(buttons[1].getAttribute('aria-busy'), 'true');
    });
    assert.equal(screen.queryByText('Job saved.'), null);

    await act(async () => {
      finishSave?.();
    });
    await waitFor(() => {
      assert.equal(buttons[0].getAttribute('aria-pressed'), 'true');
      assert.equal(buttons[1].getAttribute('aria-pressed'), 'true');
    });
  });

  it('keeps the card and details controls synchronized for the same job', async () => {
    const api = testApi();
    renderWithSavedJobs(
      h(
        'div',
        null,
        h('ul', null, h(JobCard, { job })),
        h(JobDetailsActions, {
          jobId: job.id,
          jobTitle: job.title,
          acceptingApplications: true,
        }),
      ),
      { authState: 'signedIn', api },
    );

    const [cardButton, detailsButton] = await screen.findAllByRole('button', {
      name: `Save ${job.title}`,
    });
    fireEvent.click(cardButton);
    await waitFor(() => {
      assert.equal(cardButton.getAttribute('aria-pressed'), 'true');
      assert.equal(detailsButton.getAttribute('aria-pressed'), 'true');
    });
  });

  it('keeps the card navigation link separate from its Save button', () => {
    renderWithSavedJobs(h('ul', null, h(JobCard, { job })));

    const link = screen.getByRole('link', { name: /Product Designer/ });
    const button = screen.getByRole('button', {
      name: `Saved jobs unavailable for ${job.title}`,
    });
    assert.equal(link.getAttribute('href'), getJobDetailsPath(job.id));
    assert.equal(button.closest('a'), null);
  });

  it('uses the same Save control on the job details page', () => {
    renderWithSavedJobs(
      h(JobDetailsActions, {
        jobId: job.id,
        jobTitle: job.title,
        acceptingApplications: true,
      }),
    );

    assert.equal(
      screen
        .getByRole('button', { name: `Saved jobs unavailable for ${job.title}` })
        .hasAttribute('disabled'),
      true,
    );
  });
});
