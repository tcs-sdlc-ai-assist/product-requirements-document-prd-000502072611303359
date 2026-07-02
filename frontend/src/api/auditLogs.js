import client from './client';

/**
 * Fetch a paginated list of audit logs (Admin only).
 * @param {{ page?: number, pageSize?: number, userId?: string, action?: string, startDate?: string, endDate?: string }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getAuditLogs(params = {}) {
  try {
    const res = await client.get('/api/v1/auditlogs', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}
