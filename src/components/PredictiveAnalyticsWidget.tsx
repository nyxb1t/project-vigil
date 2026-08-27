import React from 'react';
import { CyberIncident, QRTUnit } from '../types';
import { BrainCircuit, Clock, ShieldAlert, ArrowRight, Building2, Zap, AlertTriangle, MapPin, CheckCircle, Radio, Sparkles } from 'lucide-react';

interface PredictiveAnalyticsWidgetProps {
  incident: CyberIncident;
  onFreezeAccount: (incident: CyberIncident) => void;
  onDispatchQRT: (incident: CyberIncident, qrt: QRTUnit) => void;
  onAnalyzeAI: (incident: CyberIncident) => void;
  qrtUnits: QRTUnit[];
}

export const PredictiveAnalyticsWidget: React.FC<PredictiveAnalyticsWidgetProps> = ({
  incident,
  onFreezeAccount,
  onDispatchQRT,
  onAnalyzeAI,
  qrtUnits,
}) => {
  const isCritical = incident.riskSeverity === 'CRITICAL';
  const progressPercent = Math.min(100, Math.max(10, ((45 - incident.predictedAtmCluster.estimatedMinutesToWithdrawal) / 45) * 100));
  const assignedQrt = qrtUnits[0];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-800 flex items-center justify-center">
            <BrainCircuit className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
              Predictive Cashout Analytics Engine
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-red-900/60 text-red-300 border border-red-700 font-mono">
                ML-PROACTIVE-V4
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Real-time Geospatial Risk & Mule Ring Velocity Model
            </p>
          </div>
        </div>

        <button
          onClick={() => onAnalyzeAI(incident)}
          className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-950/50 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>I4C AI Copilot Analysis</span>
        </button>
      </div>

      {/* Target Focus Banner */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">Selected Incident ID</span>
          <div className="font-mono font-bold text-cyan-400 text-sm">{incident.id}</div>
          <div className="text-[11px] text-slate-300 truncate">{incident.crimeCategory}</div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">Victim Origin ➔ Flow</span>
          <div className="font-medium text-slate-200 text-xs flex items-center gap-1">
            <span>{incident.victim.city}</span>
            <ArrowRight className="w-3 h-3 text-cyan-400" />
            <span className="font-bold text-amber-400">{incident.predictedTargetLocation.city}</span>
          </div>
          <div className="text-[10px] text-slate-400">Via {incident.victim.bank}</div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">Defrauded Quantum</span>
          <div className="font-mono font-bold text-red-400 text-sm">
            ₹{incident.amountDefrauded.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-400">
            Frozen: <span className="text-emerald-400 font-semibold">₹{incident.amountFrozen.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">Syndicate Risk Rating</span>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-xs font-extrabold ${
              isCritical ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
            }`}>
              {incident.riskSeverity} ({incident.riskScore}/100)
            </span>
          </div>
          <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
            {incident.predictedAtmCluster.predictedCashoutProbability}% Model Confidence
          </div>
        </div>
      </div>

      {/* Cashout Hotspot Velocity & Urgent Timer */}
      <div className="bg-gradient-to-r from-red-950/40 via-slate-950 to-slate-950 border border-red-900/60 rounded-xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-red-600/30 flex items-center justify-center animate-radar">
              <Clock className="w-4 h-4 text-red-400" />
            </div>
            <div>
              <span className="text-xs font-bold text-red-300 flex items-center gap-1.5">
                ESTIMATED CASHOUT WINDOW:
                <span className="font-mono text-base text-red-400 font-extrabold">
                  {incident.predictedAtmCluster.estimatedMinutesToWithdrawal} MINUTES REMAINING
                </span>
              </span>
              <p className="text-[11px] text-slate-400">
                Predicted cash sweep at <span className="text-amber-300 font-semibold">{incident.predictedAtmCluster.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onFreezeAccount(incident)}
              disabled={incident.beneficiaryMule.status === 'FROZEN_1930' || incident.beneficiaryMule.status === 'LIEN_PLACED'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition ${
                incident.beneficiaryMule.status === 'FROZEN_1930' || incident.beneficiaryMule.status === 'LIEN_PLACED'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-500 text-white shadow-red-950/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{incident.beneficiaryMule.status === 'FROZEN_1930' ? '✓ Beneficiary Lien Placed' : '⚡ 1930 Instant Account Lien'}</span>
            </button>

            <button
              onClick={() => onDispatchQRT(incident, assignedQrt)}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow shadow-blue-950/60 transition"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Dispatch Hotspot QRT ({incident.predictedAtmCluster.qrtDistanceKm}km away)</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-slate-400">
            <span>Phishing Debit ({incident.timeElapsedMinutes}m ago)</span>
            <span className="text-red-400 font-bold">ATM Cashout Critical Threshold</span>
            <span>Estimated Cashout Complete (45m)</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden relative">
            <div
              className="bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 h-full rounded-full transition-all duration-1000"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Layered Fund Trail Flow Diagram */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-cyan-400" />
            Layered Mule Account Dispersion Trail (CFCFRMS Graph)
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {incident.fundTrail.length} Nodes Mapped
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-2">
          {incident.fundTrail.map((node, idx) => (
            <div
              key={idx}
              className={`p-2.5 rounded-lg border text-xs space-y-1 relative ${
                node.layer === 0
                  ? 'bg-blue-950/30 border-blue-900/60'
                  : node.layer === 1
                  ? 'bg-red-950/30 border-red-900/60'
                  : node.layer === 2
                  ? 'bg-amber-950/30 border-amber-900/60'
                  : 'bg-purple-950/30 border-purple-900/60'
              }`}
            >
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  {node.layer === 0 ? 'Victim' : node.layer === 1 ? 'Layer 1 Mule' : node.layer === 2 ? 'Layer 2 Splitter' : 'Cashout ATM'}
                </span>
                <span className="font-mono text-slate-400">{node.timestamp}</span>
              </div>

              <div className="font-bold text-slate-100 truncate">{node.entityName}</div>
              <div className="text-[11px] text-slate-400">{node.bank} ({node.city})</div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
                <span className="font-mono text-red-400 font-bold">
                  ₹{node.amount.toLocaleString('en-IN')}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                  node.status === 'FROZEN' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                  node.status === 'TRANSFERRED' ? 'bg-slate-800 text-slate-300' : 'bg-red-950 text-red-400 border border-red-800'
                }`}>
                  {node.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
