import type { ReactNode } from 'react';

export type PageBreadcrumb = {
  label: string;
  href?: string;
};

export type PageHeaderProps = {
  title: string;
  id?: string;
  breadcrumbs?: PageBreadcrumb[];
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, id, breadcrumbs = [], description, actions }: PageHeaderProps) {
  if (!title.trim()) {
    throw new TypeError('PageHeader requires a title.');
  }

  return (
    <header className={`iy-header${actions ? ' iy-header--actions' : ''}`}>
      {breadcrumbs.length > 0 && (
        <nav className="iy-breadcrumbs" aria-label="Breadcrumb">
          <ol>
            {breadcrumbs.map(({ label, href }, index) => {
              const isCurrentPage = index === breadcrumbs.length - 1;
              return (
                <li key={`${label}-${index}`}>
                  {index > 0 && (
                    <span className="iy-breadcrumb-separator" aria-hidden="true">
                      ›
                    </span>
                  )}
                  {isCurrentPage || !href ? (
                    <span aria-current={isCurrentPage ? 'page' : undefined}>{label}</span>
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
