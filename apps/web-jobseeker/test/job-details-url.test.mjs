import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getCanonicalJobUrl,
  getJobDetailsPath,
  getSafeExternalUrl,
} from '../src/features/jobs/job-details-url.ts';

describe('job details URL helpers', () => {
  it('creates a card destination from the job ID', () => {
    assert.equal(
      getJobDetailsPath('00000000-0000-4000-8000-000000000001'),
      '/jobs/00000000-0000-4000-8000-000000000001',
    );
  });

  it('copies a canonical job URL without the current query or hash', () => {
    assert.equal(
      getCanonicalJobUrl(
        'https://jobs.example/jobs?keyword=designer&page=3#results',
        'job/1',
      ),
      'https://jobs.example/jobs/job%2F1',
    );
  });

  it('allows only HTTP and HTTPS organization websites', () => {
    assert.equal(getSafeExternalUrl('https://organization.example'), 'https://organization.example/');
    assert.equal(getSafeExternalUrl('javascript:alert(1)'), null);
    assert.equal(getSafeExternalUrl('not a URL'), null);
  });
});
