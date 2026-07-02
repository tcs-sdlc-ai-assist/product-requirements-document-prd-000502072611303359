import client from './client';

/**
 * Fetch dashboard analytics data.
 * @returns {Promise<Object>} Dashboard analytics including evidenceStatusCounts,
 *   exceptionRateCounts, recentActivity, totalPrograms, totalPolicies,
 *   totalEvidence, and pendingExceptions.
 */
export async function getDashboardAnalytics() {
  try {
    const res = await client.get('/api/v1/dashboard/analytics');
    return res.data;
  } catch (error) {
    throw error;
  }
}
