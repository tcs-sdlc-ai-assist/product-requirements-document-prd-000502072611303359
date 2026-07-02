import React, { useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import Pagination from './Pagination';
import SearchBar from './SearchBar';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';
import Button from './Button';

/**
 * DataTable — accessible, sortable data table with search, pagination,
 * skeleton loading, and three distinct empty states.
 * Quiet header, hairline row dividers, tabular figures, generous padding.
 */

const SORT_CYCLE = { none: 'ascending', ascending: 'descending', descending: 'none' };

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export function DataTable({
  columns = [],
  data = [],
  loading = false,
  error,
  onRetry,
  onRowClick,
  emptyMessage = 'No data available',
  searchable = false,
  searchPlaceholder = 'Search…',
  pagination,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('none');
  const [searchTerm, setSearchTerm] = useState('');

  /* ── Sorting ── */
  const handleSort = useCallback(
    (key) => {
      if (sortKey === key) {
        const next = SORT_CYCLE[sortDir];
        setSortDir(next);
        if (next === 'none') setSortKey(null);
      } else {
        setSortKey(key);
        setSortDir('ascending');
      }
    },
    [sortKey, sortDir],
  );

  /* ── Filter + sort data ── */
  const processedData = useMemo(() => {
    let result = [...data];

    /* Client-side search filter */
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter((row) =>
        columns.some((col) => {
          const val = row[col.key];
          return val !== null && val !== undefined && String(val).toLowerCase().includes(lower);
        }),
      );
    }

    /* Client-side sort */
    if (sortKey && sortDir !== 'none') {
      result.sort((a, b) => {
        const aVal = a[sortKey] ?? '';
        const bVal = b[sortKey] ?? '';
        const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
        return sortDir === 'ascending' ? cmp : -cmp;
      });
    }

    return result;
  }, [data, columns, searchTerm, sortKey, sortDir]);

  /* ── Pagination helpers ── */
  const paginatedData = useMemo(() => {
    if (!pagination) return processedData;
    const start = (pagination.page - 1) * pagination.pageSize;
    return processedData.slice(start, start + pagination.pageSize);
  }, [processedData, pagination]);

  const totalItems = pagination ? processedData.length : processedData.length;
  const showingStart = pagination
    ? (pagination.page - 1) * pagination.pageSize + 1
    : 1;
  const showingEnd = pagination
    ? Math.min(pagination.page * pagination.pageSize, totalItems)
    : totalItems;

  /* ── Skeleton rows ── */
  const skeletonRows = pagination?.pageSize || 5;

  /* ── Render ── */
  return (
    <div className="w-full">
      {/* Search bar */}
      {searchable && (
        <div className="mb-4 max-w-sm">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={searchPlaceholder}
            debounceMs={300}
          />
        </div>
      )}

      {/* Table wrapper — horizontal scroll on small screens */}
      <div className="overflow-x-auto border border-border rounded-md">
        <table className="w-full text-sm">
          {/* Header */}
          <thead>
            <tr className="border-b border-border bg-surface">
              {columns.map((col) => {
                const ariaSort =
                  col.sortable && sortKey === col.key ? sortDir : col.sortable ? 'none' : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={[
                      'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted',
                      col.sortable ? 'cursor-pointer select-none hover:text-foreground transition-colors duration-150' : '',
                    ].join(' ')}
                    onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.sortable && (
                        <span className="inline-flex flex-col leading-none" aria-hidden="true">
                          <svg
                            className={[
                              'h-3 w-3',
                              sortKey === col.key && sortDir === 'ascending'
                                ? 'text-foreground'
                                : 'text-muted/40',
                            ].join(' ')}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="18 15 12 9 6 15" />
                          </svg>
                          <svg
                            className={[
                              'h-3 w-3 -mt-1',
                              sortKey === col.key && sortDir === 'descending'
                                ? 'text-foreground'
                                : 'text-muted/40',
                            ].join(' ')}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {/* Loading skeleton */}
            {loading &&
              Array.from({ length: skeletonRows }, (_, rowIdx) => (
                <tr key={`skel-${rowIdx}`} className="border-b border-border last:border-b-0">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton height="0.875rem" />
                    </td>
                  ))}
                </tr>
              ))}

            {/* Error state */}
            {!loading && error && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-0">
                  <EmptyState
                    icon={
                      <svg
                        className="h-10 w-10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    }
                    title={typeof error === 'string' ? error : 'Something went wrong'}
                    description="Unable to load data. Please try again."
                    action={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
                  />
                </td>
              </tr>
            )}

            {/* Empty — no data at all */}
            {!loading && !error && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-0">
                  <EmptyState
                    icon={
                      <svg
                        className="h-10 w-10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <line x1="3" y1="9" x2="21" y2="9" />
                        <line x1="9" y1="21" x2="9" y2="9" />
                      </svg>
                    }
                    title={emptyMessage}
                  />
                </td>
              </tr>
            )}

            {/* Empty — filtered empty (data exists but search yields nothing) */}
            {!loading && !error && data.length > 0 && processedData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-0">
                  <EmptyState
                    icon={
                      <svg
                        className="h-10 w-10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                      </svg>
                    }
                    title="No results match your search"
                    description="Try adjusting your search terms."
                    action={{
                      label: 'Clear search',
                      onClick: () => setSearchTerm(''),
                    }}
                  />
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!loading &&
              !error &&
              paginatedData.map((row, rowIdx) => (
                <tr
                  key={row.id ?? rowIdx}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={[
                    'border-b border-border last:border-b-0',
                    'transition-colors duration-150',
                    onRowClick
                      ? 'cursor-pointer hover:bg-surface-raised'
                      : '',
                  ].join(' ')}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-4 py-3 text-foreground tabular-nums whitespace-nowrap"
                    >
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination footer */}
      {pagination && !loading && !error && processedData.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted tabular-nums">
              Showing {showingStart}–{showingEnd} of {totalItems}
            </span>

            {/* Page size selector */}
            {pagination.onPageSizeChange && (
              <select
                value={pagination.pageSize}
                onChange={(e) => pagination.onPageSizeChange(Number(e.target.value))}
                className="appearance-none rounded-md border border-border bg-surface px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label="Rows per page"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size} / page
                  </option>
                ))}
              </select>
            )}
          </div>

          <Pagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={totalItems}
            onPageChange={pagination.onPageChange}
          />
        </div>
      )}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    }),
  ).isRequired,
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
  onRetry: PropTypes.func,
  onRowClick: PropTypes.func,
  emptyMessage: PropTypes.string,
  searchable: PropTypes.bool,
  searchPlaceholder: PropTypes.string,
  pagination: PropTypes.shape({
    page: PropTypes.number.isRequired,
    pageSize: PropTypes.number.isRequired,
    total: PropTypes.number,
    onPageChange: PropTypes.func.isRequired,
    onPageSizeChange: PropTypes.func,
  }),
};

export default DataTable;
