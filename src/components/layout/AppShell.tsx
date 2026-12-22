import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CommandSearch } from './CommandSearch';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { BRAND } from '@/config/brand';

export const AppShell: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        {/* Subtle demonstration banner */}
        <div className="flex items-center justify-between border-b bg-leo-copperBg/70 dark:bg-[#2a1f18] px-4 py-1 text-[11px] text-[#8B461B] dark:text-[#F2A66F]">
          <span className="truncate">{BRAND.demoNotice}</span>
          <span className="hidden sm:inline font-mono text-[10px] opacity-80 shrink-0 ml-2">
            Currency: INR (₹) · {BRAND.timezone}
          </span>
        </div>
        <main className="flex-1 p-3 sm:p-5 lg:p-6 min-w-0">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      <CommandSearch />
    </div>
  );
};
