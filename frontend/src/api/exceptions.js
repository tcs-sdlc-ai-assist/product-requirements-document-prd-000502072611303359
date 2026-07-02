import client from './client';

/**
 * Fetch a paginated list of exceptions.
 * @param {{ page?: number, pageSize?: number, status?: string, severity?: string }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getExceptions(params = {}) {
  try {
    const res = await client.get('/api/v1/exceptions', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Resolve an exception by ID with an action and justification.
 * @param {string} id — exception ID
 * @param {{ action: string, justification: string }} data — action: "Approved" | "Overridden" | "Rejected"
 * @returns {Promise<Object>} ExceptionResponse
 */
export async function resolveException(id, data) {
  try {
    const res = await client.post(`/api/v1/exceptions/${id}/resolve`, data);
    return res.data;
  } catch (error) {
    throw error;
  }
}
