import React from 'react';
import PropTypes from 'prop-types';

/**
 * Skeleton — animated pulse placeholder for loading states.
 * Matches the real layout shape; neutral, not spinners-everywhere.
 */

export function Skeleton({
  width,
  height,
  rounded = false,
  className = '',
  lines = 1,
}) {
  if (lines > 1) {
    return (
      <div className={['space-y-2', className].filter(Boolean).join(' ')}>
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className={[
              'bg-muted/20 animate-pulse rounded',
              i === lines - 1 ? 'w-3/4' : 'w-full',
            ].join(' ')}
            style={{
              height: height || '0.875rem',
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={[
        'bg-muted/20 animate-pulse',
        rounded ? 'rounded-full' : 'rounded',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        width: width || '100%',
        height: height || '1rem',
      }}
    />
  );
}

Skeleton.propTypes = {
  width: PropTypes.string,
  height: PropTypes.string,
  rounded: PropTypes.bool,
  className: PropTypes.string,
  lines: PropTypes.number,
};

export default Skeleton;
