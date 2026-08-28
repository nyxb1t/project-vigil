import React, { useState, useEffect } from 'react';
import { CyberIncident, AIAssessment } from '../types';
import { Sparkles, BrainCircuit, ShieldAlert, CheckCircle, Clock, AlertTriangle, ArrowRight, RefreshCw, X, FileText } from 'lucide-react';

interface AIIntelligenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: CyberIncident | null;
  onGenerateDossier: (incident: CyberIncident) => void;
}

export const AIIntelligenceModal: React.FC<AIIntelligenceModalProps> = ({
  isOpen,
  onClose,
  incident,
  onGenerateDossier,
}) => {
  const [loading, setLoading] = useState(false);
  const [assessment, setAssessment] = useState<AIAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && incident) {
      fetchAnalysis();
    }
  }, [isOpen, incident]);

  const fetchAnalysis = async () => {
    if (!incident) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai-analyze-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentId: incident.id,
          category: incident.crimeCategory,
          amount: incident.amountDefrauded,
          victimState: incident.victim.state,
          targetLocation: incident.predictedTargetLocation,
          fundTrail: incident.fundTrail,
          suspectAccounts: [incident.beneficiaryMule],
          atmCluster: incident.predictedAtmCluster,
          timeElapsedMinutes: incident.timeElapsedMinutes,
        }),
      });

      const data = await res.json();
      if (data.success && data.analysis) {
        setAssessment(data.analysis);
      } else {
        throw new Error(data.error || 'Failed to generate AI analysis');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error communicating with AI engine');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !incident) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-cyan-800/80 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-cyan-950/60 to-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
                I4C Cyber Intelligence AI Copilot
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-700 font-mono">
                  Gemini 3.7 Flash Engine
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Pattern Analysis & Mule Syndicate Profile for <span className="font-mono text-cyan-400 font-bold">{incident.id}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-300 font-medium text-xs">
                Synthesizing multi-tier fund dispersion trails & historical syndicate patterns...
              </p>
            </div>
          ) : assessment ? (
            <>
              {/* Top Syndicate & Confidence Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold block">Syndicate Profile</span>
                  <span className="font-bold text-slate-100 text-xs block mt-0.5 truncate">
                    {assessment.syndicateProfile}
                  </span>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold block">Risk Score & Confidence</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono font-bold text-red-400 text-sm">
                      {assessment.riskScore}/100
                    </span>
                    <span className="text-[10px] text-emerald-400 font-medium">({assessment.confidenceLevel})</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold block">Estimated Cashout In</span>
                  <span className="font-mono font-extrabold text-amber-400 text-sm block mt-0.5">
                    {assessment.estimatedCashoutTime} Minutes
                  </span>
                </div>
              </div>

              {/* Modus Operandi Breakdown */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-cyan-400" />
                  Mule Ring Modus Operandi & Flow Pattern
                </div>
                <p className="text-slate-300 leading-relaxed text-xs">
                  {assessment.predictedMuleModusOperandi}
                </p>
              </div>

              {/* Geospatial Risk Summary */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1">
                <div className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Geospatial Route Vector
                </div>
                <p className="text-slate-300 text-xs">
                  {assessment.geospatialRiskSummary}
                </p>
              </div>

              {/* Action Directives */}
              <div className="space-y-2">
                <div className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
                  Statutory & Field Tactical Directives
                </div>
                <div className="space-y-1.5">
                  {assessment.recommendedDirectives.map((dir, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 flex items-start gap-2 text-slate-300"
                    >
                      <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 font-mono font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5 border border-cyan-800">
                        {idx + 1}
                      </span>
                      <span>{dir}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-8 text-center text-slate-400">
              Unable to load analysis.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <button
            onClick={fetchAnalysis}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-analyze</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onGenerateDossier(incident);
              }}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 shadow transition"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export Judicial Dossier</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
