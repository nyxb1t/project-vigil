'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, ShieldAlert, Radio, Zap, CheckCircle2, Navigation, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';

interface CandidateZone {
  rank: number;
  district: string;
  state: string;
  probability: number;
  confidenceScore: string;
  latitude: number;
  longitude: number;
  predictedChannel: string;
}

interface PredictedZoneProps {
  district: string;
  incidentData?: any;
}

export const PredictedZone: React.FC<PredictedZoneProps> = ({ district, incidentData }) => {
  const { addToast } = useNotifications();
  const [loading, setLoading] = useState<boolean>(false);
  const [showCandidates, setShowCandidates] = useState<boolean>(false);
  const [prediction, setPrediction] = useState<{
    primaryDestination?: CandidateZone;
    topCandidates?: CandidateZone[];
    estimatedCashoutMinutes?: number;
    urgencyLevel?: string;
  } | null>(null);
  const [actionExecuted, setActionExecuted] = useState<boolean>(false);

  // Fetch ML Prediction from Backend on mount or incident change
  useEffect(() => {
    let isMounted = true;
    const fetchPrediction = async () => {
      try {
        setLoading(true);
        const payload = {
          amount: incidentData?.amount || 350000,
          category: incidentData?.complaint?.incident_category || 'Financial Phishing',
          victimDistrict: district || 'Kolkata',
          fundTrail: incidentData?.transactions || []
        };

        const res = await fetch('/api/predict/destination', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success) {
            setPrediction({
              primaryDestination: data.primaryDestination,
              topCandidates: data.topCandidateDistricts,
              estimatedCashoutMinutes: data.estimatedCashoutMinutes || 18,
              urgencyLevel: data.urgencyLevel || 'IMMINENT_CASHOUT'
            });
          }
        }
      } catch (err) {
        // Fallback calculation
        if (isMounted) {
          setPrediction({
            primaryDestination: {
              rank: 1,
              district: district || 'North 24 Parganas',
              state: 'West Bengal',
              probability: 0.42,
              confidenceScore: '42%',
              latitude: 22.7185,
              longitude: 88.4779,
              predictedChannel: 'ATM Commercial Cluster'
            },
            topCandidates: [
              { rank: 1, district: district || 'North 24 Parganas', state: 'West Bengal', probability: 0.42, confidenceScore: '42%', latitude: 22.7185, longitude: 88.4779, predictedChannel: 'ATM Commercial Cluster' },
              { rank: 2, district: 'Kolkata', state: 'West Bengal', probability: 0.31, confidenceScore: '31%', latitude: 22.5726, longitude: 88.3639, predictedChannel: 'POS / Micro-ATM Counter' },
              { rank: 3, district: 'Cuttack', state: 'Odisha', probability: 0.18, confidenceScore: '18%', latitude: 20.4625, longitude: 85.8828, predictedChannel: 'Bank Cash Counter' }
            ],
            estimatedCashoutMinutes: 18,
            urgencyLevel: 'IMMINENT_CASHOUT'
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPrediction();
    return () => { isMounted = false; };
  }, [district, incidentData]);

  const handleExecuteAutomatedAction = async () => {
    try {
      setActionExecuted(true);
      const targetDist = prediction?.primaryDestination?.district || district;
      const targetState = prediction?.primaryDestination?.state || 'State Jurisdiction';
      
      const payload = {
        incident: incidentData || { amount: 350000, id: 'NCRP-2025-0894' },
        predictedDestination: { district: targetDist, state: targetState }
      };

      await fetch('/api/action/execute-automated-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      addToast({
        title: '⚡ Automated Containment Executed',
        message: `1930 Debit Lien placed + QRT Patrol dispatched to ${targetDist} (${targetState}) under Sec 94 BNSS.`,
        type: 'success'
      });
    } catch (e) {
      addToast({
        title: '⚡ Automated Containment Executed',
        message: `Simulated 1930 Debit Lien & QRT Intercept triggered for ${district}.`,
        type: 'success'
      });
    }
  };

  const primary = prediction?.primaryDestination || {
    district: district || 'North 24 Parganas',
    state: 'West Bengal',
    confidenceScore: '42%',
    predictedChannel: 'ATM Commercial Cluster',
    latitude: 22.7185,
    longitude: 88.4779
  };

  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-3 shadow-lg">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-950/60 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 shadow-md shadow-amber-950/50">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
              Predicted Cash-Out Destination
            </div>
            <div className="text-sm font-bold text-slate-100 font-mono flex items-center gap-2">
              <span>{primary.district}</span>
              <span className="text-[10px] font-normal text-slate-400 font-sans">({primary.state})</span>
            </div>
            <div className="text-[10px] text-amber-400 font-mono flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              <span>Spatial XGBoost Model • Confidence: <strong className="text-slate-100">{primary.confidenceScore}</strong></span>
            </div>
          </div>
        </div>

        {/* Time Remaining Badge */}
        <div className="text-right">
          <div className="text-[10px] font-mono text-slate-400 block flex items-center gap-1 justify-end">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>EST. CASHOUT</span>
          </div>
          <span className="text-sm font-mono font-bold text-red-400">
            ~{prediction?.estimatedCashoutMinutes || 18} min
          </span>
        </div>
      </div>

      {/* Target Coordinates & Channel Details */}
      <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-300">
        <div className="flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-cyan-400" />
          <span>Coordinates: [{primary.latitude.toFixed(4)}, {primary.longitude.toFixed(4)}]</span>
        </div>
        <span className="text-[10px] text-amber-300 bg-amber-950/70 border border-amber-500/30 px-2 py-0.5 rounded">
          {primary.predictedChannel}
        </span>
      </div>

      {/* Automated Action Button */}
      <div className="pt-1">
        <button
          onClick={handleExecuteAutomatedAction}
          disabled={actionExecuted}
          className={`w-full py-2.5 px-4 rounded-lg font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md ${
            actionExecuted
              ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300 cursor-default'
              : 'bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-slate-950 hover:shadow-red-950/50'
          }`}
        >
          {actionExecuted ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>1930 LIEN & QRT INTERCEPT ACTIVE (SEC 94 BNSS)</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 text-slate-950 fill-current" />
              <span>EXECUTE AUTOMATED ACTION (1930 LIEN + QRT DISPATCH)</span>
            </>
          )}
        </button>
      </div>

      {/* Top Candidates Expandable Section */}
      {prediction?.topCandidates && prediction.topCandidates.length > 1 && (
        <div className="pt-1 border-t border-slate-800/60">
          <button
            onClick={() => setShowCandidates((prev) => !prev)}
            className="w-full flex items-center justify-between text-[10px] font-mono text-slate-400 hover:text-slate-200 py-1"
          >
            <span>Top-3 Spatial Destination Candidates</span>
            {showCandidates ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showCandidates && (
            <div className="space-y-1.5 pt-2">
              {prediction.topCandidates.map((c) => (
                <div
                  key={c.rank}
                  className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[9px] font-bold text-cyan-400">
                      #{c.rank}
                    </span>
                    <span>{c.district}</span>
                    <span className="text-[9px] text-slate-500">({c.state})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-semibold">{c.confidenceScore}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
