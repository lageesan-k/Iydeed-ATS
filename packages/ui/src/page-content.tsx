import type { ReactNode } from 'react';

export type PageContentProps = {
  children: ReactNode;
  labelledBy?: string;
};

export function PageContent({ children, labelledBy }: PageContentProps) {
  return (
    <main className="iy-page-content" aria-labelledby={labelledBy}>
      <div className="iy-page-container">{children}</div>
    </main>
  );
}
