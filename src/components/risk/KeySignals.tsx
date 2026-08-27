import React from 'react';
import { KeySignal } from '@/types/vigil';
import {
  Zap,
  Clock,
  GitFork,
  TrendingUp,
  MapPin,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';

interface KeySignalsProps {
  signals: KeySignal[];
}

export const KeySignals: React.FC<KeySignalsProps> = ({ signals }) => {
  const getSignalIcon = (category: KeySignal['category']) => {
    switch (category) {
      case 'VELOCITY':
        return <Zap className="w-3.5 h-3.5 text-amber-400" />;
      case 'DORMANCY':
        return <Clock className="w-3.5 h-3.5 text-blue-400" />;
      case 'FAN_IN_OUT':
        return <GitFork className="w-3.5 h-3.5 text-purple-400" />;
      case 'AMOUNT_ANOMALY':
        return <TrendingUp className="w-3.5 h-3.5 text-red-400" />;
      case 'GEO_HOP':
        return <MapPin className="w-3.5 h-3.5 text-cyan-400" />;
      default:
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            Explainability — Key Signals
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          Why this case was flagged
        </span>
      </div>

      <div className="space-y-2.5">
        {signals.map((signal) => (
          <div
            key={signal.id}
            className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-900/90 border border-slate-800/80 hover:border-slate-700/80 transition-colors"
          >
            <div className="mt-0.5 p-1 rounded bg-slate-950 border border-slate-800 flex-shrink-0">
              {getSignalIcon(signal.category)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs text-slate-200">
                  {signal.title}
                </span>
                {signal.metric && (
                  <span className="text-[9.5px] font-mono font-semibold px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {signal.metric}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                {signal.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
