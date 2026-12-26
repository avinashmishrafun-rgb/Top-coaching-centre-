import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { PublicPage } from '../types';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  onNavigatePage: (page: PublicPage) => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbLabel,
  onNavigatePage,
}) => {
  return (
    <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white border-b border-blue-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-sky-200/90 mb-4">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-sky-300/70 shrink-0" />
          <span className="text-white">{breadcrumbLabel}</span>
        </nav>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
          {title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
};
