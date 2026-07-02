import React, { useState, useEffect, useCallback } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getDashboardAnalytics } from '../api/dashboard';
import { Card } from '../components/common/Card';
import { StatusBadge } from '../components/common/StatusBadge';
import { Skeleton } from '../components/common/Skeleton';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Breadcrumb } from '../components/common/Breadcrumb';

/**
 * DashboardPage — landing dashboard with KPI cards, charts, and recent activity.
 * Design-minimalist: teal accent sparingly, hairline borders, generous whitespace.
 */

/* ── Relative-time helper ── */
function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  if (diffMs < 0) return 'just now';

  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;

  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? '' : 's'} ago`;
}

/* ── Desaturated chart colors (matching design tokens) ── */
const EVIDENCE_COLORS = {
  Validated: 'rgb(61, 139, 110)',
  Uploaded: 'rgb(181, 134, 10)',
  Failed: 'rgb(196, 83, 74)',
};

const SEVERITY_COLORS = {
  Low: 'rgb(61, 139, 110)',
  Medium: 'rgb(181, 134, 10)',
  High: 'rgb(196, 83, 74)',
};

/* ── Stat card icon SVGs — 24×24, 1.5px stroke, outline, currentColor ── */
const StatIcons = {
  programs: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  policies: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  evidence: (
    <svg
      width="24"
      height="24"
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
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  exceptions: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};

/* ── Custom tooltip for charts ── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-border bg-surface rounded px-3 py-2 text-sm shadow">
      <p className="font-medium text-foreground">{label || payload[0]?.name}</p>
      <p className="text-muted font-mono tabular-nums">{payload[0]?.value}</p>
    </div>
  );
}

/* ── Skeleton loading state ── */
function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      {/* Stat cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i}>
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <Skeleton width="60%" height="0.875rem" />
                <Skeleton width="40%" height="2rem" />
              </div>
              <Skeleton width="2.5rem" height="2.5rem" rounded />
            </div>
          </Card>
        ))}
      </div>

      {/* Charts skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Skeleton width="50%" height="1.25rem" className="mb-6" />
          <Skeleton height="240px" />
        </Card>
        <Card>
          <Skeleton width="50%" height="1.25rem" className="mb-6" />
          <Skeleton height="240px" />
        </Card>
      </div>

      {/* Activity skeleton */}
      <Card>
        <Skeleton width="40%" height="1.25rem" className="mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton width="2rem" height="2rem" rounded />
              <div className="flex-1 space-y-2">
                <Skeleton width="70%" height="0.875rem" />
                <Skeleton width="30%" height="0.75rem" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── Stat card component ── */
function StatCard({ label, value, icon, variant }) {
  const isWarning = variant === 'warning';
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p
            className={[
              'mt-1 text-2xl font-semibold font-mono tabular-nums',
              isWarning ? 'text-warning' : 'text-foreground',
            ].join(' ')}
          >
            {value}
          </p>
        </div>
        <div
          className={[
            'flex items-center justify-center w-10 h-10 rounded',
            isWarning
              ? 'bg-warning-bg text-warning'
              : 'bg-primary-50 text-primary-600 dark:bg-primary-50 dark:text-primary-600',
          ].join(' ')}
        >
          {icon}
        </div>
      </div>
      {isWarning && value > 0 && (
        <div className="mt-3">
          <StatusBadge status="Needs attention" variant="warning" size="sm" />
        </div>
      )}
    </Card>
  );
}

/* ── Main page ── */
export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getDashboardAnalytics();
      setData(result);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to load dashboard analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ── Prepare chart data ── */
  const evidenceChartData = data
    ? [
        { name: 'Validated', value: data.evidenceStatusCounts?.validated ?? 0 },
        { name: 'Uploaded', value: data.evidenceStatusCounts?.uploaded ?? 0 },
        { name: 'Failed', value: data.evidenceStatusCounts?.failed ?? 0 },
      ]
    : [];

  const severityChartData = data
    ? [
        { name: 'Low', value: data.exceptionRateCounts?.low ?? 0 },
        { name: 'Medium', value: data.exceptionRateCounts?.medium ?? 0 },
        { name: 'High', value: data.exceptionRateCounts?.high ?? 0 },
      ]
    : [];

  const recentActivity = data?.recentActivity?.slice(0, 10) ?? [];

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Dashboard' },
  ];

  return (
    <div className="space-y-8">
      {/* Breadcrumb + title */}
      <div>
        <Breadcrumb items={breadcrumbItems} className="mb-2" />
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
      </div>

      {/* Error state */}
      {error && !loading && (
        <Alert variant="error" title="Unable to load dashboard">
          <p>{error}</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={fetchData}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Loading state */}
      {loading && <DashboardSkeleton />}

      {/* Loaded state */}
      {!loading && !error && data && (
        <div className="space-y-8">
          {/* ── Summary stat cards ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              label="Total Programs"
              value={data.totalPrograms ?? 0}
              icon={StatIcons.programs}
            />
            <StatCard
              label="Total Policies"
              value={data.totalPolicies ?? 0}
              icon={StatIcons.policies}
            />
            <StatCard
              label="Total Evidence"
              value={data.totalEvidence ?? 0}
              icon={StatIcons.evidence}
            />
            <StatCard
              label="Pending Exceptions"
              value={data.pendingExceptions ?? 0}
              icon={StatIcons.exceptions}
              variant={
                (data.pendingExceptions ?? 0) > 0 ? 'warning' : undefined
              }
            />
          </div>

          {/* ── Charts row ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Evidence Status — Pie Chart */}
            <Card>
              <h2 className="text-base font-medium text-foreground mb-6">
                Evidence Status
              </h2>
              {evidenceChartData.every((d) => d.value === 0) ? (
                <div className="flex items-center justify-center h-60 text-sm text-muted">
                  No evidence data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={evidenceChartData}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {evidenceChartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={EVIDENCE_COLORS[entry.name]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '0.75rem' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>

            {/* Exception Severity — Bar Chart */}
            <Card>
              <h2 className="text-base font-medium text-foreground mb-6">
                Exception Severity
              </h2>
              {severityChartData.every((d) => d.value === 0) ? (
                <div className="flex items-center justify-center h-60 text-sm text-muted">
                  No exception data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={severityChartData}
                    layout="vertical"
                    margin={{ top: 0, right: 24, bottom: 0, left: 16 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 13, fill: 'rgb(107, 113, 115)' }}
                      width={60}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={28}>
                      {severityChartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={SEVERITY_COLORS[entry.name]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
          </div>

          {/* ── Recent Activity ── */}
          <Card>
            <h2 className="text-base font-medium text-foreground mb-6">
              Recent Activity
            </h2>
            {recentActivity.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-sm text-muted">
                No recent activity
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentActivity.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    {/* Action icon */}
                    <div className="flex items-center justify-center w-8 h-8 rounded bg-primary-50 text-primary-600 dark:bg-primary-50 dark:text-primary-600 shrink-0 mt-0.5">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">{entry.action}</span>
                        {entry.entityType && (
                          <span className="text-muted">
                            {' '}
                            on{' '}
                            <span className="font-mono text-xs">
                              {entry.entityType}
                            </span>
                          </span>
                        )}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted">
                          {formatRelativeTime(entry.timestamp)}
                        </span>
                        {entry.userId && (
                          <>
                            <span className="text-muted" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs text-muted font-mono truncate max-w-[120px]">
                              {entry.userId}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
