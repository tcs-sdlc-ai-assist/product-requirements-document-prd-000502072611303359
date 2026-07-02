import React from 'react';
import PropTypes from 'prop-types';
import Modal from './Modal';
import Button from './Button';

/**
 * ConfirmDialog — confirmation modal built on Modal primitive.
 * Cancel + Confirm buttons, loading state on confirm.
 */

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm',
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      {message && (
        <p className="text-sm text-muted mb-6">{message}</p>
      )}

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          variant={confirmVariant}
          size="sm"
          onClick={onConfirm}
          loading={loading}
          disabled={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string,
  confirmLabel: PropTypes.string,
  confirmVariant: PropTypes.oneOf(['primary', 'danger']),
  loading: PropTypes.bool,
};

export default ConfirmDialog;
