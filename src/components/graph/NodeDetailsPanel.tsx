'use client';

import React from 'react';
import { Account } from '@/types/vigil';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import {
  X,
  Shield,
  Building2,
  MapPin,
  Calendar,
  AlertTriangle,
  CreditCard,
  Activity,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface NodeDetailsPanelProps {
  account: Account | null;
  onClose: () => void;
}

export const NodeDetailsPanel: React.FC<NodeDetailsPanelProps> = ({ account, onClose }) => {
  if (!account) return null;

  const isVictim = account.node_type === 'VICTIM';
  const isExit = account.node_type === 'PREDICTED_EXIT';
  const isMule = account.node_type === 'MULE';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-details-title"
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isExit
              ? 'bg-red-950/40 border-red-500/30'
              : isVictim
              ? 'bg-blue-950/40 border-blue-500/30'
              : 'bg-amber-950/40 border-amber-500/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isExit
                  ? 'bg-red-900/60 border-red-500/50 text-red-300'
                  : isVictim
                  ? 'bg-blue-900/60 border-blue-500/50 text-blue-300'
                  : 'bg-amber-900/60 border-amber-500/50 text-amber-300'
              }`}
            >
              {isExit ? (
                <AlertTriangle className="w-5 h-5" />
              ) : isVictim ? (
                <Shield className="w-5 h-5" />
              ) : (
                <Activity className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  id="node-details-title"
                  className="font-mono text-base font-bold text-slate-100"
                >
                  {account.masked_number}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border font-mono ${
                    isExit
                      ? 'bg-red-950 text-red-300 border-red-500/40'
                      : isVictim
                      ? 'bg-blue-950 text-blue-300 border-blue-500/40'
                      : 'bg-amber-950 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {isExit ? 'PREDICTED EXIT NODE' : isVictim ? 'VICTIM ACCOUNT' : 'SUSPECT MULE'}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {account.bank} • {account.city}, {account.state}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Close node details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300">
          {/* Account Overview Grid */}
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 font-mono">
            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">BANK INSTITUTION</span>
              <span className="text-slate-200 font-semibold flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                {account.bank}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">REGISTERED BRANCH</span>
              <span className="text-slate-200">{account.branch}</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">LOCATION / JURISDICTION</span>
              <span className="text-slate-200 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {account.city}, {account.state}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block mb-0.5">ACCOUNT AGE</span>
              <span className="text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                {account.account_age_months} months
              </span>
            </div>
          </div>

          {/* Forensic Financial Metrics */}
          <div>
            <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              <span>Behavioral Financial Telemetry</span>
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">HISTORICAL AVG BALANCE</span>
                <span className="text-sm font-bold font-mono text-slate-200 mt-1 block">
                  {formatCurrency(account.historical_avg_balance)}
                </span>
                <span className="text-[10px] text-slate-400">6-month baseline</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">RECENT INFLOW (24H)</span>
                <span className="text-sm font-bold font-mono text-amber-400 mt-1 block">
                  {formatCurrency(account.recent_inflow_24h)}
                </span>
                <span className="text-[10px] text-slate-400">Sudden spike detection</span>
              </div>
            </div>
          </div>

          {/* Mule Score if present */}
          {account.mule_probability !== undefined && (
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] text-slate-400 block">
                  MODEL MULE LIKELIHOOD SCORE
                </span>
                <span className="font-bold text-sm text-slate-200">
                  {(account.mule_probability * 100).toFixed(0)}% Probability
                </span>
              </div>
              <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${
                    account.mule_probability > 0.7
                      ? 'bg-red-500'
                      : account.mule_probability > 0.4
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${account.mule_probability * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Risk Flags */}
          {account.risk_flags && account.risk_flags.length > 0 && (
            <div>
              <span className="text-[10px] font-mono text-slate-400 block mb-2 uppercase tracking-wider">
                Forensic Indicators & Risk Flags
              </span>
              <div className="flex flex-wrap gap-2">
                {account.risk_flags.map((flag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[11px]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    {flag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Privacy disclaimer */}
          <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800/80 text-[10px] text-slate-400 flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
            <span>
              Synthetic demo account details. Masked under Indian Cybercrime Law Enforcement Privacy Standard.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
