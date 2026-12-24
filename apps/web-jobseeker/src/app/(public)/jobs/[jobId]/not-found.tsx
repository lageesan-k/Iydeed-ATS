import Link from 'next/link';

export default function JobDetailsNotFound() {
  return (
    <section className="mx-auto w-full max-w-screen-md px-8 py-16">
      <div className="rounded-card border border-border bg-bg-card p-8 text-center shadow-card">
        <p className="text-caption font-semibold text-text-helper">404</p>
        <h1 className="mt-2 text-section-heading text-text-body">Job not found</h1>
        <p className="mt-3 text-body text-text-secondary">
          This job is unavailable or is not publicly visible.
        </p>
        <Link
          href="/jobs"
          className="iy-button iy-button--primary mt-6 inline-flex"
        >
          Back to Find jobs
        </Link>
      </div>
    </section>
  );
}
