import React from 'react';
import Link from 'next/link';
import { Complaint, Prediction } from '@/types/vigil';
import { RiskBadge } from '@/components/common/RiskBadge';
import { formatCurrency, formatDateTime, getRelativeTime } from '@/lib/utils';
import {
  ArrowLeft,
  ShieldAlert,
  Zap,
  Clock,
  User,
  CreditCard,
  CheckCircle2,
  AlertOctagon,
  FileSpreadsheet,
  Activity,
} from 'lucide-react';

interface CaseHeaderProps {
  complaint: Complaint;
  prediction: Prediction;
}

export const CaseHeader: React.FC<CaseHeaderProps> = ({ complaint, prediction }) => {
  const isAnomaly = complaint.trigger_type === 'BANK_ANOMALY';
  const triggerLabel = isAnomaly ? 'BANK ANOMALY' : 'NCRP COMPLAINT';
  const statusLabel = complaint.status.replace(/_/g, ' ');

  return (
    <div className="flex flex-col gap-3 mb-4">
      {/* Top Back Nav & Quick Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/cases"
          className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-slate-400 hover:text-cyan-300 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Case Feed</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-500">
            Case Status:
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono text-cyan-300">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Compact Case Identification Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-lg bg-slate-950/95 border border-cyan-500/40 text-xs font-mono shadow-md">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-cyan-300 font-black tracking-wider">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>CASE {complaint.id}</span>
          </div>
          <span className="text-slate-600 font-bold">•</span>
          <span className="text-slate-300 font-semibold">{triggerLabel}</span>
          <span className="text-slate-600 font-bold">•</span>
          <span className="text-slate-100 font-bold">{formatCurrency(complaint.amount)}</span>
          <span className="text-slate-600 font-bold">•</span>
          <span className="text-emerald-400 font-semibold uppercase">{statusLabel}</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-[10.5px] text-slate-400 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>OFFICER INVESTIGATION WORKSPACE</span>
        </div>
      </div>

      {/* Main Detailed Header Card */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Left: ID & Metadata */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-black font-mono text-slate-100 tracking-tight">
                {complaint.id}
              </h1>

              {/* Trigger Type Badge */}
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded border ${
                  isAnomaly
                    ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                    : 'bg-blue-950/80 text-blue-300 border-blue-500/40'
                }`}
              >
                {isAnomaly ? <Zap className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                <span>Trigger: {triggerLabel}</span>
              </span>

              {/* Risk Tier Badge */}
              <RiskBadge tier={prediction.risk_tier} score={prediction.risk_score} showScore />
            </div>

            {/* Sub-row: Victim Info, Timestamp */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span>Victim: <strong className="text-slate-200">{complaint.victim_masked_account}</strong> ({complaint.victim_name_masked})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Filed: <strong className="text-slate-200">{formatDateTime(complaint.filed_at)}</strong> ({getRelativeTime(complaint.filed_at)})</span>
              </div>
            </div>
          </div>

          {/* Right: Disputed Amount */}
          <div className="flex items-center lg:items-end justify-between lg:justify-start lg:flex-col pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
              Reported Loss Amount
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-100 tracking-tight">
              {formatCurrency(complaint.amount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
