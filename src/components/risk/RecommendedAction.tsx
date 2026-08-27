import React from 'react';
import { RiskTier } from '@/types/vigil';
import { getRiskColorClass } from '@/lib/utils';
import { AlertOctagon, Clock, CheckCircle2, ShieldAlert, Info } from 'lucide-react';

interface RecommendedActionProps {
  tier: RiskTier;
  recommendedAction: string;
}

export const RecommendedAction: React.FC<RecommendedActionProps> = ({
  tier,
  recommendedAction,
}) => {
  const colors = getRiskColorClass(tier);

  return (
    <div className={`rounded-xl bg-slate-950/90 border ${colors.border} p-4 flex flex-col gap-2.5`}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
          Decision-Support Protocol
        </span>
        <span
          className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
            tier === 'HIGH'
              ? 'bg-red-950/80 text-red-300 border-red-500/40'
              : tier === 'MEDIUM'
              ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
              : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
          }`}
        >
          {tier === 'HIGH'
            ? 'ESCALATION RECOMMENDED'
            : tier === 'MEDIUM'
            ? 'VERIFICATION DELAY'
            : 'ROUTINE INTERNAL LOG'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border ${
            tier === 'HIGH'
              ? 'bg-red-900/40 border-red-500/50 text-red-300'
              : tier === 'MEDIUM'
              ? 'bg-amber-900/40 border-amber-500/50 text-amber-300'
              : 'bg-emerald-900/40 border-emerald-500/50 text-emerald-300'
          }`}
        >
          {tier === 'HIGH' ? (
            <AlertOctagon className="w-5 h-5" />
          ) : tier === 'MEDIUM' ? (
            <Clock className="w-5 h-5" />
          ) : (
            <CheckCircle2 className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-xs text-slate-400 font-mono">Model Recommendation:</div>
          <div className={`text-sm font-bold tracking-tight ${colors.text}`}>
            {recommendedAction}
          </div>
        </div>
      </div>

      {/* Non-Enforcement Policy Alert */}
      <div className="mt-1 pt-2.5 border-t border-slate-800/80 flex items-start gap-2 text-[10.5px] text-slate-400 leading-relaxed">
        <Info className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
        <span>
          <strong className="text-slate-300">Recommendation only</strong> — VIGIL does not execute enforcement actions. Final freezing and legal enforcement remain with authorized bank, NPCI, or LEA personnel.
        </span>
      </div>
    </div>
  );
};
