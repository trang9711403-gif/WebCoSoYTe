import { type ReactNode } from 'react';
import clsx from 'clsx';
import { LoadingSpinner } from './LoadingSpinner';
import { Pagination, DEFAULT_PAGE_SIZE } from './Pagination';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
  hideOnMobile?: boolean;
  mobileLabel?: string;
}

interface DataTablePagination {
  page: number;
  totalPages: number;
  total: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  keyExtractor: (row: T) => string;
  pagination?: DataTablePagination;
}

function cellValue<T>(row: T, col: Column<T>) {
  return col.render
    ? col.render(row)
    : String((row as Record<string, unknown>)[col.key] ?? '');
}

export function DataTable<T>({
  columns,
  data,
  loading,
  emptyMessage = 'Không có dữ liệu',
  onRowClick,
  keyExtractor,
  pagination,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
        <div className="py-12 text-center text-sm text-on-surface-variant">{emptyMessage}</div>
        {pagination && pagination.totalPages > 1 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            pageSize={pagination.pageSize ?? DEFAULT_PAGE_SIZE}
            onPageChange={pagination.onPageChange}
          />
        )}
      </div>
    );
  }

  const mobileColumns = columns.filter((col) => !col.hideOnMobile);

  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
      <div className="divide-y divide-outline-variant/50 md:hidden">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            className={clsx('space-y-2 p-4', onRowClick && 'cursor-pointer active:bg-surface-container-low/50')}
            onClick={() => onRowClick?.(row)}
          >
            {mobileColumns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3 text-sm">
                <span className="shrink-0 text-on-surface-variant">{col.mobileLabel ?? col.header}</span>
                <span className="min-w-0 text-right font-medium text-on-surface">{cellValue(row, col)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto custom-scrollbar md:block">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low text-on-surface-variant">
              {columns.map((col) => (
                <th key={col.key} className={clsx('px-4 py-3 text-left font-medium', col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-on-surface">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className={clsx(
                  'group border-b border-outline-variant/50 transition-colors hover:bg-surface-container-low/50',
                  onRowClick && 'cursor-pointer',
                )}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td key={col.key} className={clsx('px-4 py-3', col.className)}>
                    {cellValue(row, col)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          pageSize={pagination.pageSize ?? DEFAULT_PAGE_SIZE}
          onPageChange={pagination.onPageChange}
        />
      )}
    </div>
  );
}
