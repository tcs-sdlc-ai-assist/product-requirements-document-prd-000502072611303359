import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getAuditLogs } from '../api/auditLogs';
import { DataTable } from '../components/common/DataTable';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';

/**
 * AuditLogPage — admin-only audit log viewer with filters and pagination.
 * Route protection is handled in App.jsx; this page just renders the data.
 */

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Audit Log' },
];

export function AuditLogPage() {
  /* ── List state ── */
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  /* ── Filter state ── */
  const [filterUserId, setFilterUserId] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  /* ── Applied filters (only sent on "Apply") ── */
  const [appliedFilters, setAppliedFilters] = useState({});

  /* ── Fetch audit logs ── */
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, pageSize };
      if (appliedFilters.userId) params.userId = appliedFilters.userId;
      if (appliedFilters.action) params.action = appliedFilters.action;
      if (appliedFilters.startDate) params.startDate = appliedFilters.startDate;
      if (appliedFilters.endDate) params.endDate = appliedFilters.endDate;
      const res = await getAuditLogs(params);
      setLogs(res?.items ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, appliedFilters]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  /* ── Apply filters ── */
  const handleApplyFilters = useCallback(
    (e) => {
      e.preventDefault();
      setPage(1);
      setAppliedFilters({
        userId: filterUserId.trim(),
        action: filterAction.trim(),
        startDate: filterStartDate,
        endDate: filterEndDate,
      });
    },
    [filterUserId, filterAction, filterStartDate, filterEndDate],
  );

  /* ── Clear filters ── */
  const handleClearFilters = useCallback(() => {
    setFilterUserId('');
    setFilterAction('');
    setFilterStartDate('');
    setFilterEndDate('');
    setAppliedFilters({});
    setPage(1);
  }, []);

  const hasActiveFilters =
    appliedFilters.userId ||
    appliedFilters.action ||
    appliedFilters.startDate ||
    appliedFilters.endDate;

  /* ── Table columns ── */
  const columns = useMemo(
    () => [
      {
        key: 'action',
        label: 'Action',
        sortable: true,
        render: (value) => (
          <span className="font-medium text-foreground">{value || '—'}</span>
        ),
      },
      {
        key: 'entityType',
        label: 'Entity Type',
        sortable: true,
        render: (value) => (
          <span className="capitalize">{value || '—'}</span>
        ),
      },
      {
        key: 'entityId',
        label: 'Entity ID',
        render: (value) => (
          <span className="font-mono text-xs text-muted">{value || '—'}</span>
        ),
      },
      {
        key: 'userId',
        label: 'User ID',
        render: (value) => (
          <span className="font-mono text-xs text-muted">{value || '—'}</span>
        ),
      },
      {
        key: 'timestamp',
        label: 'Timestamp',
        sortable: true,
        render: (value) =>
          value ? new Date(value).toLocaleString() : '—',
      },
      {
        key: 'details',
        label: 'Details',
        render: (value) => {
          if (!value || (typeof value === 'object' && Object.keys(value).length === 0)) {
            return <span className="text-xs text-muted">—</span>;
          }
          return (
            <span className="text-xs text-muted font-mono truncate max-w-[12rem] block">
              {typeof value === 'string' ? value : JSON.stringify(value)}
            </span>
          );
        },
      },
    ],
    [],
  );

  const handlePageChange = useCallback((p) => setPage(p), []);
  const handlePageSizeChange = useCallback((s) => {
    setPageSize(s);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={BREADCRUMB_ITEMS} />

      {/* Header */}
      <h1 className="text-2xl font-semibold text-foreground">Audit Log</h1>

      {/* Filters */}
      <Card padding="sm">
        <form onSubmit={handleApplyFilters} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormField label="User ID" id="filter-userId">
              <input
                type="text"
                value={filterUserId}
                onChange={(e) => setFilterUserId(e.target.value)}
                placeholder="Filter by user ID"
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>

            <FormField label="Action" id="filter-action">
              <input
                type="text"
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                placeholder="Filter by action"
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>

            <FormField label="Start Date" id="filter-startDate">
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>

            <FormField label="End Date" id="filter-endDate">
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit" size="sm">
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
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              Apply Filters
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
              >
                Clear
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Data table */}
      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
        error={error}
        onRetry={fetchLogs}
        emptyMessage="No audit logs found"
        pagination={{
          page,
          pageSize,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />
    </div>
  );
}

export default AuditLogPage;
