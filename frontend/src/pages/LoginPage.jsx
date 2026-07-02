import React, { useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';
import { Alert } from '../components/common/Alert';

/**
 * LoginPage — email + password authentication form.
 * Centered card layout, inline validation, demo credential hints.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Validate fields and return true when valid. */
  const validate = useCallback(() => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email is required';
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (!password) {
      next.password = 'Password is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [email, password]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setServerError('');

      if (!validate()) return;

      setLoading(true);
      try {
        await login(email.trim(), password);
        navigate(from, { replace: true });
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401) {
          setServerError('Invalid email or password. Please try again.');
        } else {
          setServerError(
            err?.response?.data?.message ||
              'An unexpected error occurred. Please try again.',
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [email, password, login, navigate, from, validate],
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Sign in
          </h1>
          <p className="mt-2 text-sm text-muted">
            Access your compliance management workspace
          </p>
        </div>

        {/* Card */}
        <div className="rounded-md border border-border bg-surface p-8">
          {/* Demo credentials hint */}
          <div className="mb-6 rounded border border-info/30 bg-info-bg px-4 py-3 text-xs text-info">
            <p className="font-medium">Demo credentials</p>
            <p className="mt-1 font-mono">admin@example.com / Admin123!</p>
          </div>

          {/* Server error */}
          {serverError && (
            <Alert
              variant="error"
              className="mb-6"
              onDismiss={() => setServerError('')}
            >
              {serverError}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <FormField
              label="Email"
              id="login-email"
              error={errors.email}
              required
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                className="w-full"
              />
            </FormField>

            <FormField
              label="Password"
              id="login-password"
              error={errors.password}
              required
            >
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full"
              />
            </FormField>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full"
            >
              Sign in
            </Button>
          </form>
        </div>

        {/* Footer link */}
        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:text-primary-700 transition-colors duration-150"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
