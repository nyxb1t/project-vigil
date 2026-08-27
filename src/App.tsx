import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CyberIncident,
  HeatmapGeoPoint,
  QRTUnit,
  TenantRole,
  FilterState,
} from './types';
import {
  INITIAL_INCIDENTS,
  INITIAL_HEATMAP_POINTS,
  INITIAL_QRT_UNITS,
  generateLiveIncident,
  INTER_AGENCY_SLA_METRICS,
} from './data/mockData';
import { HeaderNavbar } from './components/HeaderNavbar';
import { FiltersBar } from './components/FiltersBar';
import { GISHeatmapMap } from './components/GISHeatmapMap';
import { RealtimeAlertsSidebar } from './components/RealtimeAlertsSidebar';
import { PredictiveAnalyticsWidget } from './components/PredictiveAnalyticsWidget';
import { LawEnforcementInterface } from './components/LawEnforcementInterface';
import { TrendAnalysisWidgets } from './components/TrendAnalysisWidgets';
import { IncidentLogsTable } from './components/IncidentLogsTable';
import { AIIntelligenceModal } from './components/AIIntelligenceModal';
import { JudicialDossierModal } from './components/JudicialDossierModal';
import { CheckCircle2, AlertOctagon, BellRing, Sparkles, Layers, Shield } from 'lucide-react';

export default function App() {
  // State
  const [incidents, setIncidents] = useState<CyberIncident[]>(INITIAL_INCIDENTS);
  const [heatmapPoints, setHeatmapPoints] = useState<HeatmapGeoPoint[]>(INITIAL_HEATMAP_POINTS);
  const [qrtUnits, setQrtUnits] = useState<QRTUnit[]>(INITIAL_QRT_UNITS);
  const [selectedIncident, setSelectedIncident] = useState<CyberIncident | null>(INITIAL_INCIDENTS[0]);
  const [currentRole, setCurrentRole] = useState<TenantRole>('I4C_CENTRAL_COMMAND');
  const [isStreamActive, setIsStreamActive] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Live Metrics
  const [dailyComplaints, setDailyComplaints] = useState<number>(INTER_AGENCY_SLA_METRICS.dailyComplaintsCount);
  const [totalDefraudedCr, setTotalDefraudedCr] = useState<number>(INTER_AGENCY_SLA_METRICS.totalDefraudedTodayCr);
  const [totalFrozenCr, setTotalFrozenCr] = useState<number>(INTER_AGENCY_SLA_METRICS.totalFrozenTodayCr);

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    timeWindow: 'LIVE',
    selectedState: 'ALL',
    selectedDistrict: 'ALL',
    selectedCrimeCategory: 'ALL',
    selectedSeverity: 'ALL',
    minAmount: 0,
    searchQuery: '',
    layerToggles: {
      heatDensity: true,
      atmHotspots: true,
      activeIncidents: true,
      fundVectors: true,
      qrtUnits: true,
      bankBranches: true,
    },
  });

  // Modal States
  const [isAIModalOpen, setIsAIModalOpen] = useState<boolean>(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState<boolean>(false);
  const [activeModalIncident, setActiveModalIncident] = useState<CyberIncident | null>(INITIAL_INCIDENTS[0]);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<{ title: string; desc: string; type: 'success' | 'alert' } | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (title: string, desc: string, type: 'success' | 'alert' = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage({ title, desc, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Play tactical sound beep
  const playAlertSound = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      // Audio context might be restricted before interaction
    }
  };

  // Real-time Stream Simulator (simulates 8000+ daily complaints ingestion)
  useEffect(() => {
    if (!isStreamActive) return;

    const interval = setInterval(() => {
      const newInc = generateLiveIncident();
      setIncidents((prev) => [newInc, ...prev.slice(0, 35)]);
      setDailyComplaints((prev) => prev + 1);
      setTotalDefraudedCr((prev) => prev + newInc.amountDefrauded / 10000000);

      // Decrement countdown timers for existing incidents
      setIncidents((prev) =>
        prev.map((inc) => {
          const newMin = Math.max(1, inc.predictedAtmCluster.estimatedMinutesToWithdrawal - 1);
          return {
            ...inc,
            predictedAtmCluster: {
              ...inc.predictedAtmCluster,
              estimatedMinutesToWithdrawal: newMin,
            },
          };
        })
      );

      if (newInc.riskSeverity === 'CRITICAL') {
        playAlertSound();
      }
    }, 9000);

    return () => clearInterval(interval);
  }, [isStreamActive, soundEnabled]);

  // Handlers for Operational Actions
  const handleFreezeAccount = (incident: CyberIncident) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === incident.id) {
          const frozenAmt = inc.amountDefrauded;
          return {
            ...inc,
            amountFrozen: frozenAmt,
            beneficiaryMule: {
              ...inc.beneficiaryMule,
              status: 'FROZEN_1930',
            },
            fundTrail: inc.fundTrail.map((n) =>
              n.layer >= 1 ? { ...n, status: 'FROZEN' } : n
            ),
            status: 'FROZEN',
          };
        }
        return inc;
      })
    );

    setTotalFrozenCr((prev) => prev + incident.amountDefrauded / 10000000);
    showToast(
      '⚡ 1930 Account Debit Freeze Executed',
      `Lien placed on ${incident.beneficiaryMule.bank} IFSC ${incident.beneficiaryMule.ifsc} (₹${incident.amountDefrauded.toLocaleString('en-IN')})`,
      'success'
    );
  };

  const handleDispatchQRT = (incident: CyberIncident, qrt: QRTUnit) => {
    setQrtUnits((prev) =>
      prev.map((u) => {
        if (u.id === qrt.id) {
          return {
            ...u,
            status: 'DISPATCHED',
            assignedIncidentId: incident.id,
          };
        }
        return u;
      })
    );

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incident.id ? { ...inc, status: 'QRT_DISPATCHED' } : inc
      )
    );

    showToast(
      '🚔 Cyber QRT Intercept Dispatched',
      `${qrt.name} (${qrt.callSign}) en route to ${incident.predictedAtmCluster.name}`,
      'alert'
    );
  };

  const handleOpenAIAnalysis = (incident: CyberIncident) => {
    setActiveModalIncident(incident);
    setIsAIModalOpen(true);
  };

  const handleOpenJudicialDossier = (incident: CyberIncident) => {
    setActiveModalIncident(incident);
    setIsDossierModalOpen(true);
  };

  // Filtered Incidents Computation
  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      // Search
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const matchId = inc.id.toLowerCase().includes(q);
        const matchTicket = inc.cfcfrmsTicketId.toLowerCase().includes(q);
        const matchVictim = inc.victim.name.toLowerCase().includes(q) || inc.victim.city.toLowerCase().includes(q);
        const matchBank = inc.beneficiaryMule.bank.toLowerCase().includes(q) || inc.beneficiaryMule.ifsc.toLowerCase().includes(q);
        const matchAtm = inc.predictedAtmCluster.name.toLowerCase().includes(q) || inc.predictedAtmCluster.city.toLowerCase().includes(q);
        const matchCat = inc.crimeCategory.toLowerCase().includes(q);
        if (!matchId && !matchTicket && !matchVictim && !matchBank && !matchAtm && !matchCat) {
          return false;
        }
      }

      // State
      if (filters.selectedState !== 'ALL') {
        const matchState =
          inc.predictedTargetLocation.state.toLowerCase().includes(filters.selectedState.toLowerCase()) ||
          inc.victim.state.toLowerCase().includes(filters.selectedState.toLowerCase());
        if (!matchState) return false;
      }

      // Category
      if (filters.selectedCrimeCategory !== 'ALL' && inc.crimeCategory !== filters.selectedCrimeCategory) {
        return false;
      }

      // Severity
      if (filters.selectedSeverity !== 'ALL' && inc.riskSeverity !== filters.selectedSeverity) {
        return false;
      }

      return true;
    });
  }, [incidents, filters]);

  const savedFundPercentage = Number(((totalFrozenCr / totalDefraudedCr) * 100).toFixed(1));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top National Header with Live Tickers & RBAC Switcher */}
      <HeaderNavbar
        currentRole={currentRole}
        onChangeRole={setCurrentRole}
        isStreamActive={isStreamActive}
        onToggleStream={() => setIsStreamActive((prev) => !prev)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        dailyComplaintsCount={dailyComplaints}
        totalDefraudedTodayCr={totalDefraudedCr}
        totalFrozenTodayCr={totalFrozenCr}
        savedFundPercentage={savedFundPercentage}
        avgFreezeMinutes={INTER_AGENCY_SLA_METRICS.averageFreezeLatencyMinutes}
        onOpenNewDossier={() => selectedIncident && handleOpenJudicialDossier(selectedIncident)}
      />

      {/* Main Dashboard Body */}
      <main className="flex-1 px-4 py-4 max-w-[1780px] w-full mx-auto space-y-4">
        {/* Global Multi-layer Filter Bar */}
        <FiltersBar
          filters={filters}
          onChangeFilters={setFilters}
          onResetFilters={() =>
            setFilters({
              timeWindow: 'LIVE',
              selectedState: 'ALL',
              selectedDistrict: 'ALL',
              selectedCrimeCategory: 'ALL',
              selectedSeverity: 'ALL',
              minAmount: 0,
              searchQuery: '',
              layerToggles: {
                heatDensity: true,
                atmHotspots: true,
                activeIncidents: true,
                fundVectors: true,
                qrtUnits: true,
                bankBranches: true,
              },
            })
          }
          totalFilteredCount={filteredIncidents.length}
        />

        {/* Section 1: GIS Heatmap Dashboard & Live Cashout Radar (Top Half) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Main Leaflet GIS Heatmap Map (8 Cols) */}
          <div className="lg:col-span-8 min-h-[540px] flex flex-col">
            <GISHeatmapMap
              incidents={filteredIncidents}
              heatmapPoints={heatmapPoints}
              qrtUnits={qrtUnits}
              filters={filters}
              onSelectIncident={setSelectedIncident}
              onFreezeAccount={handleFreezeAccount}
              onDispatchQRT={handleDispatchQRT}
              onAnalyzeAI={handleOpenAIAnalysis}
              selectedIncident={selectedIncident}
            />
          </div>

          {/* Live Cashout Threat Radar Sidebar (4 Cols) */}
          <div className="lg:col-span-4 min-h-[540px] flex flex-col">
            <RealtimeAlertsSidebar
              incidents={filteredIncidents}
              onSelectIncident={setSelectedIncident}
              onFreezeAccount={handleFreezeAccount}
              onDispatchQRT={handleDispatchQRT}
              onAnalyzeAI={handleOpenAIAnalysis}
              selectedIncident={selectedIncident}
              qrtUnits={qrtUnits}
            />
          </div>
        </div>

        {/* Section 2: Predictive Analytics Engine & Multi-Tier Fund Trail */}
        {selectedIncident && (
          <PredictiveAnalyticsWidget
            incident={selectedIncident}
            onFreezeAccount={handleFreezeAccount}
            onDispatchQRT={handleDispatchQRT}
            onAnalyzeAI={handleOpenAIAnalysis}
            qrtUnits={qrtUnits}
          />
        )}

        {/* Section 3: Law Enforcement & Bank Coordinated Interventions Workbench */}
        <LawEnforcementInterface
          currentRole={currentRole}
          selectedIncident={selectedIncident}
          qrtUnits={qrtUnits}
          onFreezeAccount={handleFreezeAccount}
          onDispatchQRT={handleDispatchQRT}
          onGenerateDossier={handleOpenJudicialDossier}
        />

        {/* Section 4: National Trend Analysis & Anomaly Detection Widgets */}
        <TrendAnalysisWidgets />

        {/* Section 5: Filterable Historical Incident Logs & Evidence Vault */}
        <IncidentLogsTable
          incidents={filteredIncidents}
          onSelectIncident={setSelectedIncident}
          onFreezeAccount={handleFreezeAccount}
          onDispatchQRT={handleDispatchQRT}
          onAnalyzeAI={handleOpenAIAnalysis}
          onGenerateDossier={handleOpenJudicialDossier}
          selectedIncident={selectedIncident}
          qrtUnits={qrtUnits}
        />
      </main>

      {/* Modals */}
      <AIIntelligenceModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        incident={activeModalIncident}
        onGenerateDossier={handleOpenJudicialDossier}
      />

      <JudicialDossierModal
        isOpen={isDossierModalOpen}
        onClose={() => setIsDossierModalOpen(false)}
        incident={activeModalIncident}
      />

      {/* Floating Tactical Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-slate-700 shadow-2xl rounded-xl p-3.5 max-w-md flex items-start gap-3 animate-fade-in">
          <div className="p-1.5 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400">
            {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertOctagon className="w-5 h-5 text-amber-400" />}
          </div>
          <div className="flex-1 text-xs">
            <div className="font-bold text-slate-100">{toastMessage.title}</div>
            <div className="text-slate-300 mt-0.5">{toastMessage.desc}</div>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white text-xs px-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/90 py-4 px-6 text-center text-xs text-slate-400">
        <div className="max-w-[1780px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-300">
              National Cybercrime Reporting Portal (NCRP) • Indian Cyber Crime Coordination Centre (I4C)
            </span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            CFCFRMS 1930 Active • Statutory Compliance Sec 94 BNSS / 91 CrPC • Version 2.4.0-PROACTIVE
          </div>
        </div>
      </footer>
    </div>
  );
}
