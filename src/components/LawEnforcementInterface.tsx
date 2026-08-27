import React, { useState } from 'react';
import { CyberIncident, QRTUnit, TenantRole } from '../types';
import { Shield, Radio, Building2, UserCheck, AlertOctagon, CheckCircle2, Lock, FileCheck, PhoneCall, Send, ArrowRight } from 'lucide-react';

interface LawEnforcementInterfaceProps {
  currentRole: TenantRole;
  selectedIncident: CyberIncident | null;
  qrtUnits: QRTUnit[];
  onFreezeAccount: (incident: CyberIncident) => void;
  onDispatchQRT: (incident: CyberIncident, qrt: QRTUnit) => void;
  onGenerateDossier: (incident: CyberIncident) => void;
}

export const LawEnforcementInterface: React.FC<LawEnforcementInterfaceProps> = ({
  currentRole,
  selectedIncident,
  qrtUnits,
  onFreezeAccount,
  onDispatchQRT,
  onGenerateDossier,
}) => {
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastStatus, setBroadcastStatus] = useState<string | null>(null);

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    setBroadcastStatus('BROADCAST_SENT');
    setTimeout(() => {
      setBroadcastStatus(null);
      setBroadcastMessage('');
    }, 4000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-800 flex items-center justify-center">
            <Shield className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
              Law Enforcement & Bank Nodal Operational Command
              <span className="px-2 py-0.5 rounded text-[10px] bg-blue-950 text-blue-300 border border-blue-700 font-mono">
                SECURE-IO-PORTAL
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Inter-Agency Coordination: LEA Cyber Cells • CFCFRMS 1930 • Bank Fraud Desks • Field QRTs
            </p>
          </div>
        </div>
      </div>

      {/* Grid: 3 Operational Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Column 1: Field QRT Patrol Units Management */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-blue-400" />
              Cyber Quick Response Teams (QRT)
            </div>
            <span className="font-mono text-[10px] text-blue-400 font-bold">
              {qrtUnits.filter(u => u.status === 'PATROLLING' || u.status === 'AVAILABLE').length} Active
            </span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {qrtUnits.map((unit) => (
              <div
                key={unit.id}
                className="bg-slate-900/90 border border-slate-800/80 rounded-lg p-2.5 text-xs space-y-1 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">{unit.callSign} • {unit.name}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    unit.status === 'PATROLLING' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                    unit.status === 'DISPATCHED' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    {unit.status}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>IO: {unit.officerInCharge}</span>
                  <span className="font-mono text-slate-400">{unit.jurisdiction}</span>
                </div>

                {selectedIncident && (
                  <div className="pt-1 flex items-center justify-end">
                    <button
                      onClick={() => onDispatchQRT(selectedIncident, unit)}
                      className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold flex items-center gap-1 shadow"
                    >
                      <span>Dispatch to {selectedIncident.predictedAtmCluster.city} ATM</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Bank Nodal Officer & CFCFRMS 1930 Freeze Desk */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              1930 Bank Nodal Statutory Actions
            </div>
            <span className="font-mono text-[10px] text-emerald-400 font-bold">API GATEWAY LIVE</span>
          </div>

          {selectedIncident ? (
            <div className="space-y-2.5 text-xs">
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Target Beneficiary Bank:</span>
                  <span className="font-bold text-slate-200">{selectedIncident.beneficiaryMule.bank}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">IFSC Code:</span>
                  <span className="font-mono font-bold text-cyan-400">{selectedIncident.beneficiaryMule.ifsc}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Suspect Account:</span>
                  <span className="font-mono text-slate-300">{selectedIncident.beneficiaryMule.accountNumber}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Current Status:</span>
                  <span className="font-bold text-red-400">{selectedIncident.beneficiaryMule.status}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <button
                  onClick={() => onFreezeAccount(selectedIncident)}
                  disabled={selectedIncident.beneficiaryMule.status === 'FROZEN_1930' || selectedIncident.beneficiaryMule.status === 'LIEN_PLACED'}
                  className={`w-full py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-lg ${
                    selectedIncident.beneficiaryMule.status === 'FROZEN_1930' || selectedIncident.beneficiaryMule.status === 'LIEN_PLACED'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-500 text-white'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {selectedIncident.beneficiaryMule.status === 'FROZEN_1930'
                      ? '✓ 1930 Account Debit Freeze Executed'
                      : '⚡ Trigger 1930 API Debit Freeze & Lien'}
                  </span>
                </button>

                <button
                  onClick={() => onGenerateDossier(selectedIncident)}
                  className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition shadow"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Generate Judicial Dossier (Sec 94 BNSS)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500 text-xs">
              Select an incident from the map or table above to perform bank nodal lien or investigation actions.
            </div>
          )}
        </div>

        {/* Column 3: Cross-Agency Tactical Broadcast Alert System */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5 text-amber-400" />
              Cross-Jurisdiction Alert Dispatch
            </div>
            <span className="text-[10px] font-mono text-slate-400">SMS • API • CCTNS</span>
          </div>

          <form onSubmit={handleSendBroadcast} className="space-y-2 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                Urgent Advisory / Hotspot Alert Broadcast
              </label>
              <textarea
                rows={3}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="E.g., High-velocity ATM cashout ring active in Sector 18 Noida / Tauru Mewat. All bank branches on high alert for card batch 411122..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {broadcastStatus && (
              <div className="p-2 bg-emerald-950 border border-emerald-800 rounded text-emerald-300 text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Advisory broadcasted to 48 Police Stations & 12 Bank Nodals</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!broadcastMessage.trim()}
              className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition shadow"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Broadcast Multi-Agency Flash Alert</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
