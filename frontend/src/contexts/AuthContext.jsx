import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import client from '../api/client';

const AuthContext = createContext(null);

/**
 * AuthProvider — manages authentication state, token storage, and
 * login / register / logout flows.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Bootstrap: validate persisted token on mount ────────────────────
  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');

    if (!storedToken) {
      setLoading(false);
      return;
    }

    // Optimistically set state from cache while we validate
    setToken(storedToken);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // Corrupted cache — will be refreshed from /me
      }
    }

    client
      .get('/api/v1/auth/me')
      .then((res) => {
        const validatedUser = res.data;
        setUser(validatedUser);
        localStorage.setItem('authUser', JSON.stringify(validatedUser));
      })
      .catch(() => {
        // Token invalid / expired — clear everything
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // ── Login ───────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    try {
      const res = await client.post('/api/v1/auth/login', { email, password });
      const { token: newToken, user: newUser } = res.data;

      localStorage.setItem('authToken', newToken);
      localStorage.setItem('authUser', JSON.stringify(newUser));
      setToken(newToken);
      setUser(newUser);

      return newUser;
    } catch (error) {
      throw error;
    }
  }, []);

  // ── Register ────────────────────────────────────────────────────────
  const register = useCallback(async (email, password, fullName, role) => {
    try {
      const res = await client.post('/api/v1/auth/register', {
        email,
        password,
        fullName,
        role,
      });
      const { token: newToken, user: newUser } = res.data;

      localStorage.setItem('authToken', newToken);
      localStorage.setItem('authUser', JSON.stringify(newUser));
      setToken(newToken);
      setUser(newUser);

      return newUser;
    } catch (error) {
      throw error;
    }
  }, []);

  // ── Logout ──────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setToken(null);
    setUser(null);
    // Navigate to login — use window.location so it works outside Router context
    window.location.href = '/login';
  }, []);

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useAuth — convenience hook to consume the AuthContext.
 * Must be used inside an <AuthProvider>.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
