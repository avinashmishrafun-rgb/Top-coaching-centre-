import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { INSTITUTE } from '../lib/constants';
import { useTheme } from '../context/ThemeContext';
import type { PublicPage } from '../types';

interface SiteFooterProps {
  onNavigatePage: (page: PublicPage) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigatePage }) => {
  const { theme, toggleTheme } = useTheme();

  const quickLinks: { label: string; page: PublicPage }[] = [
    { label: 'Home', page: 'home' },
    { label: 'About Institute', page: 'about' },
    { label: 'Classes & Courses', page: 'courses' },
    { label: 'Topper Results', page: 'results' },
    { label: 'Apply Online', page: 'admission' },
    { label: 'Contact & Map', page: 'contact' },
  ];

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <h3 className="font-display text-xl font-extrabold tracking-tight text-white">
            {INSTITUTE.name}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {INSTITUTE.fullAddress}
          </p>
          <p className="text-xs text-slate-400">
            Director: {INSTITUTE.director} ({INSTITUTE.directorQualification})
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-white">Pages</p>
          <ul className="space-y-1.5 text-xs text-slate-400">
            {quickLinks.map((link) => (
              <li key={link.page}>
                <button
                  type="button"
                  onClick={() => onNavigatePage(link.page)}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer transition-colors"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-white">Academic Programs</p>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li>CBSE, ICSE & UP Board (Classes 6–12)</li>
            <li>Science Stream & Mathematics Coaching</li>
            <li>IIT & NEET Foundation Batches</li>
            <li>Navodaya (JNVST) Preparation</li>
            <li>Sainik School (AISSEE) Preparation</li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold text-white">Connect & Appearance</p>
          <div className="text-xs text-slate-400 space-y-1 font-mono tabular-nums">
            <a href="tel:+918887721981" className="block hover:text-white">
              +91 8887721981
            </a>
            <a href="tel:+917704916280" className="block hover:text-white">
              +91 7704916280
            </a>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer transition-colors"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          </button>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {INSTITUTE.name}, Kadipur, Sultanpur, Uttar Pradesh. All rights reserved.
      </div>
    </footer>
  );
};
