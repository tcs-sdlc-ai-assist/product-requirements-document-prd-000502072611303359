import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';
import { Alert } from '../components/common/Alert';
import { getRoles } from '../api/roles';

/**
 * RegisterPage — new-account registration form.
 * Centered card layout, inline validation, role selector.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roles = getRoles();

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(roles[3]); // default: Viewer
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Validate fields and return true when valid. */
  const validate = useCallback(() => {
    const next = {};
    if (!fullName.trim()) {
      next.fullName = 'Full name is required';
    }
    if (!email.trim()) {
      next.email = 'Email is required';
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (!password) {
      next.password = 'Password is required';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [fullName, email, password]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setServerError('');

      if (!validate()) return;

      setLoading(true);
      try {
        await register(email.trim(), password, fullName.trim(), role);
        navigate('/dashboard', { replace: true });
      } catch (err) {
        const status = err?.response?.status;
        if (status === 409) {
          setServerError(
            'An account with this email already exists. Please sign in instead.',
          );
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
    [fullName, email, password, role, register, navigate, validate],
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Create account
          </h1>
          <p className="mt-2 text-sm text-muted">
            Get started with compliance evidence management
          </p>
        </div>

        {/* Card */}
        <div className="rounded-md border border-border bg-surface p-8">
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
              label="Full name"
              id="register-name"
              error={errors.fullName}
              required
            >
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                autoComplete="name"
                className="w-full"
              />
            </FormField>

            <FormField
              label="Email"
              id="register-email"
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
              id="register-password"
              error={errors.password}
              required
              helpText="Minimum 6 characters"
            >
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                className="w-full"
              />
            </FormField>

            <FormField label="Role" id="register-role">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </FormField>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full"
            >
              Create account
            </Button>
          </form>
        </div>

        {/* Footer link */}
        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary-600 hover:text-primary-700 transition-colors duration-150"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
