import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createExport, getExports, downloadExport } from '../api/exports';
import { DataTable } from '../components/common/DataTable';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { Alert } from '../components/common/Alert';

/**
 * ExportPage — create export jobs and view export history.
 * Create section with entity/format selects, history DataTable with download action.
 */

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Export' },
];

const ENTITY_OPTIONS = [
  { value: 'programs', label: 'Programs' },
  { value: 'policies', label: 'Policies' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'exceptions', label: 'Exceptions' },
];

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV' },
  { value: 'json', label: 'JSON' },
];

const STATUS_VARIANT_MAP = {
  Pending: 'info',
  Processing: 'warning',
  Completed: 'success',
  Failed: 'error',
};

export function ExportPage() {
  /* ── Create form state ── */
  const [entity, setEntity] = useState('programs');
  const [format, setFormat] = useState('csv');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  /* ── History state ── */
  const [exports, setExports] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [downloadingId, setDownloadingId] = useState(null);

  /* ── Fetch export history ── */
  const fetchExports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getExports({ page, pageSize });
      setExports(res?.items ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load export history');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchExports();
  }, [fetchExports]);

  /* ── Create export ── */
  const handleCreate = useCallback(
    async (e) => {
      e.preventDefault();
      setCreating(true);
      setCreateError('');
      setSuccessMsg('');
      try {
        await createExport({ entity, format, filters: {} });
        setSuccessMsg('Export job created successfully');
        setPage(1);
        fetchExports();
      } catch (err) {
        setCreateError(err?.response?.data?.message || 'Failed to create export');
      } finally {
        setCreating(false);
      }
    },
    [entity, format, fetchExports],
  );

  /* ── Download export ── */
  const handleDownload = useCallback(async (jobId, jobEntity, jobFormat) => {
    setDownloadingId(jobId);
    try {
      const blob = await downloadExport(jobId);
      const ext = jobFormat === 'json' ? 'json' : 'csv';
      const filename = `${jobEntity}_export_${jobId}.${ext}`;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to download export');
    } finally {
      setDownloadingId(null);
    }
  }, []);

  /* ── Table columns ── */
  const columns = useMemo(
    () => [
      {
        key: 'entity',
        label: 'Entity',
        sortable: true,
        render: (value) => (
          <span className="capitalize">{value || '—'}</span>
        ),
      },
      {
        key: 'format',
        label: 'Format',
        sortable: true,
        render: (value) => (
          <span className="uppercase text-xs font-medium">{value || '—'}</span>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (value) => (
          <StatusBadge
            status={value || 'Pending'}
            variant={STATUS_VARIANT_MAP[value] || 'neutral'}
          />
        ),
      },
      {
        key: 'createdAt',
        label: 'Created At',
        sortable: true,
        render: (value) =>
          value ? new Date(value).toLocaleString() : '—',
      },
      {
        key: '_actions',
        label: 'Actions',
        render: (_value, row) => {
          if (row.status !== 'Completed') {
            return <span className="text-xs text-muted">—</span>;
          }
          const isDownloading = downloadingId === row.id;
          return (
            <Button
              variant="ghost"
              size="sm"
              loading={isDownloading}
              disabled={isDownloading}
              onClick={(e) => {
                e.stopPropagation();
                handleDownload(row.id, row.entity, row.format);
              }}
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
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download
            </Button>
          );
        },
      },
    ],
    [downloadingId, handleDownload],
  );

  const handlePageChange = useCallback((p) => setPage(p), []);
  const handlePageSizeChange = useCallback((s) => {
    setPageSize(s);
    setPage(1);
  }, []);

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <Breadcrumb items={BREADCRUMB_ITEMS} />

      {/* Header */}
      <h1 className="text-2xl font-semibold text-foreground">Export Data</h1>

      {/* Success / error alerts */}
      {successMsg && (
        <Alert
          variant="success"
          title={successMsg}
          onDismiss={() => setSuccessMsg('')}
        />
      )}
      {createError && (
        <Alert
          variant="error"
          title={createError}
          onDismiss={() => setCreateError('')}
        />
      )}

      {/* Create Export section */}
      <Card>
        <form onSubmit={handleCreate} className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Create Export</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Entity" id="export-entity" required>
              <select
                value={entity}
                onChange={(e) => setEntity(e.target.value)}
                className="w-full appearance-none rounded-md border border-border bg-surface py-2 pl-3 pr-9 text-sm text-foreground transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                {ENTITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Format" id="export-format" required>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full appearance-none rounded-md border border-border bg-surface py-2 pl-3 pr-9 text-sm text-foreground transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                {FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={creating} disabled={creating}>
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
              Generate Export
            </Button>
          </div>
        </form>
      </Card>

      {/* Export History section */}
      <div className="space-y-4">
        <h2 className="text-lg font-medium text-foreground">Export History</h2>

        <DataTable
          columns={columns}
          data={exports}
          loading={loading}
          error={error}
          onRetry={fetchExports}
          emptyMessage="No exports yet"
          pagination={{
            page,
            pageSize,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
          }}
        />
      </div>
    </div>
  );
}

export default ExportPage;
