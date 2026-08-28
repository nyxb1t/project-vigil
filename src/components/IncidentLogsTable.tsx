import React, { useState } from 'react';
import { CyberIncident, QRTUnit } from '../types';
import { FileText, ShieldAlert, Download, Search, Zap, Radio, Sparkles, MapPin, Eye, ExternalLink, Filter } from 'lucide-react';

interface IncidentLogsTableProps {
  incidents: CyberIncident[];
  onSelectIncident: (incident: CyberIncident) => void;
  onFreezeAccount: (incident: CyberIncident) => void;
  onDispatchQRT: (incident: CyberIncident, qrt: QRTUnit) => void;
  onAnalyzeAI: (incident: CyberIncident) => void;
  onGenerateDossier: (incident: CyberIncident) => void;
  selectedIncident: CyberIncident | null;
  qrtUnits: QRTUnit[];
}

export const IncidentLogsTable: React.FC<IncidentLogsTableProps> = ({
  incidents,
  onSelectIncident,
  onFreezeAccount,
  onDispatchQRT,
  onAnalyzeAI,
  onGenerateDossier,
  selectedIncident,
  qrtUnits,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const totalPages = Math.ceil(incidents.length / itemsPerPage);
  const displayedIncidents = incidents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleExportCSV = () => {
    const headers = ['Incident ID', 'CFCFRMS Ticket', 'Category', 'Defrauded (INR)', 'Frozen (INR)', 'Risk', 'Victim City', 'Beneficiary Bank', 'Target ATM', 'Status'];
    const rows = incidents.map(i => [
      i.id,
      i.cfcfrmsTicketId,
      `"${i.crimeCategory}"`,
      i.amountDefrauded,
      i.amountFrozen,
      i.riskSeverity,
      i.victim.city,
      i.beneficiaryMule.bank,
      `"${i.predictedAtmCluster.name}"`,
      i.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NCRP_Cybercrime_Incident_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
      {/* Table Header & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            NCRP & CFCFRMS 1930 Incident Telemetry & Evidence Vault
          </h2>
          <p className="text-[11px] text-slate-400">
            Real-time Ingested Cybercrime Logs, Account Lien Status, and LEA Dispatch Registry
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition shadow"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV Dataset</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 text-[10px] text-slate-400 uppercase font-semibold">
              <th className="py-2.5 px-3">Incident ID & Ticket</th>
              <th className="py-2.5 px-2">Crime Classification</th>
              <th className="py-2.5 px-2">Victim ➔ Flow</th>
              <th className="py-2.5 px-2">Defrauded Quantum</th>
              <th className="py-2.5 px-2">Predicted Cashout ATM</th>
              <th className="py-2.5 px-2">Risk & Velocity</th>
              <th className="py-2.5 px-2">Mule Status</th>
              <th className="py-2.5 px-3 text-right">Intervention Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {displayedIncidents.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 text-xs">
                  No incidents match the active search and filter criteria.
                </td>
              </tr>
            ) : (
              displayedIncidents.map((incident) => {
                const isSelected = selectedIncident?.id === incident.id;
                const isCritical = incident.riskSeverity === 'CRITICAL';

                return (
                  <tr
                    key={incident.id}
                    className={`transition cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-950/40 border-l-2 border-cyan-400'
                        : 'hover:bg-slate-800/40'
                    }`}
                    onClick={() => onSelectIncident(incident)}
                  >
                    {/* ID */}
                    <td className="py-2.5 px-3">
                      <div className="font-mono font-bold text-cyan-400 text-xs flex items-center gap-1">
                        {incident.id}
                        {incident.isSimulatedLive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {incident.cfcfrmsTicketId} • {incident.timestamp}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-2.5 px-2">
                      <div className="font-semibold text-slate-200 text-xs max-w-[160px] truncate">
                        {incident.crimeCategory}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[160px]">
                        {incident.aiSyndicateProfile || 'Analyzing modus operandi...'}
                      </div>
                    </td>

                    {/* Flow */}
                    <td className="py-2.5 px-2">
                      <div className="text-xs font-medium text-slate-300">
                        {incident.victim.city} <span className="text-slate-500">➔</span> {incident.predictedTargetLocation.city}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {incident.victim.name}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-2.5 px-2">
                      <div className="font-mono font-bold text-red-400 text-xs">
                        ₹{incident.amountDefrauded.toLocaleString('en-IN')}
                      </div>
                      {incident.amountFrozen > 0 && (
                        <div className="text-[10px] font-mono text-emerald-400 font-semibold">
                          Frozen: ₹{incident.amountFrozen.toLocaleString('en-IN')}
                        </div>
                      )}
                    </td>

                    {/* Predicted ATM */}
                    <td className="py-2.5 px-2">
                      <div className="font-medium text-amber-300 text-xs truncate max-w-[160px]">
                        {incident.predictedAtmCluster.name}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        ⏱️ In {incident.predictedAtmCluster.estimatedMinutesToWithdrawal}m ({incident.predictedAtmCluster.predictedCashoutProbability}% conf)
                      </div>
                    </td>

                    {/* Risk */}
                    <td className="py-2.5 px-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold ${
                        isCritical ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}>
                        {incident.riskSeverity}
                      </span>
                    </td>

                    {/* Mule Status */}
                    <td className="py-2.5 px-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                        incident.beneficiaryMule.status === 'FROZEN_1930'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : incident.beneficiaryMule.status === 'LIEN_PLACED'
                          ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                          : 'bg-red-950/80 text-red-300 border border-red-800'
                      }`}>
                        {incident.beneficiaryMule.status}
                      </span>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5 truncate max-w-[100px]">
                        {incident.beneficiaryMule.bank}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onFreezeAccount(incident)}
                          title="Instant 1930 Lien Placement"
                          className="p-1.5 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 rounded transition"
                        >
                          <Zap className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDispatchQRT(incident, qrtUnits[0])}
                          title="Dispatch Cyber QRT Unit"
                          className="p-1.5 bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-800 rounded transition"
                        >
                          <Radio className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onAnalyzeAI(incident)}
                          title="AI Syndicate Analysis"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded transition"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onGenerateDossier(incident)}
                          title="Generate Section 94 BNSS Judicial Dossier"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 rounded transition"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
        <div>
          Showing {displayedIncidents.length} of {incidents.length} Incidents
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-2 font-mono text-slate-200">
            Page {currentPage} of {totalPages || 1}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
