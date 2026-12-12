'use client';

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from './button';
import { EmptyState } from './empty-state';

export type DataTableColumn<Row> = {
  key: string;
  header: ReactNode;
  accessor: (row: Row) => string | number | Date | null | undefined;
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
};

export type DataTableProps<Row> = {
  rows: Row[];
  columns: DataTableColumn<Row>[];
  getRowId: (row: Row) => string;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  caption: string;
};

function compareValues(left: unknown, right: unknown): number {
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime();
  if (typeof left === 'number' && typeof right === 'number') return left - right;
  return String(left ?? '').localeCompare(String(right ?? ''), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}

export function DataTable<Row>({
  rows,
  columns,
  getRowId,
  pageSize = 10,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  caption,
}: DataTableProps<Row>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'ascending' | 'descending'>('ascending');
  const [page, setPage] = useState(0);

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const column = columns.find((item) => item.key === sortKey);
    if (!column) return rows;
    const direction = sortDirection === 'ascending' ? 1 : -1;
    return [...rows].sort(
      (left, right) => compareValues(column.accessor(left), column.accessor(right)) * direction,
    );
  }, [columns, rows, sortDirection, sortKey]);

  const safePageSize = Math.max(1, pageSize);
  const pageCount = Math.ceil(sortedRows.length / safePageSize);
  const currentPage = Math.min(page, Math.max(0, pageCount - 1));
  const visibleRows = sortedRows.slice(
    currentPage * safePageSize,
    (currentPage + 1) * safePageSize,
  );

  const toggleSort = (key: string) => {
    setPage(0);
    if (sortKey === key) {
      setSortDirection((direction) => (direction === 'ascending' ? 'descending' : 'ascending'));
    } else {
      setSortKey(key);
      setSortDirection('ascending');
    }
  };

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="iy-table-wrap">
      <table className="iy-table">
        <caption className="iy-visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const activeSort = sortKey === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={activeSort ? sortDirection : column.sortable ? 'none' : undefined}
                >
                  {column.sortable ? (
                    <button
                      className="iy-table__sort"
                      type="button"
                      onClick={() => toggleSort(column.key)}
                    >
                      {column.header}
                      <span aria-hidden="true">
                        {activeSort ? (sortDirection === 'ascending' ? ' ↑' : ' ↓') : ' ↕'}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={getRowId(row)}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  data-label={typeof column.header === 'string' ? column.header : column.key}
                >
                  {column.render ? column.render(row) : String(column.accessor(row) ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {pageCount > 1 && (
        <nav className="iy-pagination" aria-label="Table pages">
          <span>
            Page {currentPage + 1} of {pageCount}
          </span>
          <div>
            <Button
              type="button"
              variant="outline"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
