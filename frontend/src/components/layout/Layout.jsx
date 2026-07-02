import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

/**
 * Layout — responsive app shell.
 *
 * Composes Header (fixed top), Sidebar (fixed left on desktop, off-canvas
 * drawer on mobile), a scrollable main content area, and a Footer.
 *
 * Content is constrained to max-w-7xl with comfortable horizontal padding
 * and generous vertical spacing.
 */
export function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Fixed header */}
      <Header onMenuToggle={handleMenuToggle} />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

      {/* Main content area */}
      <div className="flex min-h-screen flex-col pt-16 lg:ml-64">
        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children || <Outlet />}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

Layout.propTypes = {
  children: PropTypes.node,
};

export default Layout;
