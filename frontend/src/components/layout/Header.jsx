import React, { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { getUnreadCount } from '../../api/notifications';
import {
  MenuIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
  ChevronDownIcon,
  LogOutIcon,
  UserIcon,
} from '../common/icons';

/**
 * Header — fixed top bar with hamburger toggle (mobile), app title,
 * notification bell, theme toggle, and user dropdown.
 */
export function Header({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [unreadCount, setUnreadCount] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // ── Fetch unread notification count on mount + poll every 30s ─────
  const fetchUnread = useCallback(async () => {
    try {
      const data = await getUnreadCount();
      setUnreadCount(data?.count ?? 0);
    } catch {
      // Silently degrade — the badge just stays at its last value
    }
  }, []);

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 30_000);
    return () => clearInterval(interval);
  }, [fetchUnread]);

  // ── Close dropdown on outside click ──────────────────────────────
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.fullName ?? user?.email ?? 'User';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center border-b border-border bg-background px-4">
      {/* ── Left: hamburger (mobile) + title ──────────────────────── */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded p-1.5 text-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 lg:hidden"
          aria-label="Toggle navigation"
        >
          <MenuIcon size={20} />
        </button>

        <span className="text-lg font-semibold tracking-tight text-foreground">
          PPEM
        </span>
      </div>

      {/* ── Right: notifications, theme toggle, user dropdown ─────── */}
      <div className="ml-auto flex items-center gap-2">
        {/* Notification bell */}
        <button
          type="button"
          className="relative rounded p-1.5 text-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        >
          <BellIcon size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-error px-1 text-[10px] font-medium text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded p-1.5 text-muted hover:bg-surface-raised hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>

        {/* User dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded px-2 py-1.5 text-sm text-foreground hover:bg-surface-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
          >
            {/* Avatar circle */}
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-medium text-primary-700 dark:bg-primary-900 dark:text-primary-200">
              {initials}
            </span>
            <span className="hidden sm:inline">{displayName}</span>
            <ChevronDownIcon
              size={16}
              className={[
                'transition-transform duration-150',
                dropdownOpen ? 'rotate-180' : '',
              ].join(' ')}
            />
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-1 w-48 rounded border border-border bg-background py-1 shadow"
              role="menu"
              aria-label="User menu"
            >
              <div className="border-b border-border px-4 py-2">
                <p className="text-sm font-medium text-foreground truncate">
                  {displayName}
                </p>
                <p className="text-xs text-muted truncate">{user?.email ?? ''}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-surface-raised transition-colors duration-150"
                role="menuitem"
              >
                <LogOutIcon size={16} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {
  onMenuToggle: PropTypes.func.isRequired,
};

export default Header;
