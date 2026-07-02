import client from './client';

/**
 * Log in with email and password.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ token: string, user: { id: string, email: string, fullName: string, role: string } }>}
 */
export async function login(email, password) {
  try {
    const res = await client.post('/api/v1/auth/login', { email, password });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Register a new user account.
 * @param {string} email
 * @param {string} password — minimum 6 characters
 * @param {string} fullName
 * @param {string} role — "Admin" | "Manager" | "Reviewer" | "Viewer"
 * @returns {Promise<{ token: string, user: { id: string, email: string, fullName: string, role: string } }>}
 */
export async function register(email, password, fullName, role) {
  try {
    const res = await client.post('/api/v1/auth/register', {
      email,
      password,
      fullName,
      role,
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Get the currently authenticated user's profile.
 * @returns {Promise<{ id: string, email: string, fullName: string, role: string }>}
 */
export async function getMe() {
  try {
    const res = await client.get('/api/v1/auth/me');
    return res.data;
  } catch (error) {
    throw error;
  }
}
