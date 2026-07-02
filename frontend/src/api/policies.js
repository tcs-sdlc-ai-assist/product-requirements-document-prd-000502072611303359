import client from './client';

/**
 * Fetch a paginated list of policies.
 * @param {{ page?: number, pageSize?: number, search?: string }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getPolicies(params = {}) {
  try {
    const res = await client.get('/api/v1/policies', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch a single policy by ID.
 * @param {string} id — MongoDB ObjectId as string
 * @returns {Promise<Object>} PolicyResponse
 */
export async function getPolicy(id) {
  try {
    const res = await client.get(`/api/v1/policies/${id}`);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Create a new policy.
 * @param {{ name: string, description: string, effectiveDate: string, expiryDate: string, owner: string, tags: string[] }} data
 * @returns {Promise<Object>} PolicyResponse
 */
export async function createPolicy(data) {
  try {
    const res = await client.post('/api/v1/policies', data);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Update an existing policy.
 * @param {string} id
 * @param {{ name: string, description: string, effectiveDate: string, expiryDate: string, owner: string, tags: string[] }} data
 * @returns {Promise<Object>} PolicyResponse
 */
export async function updatePolicy(id, data) {
  try {
    const res = await client.put(`/api/v1/policies/${id}`, data);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch version history for a policy.
 * @param {string} id
 * @returns {Promise<Array>} VersionHistoryResponse[]
 */
export async function getPolicyVersions(id) {
  try {
    const res = await client.get(`/api/v1/policies/${id}/versions`);
    return res.data;
  } catch (error) {
    throw error;
  }
}
