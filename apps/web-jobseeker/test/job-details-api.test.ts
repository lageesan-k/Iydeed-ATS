import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { ApiError } from '../src/lib/api-client';
import { getPublicJobDetails } from '../src/features/jobs/job-details-api';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('job details API adapter', () => {
  it('preserves a not-found API response for the route to handle', async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: 'Job not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });

    await assert.rejects(
      getPublicJobDetails('00000000-0000-4000-8000-000000000001'),
      (error: unknown) => error instanceof ApiError && error.status === 404,
    );
  });

  it('surfaces server errors instead of returning fabricated details', async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: 'Unexpected server error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });

    await assert.rejects(
      getPublicJobDetails('00000000-0000-4000-8000-000000000001'),
      (error: unknown) =>
        error instanceof ApiError &&
        error.status === 500 &&
        error.message === 'Unexpected server error',
    );
  });
});
