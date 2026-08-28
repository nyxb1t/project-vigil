import React from 'react';
import { RiskTier } from '@/types/vigil';
import { getRiskColorClass } from '@/lib/utils';
import { ShieldAlert, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

interface RiskScoreProps {
  score: number;
  tier: RiskTier;
}

export const RiskScore: React.FC<RiskScoreProps> = ({ score, tier }) => {
  const colors = getRiskColorClass(tier);
  const scorePercent = Math.min(100, Math.max(0, Math.round(score * 100)));

  return (
    <div className={`rounded-xl bg-slate-950/90 border ${colors.border} p-4 relative overflow-hidden shadow-lg`}>
      {/* Background subtle radial glow */}
      <div
        className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-15 pointer-events-none ${
          tier === 'HIGH' ? 'bg-red-500' : tier === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'
        }`}
      />

      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-300">
            Fraud Risk Score
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {tier === 'HIGH' ? (
            <ShieldAlert className="w-4 h-4 text-red-400" />
          ) : tier === 'MEDIUM' ? (
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          )}
          <span className={`text-xs font-black font-mono tracking-wider ${colors.text}`}>
            {tier} RISK
          </span>
        </div>
      </div>

      <p className="text-[10px] text-slate-400 font-sans mb-3 leading-tight">
        Matches fraud-pattern velocity &amp; anomalous mule-flow behavior.
      </p>

      <div className="flex items-baseline gap-2 mb-3">
        <span className={`text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${colors.text}`}>
          {score.toFixed(2)}
        </span>
        <span className="text-xs text-slate-400 font-mono">/ 1.00 Model Index</span>
      </div>

      {/* Visual meter bar with segments */}
      <div className="space-y-1.5">
        <div className="w-full h-2 rounded-full bg-slate-800/90 overflow-hidden flex">
          <div
            className={`h-full transition-all duration-500 ${
              tier === 'HIGH' ? 'bg-red-500' : tier === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${scorePercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[9px] font-mono text-slate-400">
          <span>0.00 Low</span>
          <span>0.30</span>
          <span>0.70</span>
          <span>1.00 High</span>
        </div>
      </div>
    </div>
  );
};
