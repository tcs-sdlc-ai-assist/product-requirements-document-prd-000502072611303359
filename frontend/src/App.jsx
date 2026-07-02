import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';

/* ── Eagerly loaded public pages ── */
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

/* ── Lazy-loaded protected pages (code-split) ── */
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProgramsPage = lazy(() => import('./pages/ProgramsPage'));
const ProgramDetailPage = lazy(() => import('./pages/ProgramDetailPage'));
const PoliciesPage = lazy(() => import('./pages/PoliciesPage'));
const PolicyDetailPage = lazy(() => import('./pages/PolicyDetailPage'));
const EvidencePage = lazy(() => import('./pages/EvidencePage'));
const EvidenceUploadPage = lazy(() => import('./pages/EvidenceUploadPage'));
const EvidenceDetailPage = lazy(() => import('./pages/EvidenceDetailPage'));
const ExceptionsPage = lazy(() => import('./pages/ExceptionsPage'));
const ExportPage = lazy(() => import('./pages/ExportPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const AuditLogPage = lazy(() => import('./pages/AuditLogPage'));

/**
 * SuspenseFallback — full-page centered spinner shown while
 * lazy-loaded chunks are fetched.
 */
function SuspenseFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <LoadingSpinner size="lg" />
    </div>
  );
}

/**
 * App — root component.
 * Wraps the entire tree in ThemeProvider → AuthProvider → BrowserRouter.
 * Public routes are rendered directly; protected routes go through
 * ProtectedRoute → Layout.
 */
export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<SuspenseFallback />}>
            <Routes>
              {/* ── Public routes ── */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* ── Protected routes (wrapped in Layout) ── */}
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/programs" element={<ProgramsPage />} />
                  <Route path="/programs/:id" element={<ProgramDetailPage />} />
                  <Route path="/policies" element={<PoliciesPage />} />
                  <Route path="/policies/:id" element={<PolicyDetailPage />} />
                  <Route path="/evidence" element={<EvidencePage />} />
                  <Route path="/evidence/upload" element={<EvidenceUploadPage />} />
                  <Route path="/evidence/:id" element={<EvidenceDetailPage />} />
                  <Route path="/exceptions" element={<ExceptionsPage />} />
                  <Route path="/export" element={<ExportPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/audit-log" element={<AuditLogPage />} />
                </Route>
              </Route>

              {/* ── Catch-all ── */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
