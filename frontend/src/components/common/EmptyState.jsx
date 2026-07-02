import React from 'react';
import PropTypes from 'prop-types';
import Button from './Button';

/**
 * EmptyState — centered placeholder for empty views.
 * Thin-stroke icon + title + optional description + optional action.
 */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && (
        <div className="mb-4 text-muted" aria-hidden="true">
          {icon}
        </div>
      )}

      <h3 className="text-base font-medium text-foreground">{title}</h3>

      {description && (
        <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      )}

      {action && (
        <div className="mt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  action: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
  }),
  className: PropTypes.string,
};

export default EmptyState;
