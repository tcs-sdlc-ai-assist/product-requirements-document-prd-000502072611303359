import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';

/**
 * LandingPage — public entry point introducing the PPEM platform.
 * Hero section with headline + CTAs, followed by value-proposition cards.
 * Design-minimalist: type-led hierarchy, generous whitespace, teal accent sparingly.
 */

/** Inline SVG icons — 24×24, 1.5px stroke, outline, currentColor */
const icons = {
  evidence: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  policy: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  exception: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  analytics: (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
};

const features = [
  {
    key: 'evidence',
    icon: icons.evidence,
    title: 'Evidence Management',
    description:
      'Upload, organise, and track compliance evidence with full audit trails and version control.',
  },
  {
    key: 'policy',
    icon: icons.policy,
    title: 'Policy Compliance',
    description:
      'Map policies to programs, monitor adherence, and ensure every requirement is covered.',
  },
  {
    key: 'exception',
    icon: icons.exception,
    title: 'Exception Handling',
    description:
      'Document, review, and resolve compliance exceptions with structured approval workflows.',
  },
  {
    key: 'analytics',
    icon: icons.analytics,
    title: 'Analytics & Reporting',
    description:
      'Gain real-time visibility into compliance posture with dashboards and exportable reports.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navigation bar ── */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-lg font-semibold tracking-tight text-foreground">
            PPEM
          </span>
          <nav className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-medium text-muted hover:text-foreground transition-colors duration-150"
            >
              Sign in
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero section ── */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Compliance evidence,
          <br />
          managed with clarity
        </h1>
        <p className="mx-auto mt-6 max-w-prose text-lg text-muted">
          Streamline program and policy compliance across your organisation.
          Collect evidence, track exceptions, and report with confidence — all
          in one place.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link to="/login">
            <Button variant="primary" size="lg">
              Sign in
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="secondary" size="lg">
              Create account
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Value propositions ── */}
      <section className="border-t border-border bg-surface-raised">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-foreground">
            Everything you need for compliance
          </h2>
          <p className="mx-auto mt-3 max-w-prose text-center text-sm text-muted">
            Purpose-built tools for regulated organisations to manage evidence,
            policies, and exceptions.
          </p>

          <div className="mt-14 grid gap-8 sm:grid-cols-2">
            {features.map((f) => (
              <div
                key={f.key}
                className="rounded-md border border-border bg-surface p-6"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
                  {f.icon}
                </div>
                <h3 className="text-base font-medium text-foreground">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-8">
          <p className="text-center text-xs text-muted">
            &copy; {new Date().getFullYear()} PPEM. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
