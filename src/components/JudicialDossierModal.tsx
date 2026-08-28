import React from 'react';
import { CyberIncident, JudicialDossier } from '../types';
import { FileText, Printer, Download, CheckCircle, Shield, X, Lock, Hash } from 'lucide-react';

interface JudicialDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: CyberIncident | null;
}

export const JudicialDossierModal: React.FC<JudicialDossierModalProps> = ({
  isOpen,
  onClose,
  incident,
}) => {
  if (!isOpen || !incident) return null;

  const dossierId = `I4C-DOSSIER-2025-${incident.id.replace('NCRP-2025-IND-', '')}`;
  const generatedDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-100">
              Judicial Intelligence Dossier & Evidence Record
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Document Paper */}
        <div className="p-6 overflow-y-auto space-y-4 bg-slate-950 text-slate-100 font-sans text-xs print:text-black print:bg-white">
          {/* Government / I4C Official Document Letterhead */}
          <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1">
            <div className="text-[10px] uppercase tracking-widest font-extrabold text-amber-400">
              Government of India • Ministry of Home Affairs
            </div>
            <h2 className="text-base font-extrabold tracking-tight text-white uppercase">
              Indian Cyber Crime Coordination Centre (I4C)
            </h2>
            <div className="text-xs font-semibold text-slate-300">
              National Cybercrime Reporting Portal (NCRP) & CFCFRMS 1930 Platform
            </div>
            <div className="inline-block mt-2 px-2.5 py-0.5 rounded bg-red-950/80 border border-red-800 text-red-300 font-mono text-[10px] font-bold">
              STATUTORY PRESERVATION INTIMATION (SEC 94 BNSS / SEC 91 CrPC)
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/90 p-3 rounded-lg border border-slate-800 text-[11px]">
            <div>
              <span className="text-slate-400 block text-[10px]">DOSSIER REF:</span>
              <span className="font-mono font-bold text-cyan-400">{dossierId}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">NCRP INCIDENT:</span>
              <span className="font-mono font-bold text-slate-200">{incident.id}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">1930 TICKET:</span>
              <span className="font-mono font-bold text-slate-200">{incident.cfcfrmsTicketId}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">GENERATED TIMESTAMP:</span>
              <span className="font-mono text-slate-300">{generatedDate}</span>
            </div>
          </div>

          {/* Section 1: Offence Summary */}
          <div className="space-y-1.5">
            <div className="font-bold text-xs text-amber-400 uppercase tracking-wide border-b border-slate-800 pb-1">
              1. Offence Classification & Victim Telemetry
            </div>
            <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-2.5 rounded border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Crime Category:</span>
                <span className="font-bold text-slate-100">{incident.crimeCategory}</span>
                <span className="text-slate-400 block text-[10px] mt-1">Victim Name:</span>
                <span className="font-medium text-slate-200">{incident.victim.name}</span>
                <span className="text-slate-400 block text-[10px] mt-1">Victim Phone & City:</span>
                <span className="font-mono text-slate-300">{incident.victim.phone} ({incident.victim.city}, {incident.victim.state})</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Total Quantum Defrauded:</span>
                <span className="font-mono font-bold text-red-400 text-sm">₹{incident.amountDefrauded.toLocaleString('en-IN')}</span>
                <span className="text-slate-400 block text-[10px] mt-1">Victim Remitter Bank:</span>
                <span className="font-medium text-slate-200">{incident.victim.bank}</span>
                <span className="text-slate-400 block text-[10px] mt-1">Preservation / Lien Placed:</span>
                <span className="font-mono font-bold text-emerald-400">₹{incident.amountFrozen.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Suspect Beneficiary & Predicted Cashout Node */}
          <div className="space-y-1.5">
            <div className="font-bold text-xs text-amber-400 uppercase tracking-wide border-b border-slate-800 pb-1">
              2. Beneficiary Mule Entity & Predicted Withdrawal ATM Coordinates
            </div>
            <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-2.5 rounded border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Primary Beneficiary Name:</span>
                <span className="font-bold text-slate-100">{incident.beneficiaryMule.name}</span>
                <span className="text-slate-400 block text-[10px] mt-1">Beneficiary Bank & IFSC:</span>
                <span className="font-mono text-cyan-400 font-bold">{incident.beneficiaryMule.bank} ({incident.beneficiaryMule.ifsc})</span>
                <span className="text-slate-400 block text-[10px] mt-1">Account Number:</span>
                <span className="font-mono text-slate-200">{incident.beneficiaryMule.accountNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Target ATM Cashout Location:</span>
                <span className="font-bold text-amber-300">{incident.predictedAtmCluster.name}</span>
                <span className="text-slate-400 block text-[10px] mt-1">GIS Coordinates:</span>
                <span className="font-mono text-slate-300">{incident.predictedAtmCluster.lat.toFixed(4)}° N, {incident.predictedAtmCluster.lng.toFixed(4)}° E</span>
                <span className="text-slate-400 block text-[10px] mt-1">Estimated Cashout Window:</span>
                <span className="font-mono font-bold text-emerald-400">{incident.predictedAtmCluster.estimatedMinutesToWithdrawal} mins ({incident.predictedAtmCluster.predictedCashoutProbability}% model confidence)</span>
              </div>
            </div>
          </div>

          {/* Section 3: Layered Fund Dispersion Log */}
          <div className="space-y-1.5">
            <div className="font-bold text-xs text-amber-400 uppercase tracking-wide border-b border-slate-800 pb-1">
              3. Forensic Multi-Tier Fund Trail (CFCFRMS Audit)
            </div>
            <table className="w-full text-left text-[11px] border border-slate-800 rounded overflow-hidden">
              <thead className="bg-slate-900 text-slate-400 font-semibold uppercase text-[9px]">
                <tr>
                  <th className="p-2">Tier</th>
                  <th className="p-2">Entity Name</th>
                  <th className="p-2">Bank / IFSC</th>
                  <th className="p-2">Amount</th>
                  <th className="p-2">Timestamp</th>
                  <th className="p-2">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {incident.fundTrail.map((node, idx) => (
                  <tr key={idx} className="bg-slate-950">
                    <td className="p-2 font-bold font-mono text-slate-400">Layer {node.layer}</td>
                    <td className="p-2 font-medium text-slate-200">{node.entityName}</td>
                    <td className="p-2 font-mono text-slate-300">{node.bank} ({node.ifsc})</td>
                    <td className="p-2 font-mono font-bold text-red-400">₹{node.amount.toLocaleString('en-IN')}</td>
                    <td className="p-2 font-mono text-slate-400">{node.timestamp}</td>
                    <td className="p-2">
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-slate-800 text-slate-300">
                        {node.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Digital Signature Digest */}
          <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>DIGITALLY SEALED BY I4C NATIONAL CENTRAL GATEWAY</span>
            </div>
            <div className="text-slate-500">
              SHA256: 8a9f4c3b2e1d0987654321fedcba9876543210
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="text-[11px] text-slate-400">
            Admissible evidence for Court of Law / Judicial Magistrate
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
