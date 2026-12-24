import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { ApiError } from '../src/lib/api-client';
import { getPublicJobs } from '../src/features/jobs/public-jobs-api';
import { getDeadlineJobsQuery, getPageNumber } from '../src/features/jobs/search-url';
import type { PublicJobsPage } from '../src/features/jobs/types';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('public jobs API adapter', () => {
  it('builds a bounded query from supported filters and requests deadline sorting', () => {
    const input = new URLSearchParams(
      'keyword=%20qa%20&location=Colombo&location=Kandy&category=Design&page=10001&sort=newest&other=ignored',
    );
    const query = getDeadlineJobsQuery(input);

    assert.equal(query.get('keyword'), 'qa');
    assert.deepEqual(query.getAll('location'), ['Colombo', 'Kandy']);
    assert.equal(query.get('category'), 'Design');
    assert.equal(query.get('sort'), 'deadlineSoonest');
    assert.equal(query.has('other'), false);
    assert.equal(query.get('page'), null);
    assert.equal(getPageNumber(new URLSearchParams('page=10001')), 1);
  });

  it('loads the existing response contract without fabricating card fields', async () => {
    const response: PublicJobsPage = {
      items: [
        {
          id: 'job-1',
          title: 'QA Engineer',
          category: null,
          location: 'Colombo',
          employmentType: null,
          workMode: null,
          applicationDeadline: null,
          organization: { displayName: 'Acme', industry: null },
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
      sort: 'deadlineSoonest',
    };
    let requestedUrl = '';
    globalThis.fetch = async (input, init) => {
      requestedUrl = String(input);
      assert.equal(init?.credentials, 'include');
      return new Response(JSON.stringify(response), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const result = await getPublicJobs(new URLSearchParams('sort=deadlineSoonest'));

    assert.match(requestedUrl, /\/v1\/jobs\?sort=deadlineSoonest$/);
    assert.deepEqual(result, response);
  });

  it('surfaces API errors instead of returning empty search results', async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: 'Newest sorting is unavailable.' }), {
        status: 501,
        headers: { 'Content-Type': 'application/json' },
      });

    await assert.rejects(
      getPublicJobs(new URLSearchParams('sort=deadlineSoonest')),
      (error: unknown) =>
        error instanceof ApiError &&
        error.status === 501 &&
        error.message === 'Newest sorting is unavailable.',
    );
  });
});
