import { LoadingState } from '@iydeed/ui';

export default function JobDetailsLoading() {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-8 py-8" aria-busy="true">
      <LoadingState label="Loading job details…" />
    </section>
  );
}
