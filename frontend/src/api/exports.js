import client from './client';

/**
 * Create a new export job.
 * @param {{ entity: string, format: string, filters: Object }} data
 *   entity: "programs" | "policies" | "evidence" | "exceptions"
 *   format: "csv" | "json"
 * @returns {Promise<Object>} ExportJobResponse
 */
export async function createExport(data) {
  try {
    const res = await client.post('/api/v1/export', data);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch a paginated list of export jobs for the authenticated user.
 * @param {{ page?: number, pageSize?: number }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getExports(params = {}) {
  try {
    const res = await client.get('/api/v1/export', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Download an export file by job ID.
 * @param {string} jobId — export job ID
 * @returns {Promise<Blob>} Binary file blob
 */
export async function downloadExport(jobId) {
  try {
    const res = await client.get(`/api/v1/export/download/${jobId}`, {
      responseType: 'blob',
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}
