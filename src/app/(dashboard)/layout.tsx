import React from 'react';
import { Providers } from '@/components/common/Providers';
import { NavigationRail } from '@/components/common/NavigationRail';
import { Scratchpad } from '@/components/common/Scratchpad';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Providers>
      <div className="flex min-h-screen bg-background text-foreground overflow-x-hidden">
        {/* Persistent Left Navigation Rail */}
        <NavigationRail />

        {/* Dynamic Main Workspace Container */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
          {children}
        </div>

        {/* Ambient Scrapbook Overlay Drawer */}
        <Scratchpad />
      </div>
    </Providers>
  );
}
