'use client';

import React, { useState } from 'react';
import { Prediction } from '@/types/vigil';
import { notifyOfficer } from '@/lib/api';
import { useNotifications } from '@/context/NotificationContext';
import { BellRing, Check, RefreshCw, Radio } from 'lucide-react';

interface NotifyOfficerButtonProps {
  caseId: string;
  prediction: Prediction;
  onAlertDispatched?: () => void;
}

export const NotifyOfficerButton: React.FC<NotifyOfficerButtonProps> = ({
  caseId,
  prediction,
  onAlertDispatched,
}) => {
  const [loading, setLoading] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const { showOfficerAlert } = useNotifications();

  const handleNotify = async () => {
    if (loading || dispatched) return;
    setLoading(true);

    try {
      const response = await notifyOfficer({
        case_id: caseId,
        prediction_id: `pred-${caseId}`,
        officer_badge_id: 'OFF-CYBER-8841',
        officer_name: 'Insp. R. Sharma',
        recommended_action: prediction.recommended_action,
        risk_tier: prediction.risk_tier,
        channel: prediction.risk_tier === 'HIGH' ? 'SIMULATED_SECURE_DISPATCH' : 'SIMULATED_SMS',
      });

      setDispatched(true);
      showOfficerAlert(response, prediction.risk_tier);
      if (onAlertDispatched) onAlertDispatched();
    } catch (err) {
      console.error('Failed to dispatch simulated alert:', err);
    } finally {
      setLoading(false);
    }
  };

  const isHighRisk = prediction.risk_tier === 'HIGH';

  return (
    <div className="w-full flex flex-col gap-2">
      <button
        onClick={handleNotify}
        disabled={loading || dispatched}
        className={`w-full relative flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl font-mono text-xs font-bold transition-all shadow-lg ${
          dispatched
            ? 'bg-emerald-950/90 border border-emerald-500/70 text-emerald-300 shadow-emerald-950/40 cursor-default'
            : isHighRisk
            ? 'bg-red-600 hover:bg-red-500 text-white border border-red-400 shadow-red-950/50 hover:shadow-red-900/60 active:scale-[0.99]'
            : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950 border border-cyan-400 shadow-cyan-950/50 hover:shadow-cyan-900/60 active:scale-[0.99]'
        }`}
        aria-live="polite"
      >
        {loading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin text-current" />
            <span>Sending...</span>
          </>
        ) : dispatched ? (
          <>
            <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
            <span>✓ Officer Notified</span>
          </>
        ) : (
          <>
            <BellRing className="w-4 h-4 text-current animate-bounce" />
            <span>Notify Officer</span>
          </>
        )}
      </button>

      <div className="text-[10px] font-mono text-slate-400 text-center flex items-center justify-center gap-1.5">
        <Radio className="w-3 h-3 text-cyan-400" />
        <span>Simulated Alert Service • Protocol Prototype Only</span>
      </div>
    </div>
  );
};
