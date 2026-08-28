'use client';

import React from 'react';
import { SmsTemplate } from '@/types/vigil';
import { Smartphone, Shield, X, Check, Clock, AlertCircle } from 'lucide-react';

interface SmsPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  sms: SmsTemplate;
  caseId: string;
}

export const SmsPreviewModal: React.FC<SmsPreviewModalProps> = ({
  isOpen,
  onClose,
  sms,
  caseId,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sms-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Smartphone className="w-4 h-4 text-cyan-400" />
            <span id="sms-modal-title">Simulated SMS Preview (Proportional Response)</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded hover:bg-slate-800"
            aria-label="Close SMS preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Smartphone mockup */}
        <div className="p-4 bg-slate-950 flex flex-col items-center">
          <div className="w-full max-w-[290px] rounded-3xl bg-slate-900 border-2 border-slate-700 p-3 shadow-inner flex flex-col">
            {/* Phone Top Notch */}
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono px-2 mb-3">
              <span>10:32 AM</span>
              <div className="w-12 h-2.5 bg-slate-800 rounded-full mx-auto" />
              <span>5G 92%</span>
            </div>

            {/* Message Sender Header */}
            <div className="flex items-center gap-2 p-2 mb-3 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <div className="w-7 h-7 rounded-full bg-cyan-900/60 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-200 flex items-center gap-1">
                  {sms.sender_id || 'VIGIL-SEC'}
                  <span className="text-[9px] bg-slate-700 text-slate-300 px-1 rounded font-normal">Gov/Bank</span>
                </div>
                <div className="text-[10px] text-slate-400">To: {sms.recipient_masked}</div>
              </div>
            </div>

            {/* Message Bubble */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl rounded-tl-sm p-3 text-xs text-slate-200 leading-relaxed shadow">
              <p className="font-medium text-slate-100 mb-2">VIGIL Security Alert</p>
              <p className="text-slate-300 text-[11px] mb-2">{sms.message}</p>
              {sms.verification_url && (
                <div className="p-1.5 rounded bg-slate-900/90 text-cyan-400 text-[10px] font-mono break-all border border-cyan-500/20">
                  {sms.verification_url}
                </div>
              )}
              <div className="mt-2 text-[9px] text-slate-400 flex items-center justify-end gap-1">
                <span>{new Date(sms.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <Check className="w-3 h-3 text-cyan-400" />
              </div>
            </div>

            {/* Simulated Prototype Banner */}
            <div className="mt-4 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-300 text-center font-medium">
              SIMULATED PROTOTYPE NOTIFICATION
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-900/90 border-t border-slate-800 text-[11px] text-slate-400 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-slate-300">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span>Why this notification?</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            For medium-risk anomalies, VIGIL recommends proportional verification delays rather than hard escalations, mitigating false positives.
          </p>
          <div className="mt-2 flex justify-end">
            <button
              onClick={onClose}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded border border-slate-700 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
