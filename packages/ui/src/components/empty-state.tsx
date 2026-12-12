import { useId } from 'react';
import type { ReactNode } from 'react';

export type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
};

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  const titleId = useId();
  return (
    <section className="iy-empty-state" aria-labelledby={titleId}>
      {icon && (
        <div className="iy-empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <h2 id={titleId}>{title}</h2>
      {description && <p>{description}</p>}
      {action && <div className="iy-empty-state__action">{action}</div>}
    </section>
  );
}
