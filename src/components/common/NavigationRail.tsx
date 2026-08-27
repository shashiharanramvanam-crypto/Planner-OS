'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  GraduationCap,
  GitBranch,
  Activity,
  Zap,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    name: 'Home',
    href: '/home',
    icon: LayoutDashboard,
  },
  {
    name: 'Academics',
    href: '/academics',
    icon: GraduationCap,
  },
  {
    name: 'Skills',
    href: '/skills',
    icon: GitBranch,
  },
];

export function NavigationRail() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-border bg-card/60 backdrop-blur-xl flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-5 border-b border-border/50">
        <Link href="/home" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center text-primary-foreground shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight text-foreground flex items-center gap-1.5">
              PLANNER OS
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono font-normal">
                v1.0
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground">
              Autonomous Cockpit
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Routes */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
          Command Hub
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all group',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25 font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'w-4 h-4 transition-transform group-hover:scale-110',
                    isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'
                  )}
                />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-primary-foreground/20 text-primary-foreground">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Telemetry Sync & User Footer */}
      <div className="p-4 border-t border-border/50 space-y-4">
        {/* Real-time sync status badge */}
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-background/80 border border-border/60 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-muted-foreground text-[11px] font-medium">
              Live Cloud Sync
            </span>
          </div>
          <Activity className="w-3.5 h-3.5 text-emerald-500" />
        </div>

        {/* User profile item */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
              AC
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                Alex Chen
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                alex.builder@planner-os.io
              </p>
            </div>
          </div>
          <Link
            href="/api/auth/signout"
            title="Sign out"
            className="p-1.5 text-muted-foreground hover:text-destructive rounded-md hover:bg-muted/80 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
