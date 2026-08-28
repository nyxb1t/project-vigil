'use client';

import React, { useState } from 'react';
import { CaseDetail } from '@/types/vigil';
import { RiskScore } from './RiskScore';
import { RecommendedAction } from './RecommendedAction';
import { KeySignals } from './KeySignals';
import { PredictionConfidence } from './PredictionConfidence';
import { PredictedZone } from './PredictedZone';
import { NotifyOfficerButton } from './NotifyOfficerButton';
import { SmsPreviewModal } from '@/components/common/SmsPreviewModal';
import { Shield, Smartphone, FileText, Lock, Radio } from 'lucide-react';

interface RiskPanelProps {
  caseData: CaseDetail;
}

export const RiskPanel: React.FC<RiskPanelProps> = ({ caseData }) => {
  const { complaint, prediction } = caseData;
  const [isSmsOpen, setIsSmsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
            Decision-Support Intelligence
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          Model: {prediction.model_version}
        </span>
      </div>

      {/* 1. Composite Risk Score */}
      <RiskScore score={prediction.risk_score} tier={prediction.risk_tier} />

      {/* 2. Recommended Action */}
      <RecommendedAction
        tier={prediction.risk_tier}
        recommendedAction={prediction.recommended_action}
      />

      {/* 3. Prediction Confidence & Predicted District Zone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <PredictionConfidence confidence={prediction.confidence_score} />
        <PredictedZone district={prediction.predicted_district} incidentData={caseData} />
      </div>

      {/* 4. Explainability Key Signals */}
      <KeySignals signals={prediction.key_signals} />

      {/* 5. Medium-Risk SMS Preview Trigger (If available) */}
      {prediction.sms_template && (
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-bold text-slate-200">Proportional SMS Verification</div>
              <div className="text-[10px] text-slate-400">
                Simulated notice for recipient verification
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsSmsOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-xs font-mono font-semibold transition-colors flex items-center gap-1.5"
          >
            <span>Preview SMS</span>
          </button>
        </div>
      )}

      {/* 6. Officer Notification Action Button */}
      <NotifyOfficerButton caseId={complaint.id} prediction={prediction} />

      {/* SMS Preview Modal */}
      {prediction.sms_template && (
        <SmsPreviewModal
          isOpen={isSmsOpen}
          onClose={() => setIsSmsOpen(false)}
          sms={prediction.sms_template}
          caseId={complaint.id}
        />
      )}
    </div>
  );
};
