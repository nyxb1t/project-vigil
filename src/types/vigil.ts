export type RiskTier = 'HIGH' | 'MEDIUM' | 'LOW';

export type TriggerType = 'NCRP_COMPLAINT' | 'BANK_ANOMALY' | 'NCRP_CITIZEN_PORTAL';

export type CaseStatus = 'UNDER_INVESTIGATION' | 'PENDING_REVIEW' | 'ESCALATION_DISPATCHED' | 'RESOLVED';

export type FlowNodeType = 'VICTIM' | 'MULE' | 'PREDICTED_EXIT';

export type TransactionChannel = 'UPI' | 'IMPS' | 'NEFT' | 'RTGS' | 'AEPS' | 'ATM_WITHDRAWAL';

export interface Account {
  id: string;
  masked_number: string;
  bank: string;
  branch: string;
  city: string;
  district?: string;
  state: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  account_type: 'SAVINGS' | 'CURRENT' | 'DIGITAL_WALLET' | 'SUSPECT_MULE' | 'PREDICTED_EXIT';
  created_at: string;
  account_age_months: number;
  kyc_status: 'VERIFIED' | 'FLAGGED_HIGH_RISK' | 'SYNTHETIC_IDENTITY_SUSPECT' | 'ATM_NODE';
  historical_avg_balance: number;
  recent_inflow_24h: number;
  node_type: FlowNodeType;
  mule_probability?: number;
  risk_flags?: string[];
}

export interface Transaction {
  id: string;
  complaint_id: string;
  from_account_id: string;
  to_account_id: string;
  amount: number;
  timestamp: string;
  time_gap_minutes: number;
  hop_number: number;
  channel: TransactionChannel;
  reference_no: string;
  is_predicted_next?: boolean;
}

export interface KeySignal {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  metric?: string;
  category: 'VELOCITY' | 'DORMANCY' | 'FAN_IN_OUT' | 'AMOUNT_ANOMALY' | 'GEO_HOP';
}

export interface SmsTemplate {
  recipient_masked: string;
  sender_id: string;
  message: string;
  timestamp: string;
  verification_url?: string;
}

export interface Prediction {
  complaint_id: string;
  predicted_exit_account_id: string;
  predicted_district: string;
  confidence_score: number; // e.g. 0.84 -> 84%
  risk_score: number; // e.g. 0.84
  risk_tier: RiskTier;
  recommended_action: string;
  action_type: 'FREEZE_ESCALATION' | 'DELAY_AND_VERIFY' | 'INTERNAL_LOG';
  key_signals: KeySignal[];
  generated_at: string;
  sms_template?: SmsTemplate;
  model_version: string;
}

export interface Complaint {
  id: string; // e.g. VIG-2026-00842
  cfcfrms_ticket_id?: string;
  victim_phone?: string;
  utr_number?: string;
  victim_account_id: string;
  victim_masked_account: string;
  victim_name_masked: string;
  amount: number;
  currency: string;
  filed_at: string;
  status: CaseStatus;
  trigger_type: TriggerType;
  incident_category: string;
  summary: string;
}

export interface CaseDetail {
  complaint: Complaint;
  accounts: Account[];
  transactions: Transaction[];
  prediction: Prediction;
  metadata: {
    total_mules_identified: number;
    max_hop_depth: number;
    recovery_window_urgency: 'CRITICAL' | 'MODERATE' | 'LOW';
    estimated_funds_at_risk: number;
    simulated_environment: boolean;
  };
}

export interface OfficerAlertPayload {
  case_id: string;
  prediction_id: string;
  officer_badge_id: string;
  officer_name: string;
  recommended_action: string;
  risk_tier: RiskTier;
  channel: 'SIMULATED_SMS' | 'SIMULATED_EMAIL' | 'SIMULATED_SECURE_DISPATCH';
}

export interface OfficerAlertResponse {
  success: boolean;
  alert_id: string;
  case_id: string;
  timestamp: string;
  channel: string;
  status: 'DELIVERED' | 'ACKNOWLEDGED';
  message: string;
  recipient: string;
}

export interface FlowGraphNode extends Account {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  hop_depth: number;
  is_predicted_exit: boolean;
}

export interface FlowGraphLink {
  source: string | FlowGraphNode;
  target: string | FlowGraphNode;
  id: string;
  amount: number;
  time_gap_minutes: number;
  hop_number: number;
  channel: TransactionChannel;
  timestamp: string;
  is_predicted_next?: boolean;
}

export interface FlowGraphData {
  nodes: FlowGraphNode[];
  links: FlowGraphLink[];
}
