import React from 'react';
import PropTypes from 'prop-types';

/**
 * Card — flat surface with hairline border, no shadow.
 * Generous padding, optional hover state for interactive cards.
 */

const paddingClasses = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  children,
  className = '',
  padding = 'md',
  onClick,
  hoverable = false,
}) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      onClick={onClick}
      className={[
        'border border-border rounded-md bg-surface',
        paddingClasses[padding] || paddingClasses.md,
        hoverable || onClick
          ? 'hover:bg-surface-raised transition-colors duration-150 cursor-pointer'
          : '',
        onClick ? 'w-full text-left' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Component>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  padding: PropTypes.oneOf(['sm', 'md', 'lg']),
  onClick: PropTypes.func,
  hoverable: PropTypes.bool,
};

export default Card;
