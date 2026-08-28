import React from 'react';
import { MapPin, ShieldAlert, Radio } from 'lucide-react';

interface PredictedZoneProps {
  district: string;
}

export const PredictedZone: React.FC<PredictedZoneProps> = ({ district }) => {
  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-amber-950/60 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
          <MapPin className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            Predicted Withdrawal Zone
          </div>
          <div className="text-sm font-bold text-slate-100 font-mono">{district}</div>
          <div className="text-[10px] text-amber-400 font-mono flex items-center gap-1 mt-0.5">
            <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping" />
            <span>District-level prediction</span>
          </div>
        </div>
      </div>

      <div className="text-right hidden sm:block">
        <span className="text-[10px] font-mono text-slate-400 block">GIS Coverage</span>
        <span className="text-[11px] font-mono font-semibold text-cyan-300">Zone Grid #08</span>
      </div>
    </div>
  );
};
