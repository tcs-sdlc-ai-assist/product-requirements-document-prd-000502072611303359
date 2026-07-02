import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { uploadEvidence } from '../api/evidence';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { Alert } from '../components/common/Alert';

/**
 * EvidenceUploadPage — drag-and-drop file upload with program/policy fields.
 * Accepts .csv, .xlsx, .pdf, .json; max 10 MB.
 */

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ACCEPTED_TYPES = {
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/pdf': ['.pdf'],
  'application/json': ['.json'],
};

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Evidence', href: '/evidence' },
  { label: 'Upload' },
];

/**
 * Format bytes to a human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

export function EvidenceUploadPage() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [programId, setProgramId] = useState('');
  const [policyId, setPolicyId] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [uploading, setUploading] = useState(false);

  /* ── Dropzone ── */
  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      setServerError('');
      setSuccessMessage('');

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        const errCode = rejection.errors?.[0]?.code;
        if (errCode === 'file-too-large') {
          setErrors((prev) => ({
            ...prev,
            file: `File exceeds the 10 MB limit (${formatFileSize(rejection.file.size)})`,
          }));
        } else if (errCode === 'file-invalid-type') {
          setErrors((prev) => ({
            ...prev,
            file: 'Only .csv, .xlsx, .pdf, and .json files are accepted',
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            file: rejection.errors?.[0]?.message || 'Invalid file',
          }));
        }
        setFile(null);
        return;
      }

      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
        setErrors((prev) => {
          const next = { ...prev };
          delete next.file;
          return next;
        });
      }
    },
    [],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
  });

  /* ── Validation ── */
  const validate = useCallback(() => {
    const next = {};
    if (!file) next.file = 'Please select a file to upload';
    if (!programId.trim()) next.programId = 'Program ID is required';
    if (!policyId.trim()) next.policyId = 'Policy ID is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [file, programId, policyId]);

  /* ── Submit ── */
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!validate()) return;

      setUploading(true);
      setServerError('');
      setSuccessMessage('');

      try {
        const res = await uploadEvidence(file, programId.trim(), policyId.trim());
        setSuccessMessage('Evidence uploaded successfully!');
        // Navigate to the new evidence detail after a brief pause
        setTimeout(() => {
          navigate(`/evidence/${res.id}`);
        }, 1200);
      } catch (err) {
        const status = err?.response?.status;
        const message =
          err?.response?.data?.message || err?.message || 'Upload failed';

        if (status === 409) {
          setServerError('This file has already been uploaded');
        } else {
          setServerError(message);
        }
      } finally {
        setUploading(false);
      }
    },
    [file, programId, policyId, validate, navigate],
  );

  /* ── Remove selected file ── */
  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setServerError('');
    setSuccessMessage('');
  }, []);

  /* ── File type icon ── */
  const fileTypeLabel = useMemo(() => {
    if (!file) return '';
    const ext = file.name.split('.').pop()?.toLowerCase();
    const labels = { csv: 'CSV', xlsx: 'Excel', pdf: 'PDF', json: 'JSON' };
    return labels[ext] || ext?.toUpperCase() || 'File';
  }, [file]);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Breadcrumb */}
      <Breadcrumb items={BREADCRUMB_ITEMS} />

      {/* Page header */}
      <h1 className="text-2xl font-semibold text-foreground tracking-tight">
        Upload Evidence
      </h1>

      {/* Success alert */}
      {successMessage && (
        <Alert variant="success" title="Success">
          {successMessage}
        </Alert>
      )}

      {/* Server error alert */}
      {serverError && (
        <Alert
          variant="error"
          title="Upload failed"
          onDismiss={() => setServerError('')}
        >
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Card>
          <div className="space-y-6">
            {/* Drag-and-drop zone */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Evidence File
                <span className="ml-0.5 text-error" aria-hidden="true">
                  *
                </span>
              </label>

              <div
                {...getRootProps()}
                className={[
                  'flex flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-colors duration-150',
                  isDragActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/20'
                    : 'border-border hover:border-primary-400 hover:bg-surface-raised',
                  errors.file ? 'border-error' : '',
                ].join(' ')}
              >
                <input {...getInputProps()} />

                <svg
                  className="h-10 w-10 text-muted mb-3"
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

                {isDragActive ? (
                  <p className="text-sm text-primary-600 font-medium">
                    Drop the file here…
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-foreground font-medium">
                      Drag &amp; drop a file here, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Accepted: .csv, .xlsx, .pdf, .json — Max 10 MB
                    </p>
                  </>
                )}
              </div>

              {errors.file && (
                <p role="alert" aria-live="assertive" className="mt-1.5 text-xs text-error">
                  {errors.file}
                </p>
              )}
            </div>

            {/* File preview */}
            {file && (
              <div className="flex items-center gap-3 rounded-md border border-border bg-surface-raised px-4 py-3">
                <svg
                  className="h-5 w-5 text-muted shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    {fileTypeLabel} · {formatFileSize(file.size)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="shrink-0 rounded p-1 text-muted hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  aria-label="Remove file"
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
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            )}

            {/* Program ID */}
            <FormField
              label="Program ID"
              id="programId"
              required
              error={errors.programId}
            >
              <input
                type="text"
                value={programId}
                onChange={(e) => {
                  setProgramId(e.target.value);
                  if (errors.programId) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.programId;
                      return next;
                    });
                  }
                }}
                placeholder="Enter program ID"
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-150"
              />
            </FormField>

            {/* Policy ID */}
            <FormField
              label="Policy ID"
              id="policyId"
              required
              error={errors.policyId}
            >
              <input
                type="text"
                value={policyId}
                onChange={(e) => {
                  setPolicyId(e.target.value);
                  if (errors.policyId) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.policyId;
                      return next;
                    });
                  }
                }}
                placeholder="Enter policy ID"
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-150"
              />
            </FormField>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={uploading}
                disabled={uploading}
              >
                {uploading ? 'Uploading…' : 'Upload Evidence'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/evidence')}
                disabled={uploading}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
}

export default EvidenceUploadPage;
