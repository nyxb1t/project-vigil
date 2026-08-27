import React from 'react';
import { TenantRole } from '../types';
import { Shield, Radio, Volume2, VolumeX, Building2, UserCheck, Play, Pause, AlertCircle, FileText, Activity } from 'lucide-react';

interface HeaderNavbarProps {
  currentRole: TenantRole;
  onChangeRole: (role: TenantRole) => void;
  isStreamActive: boolean;
  onToggleStream: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  dailyComplaintsCount: number;
  totalDefraudedTodayCr: number;
  totalFrozenTodayCr: number;
  savedFundPercentage: number;
  avgFreezeMinutes: number;
  onOpenNewDossier: () => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  currentRole,
  onChangeRole,
  isStreamActive,
  onToggleStream,
  soundEnabled,
  onToggleSound,
  dailyComplaintsCount,
  totalDefraudedTodayCr,
  totalFrozenTodayCr,
  savedFundPercentage,
  avgFreezeMinutes,
  onOpenNewDossier,
}) => {
  const roleNames: Record<TenantRole, { label: string; badge: string; color: string; icon: string }> = {
    I4C_CENTRAL_COMMAND: { label: 'I4C Central Command', badge: 'National Level', color: 'bg-red-500/20 text-red-300 border-red-500/40', icon: '🛡️' },
    STATE_LEAD_IO: { label: 'State Cyber Cell (IO)', badge: 'State Jurisdiction', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40', icon: '🚔' },
    BANK_NODAL_OFFICER: { label: 'Bank Fraud Nodal Officer', badge: 'CFCFRMS 1930 Desk', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', icon: '🏦' },
    FIELD_QRT_PATROL: { label: 'Field QRT Patrol Unit', badge: 'Tactical Intercept', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: '🚓' },
  };

  return (
    <header className="w-full bg-slate-950/95 border-b border-slate-800 backdrop-blur-md sticky top-0 z-50">
      {/* Top National Strip */}
      <div className="bg-gradient-to-r from-orange-600 via-slate-900 to-emerald-700 h-1 w-full" />

      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 max-w-[1780px] mx-auto">
        {/* Left: Branding & National Portal Identification */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 flex items-center justify-center shadow-lg shadow-cyan-950/40">
            <Shield className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base md:text-lg tracking-tight text-white flex items-center gap-1.5">
                NCRP <span className="text-cyan-400 font-bold">Proactive Mitigation</span> & Predictive GIS
              </h1>
              <span className="bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider hidden sm:inline-block">
                I4C • MHA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span>National Cybercrime Reporting Portal</span>
              <span className="text-slate-600">•</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                CFCFRMS 1930 Active
              </span>
            </p>
          </div>
        </div>

        {/* Center: Live National Cybercrime Telemetry Tickers */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-4 bg-slate-900/90 border border-slate-800/90 px-3 py-1.5 rounded-xl shadow-inner text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Daily Complaints</span>
            <span className="font-mono font-bold text-slate-100 flex items-center gap-1">
              {dailyComplaintsCount.toLocaleString()}
              <span className="text-[10px] text-red-400 font-medium">+28.4%</span>
            </span>
          </div>

          <div className="h-6 w-px bg-slate-800" />

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Defrauded Today</span>
            <span className="font-mono font-bold text-red-400">
              ₹{totalDefraudedTodayCr.toFixed(1)} Cr
            </span>
          </div>

          <div className="h-6 w-px bg-slate-800" />

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Saved / Frozen</span>
            <span className="font-mono font-bold text-emerald-400">
              ₹{totalFrozenTodayCr.toFixed(1)} Cr <span className="text-[10px] text-emerald-300">({savedFundPercentage}%)</span>
            </span>
          </div>

          <div className="h-6 w-px bg-slate-800" />

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Avg Freeze Latency</span>
            <span className="font-mono font-bold text-cyan-400 flex items-center gap-1">
              {avgFreezeMinutes}m
              <span className="text-[10px] text-slate-400">(SLA &lt;30m)</span>
            </span>
          </div>
        </div>

        {/* Right: Role Switcher & Tactical Controls */}
        <div className="flex items-center gap-2">
          {/* Real-time Ingestion Stream Simulator Toggle */}
          <button
            onClick={onToggleStream}
            title={isStreamActive ? 'Pause real-time 8000+ daily complaints ingestion' : 'Resume live complaints feed'}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
              isStreamActive
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80 hover:bg-emerald-900/80 shadow-md shadow-emerald-950/50'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            {isStreamActive ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Live Feed Ingesting</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-slate-400" />
                <span>Stream Paused</span>
              </>
            )}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute Hotspot Audio Alert' : 'Enable Hotspot Audio Alert'}
            className={`p-1.5 rounded-lg border transition ${
              soundEnabled
                ? 'bg-slate-800 text-cyan-400 border-cyan-800/80'
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Multi-Tenant RBAC Selector */}
          <div className="relative group">
            <button className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition shadow-sm ${roleNames[currentRole].color}`}>
              <span>{roleNames[currentRole].icon}</span>
              <div className="text-left">
                <div className="leading-tight">{roleNames[currentRole].label}</div>
                <div className="text-[9px] opacity-75 font-normal">{roleNames[currentRole].badge}</div>
              </div>
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 mt-1 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-1.5 hidden group-hover:block z-50">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 border-b border-slate-800">
                Switch Operational Tenant Role
              </div>
              {(Object.keys(roleNames) as TenantRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => onChangeRole(r)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
                    currentRole === r
                      ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="text-base">{roleNames[r].icon}</span>
                  <div>
                    <div>{roleNames[r].label}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{roleNames[r].badge}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
