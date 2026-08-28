import React from 'react';
import Link from 'next/link';
import { CaseDetail } from '@/types/vigil';
import { RiskBadge } from '@/components/common/RiskBadge';
import { formatCurrency, getRelativeTime, getRiskColorClass } from '@/lib/utils';
import { ArrowRight, ShieldAlert, Zap, MapPin, Clock, CreditCard, Layers } from 'lucide-react';

interface CaseCardProps {
  caseData: CaseDetail;
}

export const CaseCard: React.FC<CaseCardProps> = ({ caseData }) => {
  const { complaint, prediction, metadata, accounts } = caseData;
  const isHighRisk = prediction.risk_tier === 'HIGH';
  const isAnomaly = complaint.trigger_type === 'BANK_ANOMALY';
  const colors = getRiskColorClass(prediction.risk_tier);

  return (
    <Link
      href={`/cases/${complaint.id}`}
      className={`group relative flex flex-col justify-between rounded-xl bg-slate-900/90 border border-slate-800 p-5 transition-all duration-200 hover:border-slate-700 hover:bg-slate-850 hover:shadow-xl ${
        isHighRisk ? 'hover:border-red-500/40 hover:shadow-red-950/20' : ''
      }`}
    >
      {/* Top row: ID, Trigger Badge, Risk Tier */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">
                {complaint.id}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded border ${
                  isAnomaly
                    ? 'bg-amber-950/60 text-amber-300 border-amber-500/30'
                    : 'bg-blue-950/60 text-blue-300 border-blue-500/30'
                }`}
              >
                {isAnomaly ? <Zap className="w-2.5 h-2.5" /> : <ShieldAlert className="w-2.5 h-2.5" />}
                <span>{isAnomaly ? 'Bank Anomaly' : 'NCRP Complaint'}</span>
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono mt-0.5">
              Victim: {complaint.victim_masked_account}
            </span>
          </div>

          <RiskBadge tier={prediction.risk_tier} score={prediction.risk_score} showScore size="sm" />
        </div>

        {/* Category & Amount */}
        <div className="mb-4">
          <div className="text-xl font-bold font-mono text-slate-100 mb-1">
            {formatCurrency(complaint.amount)}
          </div>
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
            {complaint.incident_category}
          </p>
        </div>

        {/* Flow metadata summary */}
        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-[11px] font-mono text-slate-400 mb-4">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>{metadata.max_hop_depth} Hops ({metadata.total_mules_identified} Mules)</span>
          </div>
          <div className="flex items-center gap-1.5 text-right justify-end">
            <MapPin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span className="truncate">{prediction.predicted_district}</span>
          </div>
        </div>
      </div>

      {/* Footer: Time & Action */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
        <div className="flex items-center gap-1 text-slate-400 text-[11px]">
          <Clock className="w-3 h-3" />
          <span>{getRelativeTime(complaint.filed_at)}</span>
        </div>

        <div className="flex items-center gap-1 font-semibold text-cyan-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all text-xs">
          <span>Investigate Flow</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
};
