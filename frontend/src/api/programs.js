import client from './client';

/**
 * Fetch a paginated list of programs.
 * @param {{ page?: number, pageSize?: number, search?: string }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getPrograms(params = {}) {
  try {
    const res = await client.get('/api/v1/programs', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch a single program by ID.
 * @param {string} id — MongoDB ObjectId as string
 * @returns {Promise<Object>} ProgramResponse
 */
export async function getProgram(id) {
  try {
    const res = await client.get(`/api/v1/programs/${id}`);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Create a new program.
 * @param {{ name: string, description: string, startDate: string, endDate: string, owner: string, tags: string[] }} data
 * @returns {Promise<Object>} ProgramResponse
 */
export async function createProgram(data) {
  try {
    const res = await client.post('/api/v1/programs', data);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Update an existing program.
 * @param {string} id
 * @param {{ name: string, description: string, startDate: string, endDate: string, owner: string, tags: string[] }} data
 * @returns {Promise<Object>} ProgramResponse
 */
export async function updateProgram(id, data) {
  try {
    const res = await client.put(`/api/v1/programs/${id}`, data);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch version history for a program.
 * @param {string} id
 * @returns {Promise<Array>} VersionHistoryResponse[]
 */
export async function getProgramVersions(id) {
  try {
    const res = await client.get(`/api/v1/programs/${id}/versions`);
    return res.data;
  } catch (error) {
    throw error;
  }
}
