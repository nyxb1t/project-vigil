'use client';

import React, { useState } from 'react';
import { Target, HelpCircle, Info } from 'lucide-react';

interface PredictionConfidenceProps {
  confidence: number; // e.g. 0.76 -> 76%
}

export const PredictionConfidence: React.FC<PredictionConfidenceProps> = ({ confidence }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const percent = Math.round(confidence * 100);

  return (
    <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 relative shadow-md">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300">
          <Target className="w-3.5 h-3.5 text-cyan-400" />
          <span>Exit Zone Confidence</span>
        </div>

        {/* Info Tooltip toggle */}
        <div className="relative">
          <button
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            onClick={() => setShowTooltip((p) => !p)}
            className="text-slate-400 hover:text-cyan-300 p-0.5 rounded transition-colors"
            aria-label="Confidence explanation"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          {showTooltip && (
            <div className="absolute right-0 bottom-6 z-30 w-60 p-3 rounded-lg bg-slate-900 border border-slate-700 shadow-2xl text-[10.5px] text-slate-300 font-sans leading-relaxed backdrop-blur animate-in fade-in">
              <div className="font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                <Info className="w-3 h-3" />
                <span>Exit Node Prediction Confidence</span>
              </div>
              Confidence in the predicted withdrawal zone / terminal node location. This is statistically distinct from the case Fraud Risk Score.
            </div>
          )}
        </div>
      </div>

      <p className="text-[10px] text-slate-400 font-sans mb-2">
        Confidence in predicted cash-out destination.
      </p>

      <div className="flex items-baseline justify-between mb-2">
        <span className="text-2xl font-bold font-mono text-cyan-300">{percent}%</span>
        <span className="text-[10px] font-mono text-slate-400">Exit Probability</span>
      </div>

      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
