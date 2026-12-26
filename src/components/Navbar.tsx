import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { INSTITUTE } from '../lib/constants';
import { useAuth } from '../context/AuthContext';
import type { AppView, PublicPage } from '../types';

interface NavbarProps {
  activePage: PublicPage;
  onNavigatePage: (page: PublicPage) => void;
  onOpenAuth: () => void;
  onOpenPortal: (view: AppView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigatePage,
  onOpenAuth,
  onOpenPortal,
}) => {
  const { user, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems: { label: string; page: PublicPage }[] = [
    { label: 'About', page: 'about' },
    { label: 'Courses', page: 'courses' },
    { label: 'Results', page: 'results' },
    { label: 'Admission', page: 'admission' },
    { label: 'Contact', page: 'contact' },
  ];

  const handleNavClick = (page: PublicPage) => {
    setMenuOpen(false);
    onNavigatePage(page);
  };

  const handleAction = () => {
    setMenuOpen(false);
    if (user) {
      onOpenPortal(isAdmin ? 'admin' : 'student');
    } else {
      onOpenAuth();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Bigger & Bolder Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight text-blue-950 dark:text-white whitespace-nowrap shrink-0 hover:text-blue-800 dark:hover:text-sky-300 transition-colors"
        >
          {INSTITUTE.name}
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600 dark:text-slate-300" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activePage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors underline-offset-8 ${
                  isActive
                    ? 'text-blue-900 dark:text-sky-300 underline decoration-2 decoration-blue-800 dark:decoration-sky-400'
                    : 'hover:text-blue-900 dark:hover:text-white hover:underline decoration-1'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-blue-900 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? (isAdmin ? 'Admin Portal' : 'Student Portal') : 'Portal Login'}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-semibold cursor-pointer ${
              activePage === 'home'
                ? 'bg-blue-50 dark:bg-blue-950 text-blue-900 dark:text-sky-300'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Home
          </button>
          {navItems.map((item) => {
            const isActive = activePage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-semibold cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950 text-blue-900 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleAction}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
          >
            {user ? (isAdmin ? 'Admin Portal' : 'Student Portal') : 'Portal Login'}
          </button>
        </div>
      )}
    </header>
  );
};
