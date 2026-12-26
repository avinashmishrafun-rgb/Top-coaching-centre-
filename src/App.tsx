/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { AuthModal } from './components/AuthModal';
import { StudentPortal } from './components/StudentPortal';
import { AdminDashboard } from './components/AdminDashboard';
import type { AppView, PublicPage } from './types';

const VALID_PAGES: PublicPage[] = ['home', 'about', 'courses', 'results', 'admission', 'contact'];

function parseHashPage(): PublicPage {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_PAGES.includes(raw as PublicPage)) {
    return raw as PublicPage;
  }
  return 'home';
}

function AppShell() {
  const { authReady, user, isAdmin } = useAuth();
  const [view, setView] = useState<AppView>('home');
  const [activePage, setActivePage] = useState<PublicPage>(() => parseHashPage());
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      const nextPage = parseHashPage();
      setActivePage(nextPage);
      setView('home');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigatePage = (page: PublicPage) => {
    setView('home');
    setActivePage(page);
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenPortal = (target: AppView) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (target === 'admin' && !isAdmin) {
      setView('student');
      return;
    }
    setView(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Krishna Coaching Center...
          </p>
        </div>
      </div>
    );
  }

  if (view === 'admin' && user && isAdmin) {
    return (
      <AdminDashboard
        onGoHome={() => handleNavigatePage('home')}
        onPreviewStudent={() => setView('student')}
      />
    );
  }

  if (view === 'student' && user) {
    return (
      <StudentPortal
        onGoHome={() => handleNavigatePage('home')}
        onSwitchToAdmin={isAdmin ? () => setView('admin') : undefined}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenPortal={handleOpenPortal}
      />
      <main className="flex-1 flex flex-col">
        <HomePage
          activePage={activePage}
          onNavigatePage={handleNavigatePage}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenPortal={handleOpenPortal}
        />
      </main>
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(targetView) => {
          setView(targetView);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
