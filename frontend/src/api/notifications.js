import client from './client';

/**
 * Fetch a paginated list of notifications for the authenticated user.
 * @param {{ page?: number, pageSize?: number, read?: boolean }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getNotifications(params = {}) {
  try {
    const res = await client.get('/api/v1/notifications', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Mark one or more notifications as read.
 * @param {string[]} ids — array of notification IDs to mark as read
 * @returns {Promise<void>}
 */
export async function markNotificationsRead(ids) {
  try {
    const res = await client.post('/api/v1/notifications/mark-read', { ids });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Get the count of unread notifications for the authenticated user.
 * @returns {Promise<{ count: number }>}
 */
export async function getUnreadCount() {
  try {
    const res = await client.get('/api/v1/notifications/unread-count');
    return res.data;
  } catch (error) {
    throw error;
  }
}
