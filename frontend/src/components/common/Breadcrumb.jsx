import React from 'react';
import PropTypes from 'prop-types';

/**
 * Breadcrumb — navigation trail with chevron separators.
 * Last item is current (no link, font-medium), aria-current="page".
 */

export function Breadcrumb({ items = [], className = '' }) {
  if (!items.length) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={['text-sm', className].filter(Boolean).join(' ')}
    >
      <ol className="flex items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-1.5">
              {/* Chevron separator */}
              {index > 0 && (
                <svg
                  className="h-3.5 w-3.5 text-muted shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              )}

              {isLast ? (
                <span
                  className="font-medium text-foreground"
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="text-muted hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-sm"
                >
                  {item.label}
                </a>
              ) : (
                <span className="text-muted">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

Breadcrumb.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      href: PropTypes.string,
    }),
  ).isRequired,
  className: PropTypes.string,
};

export default Breadcrumb;
