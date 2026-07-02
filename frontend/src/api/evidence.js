import client from './client';

/**
 * Upload an evidence file with associated program and policy.
 * @param {File} file — the evidence file (CSV/Excel)
 * @param {string} programId — associated program ID
 * @param {string} policyId — associated policy ID
 * @returns {Promise<Object>} EvidenceResponse
 */
export async function uploadEvidence(file, programId, policyId) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('programId', programId);
    formData.append('policyId', policyId);

    const res = await client.post('/api/v1/evidence/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch a paginated list of evidence records.
 * @param {{ page?: number, pageSize?: number, search?: string, status?: string, programId?: string, policyId?: string }} params
 * @returns {Promise<{ items: Array, total: number, page: number, pageSize: number }>}
 */
export async function getEvidence(params = {}) {
  try {
    const res = await client.get('/api/v1/evidence', { params });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch a single evidence record by ID.
 * @param {string} id — evidence ID
 * @returns {Promise<Object>} EvidenceResponse (includes validationResult and exceptions)
 */
export async function getEvidenceById(id) {
  try {
    const res = await client.get(`/api/v1/evidence/${id}`);
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Trigger validation for an evidence record.
 * @param {string} id — evidence ID
 * @returns {Promise<Object>} ValidationResultResponse
 */
export async function validateEvidence(id) {
  try {
    const res = await client.post(`/api/v1/evidence/${id}/validate`);
    return res.data;
  } catch (error) {
    throw error;
  }
}
