import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPolicies, createPolicy } from '../api/policies';
import { DataTable } from '../components/common/DataTable';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { Alert } from '../components/common/Alert';

/**
 * PoliciesPage — list all policies with search, pagination, and create modal.
 * Admin/Manager users can create new policies.
 */

const STATUS_VARIANT_MAP = {
  active: 'success',
  draft: 'neutral',
  inactive: 'warning',
  archived: 'info',
  expired: 'error',
};

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Policies' },
];

const INITIAL_FORM = {
  name: '',
  description: '',
  effectiveDate: '',
  expiryDate: '',
  owner: '',
  tags: '',
};

export function PoliciesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const canCreate = user?.role === 'admin' || user?.role === 'manager';

  /* ── List state ── */
  const [policies, setPolicies] = useState([]);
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

  /* ── Fetch policies ── */
  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPolicies({ page, pageSize });
      setPolicies(res?.items ?? []);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load policies');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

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
        key: 'effectiveDate',
        label: 'Effective Date',
        sortable: true,
        render: (value) =>
          value ? new Date(value).toLocaleDateString() : '—',
      },
      {
        key: 'expiryDate',
        label: 'Expiry Date',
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
              navigate(`/policies/${row.id || row._id}`);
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
    if (!formData.effectiveDate) errs.effectiveDate = 'Effective date is required';
    if (!formData.expiryDate) errs.expiryDate = 'Expiry date is required';
    if (formData.effectiveDate && formData.expiryDate && formData.expiryDate < formData.effectiveDate) {
      errs.expiryDate = 'Expiry date must be after effective date';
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
          effectiveDate: formData.effectiveDate,
          expiryDate: formData.expiryDate,
          owner: formData.owner.trim(),
          tags: formData.tags
            ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : [],
        };
        await createPolicy(payload);
        setModalOpen(false);
        setFormData(INITIAL_FORM);
        setFormErrors({});
        setSuccessMsg('Policy created successfully');
        fetchPolicies();
      } catch (err) {
        setFormErrors({ _server: err?.response?.data?.detail || 'Failed to create policy' });
      } finally {
        setSubmitting(false);
      }
    },
    [formData, validateForm, fetchPolicies],
  );

  const handleRowClick = useCallback(
    (row) => {
      navigate(`/policies/${row.id || row._id}`);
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
        <h1 className="text-2xl font-semibold text-foreground">Policies</h1>
        {canCreate && (
          <Button onClick={() => setModalOpen(true)}>Create Policy</Button>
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
        data={policies}
        loading={loading}
        error={error}
        onRetry={fetchPolicies}
        onRowClick={handleRowClick}
        searchable
        searchPlaceholder="Search policies…"
        emptyMessage="No policies found"
        pagination={{
          page,
          pageSize,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />

      {/* Create Policy Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFormData(INITIAL_FORM);
          setFormErrors({});
        }}
        title="Create Policy"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formErrors._server && (
            <Alert variant="error" title={formErrors._server} />
          )}

          <FormField label="Name" id="policy-name" required error={formErrors.name}>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter policy name"
            />
          </FormField>

          <FormField label="Description" id="policy-description">
            <textarea
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              rows={3}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              placeholder="Enter policy description"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Effective Date" id="policy-effectiveDate" required error={formErrors.effectiveDate}>
              <input
                type="date"
                value={formData.effectiveDate}
                onChange={(e) => handleFieldChange('effectiveDate', e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>

            <FormField label="Expiry Date" id="policy-expiryDate" required error={formErrors.expiryDate}>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => handleFieldChange('expiryDate', e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>
          </div>

          <FormField label="Owner" id="policy-owner" required error={formErrors.owner}>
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
            id="policy-tags"
            helpText="Separate tags with commas"
          >
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => handleFieldChange('tags', e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g. hipaa, privacy, security"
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
              Create Policy
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default PoliciesPage;
