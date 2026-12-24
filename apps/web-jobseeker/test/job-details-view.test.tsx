import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { ToastProvider } from '@iydeed/ui';
import { createElement as h } from 'react';
import JobDetailsError from '../src/app/(public)/jobs/[jobId]/error';
import { JobDetailsView } from '../src/features/jobs/views/job-details-view';
import { SavedJobsProvider } from '../src/features/jobs/saved-jobs-context';
import type { PublicJobDetails } from '../src/features/jobs/job-details-types';

const openJob: PublicJobDetails = {
  id: '00000000-0000-4000-8000-000000000001',
  status: 'PUBLISHED',
  title: 'QA Engineer',
  category: null,
  employmentType: null,
  workMode: null,
  location: 'Colombo',
  numberOfVacancies: 1,
  applicationDeadline: null,
  acceptingApplications: true,
  publishedAt: null,
  summary: 'Test software quality.',
  responsibilities: [],
  requiredQualifications: [],
  preferredQualifications: [],
  requiredSkills: null,
  requiredExperience: null,
  applicationRequirements: {
    cvRequired: null,
    requiredDocuments: null,
    hasAdditionalQuestions: null,
  },
  organization: {
    displayName: 'Acme',
    industry: null,
    location: { city: null, province: null, countryCode: 'LK' },
    websiteUrl: null,
    logoUrl: null,
  },
};

function renderDetails(job: PublicJobDetails) {
  return render(
    h(ToastProvider, {
      children: h(SavedJobsProvider, {
        children: h(JobDetailsView, { job }),
      }),
    }),
  );
}

afterEach(cleanup);

describe('JobDetailsView', () => {
  it('renders fields without inventing publication, skills, or application requirements', () => {
    renderDetails(openJob);

    assert.ok(screen.getByRole('heading', { name: 'QA Engineer' }));
    assert.ok(screen.getByText('Test software quality.'));
    assert.ok(screen.getByText('Publication date unavailable'));
    assert.ok(screen.getAllByText('Not provided.').length > 0);
    assert.equal(screen.queryByLabelText('Position closed'), null);
  });

  it('shows closed status and keeps Apply disabled for a closed job', () => {
    renderDetails({
      ...openJob,
      status: 'CLOSED',
      acceptingApplications: false,
    });

    assert.ok(screen.getByLabelText('Position closed'));
    assert.ok(screen.getByText('This position is no longer accepting applications.'));
    assert.equal(screen.getByRole('button', { name: 'Apply' }).hasAttribute('disabled'), true);
  });

  it('shows a recoverable error state for failed details requests', () => {
    let retried = false;
    render(
      h(JobDetailsError, { error: new Error('request failed'), retry: () => (retried = true) }),
    );

    assert.ok(screen.getByRole('heading', { name: 'Job details unavailable' }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    assert.equal(retried, true);
  });
});
