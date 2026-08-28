import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  HOURLY_FRAUD_SPIKE_DATA,
  CRIME_DISTRIBUTION_DATA,
  INTER_AGENCY_SLA_METRICS,
  INITIAL_HEATMAP_POINTS,
} from '../data/mockData';
import { Activity, AlertTriangle, TrendingUp, ShieldCheck, Clock, Layers, ArrowUpRight } from 'lucide-react';

export const TrendAnalysisWidgets: React.FC = () => {
  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            National Cybercrime Trend Analysis & Spike Detection Widgets
          </h2>
          <p className="text-[11px] text-slate-400">
            Real-time Anomaly Thresholds, Golden Hour SLA, and Inter-Agency Recovery Analytics
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-red-950/80 text-red-400 border border-red-800 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            3 Anomaly Spikes Detected (12:00 - 14:00)
          </span>
        </div>
      </div>

      {/* Grid 1: Hourly Fraud Spike & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Widget 1: Hourly Fraud Spikes Monitor with Anomaly Detection (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div>
              <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-red-400" />
                Hourly 8000+ Complaints Velocity & Anomaly Threshold
              </div>
              <div className="text-[11px] text-slate-400">
                Spike threshold breach alerts LEA strike teams automatically
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="flex items-center gap-1 text-cyan-400">
                <span className="w-2.5 h-0.5 bg-cyan-400"></span> Live Complaints
              </span>
              <span className="flex items-center gap-1 text-slate-400">
                <span className="w-2.5 h-0.5 bg-slate-500"></span> 30-Day Baseline
              </span>
              <span className="flex items-center gap-1 text-red-400">
                <span className="w-2.5 h-0.5 bg-red-500"></span> Anomaly Alert
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_FRAUD_SPIKE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="liveGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="spikeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#f8fafc',
                  }}
                />
                <Area type="monotone" dataKey="liveComplaints" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#liveGradient)" name="Live Complaints/Hr" />
                <Area type="monotone" dataKey="normalBaseline" stroke="#64748b" strokeDasharray="4 4" strokeWidth={1.5} fillOpacity={0} name="Baseline Normal" />
                <Area type="monotone" dataKey="anomalyThreshold" stroke="#ef4444" strokeDasharray="2 2" strokeWidth={1.5} fillOpacity={0} name="Spike Alert Line" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Widget 2: Crime Category Distribution vs Recovery Rate (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div>
              <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Crime Category Loss Quantum vs Recovery Rate (%)
              </div>
              <div className="text-[11px] text-slate-400">
                1930 CFCFRMS Fund Preservation Performance
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={CRIME_DISTRIBUTION_DATA}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 10 }} domain={[0, 100]} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fontSize: 9 }} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any, name: any) => [
                    name === 'recoveryRate' ? `${value}% Recovered` : `₹${value} Cr Total`,
                    name === 'recoveryRate' ? 'Recovery Rate' : 'Defrauded Amount',
                  ]}
                />
                <Bar dataKey="recoveryRate" fill="#10b981" radius={[0, 4, 4, 0]} name="recoveryRate" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid 2: Inter-Agency SLA Telemetry & Top Hotspot Districts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Widget 3: Inter-Agency Response Velocity SLA (4 Cols) */}
        <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
          <div className="text-xs font-bold text-slate-200 border-b border-slate-800 pb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              1930 Golden Hour SLA Performance
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">PASSING SLA</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">Average Time to Freeze (NCRP ➔ Bank)</span>
                <span className="font-mono font-extrabold text-cyan-400 text-base">
                  {INTER_AGENCY_SLA_METRICS.averageFreezeLatencyMinutes} mins
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Target Threshold</span>
                <span className="font-mono text-slate-300 text-xs">&lt; 30.0 mins</span>
              </div>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">Total Fund Saved / Blocked Today</span>
                <span className="font-mono font-extrabold text-emerald-400 text-base">
                  ₹{INTER_AGENCY_SLA_METRICS.totalFrozenTodayCr} Cr
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Preservation %</span>
                <span className="font-mono text-emerald-300 font-bold text-xs">{INTER_AGENCY_SLA_METRICS.savedFundPercentage}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Active QRT Patrols</span>
                <span className="font-mono font-bold text-blue-400 text-sm">
                  {INTER_AGENCY_SLA_METRICS.activeQrtDispatches} Squads
                </span>
              </div>

              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">ATM Geofences</span>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  {INTER_AGENCY_SLA_METRICS.atmsUnderGeofenceLockdown} ATM Rows
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Widget 4: Top Vulnerable Hotspot Districts Ranking (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              High-Risk Hotspot Districts & Predicted Cashout Clusters Ranking
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Real-time Cross-Agency Sync</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase font-semibold">
                  <th className="pb-2">District / Region</th>
                  <th className="pb-2">State Jurisdiction</th>
                  <th className="pb-2">Complaints</th>
                  <th className="pb-2">Loss (Cr)</th>
                  <th className="pb-2">Risk Severity</th>
                  <th className="pb-2 text-right">Proactive Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {INITIAL_HEATMAP_POINTS.slice(0, 5).map((pt, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 font-bold text-slate-200 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                      {pt.district}
                    </td>
                    <td className="py-2.5 text-slate-300">{pt.state}</td>
                    <td className="py-2.5 font-mono text-slate-300">{pt.incidentCount}</td>
                    <td className="py-2.5 font-mono font-bold text-red-400">₹{pt.totalDefraudedCr} Cr</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        pt.riskLevel === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' :
                        pt.riskLevel === 'HIGH' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-blue-950 text-blue-400 border border-blue-800'
                      }`}>
                        {pt.riskLevel}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer">
                        View Hotspots ➔
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
