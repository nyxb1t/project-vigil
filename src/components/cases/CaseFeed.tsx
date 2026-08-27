'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { CaseDetail, RiskTier, TriggerType } from '@/types/vigil';
import { getCases } from '@/lib/api';
import { CaseCard } from './CaseCard';
import { RiskBadge } from '@/components/common/RiskBadge';
import { formatCurrency, getRelativeTime } from '@/lib/utils';
import {
  Search,
  Filter,
  ShieldAlert,
  Zap,
  TrendingUp,
  Clock,
  Layers,
  LayoutGrid,
  List,
  AlertOctagon,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const CaseFeed: React.FC = () => {
  const [cases, setCases] = useState<CaseDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRisk, setSelectedRisk] = useState<RiskTier | 'ALL'>('ALL');
  const [selectedTrigger, setSelectedTrigger] = useState<TriggerType | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const fetchCasesData = async () => {
    setLoading(true);
    try {
      const data = await getCases({
        risk_tier: selectedRisk,
        trigger_type: selectedTrigger,
        search: searchQuery,
      });
      setCases(data);
    } catch (err) {
      console.error('Failed to load cases:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCasesData();
  }, [selectedRisk, selectedTrigger, searchQuery]);

  // High-level KPI metrics computed from active dataset
  const metrics = useMemo(() => {
    const totalAmount = cases.reduce((acc, c) => acc + c.complaint.amount, 0);
    const highRiskCount = cases.filter((c) => c.prediction.risk_tier === 'HIGH').length;
    const anomalyCount = cases.filter((c) => c.complaint.trigger_type === 'BANK_ANOMALY').length;
    return {
      totalCases: cases.length,
      totalAmount,
      highRiskCount,
      anomalyCount,
    };
  }, [cases]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Top Banner / Heading */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-semibold">
            Live Investigation Queue
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Fraud Case Feed & Triage
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Simulated inbound complaints and banking telemetry anomalies with predicted downstream mule paths and zone intelligence.
        </p>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>TOTAL CASES QUEUED</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">{metrics.totalCases}</div>
          <div className="text-[11px] text-slate-400 mt-1">Active investigations</div>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-red-500/20 p-4">
          <div className="flex items-center justify-between text-red-400 text-xs mb-1 font-mono">
            <span>HIGH RISK ESCALATIONS</span>
            <AlertOctagon className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-red-300">{metrics.highRiskCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Requires officer notification</div>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>TOTAL VALUE AT RISK</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">
            {formatCurrency(metrics.totalAmount)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Synthetic simulation volume</div>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>BANK EARLY WARNINGS</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300">{metrics.anomalyCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Proactive telemetry alerts</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 mb-6 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Complaint ID (e.g. VIG-2026-00842), Masked Account, District..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono transition-colors"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Risk Tier Filter */}
          <div className="flex items-center rounded-lg bg-slate-950 border border-slate-800 p-1 text-xs">
            <span className="text-slate-400 px-2 font-mono text-[11px]">Risk:</span>
            {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setSelectedRisk(tier)}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                  selectedRisk === tier
                    ? tier === 'HIGH'
                      ? 'bg-red-950 text-red-300 border border-red-500/40'
                      : tier === 'MEDIUM'
                      ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                      : tier === 'LOW'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          {/* Trigger Filter */}
          <div className="flex items-center rounded-lg bg-slate-950 border border-slate-800 p-1 text-xs">
            <span className="text-slate-400 px-2 font-mono text-[11px]">Trigger:</span>
            {(['ALL', 'NCRP_COMPLAINT', 'BANK_ANOMALY'] as const).map((trigger) => (
              <button
                key={trigger}
                onClick={() => setSelectedTrigger(trigger)}
                className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                  selectedTrigger === trigger
                    ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {trigger === 'ALL' ? 'All' : trigger === 'NCRP_COMPLAINT' ? 'NCRP' : 'Anomaly'}
              </button>
            ))}
          </div>

          {/* View switcher */}
          <div className="hidden sm:flex items-center rounded-lg bg-slate-950 border border-slate-800 p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${
                viewMode === 'grid' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
              aria-label="Grid View"
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded ${
                viewMode === 'table' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
              aria-label="Table View"
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Case Feed Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin text-cyan-400 mb-3" />
          <p className="text-xs font-mono">Loading investigation telemetry...</p>
        </div>
      ) : cases.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-12 text-center flex flex-col items-center">
          <ShieldAlert className="w-12 h-12 text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-200 mb-1">No Matching Cases Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            No synthetic fraud cases match the active filter criteria. Clear filters to return to the full feed.
          </p>
          <button
            onClick={() => {
              setSelectedRisk('ALL');
              setSelectedTrigger('ALL');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cases.map((c) => (
            <CaseCard key={c.complaint.id} caseData={c} />
          ))}
        </div>
      ) : (
        /* Forensic Table View */
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3.5">Complaint ID</th>
                <th className="px-4 py-3.5">Victim Account</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Risk Tier</th>
                <th className="px-4 py-3.5">Trigger</th>
                <th className="px-4 py-3.5">Predicted Zone</th>
                <th className="px-4 py-3.5">Hops</th>
                <th className="px-4 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {cases.map((c) => (
                <tr
                  key={c.complaint.id}
                  className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                >
                  <td className="px-4 py-3.5 font-bold text-cyan-300">
                    <Link href={`/cases/${c.complaint.id}`} className="hover:underline">
                      {c.complaint.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 text-slate-400">{c.complaint.victim_masked_account}</td>
                  <td className="px-4 py-3.5 font-bold text-slate-100">
                    {formatCurrency(c.complaint.amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <RiskBadge tier={c.prediction.risk_tier} score={c.prediction.risk_score} showScore size="sm" />
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border ${
                        c.complaint.trigger_type === 'BANK_ANOMALY'
                          ? 'bg-amber-950/60 text-amber-300 border-amber-500/30'
                          : 'bg-blue-950/60 text-blue-300 border-blue-500/30'
                      }`}
                    >
                      {c.complaint.trigger_type === 'BANK_ANOMALY' ? 'Bank Anomaly' : 'NCRP Complaint'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-300">{c.prediction.predicted_district}</td>
                  <td className="px-4 py-3.5 text-slate-400">
                    {c.metadata.max_hop_depth} hops ({c.metadata.total_mules_identified} mules)
                  </td>
                  <td className="px-4 py-3.5 text-slate-400">{getRelativeTime(c.complaint.filed_at)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/cases/${c.complaint.id}`}
                      className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-sans font-semibold text-xs"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
