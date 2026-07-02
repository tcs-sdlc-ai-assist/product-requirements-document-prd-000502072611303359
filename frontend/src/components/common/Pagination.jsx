import React from 'react';
import PropTypes from 'prop-types';

/**
 * Pagination — page numbers with ellipsis, prev/next, "Page X of Y".
 * Hairline borders, small radii, aria-current on active page.
 */

function getPageRange(current, total) {
  const delta = 1;
  const range = [];
  const left = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  range.push(1);

  if (left > 2) {
    range.push('…');
  }

  for (let i = left; i <= right; i++) {
    range.push(i);
  }

  if (right < total - 1) {
    range.push('…');
  }

  if (total > 1) {
    range.push(total);
  }

  return range;
}

export function Pagination({
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  className = '',
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pages = getPageRange(page, totalPages);

  const baseBtn =
    'inline-flex items-center justify-center rounded-md border border-border text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

  return (
    <div
      className={[
        'flex flex-col sm:flex-row items-center justify-between gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Page info */}
      <span className="text-sm text-muted tabular-nums">
        Page {page} of {totalPages}
      </span>

      {/* Page buttons */}
      <nav aria-label="Pagination" className="flex items-center gap-1">
        {/* Prev */}
        <button
          type="button"
          onClick={() => onPageChange && onPageChange(page - 1)}
          disabled={page <= 1}
          className={[
            baseBtn,
            'px-2.5 py-1.5',
            'text-muted hover:text-foreground hover:bg-surface-raised',
            'disabled:pointer-events-none disabled:opacity-50',
          ].join(' ')}
          aria-label="Previous page"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Page numbers */}
        {pages.map((p, i) =>
          p === '…' ? (
            <span
              key={`ellipsis-${i}`}
              className="px-1.5 py-1.5 text-sm text-muted select-none"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange && onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={[
                baseBtn,
                'min-w-[2rem] px-2 py-1.5',
                p === page
                  ? 'bg-primary-600 text-white border-primary-600 font-medium'
                  : 'text-foreground hover:bg-surface-raised',
              ].join(' ')}
            >
              {p}
            </button>
          ),
        )}

        {/* Next */}
        <button
          type="button"
          onClick={() => onPageChange && onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={[
            baseBtn,
            'px-2.5 py-1.5',
            'text-muted hover:text-foreground hover:bg-surface-raised',
            'disabled:pointer-events-none disabled:opacity-50',
          ].join(' ')}
          aria-label="Next page"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </button>
      </nav>
    </div>
  );
}

Pagination.propTypes = {
  page: PropTypes.number.isRequired,
  pageSize: PropTypes.number,
  total: PropTypes.number.isRequired,
  onPageChange: PropTypes.func,
  className: PropTypes.string,
};

export default Pagination;
