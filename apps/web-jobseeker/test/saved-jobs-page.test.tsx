import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '@iydeed/ui';
import { createElement as h } from 'react';
import type { ReactNode } from 'react';
import { SavedJobsView } from '../src/features/jobs/views/saved-jobs-view';
import { SavedJobsProvider, type SavedJobsApi } from '../src/features/jobs/saved-jobs-context';
import type { SavedJobListItem } from '../src/features/jobs/types';

const firstSavedJob: SavedJobListItem = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Senior UX Designer',
  category: 'Design',
  location: 'Colombo',
  employmentType: 'FULL_TIME',
  workMode: 'HYBRID',
  savedAt: '2026-12-24T11:00:00.000Z',
  acceptingApplications: true,
  organization: { displayName: 'Acme', industry: 'Technology' },
};

const closedSavedJob: SavedJobListItem = {
  ...firstSavedJob,
  id: '00000000-0000-4000-8000-000000000002',
  title: 'Product Designer',
  savedAt: '2026-12-24T10:00:00.000Z',
  acceptingApplications: false,
};

function testApi(overrides: Partial<SavedJobsApi> = {}): SavedJobsApi {
  return {
    listSavedJobs: async () => [],
    saveJob: async () => undefined,
    unsaveJob: async () => undefined,
    ...overrides,
  };
}

function renderSavedJobs(
  options: {
    authState?: 'unavailable' | 'signedOut' | 'signedIn';
    api?: SavedJobsApi;
    children?: ReactNode;
  } = {},
) {
  return render(
    h(ToastProvider, {
      children: h(SavedJobsProvider, {
        authState: options.authState,
        api: options.api,
        children: options.children ?? h(SavedJobsView),
      }),
    }),
  );
}

afterEach(() => {
  cleanup();
});

describe('SavedJobsView', () => {
  it('distinguishes unavailable authentication from an empty list', () => {
    renderSavedJobs();

    assert.ok(
      screen.getByText(
        'Saved jobs are unavailable until sign-in and saved-job access are connected.',
      ),
    );
    assert.equal(screen.queryByText('No saved jobs yet'), null);
  });

  it('asks signed-out visitors to sign in without showing an empty list', () => {
    renderSavedJobs({ authState: 'signedOut' });

    assert.ok(screen.getByText('Sign in to view your saved jobs.'));
    assert.equal(screen.queryByText('No saved jobs yet'), null);
  });

  it('shows loading and error states instead of an empty list', async () => {
    let rejectLoad: ((error: Error) => void) | undefined;
    const api = testApi({
      listSavedJobs: () =>
        new Promise<readonly SavedJobListItem[]>((_resolve, reject) => {
          rejectLoad = reject;
        }),
    });
    renderSavedJobs({ authState: 'signedIn', api });

    assert.ok(screen.getByText('Loading saved jobs…'));
    assert.equal(screen.queryByText('No saved jobs yet'), null);

    await act(async () => {
      rejectLoad?.(new Error('request failed'));
    });
    await screen.findByText('Saved jobs could not be loaded. Your list has not been changed.');
    assert.equal(screen.queryByText('No saved jobs yet'), null);
  });

  it('keeps the received save-time order and labels closed jobs without Apply', async () => {
    renderSavedJobs({
      authState: 'signedIn',
      api: testApi({ listSavedJobs: async () => [firstSavedJob, closedSavedJob] }),
    });

    await screen.findByRole('link', { name: /Senior UX Designer/ });
    assert.ok(screen.getByText('Available'));
    assert.ok(screen.getByText('Applications closed'));
    assert.equal(screen.getAllByRole('button', { name: 'Apply' }).length, 1);
    assert.equal(screen.getByRole('button', { name: 'Apply' }).hasAttribute('disabled'), true);

    const jobLinks = screen.getAllByRole('link', { name: /Designer/ });
    assert.equal(jobLinks[0].textContent?.includes('Senior UX Designer'), true);
    assert.equal(jobLinks[1].textContent?.includes('Product Designer'), true);
  });

  it('shows the empty state and Find jobs link after the final successful removal', async () => {
    const api = testApi({
      listSavedJobs: async () => [firstSavedJob],
      unsaveJob: async () => undefined,
    });
    renderSavedJobs({ authState: 'signedIn', api });

    const removeButton = await screen.findByRole('button', {
      name: `Remove ${firstSavedJob.title} from saved jobs`,
    });
    fireEvent.click(removeButton);

    await screen.findByText('No saved jobs yet');
    assert.equal(screen.getByRole('link', { name: 'Find jobs' }).getAttribute('href'), '/jobs');
  });

  it('shows a zero count only after a successful empty load', async () => {
    renderSavedJobs({
      authState: 'signedIn',
      api: testApi({ listSavedJobs: async () => [] }),
    });

    await screen.findByText('No saved jobs yet');
    assert.ok(screen.getByText('0 jobs'));
    assert.equal(screen.getByRole('link', { name: 'Find jobs' }).getAttribute('href'), '/jobs');
  });

  it('keeps the job listed when removing it fails', async () => {
    const api = testApi({
      listSavedJobs: async () => [firstSavedJob],
      unsaveJob: async () => {
        throw new Error('request failed');
      },
    });
    renderSavedJobs({ authState: 'signedIn', api });

    const removeButton = await screen.findByRole('button', {
      name: `Remove ${firstSavedJob.title} from saved jobs`,
    });
    fireEvent.click(removeButton);

    await screen.findByRole('alert');
    await waitFor(() => {
      assert.ok(screen.getByRole('link', { name: /Senior UX Designer/ }));
      assert.equal(screen.queryByText('No saved jobs yet'), null);
    });
  });
});
