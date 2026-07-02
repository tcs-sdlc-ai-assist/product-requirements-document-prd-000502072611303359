import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getEvidenceById, validateEvidence } from '../api/evidence';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/StatusBadge';
import { Alert } from '../components/common/Alert';
import { Skeleton } from '../components/common/Skeleton';

/**
 * EvidenceDetailPage — shows evidence metadata, preview table,
 * validation result, and exceptions list.
 */

const STATUS_VARIANT_MAP = {
  Uploaded: 'info',
  Validated: 'success',
  Failed: 'error',
};

const SEVERITY_VARIANT_MAP = {
  Low: 'info',
  Medium: 'warning',
  High: 'error',
};

const EXCEPTION_STATUS_VARIANT_MAP = {
  Open: 'warning',
  Approved: 'success',
  Overridden: 'info',
  Rejected: 'error',
};

/**
 * Format an ISO date string to a readable locale string.
 * @param {string|null} iso
 * @returns {string}
 */
function formatDate(iso) {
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
}

export function EvidenceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [evidence, setEvidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validating, setValidating] = useState(false);
  const [validateError, setValidateError] = useState('');
  const [validateSuccess, setValidateSuccess] = useState('');

  const canValidate = useMemo(() => {
    if (!user || !evidence) return false;
    return (
      ['Admin', 'Manager'].includes(user.role) && evidence.status === 'Uploaded'
    );
  }, [user, evidence]);

  const fetchEvidence = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEvidenceById(id);
      setEvidence(res);
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || 'Failed to load evidence';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvidence();
  }, [fetchEvidence]);

  const handleValidate = useCallback(async () => {
    setValidating(true);
    setValidateError('');
    setValidateSuccess('');
    try {
      await validateEvidence(id);
      setValidateSuccess('Validation triggered successfully');
      // Refresh evidence to get updated status
      await fetchEvidence();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || 'Validation failed';
      setValidateError(msg);
    } finally {
      setValidating(false);
    }
  }, [id, fetchEvidence]);

  /** Parse preview string into headers + rows for table rendering */
  const previewData = useMemo(() => {
    if (!evidence?.preview) return null;
    try {
      const parsed = JSON.parse(evidence.preview);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const headers = Object.keys(parsed[0]);
        return { headers, rows: parsed };
      }
      return null;
    } catch {
      return null;
    }
  }, [evidence]);

  const breadcrumbItems = useMemo(
    () => [
      { label: 'Home', href: '/dashboard' },
      { label: 'Evidence', href: '/evidence' },
      { label: evidence?.fileName || 'Detail' },
    ],
    [evidence],
  );

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton width="16rem" height="1rem" />
        <Skeleton width="12rem" height="1.75rem" />
        <Card>
          <Skeleton lines={6} />
        </Card>
      </div>
    );
  }

  /* ── Error state ── */
  if (error) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: 'Home', href: '/dashboard' },
            { label: 'Evidence', href: '/evidence' },
            { label: 'Error' },
          ]}
        />
        <Alert variant="error" title="Error loading evidence">
          {error}
        </Alert>
        <div className="flex gap-3">
          <Button variant="primary" size="sm" onClick={fetchEvidence}>
            Retry
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/evidence')}
          >
            Back to Evidence
          </Button>
        </div>
      </div>
    );
  }

  if (!evidence) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            {evidence.fileName}
          </h1>
          <StatusBadge
            status={evidence.status}
            variant={STATUS_VARIANT_MAP[evidence.status] || 'neutral'}
            size="md"
          />
        </div>

        {canValidate && (
          <Button
            variant="primary"
            size="md"
            loading={validating}
            disabled={validating}
            onClick={handleValidate}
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
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            {validating ? 'Validating…' : 'Validate'}
          </Button>
        )}
      </div>

      {/* Validate feedback */}
      {validateSuccess && (
        <Alert
          variant="success"
          title="Validation complete"
          onDismiss={() => setValidateSuccess('')}
        >
          {validateSuccess}
        </Alert>
      )}
      {validateError && (
        <Alert
          variant="error"
          title="Validation failed"
          onDismiss={() => setValidateError('')}
        >
          {validateError}
        </Alert>
      )}

      {/* Evidence info card */}
      <Card>
        <h2 className="text-base font-semibold text-foreground mb-4">
          Evidence Details
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
          <div>
            <dt className="text-muted font-medium">File Name</dt>
            <dd className="mt-0.5 text-foreground">{evidence.fileName}</dd>
          </div>
          <div>
            <dt className="text-muted font-medium">File Hash</dt>
            <dd className="mt-0.5 text-foreground font-mono text-xs break-all">
              {evidence.fileHash}
            </dd>
          </div>
          <div>
            <dt className="text-muted font-medium">Program ID</dt>
            <dd className="mt-0.5 text-foreground tabular-nums">
              {evidence.programId}
            </dd>
          </div>
          <div>
            <dt className="text-muted font-medium">Policy ID</dt>
            <dd className="mt-0.5 text-foreground tabular-nums">
              {evidence.policyId}
            </dd>
          </div>
          <div>
            <dt className="text-muted font-medium">Uploaded By</dt>
            <dd className="mt-0.5 text-foreground">{evidence.uploadedBy}</dd>
          </div>
          <div>
            <dt className="text-muted font-medium">Uploaded At</dt>
            <dd className="mt-0.5 text-foreground tabular-nums">
              {formatDate(evidence.uploadedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted font-medium">Status</dt>
            <dd className="mt-0.5">
              <StatusBadge
                status={evidence.status}
                variant={STATUS_VARIANT_MAP[evidence.status] || 'neutral'}
              />
            </dd>
          </div>
          <div>
            <dt className="text-muted font-medium">Version</dt>
            <dd className="mt-0.5 text-foreground tabular-nums">
              {evidence.version}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Preview section */}
      {previewData && (
        <Card>
          <h2 className="text-base font-semibold text-foreground mb-4">
            Data Preview
          </h2>
          <div className="overflow-x-auto border border-border rounded-md">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface">
                  {previewData.headers.map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.rows.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="border-b border-border last:border-b-0"
                  >
                    {previewData.headers.map((header) => (
                      <td
                        key={header}
                        className="px-4 py-3 text-foreground tabular-nums whitespace-nowrap"
                      >
                        {row[header] !== null && row[header] !== undefined
                          ? String(row[header])
                          : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Validation result section */}
      {evidence.validationResult && (
        <Card>
          <h2 className="text-base font-semibold text-foreground mb-4">
            Validation Result
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4 text-sm">
            <div>
              <dt className="text-muted font-medium">Score</dt>
              <dd className="mt-0.5">
                <span
                  className={[
                    'text-lg font-semibold tabular-nums',
                    evidence.validationResult.score >= 70
                      ? 'text-success'
                      : 'text-error',
                  ].join(' ')}
                >
                  {evidence.validationResult.score}
                </span>
                <span className="text-muted text-xs ml-1">/ 100</span>
              </dd>
            </div>
            <div>
              <dt className="text-muted font-medium">Validated By</dt>
              <dd className="mt-0.5 text-foreground">
                {evidence.validationResult.validatedBy || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted font-medium">Validated At</dt>
              <dd className="mt-0.5 text-foreground tabular-nums">
                {formatDate(evidence.validationResult.validatedAt)}
              </dd>
            </div>
          </dl>
        </Card>
      )}

      {/* Exceptions section */}
      {evidence.exceptions && evidence.exceptions.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold text-foreground mb-4">
            Exceptions
            <span className="ml-2 text-sm font-normal text-muted tabular-nums">
              ({evidence.exceptions.length})
            </span>
          </h2>
          <div className="space-y-3">
            {evidence.exceptions.map((exception) => (
              <div
                key={exception.id}
                className="rounded-md border border-border p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                  <p className="text-sm font-medium text-foreground">
                    {exception.reason}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge
                      status={exception.severity}
                      variant={
                        SEVERITY_VARIANT_MAP[exception.severity] || 'neutral'
                      }
                    />
                    <StatusBadge
                      status={exception.status}
                      variant={
                        EXCEPTION_STATUS_VARIANT_MAP[exception.status] ||
                        'neutral'
                      }
                    />
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-muted">
                  <div>
                    <dt className="font-medium">Created</dt>
                    <dd className="tabular-nums">
                      {formatDate(exception.createdAt)}
                    </dd>
                  </div>
                  {exception.resolvedBy && (
                    <div>
                      <dt className="font-medium">Resolved By</dt>
                      <dd>{exception.resolvedBy}</dd>
                    </div>
                  )}
                  {exception.resolvedAt && (
                    <div>
                      <dt className="font-medium">Resolved At</dt>
                      <dd className="tabular-nums">
                        {formatDate(exception.resolvedAt)}
                      </dd>
                    </div>
                  )}
                  {exception.justification && (
                    <div className="sm:col-span-2">
                      <dt className="font-medium">Justification</dt>
                      <dd className="text-foreground">
                        {exception.justification}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Back button */}
      <div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/evidence')}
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
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Evidence
        </Button>
      </div>
    </div>
  );
}

export default EvidenceDetailPage;
