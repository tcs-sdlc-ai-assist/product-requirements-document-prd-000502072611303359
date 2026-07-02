import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../contexts/AuthContext';
import { getExceptions, resolveException } from '../api/exceptions';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import { FormField } from '../components/common/FormField';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';

/**
 * ExceptionsPage — list, filter, and resolve compliance exceptions.
 * Tabs filter by status; severity dropdown filters by severity.
 * Admin and Reviewer roles can resolve Open exceptions.
 */

/* ── Constants ─────────────────────────────────────────────────────── */

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Exceptions' },
];

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'Open', label: 'Open' },
  { key: 'Approved', label: 'Approved' },
  { key: 'Overridden', label: 'Overridden' },
  { key: 'Rejected', label: 'Rejected' },
];

const SEVERITY_OPTIONS = [
  { value: '', label: 'All Severities' },
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];

const RESOLVE_ACTION_OPTIONS = [
  { value: 'Approved', label: 'Approved' },
  { value: 'Overridden', label: 'Overridden' },
  { value: 'Rejected', label: 'Rejected' },
];

const SEVERITY_VARIANT = {
  Low: 'info',
  Medium: 'warning',
  High: 'error',
};

const STATUS_VARIANT = {
  Open: 'warning',
  Approved: 'success',
  Overridden: 'info',
  Rejected: 'error',
};

const DEFAULT_PAGE_SIZE = 20;

/* ── Component ─────────────────────────────────────────────────────── */

export function ExceptionsPage() {
  const { user } = useAuth();
  const canResolve = user?.role === 'Admin' || user?.role === 'Reviewer';

  /* ── List state ── */
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [activeTab, setActiveTab] = useState('all');
  const [severity, setSeverity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /* ── Resolve modal state ── */
  const [resolveTarget, setResolveTarget] = useState(null);
  const [resolveAction, setResolveAction] = useState('Approved');
  const [justification, setJustification] = useState('');
  const [resolveErrors, setResolveErrors] = useState({});
  const [resolving, setResolving] = useState(false);

  /* ── Success alert ── */
  const [successMsg, setSuccessMsg] = useState('');

  /* ── Fetch exceptions ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, pageSize };
      if (activeTab !== 'all') {
        params.status = activeTab;
      }
      if (severity) {
        params.severity = severity;
      }
      const res = await getExceptions(params);
      setItems(res?.items ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || 'Failed to load exceptions';
      setError(msg);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, activeTab, severity]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ── Tab change resets page ── */
  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
    setPage(1);
  }, []);

  /* ── Severity filter change resets page ── */
  const handleSeverityChange = useCallback((e) => {
    setSeverity(e.target.value);
    setPage(1);
  }, []);

  /* ── Page change ── */
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(1);
  }, []);

  /* ── Open resolve modal ── */
  const openResolveModal = useCallback((exception) => {
    setResolveTarget(exception);
    setResolveAction('Approved');
    setJustification('');
    setResolveErrors({});
    setSuccessMsg('');
  }, []);

  /* ── Close resolve modal ── */
  const closeResolveModal = useCallback(() => {
    setResolveTarget(null);
    setResolveAction('Approved');
    setJustification('');
    setResolveErrors({});
  }, []);

  /* ── Submit resolve ── */
  const handleResolve = useCallback(async () => {
    const errors = {};
    if (!justification.trim()) {
      errors.justification = 'Justification is required';
    }
    if (Object.keys(errors).length > 0) {
      setResolveErrors(errors);
      return;
    }

    setResolving(true);
    setResolveErrors({});
    try {
      await resolveException(resolveTarget.id, {
        action: resolveAction,
        justification: justification.trim(),
      });
      closeResolveModal();
      setSuccessMsg('Exception resolved successfully.');
      fetchData();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || 'Failed to resolve exception';
      setResolveErrors({ submit: msg });
    } finally {
      setResolving(false);
    }
  }, [resolveTarget, resolveAction, justification, closeResolveModal, fetchData]);

  /* ── Format date ── */
  const formatDate = useCallback((iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso;
    }
  }, []);

  /* ── Table columns ── */
  const columns = useMemo(
    () => [
      {
        key: 'evidenceId',
        label: 'Evidence ID',
        sortable: true,
        render: (val) => (
          <span className="font-mono text-xs text-foreground">{val ?? '—'}</span>
        ),
      },
      {
        key: 'reason',
        label: 'Reason',
        sortable: true,
        render: (val) => (
          <span className="max-w-xs truncate block" title={val}>
            {val ?? '—'}
          </span>
        ),
      },
      {
        key: 'severity',
        label: 'Severity',
        sortable: true,
        render: (val) => (
          <StatusBadge
            status={val ?? 'Unknown'}
            variant={SEVERITY_VARIANT[val] || 'neutral'}
          />
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (val) => (
          <StatusBadge
            status={val ?? 'Unknown'}
            variant={STATUS_VARIANT[val] || 'neutral'}
          />
        ),
      },
      {
        key: 'createdAt',
        label: 'Created At',
        sortable: true,
        render: (val) => (
          <span className="tabular-nums text-muted">{formatDate(val)}</span>
        ),
      },
      ...(canResolve
        ? [
            {
              key: 'actions',
              label: 'Actions',
              sortable: false,
              render: (_val, row) =>
                row.status === 'Open' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      openResolveModal(row);
                    }}
                  >
                    Resolve
                  </Button>
                ) : (
                  <span className="text-muted text-xs">—</span>
                ),
            },
          ]
        : []),
    ],
    [canResolve, formatDate, openResolveModal],
  );

  /* ── Pagination config ── */
  const pagination = useMemo(
    () => ({
      page,
      pageSize,
      total,
      onPageChange: handlePageChange,
      onPageSizeChange: handlePageSizeChange,
    }),
    [page, pageSize, total, handlePageChange, handlePageSizeChange],
  );

  /* ── Render ── */
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={BREADCRUMB_ITEMS} />

      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Exceptions
        </h1>

        {/* Severity filter */}
        <div className="w-48">
          <Select
            options={SEVERITY_OPTIONS}
            value={severity}
            onChange={handleSeverityChange}
            id="severity-filter"
          />
        </div>
      </div>

      {/* Success alert */}
      {successMsg && (
        <Alert
          variant="success"
          title={successMsg}
          onDismiss={() => setSuccessMsg('')}
        />
      )}

      {/* Tabs */}
      <Tabs
        tabs={STATUS_TABS}
        activeTab={activeTab}
        onChange={handleTabChange}
      />

      {/* Data table */}
      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        error={error}
        onRetry={fetchData}
        searchable={false}
        pagination={pagination}
      />

      {/* Resolve modal */}
      <Modal
        isOpen={resolveTarget !== null}
        onClose={closeResolveModal}
        title="Resolve Exception"
        size="sm"
      >
        <div className="space-y-4">
          {/* Exception info */}
          <div className="rounded-md border border-border bg-surface-raised p-3 space-y-1">
            <p className="text-xs text-muted">Evidence ID</p>
            <p className="text-sm font-mono text-foreground">
              {resolveTarget?.evidenceId ?? '—'}
            </p>
            <p className="text-xs text-muted mt-2">Reason</p>
            <p className="text-sm text-foreground">
              {resolveTarget?.reason ?? '—'}
            </p>
          </div>

          {/* Action select */}
          <FormField
            label="Action"
            id="resolve-action"
            required
          >
            <Select
              options={RESOLVE_ACTION_OPTIONS}
              value={resolveAction}
              onChange={(e) => setResolveAction(e.target.value)}
            />
          </FormField>

          {/* Justification textarea */}
          <FormField
            label="Justification"
            id="resolve-justification"
            required
            error={resolveErrors.justification}
          >
            <textarea
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              rows={3}
              placeholder="Provide a justification for this action…"
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-150 resize-none"
            />
          </FormField>

          {/* Submit error */}
          {resolveErrors.submit && (
            <Alert variant="error" title="Error">
              {resolveErrors.submit}
            </Alert>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              size="md"
              onClick={closeResolveModal}
              disabled={resolving}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={resolving}
              onClick={handleResolve}
            >
              Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

ExceptionsPage.propTypes = {};

export default ExceptionsPage;
