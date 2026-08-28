'use client';

import React from 'react';
import { useNotifications } from '@/context/NotificationContext';
import { CheckCircle2, AlertTriangle, Info, X, ShieldAlert, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

export const AlertToastContainer: React.FC = () => {
  const { toasts, removeToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none"
    >
      {toasts.map((t) => {
        const isHigh = t.riskTier === 'HIGH';
        const isMedium = t.riskTier === 'MEDIUM';

        return (
          <div
            key={t.id}
            role="alert"
            className={cn(
              'pointer-events-auto rounded-lg border p-4 shadow-2xl backdrop-blur-md transition-all duration-200 animate-in slide-in-from-bottom-5',
              'bg-slate-950/95 text-slate-100',
              isHigh
                ? 'border-red-500/50 shadow-red-950/40 glow-red'
                : isMedium
                ? 'border-amber-500/50 shadow-amber-950/40 glow-amber'
                : 'border-cyan-500/40 shadow-cyan-950/40'
            )}
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  'mt-0.5 p-1.5 rounded-full flex-shrink-0',
                  isHigh ? 'bg-red-500/20 text-red-400' : isMedium ? 'bg-amber-500/20 text-amber-400' : 'bg-cyan-500/20 text-cyan-400'
                )}
              >
                {t.type === 'ALERT_DISPATCHED' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : t.type === 'SMS_SENT' ? (
                  <Radio className="w-5 h-5 text-amber-400" />
                ) : (
                  <Info className="w-5 h-5" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm text-slate-100 flex items-center gap-1.5">
                    {t.title}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">{t.timestamp}</span>
                </div>

                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{t.description}</p>

                {(t.caseId || t.riskTier || t.channel) && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono">
                    {t.caseId && (
                      <div className="text-slate-400">
                        Case:{' '}
                        <span className="text-cyan-300 font-semibold">{t.caseId}</span>
                      </div>
                    )}
                    {t.riskTier && (
                      <div className="text-slate-400">
                        Risk:{' '}
                        <span
                          className={cn(
                            'font-bold',
                            t.riskTier === 'HIGH'
                              ? 'text-red-400'
                              : t.riskTier === 'MEDIUM'
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          )}
                        >
                          {t.riskTier}
                        </span>
                      </div>
                    )}
                    {t.channel && (
                      <div className="text-slate-400 col-span-2">
                        Channel:{' '}
                        <span className="text-slate-200">{t.channel}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={() => removeToast(t.id)}
                className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded hover:bg-slate-800/60"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
