import React from 'react';
import PropTypes from 'prop-types';

/**
 * Shared icon props shape.
 */
const iconPropTypes = {
  size: PropTypes.number,
  className: PropTypes.string,
};

/**
 * Base SVG wrapper — all icons share the same viewBox, stroke style, and size prop.
 */
function IconBase({ size = 24, className = '', children }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

IconBase.propTypes = {
  size: PropTypes.number,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

/* ── Dashboard ─────────────────────────────────────────────────────── */
export function DashboardIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </IconBase>
  );
}
DashboardIcon.propTypes = iconPropTypes;

/* ── Document ──────────────────────────────────────────────────────── */
export function DocumentIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </IconBase>
  );
}
DocumentIcon.propTypes = iconPropTypes;

/* ── Shield ────────────────────────────────────────────────────────── */
export function ShieldIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </IconBase>
  );
}
ShieldIcon.propTypes = iconPropTypes;

/* ── Upload ────────────────────────────────────────────────────────── */
export function UploadIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </IconBase>
  );
}
UploadIcon.propTypes = iconPropTypes;

/* ── AlertTriangle ─────────────────────────────────────────────────── */
export function AlertTriangleIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </IconBase>
  );
}
AlertTriangleIcon.propTypes = iconPropTypes;

/* ── Download ──────────────────────────────────────────────────────── */
export function DownloadIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </IconBase>
  );
}
DownloadIcon.propTypes = iconPropTypes;

/* ── Clock ─────────────────────────────────────────────────────────── */
export function ClockIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </IconBase>
  );
}
ClockIcon.propTypes = iconPropTypes;

/* ── Bell ──────────────────────────────────────────────────────────── */
export function BellIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </IconBase>
  );
}
BellIcon.propTypes = iconPropTypes;

/* ── User ──────────────────────────────────────────────────────────── */
export function UserIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </IconBase>
  );
}
UserIcon.propTypes = iconPropTypes;

/* ── Menu (hamburger) ──────────────────────────────────────────────── */
export function MenuIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </IconBase>
  );
}
MenuIcon.propTypes = iconPropTypes;

/* ── X (close) ─────────────────────────────────────────────────────── */
export function XIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </IconBase>
  );
}
XIcon.propTypes = iconPropTypes;

/* ── Sun ───────────────────────────────────────────────────────────── */
export function SunIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </IconBase>
  );
}
SunIcon.propTypes = iconPropTypes;

/* ── Moon ──────────────────────────────────────────────────────────── */
export function MoonIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </IconBase>
  );
}
MoonIcon.propTypes = iconPropTypes;

/* ── ChevronDown ───────────────────────────────────────────────────── */
export function ChevronDownIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <polyline points="6 9 12 15 18 9" />
    </IconBase>
  );
}
ChevronDownIcon.propTypes = iconPropTypes;

/* ── Search ────────────────────────────────────────────────────────── */
export function SearchIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </IconBase>
  );
}
SearchIcon.propTypes = iconPropTypes;

/* ── Filter ────────────────────────────────────────────────────────── */
export function FilterIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </IconBase>
  );
}
FilterIcon.propTypes = iconPropTypes;

/* ── Plus ──────────────────────────────────────────────────────────── */
export function PlusIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </IconBase>
  );
}
PlusIcon.propTypes = iconPropTypes;

/* ── Edit ──────────────────────────────────────────────────────────── */
export function EditIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </IconBase>
  );
}
EditIcon.propTypes = iconPropTypes;

/* ── Eye ───────────────────────────────────────────────────────────── */
export function EyeIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </IconBase>
  );
}
EyeIcon.propTypes = iconPropTypes;

/* ── Check ─────────────────────────────────────────────────────────── */
export function CheckIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <polyline points="20 6 9 17 4 12" />
    </IconBase>
  );
}
CheckIcon.propTypes = iconPropTypes;

/* ── XCircle ───────────────────────────────────────────────────────── */
export function XCircleIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </IconBase>
  );
}
XCircleIcon.propTypes = iconPropTypes;

/* ── LogOut ─────────────────────────────────────────────────────────── */
export function LogOutIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </IconBase>
  );
}
LogOutIcon.propTypes = iconPropTypes;

/* ── ChevronRight ──────────────────────────────────────────────────── */
export function ChevronRightIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <polyline points="9 18 15 12 9 6" />
    </IconBase>
  );
}
ChevronRightIcon.propTypes = iconPropTypes;

/* ── Settings ──────────────────────────────────────────────────────── */
export function SettingsIcon({ size = 24, className = '' }) {
  return (
    <IconBase size={size} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </IconBase>
  );
}
SettingsIcon.propTypes = iconPropTypes;
