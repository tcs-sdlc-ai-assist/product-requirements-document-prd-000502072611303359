import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPolicy, updatePolicy, getPolicyVersions } from '../api/policies';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { Alert } from '../components/common/Alert';
import { DataTable } from '../components/common/DataTable';
import { Skeleton } from '../components/common/Skeleton';

/**
 * PolicyDetailPage — view and edit a single policy, with version history.
 */

const STATUS_VARIANT_MAP = {
  active: 'success',
  draft: 'neutral',
  inactive: 'warning',
  archived: 'info',
  expired: 'error',
};

export function PolicyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  /* ── Policy state ── */
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ── Version history state ── */
  const [versions, setVersions] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [versionsError, setVersionsError] = useState(null);

  /* ── Edit modal state ── */
  const [editOpen, setEditOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    effectiveDate: '',
    expiryDate: '',
    owner: '',
    tags: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  /* ── Fetch policy ── */
  const fetchPolicy = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPolicy(id);
      setPolicy(data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load policy');
    } finally {
      setLoading(false);
    }
  }, [id]);

  /* ── Fetch versions ── */
  const fetchVersions = useCallback(async () => {
    setVersionsLoading(true);
    setVersionsError(null);
    try {
      const data = await getPolicyVersions(id);
      setVersions(Array.isArray(data) ? data : data?.items ?? []);
    } catch (err) {
      setVersionsError(err?.response?.data?.detail || 'Failed to load version history');
    } finally {
      setVersionsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPolicy();
    fetchVersions();
  }, [fetchPolicy, fetchVersions]);

  /* ── Open edit modal with pre-filled data ── */
  const openEditModal = useCallback(() => {
    if (!policy) return;
    setFormData({
      name: policy.name || '',
      description: policy.description || '',
      effectiveDate: policy.effectiveDate ? policy.effectiveDate.slice(0, 10) : '',
      expiryDate: policy.expiryDate ? policy.expiryDate.slice(0, 10) : '',
      owner: policy.owner || '',
      tags: Array.isArray(policy.tags) ? policy.tags.join(', ') : '',
    });
    setFormErrors({});
    setEditOpen(true);
  }, [policy]);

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

  const handleUpdate = useCallback(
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
        await updatePolicy(id, payload);
        setEditOpen(false);
        setSuccessMsg('Policy updated successfully');
        fetchPolicy();
        fetchVersions();
      } catch (err) {
        setFormErrors({ _server: err?.response?.data?.detail || 'Failed to update policy' });
      } finally {
        setSubmitting(false);
      }
    },
    [formData, validateForm, id, fetchPolicy, fetchVersions],
  );

  /* ── Version history columns ── */
  const versionColumns = useMemo(
    () => [
      { key: 'version', label: 'Version', sortable: true },
      {
        key: 'changes',
        label: 'Changes',
        render: (value) => (typeof value === 'string' ? value : JSON.stringify(value ?? '—')),
      },
      { key: 'changedBy', label: 'Changed By', sortable: true },
      {
        key: 'changedAt',
        label: 'Date',
        sortable: true,
        render: (value) =>
          value ? new Date(value).toLocaleDateString() : '—',
      },
    ],
    [],
  );

  /* ── Breadcrumb ── */
  const breadcrumbItems = useMemo(
    () => [
      { label: 'Home', href: '/dashboard' },
      { label: 'Policies', href: '/policies' },
      { label: policy?.name || 'Policy Detail' },
    ],
    [policy],
  );

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton width="40%" height="1rem" />
        <Skeleton width="60%" height="2rem" />
        <div className="border border-border rounded-md p-6 space-y-4">
          <Skeleton lines={4} />
        </div>
      </div>
    );
  }

  /* ── Error state ── */
  if (error) {
    return (
      <div className="space-y-6">
        <Breadcrumb items={[{ label: 'Home', href: '/dashboard' }, { label: 'Policies', href: '/policies' }, { label: 'Error' }]} />
        <Alert variant="error" title={error}>
          <Button variant="secondary" size="sm" onClick={fetchPolicy} className="mt-2">
            Retry
          </Button>
        </Alert>
      </div>
    );
  }

  if (!policy) return null;

  const tags = Array.isArray(policy.tags) ? policy.tags : [];

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Success alert */}
      {successMsg && (
        <Alert
          variant="success"
          title={successMsg}
          onDismiss={() => setSuccessMsg('')}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-foreground">{policy.name}</h1>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigate('/policies')}>
            Back to Policies
          </Button>
          {canEdit && (
            <Button size="sm" onClick={openEditModal}>
              Edit Policy
            </Button>
          )}
        </div>
      </div>

      {/* Policy info card */}
      <div className="border border-border rounded-md bg-surface">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 p-6">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Name</p>
            <p className="text-sm text-foreground">{policy.name}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Owner</p>
            <p className="text-sm text-foreground">{policy.owner || '—'}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Status</p>
            <StatusBadge
              status={policy.status || 'draft'}
              variant={STATUS_VARIANT_MAP[policy.status?.toLowerCase()] || 'neutral'}
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Version</p>
            <p className="text-sm text-foreground tabular-nums">{policy.version ?? '—'}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Effective Date</p>
            <p className="text-sm text-foreground tabular-nums">
              {policy.effectiveDate ? new Date(policy.effectiveDate).toLocaleDateString() : '—'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Expiry Date</p>
            <p className="text-sm text-foreground tabular-nums">
              {policy.expiryDate ? new Date(policy.expiryDate).toLocaleDateString() : '—'}
            </p>
          </div>

          <div className="md:col-span-2 space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Description</p>
            <p className="text-sm text-foreground leading-relaxed">
              {policy.description || '—'}
            </p>
          </div>

          {tags.length > 0 && (
            <div className="md:col-span-2 space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">Tags</p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-neutral-100 dark:bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Version History */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Version History</h2>
        <DataTable
          columns={versionColumns}
          data={versions}
          loading={versionsLoading}
          error={versionsError}
          onRetry={fetchVersions}
          emptyMessage="No version history available"
        />
      </div>

      {/* Edit Policy Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => {
          setEditOpen(false);
          setFormErrors({});
        }}
        title="Edit Policy"
        size="lg"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          {formErrors._server && (
            <Alert variant="error" title={formErrors._server} />
          )}

          <FormField label="Name" id="edit-policy-name" required error={formErrors.name}>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter policy name"
            />
          </FormField>

          <FormField label="Description" id="edit-policy-description">
            <textarea
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              rows={3}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              placeholder="Enter policy description"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Effective Date" id="edit-policy-effectiveDate" required error={formErrors.effectiveDate}>
              <input
                type="date"
                value={formData.effectiveDate}
                onChange={(e) => handleFieldChange('effectiveDate', e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>

            <FormField label="Expiry Date" id="edit-policy-expiryDate" required error={formErrors.expiryDate}>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => handleFieldChange('expiryDate', e.target.value)}
                className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </FormField>
          </div>

          <FormField label="Owner" id="edit-policy-owner" required error={formErrors.owner}>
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
            id="edit-policy-tags"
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
                setEditOpen(false);
                setFormErrors({});
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting} disabled={submitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default PolicyDetailPage;
