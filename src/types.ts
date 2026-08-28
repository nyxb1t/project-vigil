export type RiskSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type CrimeCategory = 
  | 'UPI Phishing / QR Scam'
  | 'Digital Arrest / Fake Police'
  | 'Investment / Part-Time Job Scam'
  | 'Aadhaar AEPS / Biometric Cloning'
  | 'SIM Swap / OTP Interception'
  | 'Illegal Loan App Extortion'
  | 'Sextortion / Video Blackmail'
  | 'KYC Phishing / Banking Malware'
  | 'Mule Account Aggregation';

export type TenantRole = 
  | 'I4C_CENTRAL_COMMAND'
  | 'STATE_LEAD_IO'
  | 'BANK_NODAL_OFFICER'
  | 'FIELD_QRT_PATROL';

export interface FundTrailNode {
  layer: number; // 0: Victim, 1: Primary Mule, 2: Splitter, 3: Cashout ATM
  entityName: string;
  accountOrRef: string;
  bank: string;
  ifsc: string;
  amount: number;
  status: 'TRANSFERRED' | 'FROZEN' | 'UNDER_ATM_SWEEP' | 'BLOCKED' | 'LIEN_PLACED';
  timestamp: string;
  city: string;
}

export interface PredictedAtmCluster {
  id: string;
  name: string;
  bank: string;
  address: string;
  lat: number;
  lng: number;
  city: string;
  state: string;
  district: string;
  predictedCashoutProbability: number; // 0 - 100%
  estimatedMinutesToWithdrawal: number;
  surroundingMuleActivityCount: number;
  recommendedQRTUnit: string;
  qrtDistanceKm: number;
}

export interface CyberIncident {
  id: string; // e.g. NCRP-2025-IND-89421
  cfcfrmsTicketId: string; // 1930-IN-7741
  timestamp: string;
  crimeCategory: CrimeCategory;
  amountDefrauded: number;
  amountFrozen: number;
  riskSeverity: RiskSeverity;
  riskScore: number; // 0 - 100
  victim: {
    name: string;
    phone: string;
    city: string;
    state: string;
    lat: number;
    lng: number;
    bank: string;
  };
  beneficiaryMule: {
    name: string;
    accountNumber: string;
    ifsc: string;
    bank: string;
    upiId?: string;
    status: 'ACTIVE' | 'LIEN_PLACED' | 'FROZEN_1930' | 'DEBIT_BLOCKED';
    muleRingLocation: string;
  };
  predictedTargetLocation: {
    lat: number;
    lng: number;
    city: string;
    state: string;
    district: string;
    landmark: string;
  };
  predictedAtmCluster: PredictedAtmCluster;
  fundTrail: FundTrailNode[];
  status: 'PENDING_ANALYSIS' | 'HOTSPOT_ALERTED' | 'FROZEN' | 'QRT_DISPATCHED' | 'RECOVERED';
  timeElapsedMinutes: number;
  aiSyndicateProfile?: string;
  isSimulatedLive?: boolean;
}

export interface HeatmapGeoPoint {
  lat: number;
  lng: number;
  intensity: number;
  district: string;
  state: string;
  incidentCount: number;
  totalDefraudedCr: number;
  riskLevel: RiskSeverity;
}

export interface QRTUnit {
  id: string;
  name: string;
  callSign: string;
  currentLat: number;
  currentLng: number;
  jurisdiction: string;
  officerInCharge: string;
  phone: string;
  status: 'PATROLLING' | 'DISPATCHED' | 'ON_SCENE' | 'AVAILABLE';
  assignedIncidentId?: string;
}

export interface FilterState {
  timeWindow: 'LIVE' | '1H' | '6H' | '24H' | '7D' | '30D';
  selectedState: string;
  selectedDistrict: string;
  selectedCrimeCategory: string;
  selectedSeverity: string;
  minAmount: number;
  searchQuery: string;
  layerToggles: {
    heatDensity: boolean;
    atmHotspots: boolean;
    activeIncidents: boolean;
    fundVectors: boolean;
    qrtUnits: boolean;
    bankBranches: boolean;
  };
}

export interface AIAssessment {
  syndicateProfile: string;
  riskScore: number;
  confidenceLevel: string;
  estimatedCashoutTime: number;
  predictedMuleModusOperandi: string;
  recommendedDirectives: string[];
  geospatialRiskSummary: string;
}

export interface JudicialDossier {
  dossierId: string;
  generatedAt: string;
  statutoryReference: string;
  authority: string;
  classification: string;
  incident: CyberIncident;
  status: string;
  hashDigest: string;
}
