import React, { useState, useEffect, useCallback } from 'react';
import { getNotifications, markNotificationsRead } from '../api/notifications';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { Pagination } from '../components/common/Pagination';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Alert } from '../components/common/Alert';

/**
 * NotificationsPage — list notifications with All / Unread / Read tabs.
 * List view (not DataTable) with read/unread indicator, relative timestamps.
 */

const BREADCRUMB_ITEMS = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Notifications' },
];

const TAB_DEFS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
];

/**
 * Format a date string as a relative time (e.g. "2 hours ago").
 * Falls back to locale date string on invalid input.
 */
function formatRelativeTime(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';

  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

export function NotificationsPage() {
  /* ── State ── */
  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [activeTab, setActiveTab] = useState('all');
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  /* ── Fetch ── */
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, pageSize };
      if (activeTab === 'unread') params.read = false;
      if (activeTab === 'read') params.read = true;
      const res = await getNotifications(params);
      setNotifications(res?.items ?? []);
      setTotal(res?.total ?? 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, activeTab]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  /* ── Mark single as read ── */
  const handleMarkRead = useCallback(
    async (id) => {
      setMarkingId(id);
      try {
        await markNotificationsRead([id]);
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to mark notification as read');
      } finally {
        setMarkingId(null);
      }
    },
    [],
  );

  /* ── Mark all as read ── */
  const handleMarkAllRead = useCallback(async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (!unreadIds.length) return;
    setMarkingAll(true);
    try {
      await markNotificationsRead(unreadIds);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setSuccessMsg('All notifications marked as read');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to mark all as read');
    } finally {
      setMarkingAll(false);
    }
  }, [notifications]);

  /* ── Tab change resets page ── */
  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((p) => setPage(p), []);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={BREADCRUMB_ITEMS} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-foreground">Notifications</h1>
        {hasUnread && (
          <Button
            variant="secondary"
            size="sm"
            loading={markingAll}
            disabled={markingAll}
            onClick={handleMarkAllRead}
          >
            Mark All Read
          </Button>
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

      {/* Error alert */}
      {error && (
        <Alert
          variant="error"
          title={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Tabs */}
      <Tabs
        tabs={TAB_DEFS}
        activeTab={activeTab}
        onChange={handleTabChange}
      />

      {/* Notification list */}
      <div className="space-y-0 border border-border rounded-md overflow-hidden">
        {/* Loading skeleton */}
        {loading &&
          Array.from({ length: 5 }, (_, i) => (
            <div
              key={`skel-${i}`}
              className="flex items-start gap-3 px-5 py-4 border-b border-border last:border-b-0"
            >
              <div className="mt-1.5 shrink-0">
                <Skeleton width="0.5rem" height="0.5rem" rounded />
              </div>
              <div className="flex-1 space-y-2">
                <Skeleton height="0.875rem" width="40%" />
                <Skeleton height="0.75rem" width="70%" />
              </div>
              <Skeleton height="0.75rem" width="3rem" />
            </div>
          ))}

        {/* Empty state */}
        {!loading && !error && notifications.length === 0 && (
          <EmptyState
            icon={
              <svg
                className="h-10 w-10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            }
            title={
              activeTab === 'unread'
                ? 'No unread notifications'
                : activeTab === 'read'
                  ? 'No read notifications'
                  : 'No notifications yet'
            }
            description="You're all caught up."
          />
        )}

        {/* Notification items */}
        {!loading &&
          notifications.map((notification) => {
            const isUnread = !notification.read;
            const isMarking = markingId === notification.id;

            return (
              <button
                key={notification.id}
                type="button"
                onClick={() => {
                  if (isUnread && !isMarking) {
                    handleMarkRead(notification.id);
                  }
                }}
                disabled={isMarking}
                className={[
                  'flex items-start gap-3 w-full text-left px-5 py-4',
                  'border-b border-border last:border-b-0',
                  'transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500',
                  isUnread
                    ? 'bg-primary-50/5 hover:bg-primary-50/10 cursor-pointer'
                    : 'bg-surface hover:bg-surface-raised',
                  isMarking ? 'opacity-60 pointer-events-none' : '',
                ].join(' ')}
              >
                {/* Read/unread dot */}
                <span className="mt-1.5 shrink-0" aria-hidden="true">
                  <span
                    className={[
                      'block h-2 w-2 rounded-full',
                      isUnread ? 'bg-primary-500' : 'bg-transparent',
                    ].join(' ')}
                  />
                </span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p
                    className={[
                      'text-sm',
                      isUnread
                        ? 'font-medium text-foreground'
                        : 'text-foreground',
                    ].join(' ')}
                  >
                    {notification.title}
                  </p>
                  <p className="mt-0.5 text-sm text-muted line-clamp-2">
                    {notification.message}
                  </p>
                </div>

                {/* Timestamp */}
                <span className="shrink-0 text-xs text-muted tabular-nums whitespace-nowrap mt-0.5">
                  {formatRelativeTime(notification.createdAt)}
                </span>
              </button>
            );
          })}
      </div>

      {/* Pagination */}
      {!loading && !error && total > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted tabular-nums">
            Showing {Math.min((page - 1) * pageSize + 1, total)}–{Math.min(page * pageSize, total)} of {total}
          </span>
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
