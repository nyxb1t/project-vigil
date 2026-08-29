'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert, Activity, Bell, Layers, Radio, UserCheck, Map, FilePlus2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotifications } from '@/context/NotificationContext';

export const OfficerHeader: React.FC = () => {
  const pathname = usePathname();
  const { toasts } = useNotifications();

  const navItems = [
    {
      name: 'Case Feed',
      href: '/cases',
      icon: Layers,
      isActive: pathname.startsWith('/cases') || pathname === '/',
      badge: 'Active Feed',
    },
    {
      name: 'GIS Risk Heatmap',
      href: '/heatmap',
      icon: Map,
      isActive: pathname.startsWith('/heatmap'),
      badge: 'LIVE GIS',
      isExternalModule: true,
    },
    {
      name: 'NCRP 1930 Portal',
      href: '/ncrp',
      icon: FilePlus2,
      isActive: pathname.startsWith('/ncrp'),
      badge: 'CITIZEN INGEST',
      isNcrp: true,
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand / Logo */}
          <div className="flex items-center gap-6">
            <Link href="/cases" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-600 to-blue-900 border border-cyan-400/40 flex items-center justify-center shadow-lg shadow-cyan-950/50 group-hover:border-cyan-300 transition-all">
                <ShieldAlert className="w-5 h-5 text-cyan-200" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg font-black tracking-wider text-slate-100 group-hover:text-cyan-300 transition-colors">
                    VIGIL
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
                    I4C • MHA
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium tracking-tight">
                  Predictive Fraud-Flow & 1930 Ingestion Platform
                </span>
              </div>
            </Link>

            {/* Navigation tabs */}
            <nav className="hidden md:flex items-center gap-1.5 ml-4" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                      item.isActive
                        ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.name}</span>
                    {item.badge && (
                      <span
                        className={cn(
                          'text-[9px] px-1.5 py-0.2 rounded font-mono',
                          item.isNcrp
                            ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                            : item.isExternalModule
                            ? 'bg-purple-950/60 text-purple-300 border border-purple-800/40'
                            : 'bg-cyan-950/60 text-cyan-300 border border-cyan-800/40'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Section: Synthetic Data Badge + Officer Status */}
          <div className="flex items-center gap-3">
            {/* Direct Citizen Portal Quick Link */}
            <Link
              href="/ncrp"
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-950/40 border border-amber-500/40 text-[11px] font-mono text-amber-300 hover:bg-amber-900/40 transition"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>+ Register 1930 Complaint</span>
            </Link>

            {/* Authenticated Officer Badge */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 relative">
                <UserCheck className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
              </div>

              <div className="hidden lg:flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-200">Insp. R. Sharma</span>
                  <span className="text-[9px] font-semibold bg-emerald-950 text-emerald-400 px-1 py-0.2 rounded border border-emerald-500/30">
                    AUTH
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Cybercrime Command #04</span>
              </div>
            </div>

            {/* Notification count */}
            <button
              className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:border-slate-700 transition-colors"
              aria-label="Officer Notifications"
              title="Duty Notifications"
            >
              <Bell className="w-4 h-4" />
              {toasts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {toasts.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
