'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { PageLayout } from '../page-layout';

export type ErrorPageShellProps = {
  title: string;
  description: ReactNode;
  code?: string;
  actions: ReactNode;
};

export function ErrorPageShell({ title, description, code, actions }: ErrorPageShellProps) {
  const generatedId = useId();
  const titleId = `${generatedId}-title`;
  const descriptionId = `${generatedId}-description`;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    headingRef.current?.focus();
    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  return (
    <PageLayout labelledBy={titleId} header={null}>
      <section className="iy-error-page" aria-labelledby={titleId} aria-describedby={descriptionId}>
        {code && (
          <p className="iy-error-page__code" aria-hidden="true">
            {code}
          </p>
        )}
        <h1 id={titleId} ref={headingRef} tabIndex={-1}>
          {title}
        </h1>
        <p id={descriptionId}>{description}</p>
        <div className="iy-error-page__actions">{actions}</div>
      </section>
    </PageLayout>
  );
}
