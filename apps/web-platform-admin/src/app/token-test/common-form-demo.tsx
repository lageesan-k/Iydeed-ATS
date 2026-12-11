'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, CommonForm, Input, Select, Textarea, formatDate, formatTime } from '@iydeed/ui';
import type { CommonFormSubmitHelpers } from '@iydeed/ui';

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

async function submitDemo(
  data: FormData,
  helpers: CommonFormSubmitHelpers,
  onRequest: () => void,
): Promise<void> {
  onRequest();
  await wait(600);

  const outcome = data.get('outcome');
  if (outcome === 'field-error') {
    helpers.setFieldErrors({ email: 'This email is already in use. Try another address.' });
    return;
  }
  if (outcome === 'network-error') {
    throw new Error('The server could not be reached. Check your connection and retry.');
  }
}

export function CommonFormDemo() {
  const [requestCount, setRequestCount] = useState(0);

  return (
    <section
      id="form-behavior-example"
      aria-labelledby="form-demo-title"
      className="mt-8 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 shadow-[var(--shadow-card)]"
    >
      <h2
        id="form-demo-title"
        className="m-0 text-[length:var(--text-section-heading-size)] font-semibold leading-[var(--text-heading-lh)]"
      >
        Common form behavior
      </h2>
      <p className="mb-4 mt-2 text-[length:var(--text-body-size)] text-[var(--color-text-secondary)]">
        Try submitting empty fields, entering an invalid email, or selecting a simulated server
        error. Values remain in the form after failures.
      </p>
      <CommonForm
        aria-label="Common behavior example"
        submittingLabel="Saving…"
        successMessage={(data) =>
          data.get('intent') === 'draft'
            ? 'Draft saved successfully!'
            : 'Form submitted successfully!'
        }
        onSubmit={(data, helpers) =>
          submitDemo(data, helpers, () => setRequestCount((count) => count + 1))
        }
      >
        <Input
          label="Full name"
          name="fullName"
          autoComplete="name"
          required
          minLength={2}
          placeholder="Your name"
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="name@example.com"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          helperText="Use at least 8 characters."
          placeholder="Enter a password"
        />
        <Select
          label="Simulate server response"
          name="outcome"
          options={[
            { value: 'success', label: 'Success' },
            { value: 'field-error', label: 'Server field validation error' },
            { value: 'network-error', label: 'Network failure' },
          ]}
        />
        <Textarea
          label="Optional notes"
          name="notes"
          helperText="This field is optional."
          rows={3}
        />
        <div className="flex flex-wrap gap-[var(--space-2)]">
          <Button
            type="submit"
            name="intent"
            value="draft"
            variant="secondary"
            loadingLabel="Saving draft…"
          >
            Save as Draft
          </Button>
          <Button type="submit" name="intent" value="submit" loadingLabel="Submitting…">
            Submit form
          </Button>
        </div>
      </CommonForm>
      <p className="mb-0 mt-3 text-[length:var(--text-small-size)] text-[var(--color-text-secondary)]">
        Simulated requests started: <output id="request-count">{requestCount}</output>
      </p>
      <p className="mt-3">
        <Link className="text-[var(--color-primary-text)] underline" href="/">
          Navigate home (an edited form asks before leaving)
        </Link>
      </p>
      <div className="mt-6 border-t border-[var(--color-border)] pt-4">
        <h3 className="m-0 text-[length:var(--text-body-size)] font-semibold">
          Shared date and time formatting
        </h3>
        <p className="mb-1 mt-2">
          Date-only: <output>{formatDate('2026-11-05')}</output>
        </p>
        <p className="mb-1 mt-2">
          Default zone: <output>{formatTime('2026-10-30T14:00:00+05:30')}</output>
        </p>
        <p className="mb-0 mt-2">
          Explicit override (America/New_York):{' '}
          <output>
            {formatTime('2026-10-30T14:00:00+05:30', { timeZone: 'America/New_York' })}
          </output>
        </p>
      </div>
    </section>
  );
}
