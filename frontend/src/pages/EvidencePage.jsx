import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getEvidence } from '../api/evidence';
import { DataTable } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';

/**
 * EvidencePage — paginated evidence list with status filter, search,
 * and row-click navigation to detail view.
 */

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Uploaded', label: 'Uploaded' },
  { value: 'Validated', label: 'Validated' },
  { value: 'Failed', label: 'Failed' },
];

const STATUS_VARIANT_MAP = {
  Uploaded: 'info',
  Validated: 'success',
  Failed: 'error',
};

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Evidence' },
];

export function EvidencePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const canUpload = useMemo(() => {
    if (!user) return false;
    return ['Admin', 'Manager', 'Reviewer'].includes(user.role);
  }, [user]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, pageSize };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await getEvidence(params);
      setData(res?.items ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || 'Failed to load evidence';
      setError(msg);
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /** Reset to page 1 when filters change */
  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(1);
  }, []);

  const handleRowClick = useCallback(
    (row) => {
      navigate(`/evidence/${row.id}`);
    },
    [navigate],
  );

  /** Format ISO date to a readable string */
  const formatDate = useCallback((iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }, []);

  const columns = useMemo(
    () => [
      {
        key: 'fileName',
        label: 'File Name',
        sortable: true,
      },
      {
        key: 'programId',
        label: 'Program ID',
        sortable: true,
      },
      {
        key: 'policyId',
        label: 'Policy ID',
        sortable: true,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (value) => (
          <StatusBadge
            status={value}
            variant={STATUS_VARIANT_MAP[value] || 'neutral'}
          />
        ),
      },
      {
        key: 'uploadedBy',
        label: 'Uploaded By',
        sortable: true,
      },
      {
        key: 'uploadedAt',
        label: 'Uploaded At',
        sortable: true,
        render: (value) => (
          <span className="tabular-nums">{formatDate(value)}</span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        sortable: false,
        render: (_value, row) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/evidence/${row.id}`);
            }}
          >
            View
          </Button>
        ),
      },
    ],
    [formatDate, navigate],
  );

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={BREADCRUMB_ITEMS} />

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Evidence
        </h1>
        {canUpload && (
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/evidence/upload')}
          >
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
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Upload Evidence
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Search */}
        <div className="w-full sm:max-w-xs">
          <label htmlFor="evidence-search" className="sr-only">
            Search evidence
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="evidence-search"
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by file name…"
              className="w-full rounded-md border border-border bg-surface pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-150"
            />
          </div>
        </div>

        {/* Status filter */}
        <div className="w-full sm:w-auto">
          <label htmlFor="evidence-status-filter" className="sr-only">
            Filter by status
          </label>
          <select
            id="evidence-status-filter"
            value={statusFilter}
            onChange={handleStatusChange}
            className="w-full sm:w-auto appearance-none rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-150"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error alert */}
      {error && !loading && (
        <Alert variant="error" title="Error loading evidence">
          {error}
        </Alert>
      )}

      {/* Data table */}
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        error={!loading && error ? error : undefined}
        onRetry={fetchData}
        onRowClick={handleRowClick}
        emptyMessage="No evidence records found"
        pagination={{
          page,
          pageSize,
          total,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />
    </div>
  );
}

export default EvidencePage;
