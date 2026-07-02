import React from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  DashboardIcon,
  DocumentIcon,
  ShieldIcon,
  UploadIcon,
  AlertTriangleIcon,
  DownloadIcon,
  BellIcon,
  ClockIcon,
  XIcon,
} from '../common/icons';

/**
 * Navigation items — each entry defines a route, label, icon, and
 * optional role restriction.
 */
const navItems = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/programs', label: 'Programs', Icon: DocumentIcon },
  { to: '/policies', label: 'Policies', Icon: ShieldIcon },
  { to: '/evidence', label: 'Evidence', Icon: UploadIcon },
  { to: '/exceptions', label: 'Exceptions', Icon: AlertTriangleIcon },
  { to: '/export', label: 'Export', Icon: DownloadIcon },
  { to: '/notifications', label: 'Notifications', Icon: BellIcon },
  { to: '/audit-log', label: 'Audit Log', Icon: ClockIcon, role: 'Admin' },
];

/**
 * Sidebar — responsive navigation drawer.
 *
 * Desktop: fixed left sidebar (w-64) with a hairline right border.
 * Mobile:  off-canvas drawer that slides in from the left with a
 *          semi-transparent overlay.
 */
export function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const userRole = user?.role ?? '';

  const filteredItems = navItems.filter(
    (item) => !item.role || item.role === userRole,
  );

  return (
    <>
      {/* ── Mobile overlay ──────────────────────────────────────────── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar panel ───────────────────────────────────────────── */}
      <aside
        className={[
          'fixed top-0 left-0 z-50 flex h-full w-64 flex-col',
          'border-r border-border bg-background pt-16',
          'transition-transform duration-150 ease-out',
          'lg:translate-x-0 lg:z-30',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* ── Mobile close button ─────────────────────────────────── */}
        <div className="flex items-center justify-end px-4 py-2 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            aria-label="Close navigation"
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* ── Nav links ───────────────────────────────────────────── */}
        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="space-y-1" role="list">
            {filteredItems.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-3 rounded px-3 py-2 text-sm',
                      'transition-colors duration-150',
                      isActive
                        ? 'bg-surface-raised font-medium text-primary-600'
                        : 'text-foreground hover:bg-surface-raised',
                    ].join(' ')
                  }
                  aria-current={({ isActive }) => (isActive ? 'page' : undefined)}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Sidebar;
