import React from 'react';
import PropTypes from 'prop-types';

/**
 * StatusBadge — low-saturation tonal badge per design-minimalist.
 * Small dot indicator + text, desaturated colors.
 */

const variantClasses = {
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  error: 'bg-error-bg text-error',
  info: 'bg-info-bg text-info',
  neutral: 'bg-neutral-100 text-muted dark:bg-neutral-200 dark:text-muted',
};

const dotClasses = {
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
  neutral: 'bg-muted',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

const dotSizeClasses = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
};

export function StatusBadge({
  status,
  variant = 'neutral',
  size = 'sm',
  className = '',
}) {
  return (
    <span
      role="status"
      className={[
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        variantClasses[variant] || variantClasses.neutral,
        sizeClasses[size] || sizeClasses.sm,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className={[
          'shrink-0 rounded-full',
          dotClasses[variant] || dotClasses.neutral,
          dotSizeClasses[size] || dotSizeClasses.sm,
        ].join(' ')}
        aria-hidden="true"
      />
      {status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'neutral']),
  size: PropTypes.oneOf(['sm', 'md']),
  className: PropTypes.string,
};

export default StatusBadge;
