import React from 'react';
import { CyberIncident, QRTUnit } from '../types';
import { Bell, Zap, Radio, Clock, AlertTriangle, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';

interface RealtimeAlertsSidebarProps {
  incidents: CyberIncident[];
  onSelectIncident: (incident: CyberIncident) => void;
  onFreezeAccount: (incident: CyberIncident) => void;
  onDispatchQRT: (incident: CyberIncident, qrt: QRTUnit) => void;
  onAnalyzeAI: (incident: CyberIncident) => void;
  selectedIncident: CyberIncident | null;
  qrtUnits: QRTUnit[];
}

export const RealtimeAlertsSidebar: React.FC<RealtimeAlertsSidebarProps> = ({
  incidents,
  onSelectIncident,
  onFreezeAccount,
  onDispatchQRT,
  onAnalyzeAI,
  selectedIncident,
  qrtUnits,
}) => {
  // Sort by priority and estimated cashout time
  const urgentIncidents = [...incidents].sort((a, b) => {
    return a.predictedAtmCluster.estimatedMinutesToWithdrawal - b.predictedAtmCluster.estimatedMinutesToWithdrawal;
  });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 shadow-xl flex flex-col h-full space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-4 h-4 text-red-400" />
            <span className="w-2 h-2 rounded-full bg-red-500 absolute -top-0.5 -right-0.5 animate-ping"></span>
          </div>
          <div>
            <h3 className="font-extrabold text-xs text-slate-100 uppercase tracking-wide">
              Live Cashout Threat Radar
            </h3>
            <span className="text-[10px] text-slate-400">
              Urgent ATM Cashout & Mule Vectors
            </span>
          </div>
        </div>

        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
          {incidents.length} Active Feeds
        </span>
      </div>

      {/* Alert Feed Stream */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[580px]">
        {urgentIncidents.map((incident) => {
          const isSelected = selectedIncident?.id === incident.id;
          const isCritical = incident.riskSeverity === 'CRITICAL';
          const isFrozen = incident.beneficiaryMule.status === 'FROZEN_1930' || incident.beneficiaryMule.status === 'LIEN_PLACED';

          return (
            <div
              key={incident.id}
              onClick={() => onSelectIncident(incident)}
              className={`p-3 rounded-xl border text-xs space-y-2 cursor-pointer transition relative ${
                isSelected
                  ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-950/60'
                  : isCritical
                  ? 'bg-red-950/20 border-red-900/60 hover:bg-red-950/30'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Top Meta Line */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isCritical ? 'bg-red-500 animate-ping' : 'bg-amber-500'}`}></span>
                  <span className="font-mono font-bold text-slate-200 text-[11px]">{incident.id}</span>
                </div>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold ${
                  isCritical ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}>
                  {incident.riskSeverity}
                </span>
              </div>

              {/* Crime & Amount */}
              <div>
                <div className="font-bold text-slate-100 text-xs truncate">
                  {incident.crimeCategory}
                </div>
                <div className="flex items-center justify-between text-[11px] mt-0.5">
                  <span className="text-slate-400">Defrauded:</span>
                  <span className="font-mono font-bold text-red-400">
                    ₹{incident.amountDefrauded.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Target ATM & Countdown Badge */}
              <div className="bg-slate-950 p-2 rounded border border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span className="truncate max-w-[130px] font-medium text-slate-300">
                    {incident.predictedAtmCluster.name}
                  </span>
                  <span className="font-mono font-bold text-emerald-400 flex items-center gap-0.5">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    {incident.predictedAtmCluster.estimatedMinutesToWithdrawal}m
                  </span>
                </div>

                <div className="text-[10px] text-slate-400 flex justify-between">
                  <span>Mule: <b className="text-slate-300 font-normal">{incident.beneficiaryMule.bank}</b></span>
                  <span className="font-mono text-cyan-400">{incident.predictedAtmCluster.predictedCashoutProbability}% Prob</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onFreezeAccount(incident)}
                  disabled={isFrozen}
                  className={`py-1 px-2 rounded text-[10px] font-bold flex items-center justify-center gap-1 transition ${
                    isFrozen
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-500 text-white shadow'
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  <span>{isFrozen ? 'Lien Active' : '1930 Freeze'}</span>
                </button>

                <button
                  onClick={() => onDispatchQRT(incident, qrtUnits[0])}
                  className="py-1 px-2 rounded text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-1 shadow transition"
                >
                  <Radio className="w-3 h-3" />
                  <span>Dispatch QRT</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
