import { PageHeader, PageLayout } from '@iydeed/ui';
import { AccessibilityDemo } from './accessibility-demo';
import { CommonFormDemo } from './common-form-demo';

export default function TokenTestPage() {
  return (
    <PageLayout
      labelledBy="page-title"
      header={
        <PageHeader
          id="page-title"
          title="Page layout token test"
          breadcrumbs={[{ label: 'Platform Admin', href: '/' }, { label: 'Page layout test' }]}
          description="Resize the browser to check the shared page header, actions, and content spacing."
          actions={
            <>
              <a
                href="#content-example"
                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-secondary-bg)] px-4 py-2 text-sm font-medium text-[var(--color-secondary-text)]"
              >
                View content
              </a>
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-on-primary)]"
              >
                Main action
              </button>
            </>
          }
        />
      }
    >
      <section
        id="content-example"
        aria-labelledby="content-title"
        className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 shadow-[var(--shadow-card)]"
      >
        <h2
          id="content-title"
          className="m-0 text-[length:var(--text-section-heading-size)] font-semibold leading-[var(--text-heading-lh)]"
        >
          Shared content area
        </h2>
        <p className="mb-0 mt-3 max-w-prose text-sm leading-[var(--text-content-lh)] text-[var(--color-text-secondary)]">
          This page demonstrates the shared maximum width, responsive side padding, breadcrumbs,
          optional description, and page actions. Below 768px, the actions appear beneath the title.
        </p>
      </section>
      <CommonFormDemo />
      <AccessibilityDemo />
    </PageLayout>
  );
}
