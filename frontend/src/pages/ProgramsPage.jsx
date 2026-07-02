import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPrograms, createProgram } from '../api/programs';
import { DataTable } from '../components/common/DataTable';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { Alert } from '../components/common/Alert';

/**
 * ProgramsPage — list all programs with search, pagination, and create modal.
 * Admin/Manager users can create new programs.
 */

const STATUS_VARIANT_MAP = {
  active: 'success',
  draft: 'neutral',
  inactive: 'warning',
  archived: 'info',
};

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Programs' },
];

const INITIAL_FORM = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  owner: '',
  tags: '',
};

export function ProgramsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const canCreate = user?.role === 'admin' || user?.role === 'manager';

  /* ── List state ── */
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  /* ── Modal state ── */
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  /* ── Fetch programs ── */
  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPrograms({ page, pageSize });
      setPrograms(res?.items ?? []);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load programs');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  /* ── Table columns ── */
  const columns = useMemo(
    () => [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'owner', label: 'Owner', sortable: true },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (value) => (
          <StatusBadge
            status={value || 'draft'}
            variant={STATUS_VARIANT_MAP[value?.toLowerCase()] || 'neutral'}
          />
        ),
      },
      {
        key: 'startDate',
        label: 'Start Date',
        sortable: true,
        render: (value) =>
          value ? new Date(value).toLocaleDateString() : '—',
      },
      {
        key: 'endDate',
        label: 'End Date',
        sortable: true,
        render: (value) =>
          value ? new Date(value).toLocaleDateString() : '—',
      },
      {
        key: '_actions',
        label: 'Actions',
        render: (_value, row) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/programs/${row.id || row._id}`);
            }}
          >
            View
          </Button>
        ),
      },
    ],
    [navigate],
  );

  /* ── Form helpers ── */
  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const validateForm = useCallback(() => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Name is required';
    if (!formData.startDate) errs.startDate = 'Start date is required';
    if (!formData.endDate) errs.endDate = 'End date is required';
    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      errs.endDate = 'End date must be after start date';
    }
    if (!formData.owner.trim()) errs.owner = 'Owner is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }, [formData]);

  const handleCreate = useCallback(
    async (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      setSubmitting(true);
      try {
        const payload = {
          name: formData.name.trim(),
          description: formData.description.trim(),
          startDate: formData.startDate,
          endDate: formData.endDate,
          owner: formData.owner.trim(),
          tags: formData.tags
            ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : [],
        };
        await createProgram(payload);
        setModalOpen(false);
        setFormData(INITIAL_FORM);
        setFormErrors({});
        setSuccessMsg('Program created successfully');
        fetchPrograms();
      } catch (err) {
        setFormErrors({ _server: err?.response?.data?.detail || 'Failed to create program' });
      } finally {
        setSubmitting(false);
      }
    },
    [formData, validateForm, fetchPrograms],
  );

  const handleRowClick = useCallback(
    (row) => {
      navigate(`/programs/${row.id || row._id}`);
    },
    [navigate],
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-foreground">Programs</h1>
        {canCreate && (
          <Button onClick={() => setModalOpen(true)}>Create Program</Button>
        )}
      </div>

      {/* Success alert */}
      {successMsg && (
        <Alert
          variant="success"
          title={successMsg}
          onDismiss={() => setSuccessMsg('')}
        />
      )}

      {/* Data table */}
      <DataTable
        columns={columns}
        data={programs}
        loading={loading}
        error={error}
        onRetry={fetchPrograms}
        onRowClick={handleRowClick}
        searchable
        searchPlaceholder="Search programs…"
        emptyMessage="No programs found"
        pagination={{
          page,
          pageSize,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />

      {/* Create Program Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFormData(INITIAL_FORM);
          setFormErrors({});
        }}
        title="Create Program"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formErrors._server && (
            <Alert variant="error" title={formErrors._server} />
          )}

          <FormField label="Name" id="program-name" required error={formErrors.name}>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter program name"
            />
          </FormField>

          <FormField label="Description" id="program-description">
            <textarea
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              rows={3}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              placeholder="Enter program description"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Start Date" id="program-startDate" required error={formErrors.startDate}>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleFieldChange('startDate', e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>

            <FormField label="End Date" id="program-endDate" required error={formErrors.endDate}>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleFieldChange('endDate', e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>
          </div>

          <FormField label="Owner" id="program-owner" required error={formErrors.owner}>
            <input
              type="text"
              value={formData.owner}
              onChange={(e) => handleFieldChange('owner', e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter owner name"
            />
          </FormField>

          <FormField
            label="Tags"
            id="program-tags"
            helpText="Separate tags with commas"
          >
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => handleFieldChange('tags', e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g. compliance, wellness, outreach"
            />
          </FormField>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
            <Button
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                setFormData(INITIAL_FORM);
                setFormErrors({});
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting} disabled={submitting}>
              Create Program
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default ProgramsPage;
