import type { ReactElement, ReactNode } from 'react';
import { PageContent } from './page-content';

export type PageLayoutProps = {
  header: ReactNode;
  children: ReactNode;
  labelledBy?: string;
  frame?: (page: ReactElement) => ReactNode;
};

export function PageLayout({ header, children, labelledBy, frame }: PageLayoutProps) {
  const page = (
    <PageContent labelledBy={labelledBy}>
      {header}
      {children}
    </PageContent>
  );

  return frame ? frame(page) : page;
}
