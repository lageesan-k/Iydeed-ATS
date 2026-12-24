import { LatestJobsSection } from '@/features/jobs/components/latest-jobs-section';
import { JobSearchForm } from '@/features/jobs/components/job-search-form';

export default function FindJobsPage() {
  return (
    <>
      <section className="bg-bg-section">
        <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6 px-4 py-10 sm:px-8 sm:py-14">
          <div className="max-w-3xl">
            <p className="text-small font-semibold text-primary-text">Find jobs</p>
            <h1 className="mt-2 text-page-heading text-text-body">
              Find your next opportunity
            </h1>
            <p className="mt-3 text-body text-text-secondary">
              Explore opportunities from organizations looking for their next great teammate.
            </p>
          </div>
          <JobSearchForm />
        </div>
      </section>

      <section className="mx-auto w-full max-w-screen-2xl px-4 py-10 sm:px-8 sm:py-14">
        {/* TODO US-009: Connect latest jobs to the public jobs API. */}
        <LatestJobsSection jobs={null} findJobsHref="/jobs" />
      </section>
    </>
  );
}
