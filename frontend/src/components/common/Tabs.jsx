import React from 'react';
import PropTypes from 'prop-types';

/**
 * Tabs — text-led tab bar with optional count badges.
 * Active tab: font-medium + border-b-2 border-primary-600.
 * Accessible: role="tablist" / role="tab" / aria-selected.
 */

export function Tabs({
  tabs = [],
  activeTab,
  onChange,
  className = '',
}) {
  return (
    <div
      role="tablist"
      className={[
        'flex gap-6 border-b border-border',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;

        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange && onChange(tab.key)}
            className={[
              'relative pb-3 text-sm transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded-sm',
              isActive
                ? 'font-medium text-foreground'
                : 'text-muted hover:text-foreground',
            ].join(' ')}
          >
            <span className="inline-flex items-center gap-1.5">
              {tab.label}
              {tab.count !== undefined && tab.count !== null && (
                <span
                  className={[
                    'inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-medium min-w-[1.25rem]',
                    isActive
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                      : 'bg-neutral-100 text-muted dark:bg-neutral-800',
                  ].join(' ')}
                >
                  {tab.count}
                </span>
              )}
            </span>

            {/* Active indicator bar */}
            {isActive && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      count: PropTypes.number,
    }),
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func,
  className: PropTypes.string,
};

export default Tabs;
