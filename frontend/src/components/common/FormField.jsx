import React from 'react';
import PropTypes from 'prop-types';

/**
 * FormField — accessible form field wrapper.
 * Binds label to input via htmlFor, handles error/required ARIA attributes.
 * Renders children (the actual input element) with error context.
 */

export function FormField({
  label,
  id,
  error,
  required = false,
  children,
  helpText,
  className = '',
}) {
  const errorId = error ? `${id}-error` : undefined;
  const helpId = helpText ? `${id}-help` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={['space-y-1.5', className].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child, {
          id,
          'aria-required': required || undefined,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
          className: [
            child.props.className || '',
            error ? 'border-error focus:ring-error' : '',
          ]
            .filter(Boolean)
            .join(' '),
        });
      })}

      {helpText && !error && (
        <p id={helpId} className="text-xs text-muted">
          {helpText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          aria-live="assertive"
          className="text-xs text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string.isRequired,
  error: PropTypes.string,
  required: PropTypes.bool,
  children: PropTypes.node.isRequired,
  helpText: PropTypes.string,
  className: PropTypes.string,
};

export default FormField;
