'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CaseDetail } from '@/types/vigil';
import { getCase } from '@/lib/api';
import { CaseHeader } from '@/components/cases/CaseHeader';
import { MoneyFlowGraph } from '@/components/graph/MoneyFlowGraph';
import { RiskPanel } from '@/components/risk/RiskPanel';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import {
  RefreshCw,
  AlertTriangle,
  ArrowLeft,
  FileText,
  Layers,
  ShieldAlert,
  Clock,
  Lock,
  Building2,
  CheckCircle2,
} from 'lucide-react';

export default function CaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = typeof params?.id === 'string' ? params.id : '';

  const [caseData, setCaseData] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCase() {
      if (!caseId) return;
      setLoading(true);
      setError(null);

      try {
        const data = await getCase(caseId);
        if (data) {
          setCaseData(data);
        } else {
          setError(`Case investigation record for "${caseId}" could not be located.`);
        }
      } catch (err) {
        console.error('Error fetching case:', err);
        setError('An error occurred while connecting to the intelligence service.');
      } finally {
        setLoading(false);
      }
    }

    loadCase();
  }, [caseId]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32 text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-cyan-400 mb-3" />
        <p className="text-sm font-mono font-semibold text-slate-200">
          Loading investigation telemetry for {caseId}...
        </p>
        <span className="text-xs text-slate-500 font-mono mt-1">
          Assembling multi-hop graph topology & ML confidence predictions
        </span>
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center flex-1 flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-2xl bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400 mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-100 mb-2">Investigation Not Found</h2>
        <p className="text-xs text-slate-400 mb-6">{error || 'Unable to retrieve live case data.'}</p>
        <Link
          href="/cases"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Active Case Feed</span>
        </Link>
      </div>
    );
  }

  const { complaint, accounts, transactions, prediction, metadata } = caseData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 flex flex-col gap-6">
      {/* 1. Case Top Header */}
      <CaseHeader complaint={complaint} prediction={prediction} />

      {/* 2. Main Visual Content: Left = D3 Money-Flow Graph, Right = Decision Support Risk Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Center: Money-Flow Graph (7 columns on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <MoneyFlowGraph
            accounts={accounts}
            transactions={transactions}
            prediction={prediction}
            className="h-[520px] lg:h-[580px]"
          />

          {/* Quick Hops Summary Timeline Strip */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                Hop Sequence Telemetry
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                {transactions.length} Total Transitions
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              {accounts.map((acc, index) => {
                const isExit = acc.node_type === 'PREDICTED_EXIT';
                const isVictim = acc.node_type === 'VICTIM';
                return (
                  <React.Fragment key={acc.id}>
                    <div
                      className={`px-2.5 py-1 rounded border text-[11px] flex items-center gap-1.5 ${
                        isExit
                          ? 'bg-red-950 text-red-300 border-red-500/50 font-bold'
                          : isVictim
                          ? 'bg-blue-950 text-blue-300 border-blue-500/40'
                          : 'bg-slate-950 text-slate-300 border-slate-800'
                      }`}
                    >
                      <span>{acc.masked_number}</span>
                      <span className="text-[9px] opacity-70">({acc.bank.split(' ')[0]})</span>
                    </div>
                    {index < accounts.length - 1 && (
                      <span className="text-slate-600 font-bold">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Risk Intelligence & Decision Support Panel (5 columns on desktop) */}
        <div className="lg:col-span-5">
          <RiskPanel caseData={caseData} />
        </div>
      </div>

      {/* 3. Bottom: Case Metadata & Forensic Timeline Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {/* Incident Summary Card */}
        <div className="md:col-span-2 rounded-xl bg-slate-900/80 border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
                Complaint Forensic Abstract
              </h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans mb-3">
              {complaint.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
            <div>
              <span className="text-[10px] text-slate-500 block">INCIDENT TYPE</span>
              <span className="text-slate-200 font-medium">{complaint.incident_category.split('/')[0]}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">TOTAL MULES</span>
              <span className="text-slate-200 font-medium">{metadata.total_mules_identified} Suspect Accounts</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">URGENCY TIER</span>
              <span className={`font-bold ${metadata.recovery_window_urgency === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}`}>
                {metadata.recovery_window_urgency}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">SIMULATION ENVIRONMENT</span>
              <span className="text-cyan-400 font-medium">Verified Sandbox</span>
            </div>
          </div>
        </div>

        {/* Prototype Transparency & Disclaimer Card */}
        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-4 h-4 text-slate-400" />
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
                Operational Framework
              </h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              VIGIL operates exclusively as an AI intelligence and decision-support layer. The system generates probabilistic mule path trajectories and district withdrawal forecasts to assist law enforcement officers.
            </p>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-[10px] font-mono text-slate-400 space-y-1">
            <div className="flex items-center gap-1 text-slate-300">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Synthetic Demo Dataset</span>
            </div>
            <div>District-level prediction • Decision Support Only</div>
          </div>
        </div>
      </div>
    </div>
  );
}
