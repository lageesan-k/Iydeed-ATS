import type { ReactNode } from 'react';

export type PageBreadcrumb = {
  label: string;
  href?: string;
};

type PageHeaderLinkProps = {
  href: string;
  children: ReactNode;
};

export type PageHeaderProps = {
  title: string;
  id?: string;
  breadcrumbs?: PageBreadcrumb[];
  description?: string;
  actions?: ReactNode;
  renderLink?: (props: PageHeaderLinkProps) => ReactNode;
};

export function PageHeader({
  title,
  id,
  breadcrumbs = [],
  description,
  actions,
  renderLink,
}: PageHeaderProps) {
  return (
    <header className={`iy-header${actions ? ' iy-header--actions' : ''}`}>
      {breadcrumbs.length > 0 && (
        <nav className="iy-breadcrumbs" aria-label="Breadcrumb">
          <ol>
            {breadcrumbs.map(({ label, href }, index) => {
              const isCurrentPage = index === breadcrumbs.length - 1;
              return (
                <li key={`${label}-${index}`}>
                  {index > 0 && <span aria-hidden="true">›</span>}
                  {isCurrentPage || !href ? (
                    <span aria-current={isCurrentPage ? 'page' : undefined}>{label}</span>
                  ) : renderLink ? (
                    renderLink({ href, children: label })
                  ) : (
                    <a href={href}>{label}</a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <div className="iy-intro">
        <h1 className="iy-title" id={id}>
          {title}
        </h1>
        {description && <p className="iy-description">{description}</p>}
      </div>
      {actions && <div className="iy-actions">{actions}</div>}
    </header>
  );
}
