import { CyberIncident, HeatmapGeoPoint, QRTUnit, CrimeCategory, RiskSeverity } from '../types';

export const CRIME_CATEGORIES: CrimeCategory[] = [
  'UPI Phishing / QR Scam',
  'Digital Arrest / Fake Police',
  'Investment / Part-Time Job Scam',
  'Aadhaar AEPS / Biometric Cloning',
  'SIM Swap / OTP Interception',
  'Illegal Loan App Extortion',
  'Sextortion / Video Blackmail',
  'KYC Phishing / Banking Malware',
  'Mule Account Aggregation',
];

export const INDIAN_STATES = [
  'All States & UTs',
  'Delhi-NCR',
  'Haryana',
  'Rajasthan',
  'Jharkhand',
  'Maharashtra',
  'Karnataka',
  'Telangana',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
  'Tamil Nadu',
  'Madhya Pradesh',
  'Bihar',
  'Punjab'
];

export const MAJOR_HOTSPOT_REGIONS: Record<string, { lat: number; lng: number; zoom: number; label: string }> = {
  'Pan India': { lat: 22.9734, lng: 78.6569, zoom: 5, label: 'Pan-India Overview' },
  'Delhi NCR': { lat: 28.6139, lng: 77.2090, zoom: 11, label: 'Delhi-NCR Cyber Hub' },
  'Mewat Belt': { lat: 27.8920, lng: 76.9400, zoom: 10, label: 'Mewat-Bharatpur-Nuh Cluster' },
  'Jamtara Cluster': { lat: 23.9628, lng: 86.8016, zoom: 10, label: 'Jamtara-Deoghar-Giridih' },
  'Mumbai Metro': { lat: 19.0760, lng: 72.8777, zoom: 11, label: 'Mumbai-Thane Financial Core' },
  'Bengaluru Hub': { lat: 12.9716, lng: 77.5946, zoom: 11, label: 'Bengaluru Tech Corridor' },
  'Hyderabad Cyberabad': { lat: 17.3850, lng: 78.4867, zoom: 11, label: 'Cyberabad & Secunderabad' },
  'Ahmedabad-Surat': { lat: 23.0225, lng: 72.5714, zoom: 10, label: 'Gujarat Commercial Belt' },
  'Kolkata Metro': { lat: 22.5726, lng: 88.3639, zoom: 11, label: 'Kolkata-Salt Lake Belt' }
};

export const INITIAL_HEATMAP_POINTS: HeatmapGeoPoint[] = [
  { lat: 28.5355, lng: 77.3910, intensity: 0.95, district: 'Gautam Buddha Nagar (Noida)', state: 'Uttar Pradesh', incidentCount: 412, totalDefraudedCr: 4.8, riskLevel: 'CRITICAL' },
  { lat: 27.9940, lng: 77.0396, intensity: 0.98, district: 'Nuh & Bharatpur Border', state: 'Haryana/Rajasthan', incidentCount: 680, totalDefraudedCr: 8.2, riskLevel: 'CRITICAL' },
  { lat: 23.9628, lng: 86.8016, intensity: 0.92, district: 'Jamtara & Narayanpur', state: 'Jharkhand', incidentCount: 540, totalDefraudedCr: 5.6, riskLevel: 'CRITICAL' },
  { lat: 28.4595, lng: 77.0266, intensity: 0.88, district: 'Gurugram Cyber City', state: 'Haryana', incidentCount: 389, totalDefraudedCr: 6.1, riskLevel: 'HIGH' },
  { lat: 19.1136, lng: 72.8697, intensity: 0.85, district: 'Andheri & BKC', state: 'Maharashtra', incidentCount: 490, totalDefraudedCr: 9.4, riskLevel: 'CRITICAL' },
  { lat: 12.9352, lng: 77.6245, intensity: 0.82, district: 'Koramangala & Whitefield', state: 'Karnataka', incidentCount: 340, totalDefraudedCr: 5.2, riskLevel: 'HIGH' },
  { lat: 17.4399, lng: 78.3800, intensity: 0.79, district: 'Madhapur & HITEC City', state: 'Telangana', incidentCount: 295, totalDefraudedCr: 3.9, riskLevel: 'HIGH' },
  { lat: 22.5867, lng: 88.4170, intensity: 0.76, district: 'Salt Lake Sector V', state: 'West Bengal', incidentCount: 310, totalDefraudedCr: 3.4, riskLevel: 'HIGH' },
  { lat: 23.0338, lng: 72.5850, intensity: 0.72, district: 'Ahmedabad Central', state: 'Gujarat', incidentCount: 245, totalDefraudedCr: 2.8, riskLevel: 'MEDIUM' },
  { lat: 26.9124, lng: 75.7873, intensity: 0.68, district: 'Jaipur Cyber Cell', state: 'Rajasthan', incidentCount: 198, totalDefraudedCr: 2.1, riskLevel: 'MEDIUM' },
  { lat: 26.8467, lng: 80.9462, intensity: 0.64, district: 'Lucknow Gomti Nagar', state: 'Uttar Pradesh', incidentCount: 180, totalDefraudedCr: 1.9, riskLevel: 'MEDIUM' },
  { lat: 30.7333, lng: 76.7794, intensity: 0.58, district: 'Chandigarh Tri-city', state: 'Punjab', incidentCount: 140, totalDefraudedCr: 1.5, riskLevel: 'LOW' }
];

export const INITIAL_QRT_UNITS: QRTUnit[] = [
  { id: 'QRT-NCR-01', name: 'Noida Cyber Cell QRT Alpha', callSign: 'EAGLE-1', currentLat: 28.5700, currentLng: 77.3250, jurisdiction: 'Gautam Buddha Nagar', officerInCharge: 'Insp. R. K. Sharma', phone: '+91 98765 43210', status: 'PATROLLING' },
  { id: 'QRT-NCR-02', name: 'Gurugram Fast Response Unit', callSign: 'FALCON-4', currentLat: 28.4650, currentLng: 77.0450, jurisdiction: 'Gurugram East', officerInCharge: 'Sub-Insp. Vikrant Tyagi', phone: '+91 98112 34567', status: 'AVAILABLE' },
  { id: 'QRT-MEW-01', name: 'Mewat Inter-State Cyber Strike Unit', callSign: 'COBRA-9', currentLat: 27.9100, currentLng: 76.9600, jurisdiction: 'Nuh-Tauru Highway', officerInCharge: 'DSP Amit Ahlawat', phone: '+91 99988 77665', status: 'DISPATCHED' },
  { id: 'QRT-MUM-01', name: 'Mumbai Cyber Anti-Mule Squad', callSign: 'CHEETAH-2', currentLat: 19.0600, currentLng: 72.8400, jurisdiction: 'Bandra-Kurla Complex', officerInCharge: 'Sr. PI Sunil Kadam', phone: '+91 98200 11223', status: 'AVAILABLE' },
  { id: 'QRT-BLR-01', name: 'Bengaluru CEN Police Rapid Squad', callSign: 'PANTHER-7', currentLat: 12.9800, currentLng: 77.6000, jurisdiction: 'MG Road / Indiranagar', officerInCharge: 'Insp. Deepa Nambiar', phone: '+91 94480 33445', status: 'PATROLLING' },
  { id: 'QRT-JAM-01', name: 'Jamtara Special Cyber Taskforce', callSign: 'HAWK-3', currentLat: 23.9500, currentLng: 86.8100, jurisdiction: 'Jamtara Town & Karmatanr', officerInCharge: 'Insp. Binod Murmu', phone: '+91 97711 22334', status: 'ON_SCENE' }
];

export const INITIAL_INCIDENTS: CyberIncident[] = [
  {
    id: 'NCRP-2025-IND-89421',
    cfcfrmsTicketId: '1930-IN-98124',
    timestamp: 'Just now (12 mins ago)',
    crimeCategory: 'Digital Arrest / Fake Police',
    amountDefrauded: 1450000,
    amountFrozen: 0,
    riskSeverity: 'CRITICAL',
    riskScore: 96,
    victim: {
      name: 'Dr. Meenakshi Sunderam',
      phone: '+91 98201 44521',
      city: 'Pune',
      state: 'Maharashtra',
      lat: 18.5204,
      lng: 73.8567,
      bank: 'HDFC Bank (Shivaji Nagar Br)'
    },
    beneficiaryMule: {
      name: 'Rameshwar Lal Meena',
      accountNumber: '92102004581124',
      ifsc: 'SBIN0004128',
      bank: 'State Bank of India',
      upiId: 'rameshwar.mule@oksbi',
      status: 'ACTIVE',
      muleRingLocation: 'Noida Sector 18 Commercial Hub'
    },
    predictedTargetLocation: {
      lat: 28.5708,
      lng: 77.3261,
      city: 'Noida',
      state: 'Uttar Pradesh',
      district: 'Gautam Buddha Nagar',
      landmark: 'Sector 18 Metro & ATM Row'
    },
    predictedAtmCluster: {
      id: 'ATM-NOIDA-18',
      name: 'SBI & Axis Bank e-Lobby, Sector 18 Market',
      bank: 'SBI / Axis / ICICI Multi-ATM',
      address: 'Pocket B, Sector 18 Commercial Complex, Noida 201301',
      lat: 28.5708,
      lng: 77.3261,
      city: 'Noida',
      state: 'Uttar Pradesh',
      district: 'Gautam Buddha Nagar',
      predictedCashoutProbability: 94,
      estimatedMinutesToWithdrawal: 16,
      surroundingMuleActivityCount: 7,
      recommendedQRTUnit: 'Noida Cyber Cell QRT Alpha (EAGLE-1)',
      qrtDistanceKm: 1.4
    },
    fundTrail: [
      { layer: 0, entityName: 'Dr. Meenakshi (Victim)', accountOrRef: 'XX7842', bank: 'HDFC Bank', ifsc: 'HDFC0000120', amount: 1450000, status: 'TRANSFERRED', timestamp: '14:22:10', city: 'Pune' },
      { layer: 1, entityName: 'Rameshwar Lal (Primary Mule)', accountOrRef: 'XX1124', bank: 'SBI', ifsc: 'SBIN0004128', amount: 1450000, status: 'TRANSFERRED', timestamp: '14:24:05', city: 'Noida' },
      { layer: 2, entityName: 'FastPay Aggregator Sub-wallet 1', accountOrRef: 'XX9931', bank: 'Airtel Payments Bank', ifsc: 'AIRP0000001', amount: 500000, status: 'UNDER_ATM_SWEEP', timestamp: '14:26:40', city: 'Noida' },
      { layer: 2, entityName: 'FastPay Aggregator Sub-wallet 2', accountOrRef: 'XX4188', bank: 'Kotak Bank', ifsc: 'KKBK0000182', amount: 500000, status: 'UNDER_ATM_SWEEP', timestamp: '14:27:12', city: 'Noida' },
      { layer: 3, entityName: 'Predicted ATM Cash Withdrawal Sweep', accountOrRef: 'CARD-SWIPE-QUEUE', bank: 'SBI Sector 18 ATM', ifsc: 'SBIN0004128', amount: 450000, status: 'UNDER_ATM_SWEEP', timestamp: 'Expected 14:45', city: 'Noida' }
    ],
    status: 'HOTSPOT_ALERTED',
    timeElapsedMinutes: 12,
    aiSyndicateProfile: 'International Video Arrest Syndicate (Cross-Border Proxy VoIP & Domestic Noida Mule Grid)'
  },
  {
    id: 'NCRP-2025-IND-89422',
    cfcfrmsTicketId: '1930-IN-98125',
    timestamp: '18 mins ago',
    crimeCategory: 'Investment / Part-Time Job Scam',
    amountDefrauded: 680000,
    amountFrozen: 350000,
    riskSeverity: 'CRITICAL',
    riskScore: 91,
    victim: {
      name: 'Vikramaditya Roy',
      phone: '+91 98310 99881',
      city: 'Kolkata',
      state: 'West Bengal',
      lat: 22.5726,
      lng: 88.3639,
      bank: 'Axis Bank (Salt Lake Br)'
    },
    beneficiaryMule: {
      name: 'Mohd. Imran Khan',
      accountNumber: '50100492194812',
      ifsc: 'HDFC0001890',
      bank: 'HDFC Bank',
      upiId: 'imran.invest@okhdfc',
      status: 'LIEN_PLACED',
      muleRingLocation: 'Bharatpur-Tauru Border Junction'
    },
    predictedTargetLocation: {
      lat: 27.9150,
      lng: 76.9550,
      city: 'Nuh',
      state: 'Haryana',
      district: 'Nuh (Mewat)',
      landmark: 'Tauru Chowk PNB ATM Kiosk'
    },
    predictedAtmCluster: {
      id: 'ATM-NUH-01',
      name: 'PNB & SBI ATM Hub, Tauru Chowk',
      bank: 'PNB / SBI',
      address: 'Near Old Bus Stand, Tauru, Nuh 122105',
      lat: 27.9150,
      lng: 76.9550,
      city: 'Nuh',
      state: 'Haryana',
      district: 'Nuh (Mewat)',
      predictedCashoutProbability: 88,
      estimatedMinutesToWithdrawal: 21,
      surroundingMuleActivityCount: 14,
      recommendedQRTUnit: 'Mewat Inter-State Cyber Strike Unit (COBRA-9)',
      qrtDistanceKm: 2.8
    },
    fundTrail: [
      { layer: 0, entityName: 'Vikramaditya (Victim)', accountOrRef: 'XX3910', bank: 'Axis Bank', ifsc: 'UTIB0000084', amount: 680000, status: 'TRANSFERRED', timestamp: '14:10:00', city: 'Kolkata' },
      { layer: 1, entityName: 'Mohd Imran (Layer 1)', accountOrRef: 'XX4812', bank: 'HDFC Bank', ifsc: 'HDFC0001890', amount: 680000, status: 'FROZEN', timestamp: '14:14:15', city: 'Nuh' },
      { layer: 2, entityName: 'AEPS Micro-ATM Pool', accountOrRef: 'XX7012', bank: 'Paytm PB', ifsc: 'PYTM0123456', amount: 330000, status: 'UNDER_ATM_SWEEP', timestamp: '14:18:22', city: 'Bharatpur' }
    ],
    status: 'FROZEN',
    timeElapsedMinutes: 18,
    aiSyndicateProfile: 'Telegram VIP Trading Scam Network (Mewat Micro-ATM Extraction Group)'
  },
  {
    id: 'NCRP-2025-IND-89423',
    cfcfrmsTicketId: '1930-IN-98126',
    timestamp: '25 mins ago',
    crimeCategory: 'Aadhaar AEPS / Biometric Cloning',
    amountDefrauded: 185000,
    amountFrozen: 185000,
    riskSeverity: 'HIGH',
    riskScore: 84,
    victim: {
      name: 'Shankar Lal Yadav',
      phone: '+91 94500 12890',
      city: 'Varanasi',
      state: 'Uttar Pradesh',
      lat: 25.3176,
      lng: 82.9739,
      bank: 'Bank of Baroda'
    },
    beneficiaryMule: {
      name: 'Santosh Rawani',
      accountNumber: '312890041289',
      ifsc: 'PUNB0124800',
      bank: 'Punjab National Bank',
      upiId: 'santosh.aeps@okpnb',
      status: 'FROZEN_1930',
      muleRingLocation: 'Karmatanr, Jamtara'
    },
    predictedTargetLocation: {
      lat: 23.9628,
      lng: 86.8016,
      city: 'Jamtara',
      state: 'Jharkhand',
      district: 'Jamtara',
      landmark: 'Karmatanr CSP & SBI CSP Center'
    },
    predictedAtmCluster: {
      id: 'ATM-JAM-03',
      name: 'SBI Kiosk & Indicash ATM, Karmatanr',
      bank: 'Indicash / SBI',
      address: 'Main Road, Karmatanr, Jamtara 815352',
      lat: 23.9628,
      lng: 86.8016,
      city: 'Jamtara',
      state: 'Jharkhand',
      district: 'Jamtara',
      predictedCashoutProbability: 81,
      estimatedMinutesToWithdrawal: 8,
      surroundingMuleActivityCount: 11,
      recommendedQRTUnit: 'Jamtara Special Cyber Taskforce (HAWK-3)',
      qrtDistanceKm: 0.9
    },
    fundTrail: [
      { layer: 0, entityName: 'Shankar Lal (Victim)', accountOrRef: 'XX9941', bank: 'Bank of Baroda', ifsc: 'BARB0VARANA', amount: 185000, status: 'TRANSFERRED', timestamp: '14:02:11', city: 'Varanasi' },
      { layer: 1, entityName: 'Santosh Rawani (CSP Mule)', accountOrRef: 'XX4128', bank: 'PNB', ifsc: 'PUNB0124800', amount: 185000, status: 'FROZEN', timestamp: '14:05:40', city: 'Jamtara' }
    ],
    status: 'FROZEN',
    timeElapsedMinutes: 25,
    aiSyndicateProfile: 'Land Registry Silicon Biometric Clone Ring (Jamtara/Deoghar Grid)'
  },
  {
    id: 'NCRP-2025-IND-89424',
    cfcfrmsTicketId: '1930-IN-98127',
    timestamp: '32 mins ago',
    crimeCategory: 'UPI Phishing / QR Scam',
    amountDefrauded: 95000,
    amountFrozen: 0,
    riskSeverity: 'MEDIUM',
    riskScore: 72,
    victim: {
      name: 'Ananya Deshmukh',
      phone: '+91 98450 77112',
      city: 'Bengaluru',
      state: 'Karnataka',
      lat: 12.9716,
      lng: 77.5946,
      bank: 'ICICI Bank (Indiranagar)'
    },
    beneficiaryMule: {
      name: 'Kallu Ram Saini',
      accountNumber: '61029384756',
      ifsc: 'SBIN0031024',
      bank: 'State Bank of India',
      upiId: 'olxpay.verify@paytm',
      status: 'ACTIVE',
      muleRingLocation: 'Bharatpur City Center'
    },
    predictedTargetLocation: {
      lat: 27.2173,
      lng: 77.4895,
      city: 'Bharatpur',
      state: 'Rajasthan',
      district: 'Bharatpur',
      landmark: 'Kumher Gate ATM Cluster'
    },
    predictedAtmCluster: {
      id: 'ATM-BHR-02',
      name: 'Bank of Baroda & ICICI ATM, Kumher Gate',
      bank: 'Bank of Baroda',
      address: 'Kumher Gate Chowk, Bharatpur 321001',
      lat: 27.2173,
      lng: 77.4895,
      city: 'Bharatpur',
      state: 'Rajasthan',
      district: 'Bharatpur',
      predictedCashoutProbability: 77,
      estimatedMinutesToWithdrawal: 14,
      surroundingMuleActivityCount: 9,
      recommendedQRTUnit: 'Mewat Inter-State Cyber Strike Unit (COBRA-9)',
      qrtDistanceKm: 18.2
    },
    fundTrail: [
      { layer: 0, entityName: 'Ananya (Victim)', accountOrRef: 'XX1190', bank: 'ICICI Bank', ifsc: 'ICIC0000047', amount: 95000, status: 'TRANSFERRED', timestamp: '13:55:00', city: 'Bengaluru' },
      { layer: 1, entityName: 'Kallu Ram (Mule)', accountOrRef: 'XX4756', bank: 'SBI', ifsc: 'SBIN0031024', amount: 95000, status: 'UNDER_ATM_SWEEP', timestamp: '13:58:30', city: 'Bharatpur' }
    ],
    status: 'HOTSPOT_ALERTED',
    timeElapsedMinutes: 32,
    aiSyndicateProfile: 'Classifieds / OLX Advance QR Impersonation Syndicate'
  },
  {
    id: 'NCRP-2025-IND-89425',
    cfcfrmsTicketId: '1930-IN-98128',
    timestamp: '45 mins ago',
    crimeCategory: 'Illegal Loan App Extortion',
    amountDefrauded: 320000,
    amountFrozen: 120000,
    riskSeverity: 'HIGH',
    riskScore: 86,
    victim: {
      name: 'Kishore Goud',
      phone: '+91 99890 55432',
      city: 'Hyderabad',
      state: 'Telangana',
      lat: 17.3850,
      lng: 78.4867,
      bank: 'Kotak Mahindra Bank'
    },
    beneficiaryMule: {
      name: 'Sunil Chettri (Corporate Mule Escrow)',
      accountNumber: '448102938190',
      ifsc: 'YESB0000210',
      bank: 'Yes Bank',
      upiId: 'quikrupee.collection@yesbank',
      status: 'LIEN_PLACED',
      muleRingLocation: 'Gurugram Udyog Vihar'
    },
    predictedTargetLocation: {
      lat: 28.4986,
      lng: 77.0878,
      city: 'Gurugram',
      state: 'Haryana',
      district: 'Gurugram',
      landmark: 'Cyber Park Phase 4'
    },
    predictedAtmCluster: {
      id: 'ATM-GGN-05',
      name: 'HDFC & Kotak Cash Deposit/Withdrawal Hub, Cyber City',
      bank: 'HDFC / Kotak',
      address: 'DLF Phase 2, DLF Cyber City, Gurugram 122002',
      lat: 28.4986,
      lng: 77.0878,
      city: 'Gurugram',
      state: 'Haryana',
      district: 'Gurugram',
      predictedCashoutProbability: 85,
      estimatedMinutesToWithdrawal: 25,
      surroundingMuleActivityCount: 8,
      recommendedQRTUnit: 'Gurugram Fast Response Unit (FALCON-4)',
      qrtDistanceKm: 3.1
    },
    fundTrail: [
      { layer: 0, entityName: 'Kishore (Victim)', accountOrRef: 'XX5543', bank: 'Kotak Bank', ifsc: 'KKBK0000551', amount: 320000, status: 'TRANSFERRED', timestamp: '13:40:10', city: 'Hyderabad' },
      { layer: 1, entityName: 'Sunil Chettri (Fake NBFC)', accountOrRef: 'XX8190', bank: 'Yes Bank', ifsc: 'YESB0000210', amount: 320000, status: 'LIEN_PLACED', timestamp: '13:43:00', city: 'Gurugram' },
      { layer: 2, entityName: 'Overseas Crypto Gateway Pool', accountOrRef: 'USDT-TRC20-0x89a', bank: 'Fintech Escrow', ifsc: 'FINTECH01', amount: 200000, status: 'TRANSFERRED', timestamp: '13:47:19', city: 'Gurugram' }
    ],
    status: 'QRT_DISPATCHED',
    timeElapsedMinutes: 45,
    aiSyndicateProfile: 'Illegal Instant Loan & Contact Extortion Ring (Delhi-NCR Shell Ops)'
  }
];

export const HOURLY_FRAUD_SPIKE_DATA = [
  { hour: '00:00', normalBaseline: 180, liveComplaints: 195, amountCr: 0.8, anomalyThreshold: 320 },
  { hour: '02:00', normalBaseline: 120, liveComplaints: 130, amountCr: 0.5, anomalyThreshold: 280 },
  { hour: '04:00', normalBaseline: 90, liveComplaints: 110, amountCr: 0.4, anomalyThreshold: 220 },
  { hour: '06:00', normalBaseline: 140, liveComplaints: 165, amountCr: 0.7, anomalyThreshold: 290 },
  { hour: '08:00', normalBaseline: 320, liveComplaints: 390, amountCr: 1.6, anomalyThreshold: 550 },
  { hour: '10:00', normalBaseline: 650, liveComplaints: 820, amountCr: 3.4, anomalyThreshold: 900 },
  { hour: '11:00', normalBaseline: 780, liveComplaints: 940, amountCr: 4.1, anomalyThreshold: 1050 },
  { hour: '12:00', normalBaseline: 820, liveComplaints: 1150, amountCr: 5.9, anomalyThreshold: 1100, isSpike: true },
  { hour: '13:00', normalBaseline: 790, liveComplaints: 1280, amountCr: 6.7, anomalyThreshold: 1100, isSpike: true },
  { hour: '14:00 (Live)', normalBaseline: 840, liveComplaints: 1420, amountCr: 7.8, anomalyThreshold: 1150, isSpike: true },
  { hour: '15:00 (Est)', normalBaseline: 810, liveComplaints: 1290, amountCr: 6.2, anomalyThreshold: 1120 },
  { hour: '16:00 (Est)', normalBaseline: 760, liveComplaints: 1080, amountCr: 4.9, anomalyThreshold: 1050 },
  { hour: '18:00 (Est)', normalBaseline: 710, liveComplaints: 890, amountCr: 3.8, anomalyThreshold: 980 },
  { hour: '20:00 (Est)', normalBaseline: 580, liveComplaints: 710, amountCr: 2.9, anomalyThreshold: 820 },
  { hour: '22:00 (Est)', normalBaseline: 340, liveComplaints: 410, amountCr: 1.7, anomalyThreshold: 580 }
];

export const CRIME_DISTRIBUTION_DATA = [
  { name: 'UPI / QR Phishing', complaints: 2840, totalAmountCr: 14.2, recoveryRate: 64, color: '#3b82f6' },
  { name: 'Digital Arrest / Impersonation', complaints: 1420, totalAmountCr: 28.6, recoveryRate: 48, color: '#ef4444' },
  { name: 'Investment / Telegram Tasks', complaints: 1890, totalAmountCr: 22.4, recoveryRate: 52, color: '#f59e0b' },
  { name: 'Aadhaar AEPS Cloning', complaints: 880, totalAmountCr: 6.8, recoveryRate: 72, color: '#10b981' },
  { name: 'SIM Swap / Banking Malware', complaints: 590, totalAmountCr: 5.1, recoveryRate: 61, color: '#8b5cf6' },
  { name: 'Loan App / Extortion', complaints: 480, totalAmountCr: 3.9, recoveryRate: 39, color: '#ec4899' }
];

export const INTER_AGENCY_SLA_METRICS = {
  dailyComplaintsCount: 8142,
  complaintsIncreasePercent: '+28.4%',
  totalDefraudedTodayCr: 81.0,
  totalFrozenTodayCr: 47.8,
  savedFundPercentage: 59.0,
  averageFreezeLatencyMinutes: 14.8,
  targetSlaMinutes: 30.0,
  activeQrtDispatches: 38,
  atmsUnderGeofenceLockdown: 142,
  crossAgencyAlertsShared: 1294
};

// Generator for new incoming live incidents
export function generateLiveIncident(): CyberIncident {
  const cities = [
    { city: 'Noida', state: 'Uttar Pradesh', district: 'Gautam Buddha Nagar', lat: 28.5700 + (Math.random() - 0.5) * 0.08, lng: 77.3300 + (Math.random() - 0.5) * 0.08 },
    { city: 'Nuh', state: 'Haryana', district: 'Nuh (Mewat)', lat: 27.9000 + (Math.random() - 0.5) * 0.08, lng: 76.9500 + (Math.random() - 0.5) * 0.08 },
    { city: 'Jamtara', state: 'Jharkhand', district: 'Jamtara', lat: 23.9600 + (Math.random() - 0.5) * 0.08, lng: 86.8000 + (Math.random() - 0.5) * 0.08 },
    { city: 'Gurugram', state: 'Haryana', district: 'Gurugram', lat: 28.4600 + (Math.random() - 0.5) * 0.08, lng: 77.0300 + (Math.random() - 0.5) * 0.08 },
    { city: 'Mumbai', state: 'Maharashtra', district: 'Mumbai Suburban', lat: 19.0800 + (Math.random() - 0.5) * 0.08, lng: 72.8800 + (Math.random() - 0.5) * 0.08 },
    { city: 'Bengaluru', state: 'Karnataka', district: 'Bengaluru Urban', lat: 12.9700 + (Math.random() - 0.5) * 0.08, lng: 77.5900 + (Math.random() - 0.5) * 0.08 }
  ];

  const victimCities = [
    { city: 'Delhi', state: 'Delhi-NCR', lat: 28.6139, lng: 77.2090, bank: 'State Bank of India' },
    { city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, bank: 'HDFC Bank' },
    { city: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873, bank: 'ICICI Bank' },
    { city: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714, bank: 'Bank of Baroda' },
    { city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, bank: 'Punjab National Bank' },
    { city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, bank: 'Axis Bank' }
  ];

  const target = cities[Math.floor(Math.random() * cities.length)];
  const victim = victimCities[Math.floor(Math.random() * victimCities.length)];
  const category = CRIME_CATEGORIES[Math.floor(Math.random() * CRIME_CATEGORIES.length)];
  const randomAmount = Math.floor(Math.random() * 850000) + 45000;
  const idNum = Math.floor(Math.random() * 90000) + 10000;
  const ticketNum = Math.floor(Math.random() * 90000) + 10000;

  const banks = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'PNB', 'Kotak Mahindra', 'Paytm PB', 'Airtel PB'];
  const beneficiaryBank = banks[Math.floor(Math.random() * banks.length)];

  const severities: RiskSeverity[] = randomAmount > 500000 ? ['CRITICAL', 'HIGH'] : ['HIGH', 'MEDIUM'];
  const riskSeverity = severities[Math.floor(Math.random() * severities.length)];
  const riskScore = Math.floor(Math.random() * 25) + 75;

  return {
    id: `NCRP-2025-IND-${idNum}`,
    cfcfrmsTicketId: `1930-IN-${ticketNum}`,
    timestamp: 'Just now (live ingest)',
    crimeCategory: category,
    amountDefrauded: randomAmount,
    amountFrozen: 0,
    riskSeverity,
    riskScore,
    victim: {
      name: `Citizen #${Math.floor(Math.random() * 900) + 100}`,
      phone: `+91 9${Math.floor(Math.random() * 899999999 + 100000000)}`,
      city: victim.city,
      state: victim.state,
      lat: victim.lat,
      lng: victim.lng,
      bank: victim.bank
    },
    beneficiaryMule: {
      name: `Beneficiary Mule (Layer 1)`,
      accountNumber: `${Math.floor(Math.random() * 899999999999 + 100000000000)}`,
      ifsc: `${beneficiaryBank.substring(0, 4).toUpperCase()}000${Math.floor(Math.random() * 9000 + 1000)}`,
      bank: beneficiaryBank,
      upiId: `mule.${idNum}@okaxis`,
      status: 'ACTIVE',
      muleRingLocation: `${target.city} ${target.district}`
    },
    predictedTargetLocation: {
      lat: target.lat,
      lng: target.lng,
      city: target.city,
      state: target.state,
      district: target.district,
      landmark: `Commercial High Velocity ATM Row (${target.city})`
    },
    predictedAtmCluster: {
      id: `ATM-${target.city.toUpperCase()}-${Math.floor(Math.random() * 90 + 10)}`,
      name: `${beneficiaryBank} / SBI ATM Multi-Kiosk Hub`,
      bank: beneficiaryBank,
      address: `Market Center, ${target.district}, ${target.state}`,
      lat: target.lat,
      lng: target.lng,
      city: target.city,
      state: target.state,
      district: target.district,
      predictedCashoutProbability: Math.floor(Math.random() * 20) + 80,
      estimatedMinutesToWithdrawal: Math.floor(Math.random() * 25) + 5,
      surroundingMuleActivityCount: Math.floor(Math.random() * 10) + 4,
      recommendedQRTUnit: 'Nearest District Cyber QRT Unit',
      qrtDistanceKm: Number((Math.random() * 3 + 0.8).toFixed(1))
    },
    fundTrail: [
      { layer: 0, entityName: 'Victim Account', accountOrRef: 'XX9921', bank: victim.bank, ifsc: 'VICTIMIFSC', amount: randomAmount, status: 'TRANSFERRED', timestamp: new Date().toLocaleTimeString(), city: victim.city },
      { layer: 1, entityName: 'Suspect Layer 1 Beneficiary', accountOrRef: 'XX8192', bank: beneficiaryBank, ifsc: 'BENIFSC01', amount: randomAmount, status: 'TRANSFERRED', timestamp: new Date().toLocaleTimeString(), city: target.city },
      { layer: 2, entityName: 'Predicted Splitter Wallet', accountOrRef: 'XX3312', bank: 'Payment Switch', ifsc: 'SWITCH01', amount: Math.floor(randomAmount * 0.5), status: 'UNDER_ATM_SWEEP', timestamp: new Date().toLocaleTimeString(), city: target.city }
    ],
    status: 'HOTSPOT_ALERTED',
    timeElapsedMinutes: Math.floor(Math.random() * 10) + 2,
    aiSyndicateProfile: `Real-time Ingested ${category} Pattern`,
    isSimulatedLive: true
  };
}
