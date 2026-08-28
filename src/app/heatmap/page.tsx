'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  CyberIncident,
  HeatmapGeoPoint,
  QRTUnit,
  TenantRole,
  FilterState,
} from '@/types';
import {
  INITIAL_INCIDENTS,
  INITIAL_HEATMAP_POINTS,
  INITIAL_QRT_UNITS,
  generateLiveIncident,
  INTER_AGENCY_SLA_METRICS,
} from '@/data/mockData';
import { FiltersBar } from '@/components/FiltersBar';
import { RealtimeAlertsSidebar } from '@/components/RealtimeAlertsSidebar';
import { PredictiveAnalyticsWidget } from '@/components/PredictiveAnalyticsWidget';
import { LawEnforcementInterface } from '@/components/LawEnforcementInterface';
import { AIIntelligenceModal } from '@/components/AIIntelligenceModal';
import { JudicialDossierModal } from '@/components/JudicialDossierModal';
import { useNotifications } from '@/context/NotificationContext';
import {
  Map,
  Shield,
  Activity,
  Layers,
  AlertOctagon,
  CheckCircle2,
  TrendingUp,
  FileCheck2,
} from 'lucide-react';

// Dynamic import for Leaflet GIS Map to avoid SSR window errors
const GISHeatmapMap = dynamic(
  () => import('@/components/GISHeatmapMap').then((mod) => mod.GISHeatmapMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full min-h-[500px] rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col items-center justify-center text-slate-400 font-mono text-xs gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
        <span>Initializing Pan-India GIS Heatmap Engine...</span>
      </div>
    ),
  }
);

export default function HeatmapPage() {
  const { addToast } = useNotifications();

  // State
  const [incidents, setIncidents] = useState<CyberIncident[]>(INITIAL_INCIDENTS);
  const [heatmapPoints, setHeatmapPoints] = useState<HeatmapGeoPoint[]>(INITIAL_HEATMAP_POINTS);
  const [qrtUnits, setQrtUnits] = useState<QRTUnit[]>(INITIAL_QRT_UNITS);
  const [selectedIncident, setSelectedIncident] = useState<CyberIncident | null>(INITIAL_INCIDENTS[0]);
  const [currentRole, setCurrentRole] = useState<TenantRole>('I4C_CENTRAL_COMMAND');
  const [isStreamActive, setIsStreamActive] = useState<boolean>(true);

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

  // Real-time Stream Simulator (updates countdowns and live feed)
  useEffect(() => {
    if (!isStreamActive) return;

    const interval = setInterval(() => {
      const newInc = generateLiveIncident();
      setIncidents((prev) => [newInc, ...prev.slice(0, 35)]);
      setDailyComplaints((prev) => prev + 1);
      setTotalDefraudedCr((prev) => prev + newInc.amountDefrauded / 10000000);

      // Decrement countdown timers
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
    }, 9000);

    return () => clearInterval(interval);
  }, [isStreamActive]);

  // Operational Handlers
  const handleFreezeAccount = (incident: CyberIncident) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === incident.id) {
          return {
            ...inc,
            amountFrozen: inc.amountDefrauded,
            beneficiaryMule: {
              ...inc.beneficiaryMule,
              status: 'FROZEN_1930',
            },
            status: 'FROZEN',
          };
        }
        return inc;
      })
    );

    setTotalFrozenCr((prev) => prev + incident.amountDefrauded / 10000000);
    addToast({
      title: '⚡ 1930 Account Debit Lien Placed',
      message: `Debit freeze executed on ${incident.beneficiaryMule.bank} IFSC ${incident.beneficiaryMule.ifsc} (₹${incident.amountDefrauded.toLocaleString('en-IN')})`,
      type: 'success',
    });
  };

  const handleDispatchQRT = (incident: CyberIncident, qrt: QRTUnit) => {
    setQrtUnits((prev) =>
      prev.map((u) => (u.id === qrt.id ? { ...u, status: 'DISPATCHED', assignedIncidentId: incident.id } : u))
    );
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incident.id ? { ...inc, status: 'QRT_DISPATCHED' } : inc))
    );
    addToast({
      title: '🚔 Cyber QRT Intercept Dispatched',
      message: `${qrt.name} en route to ${incident.predictedAtmCluster.name}`,
      type: 'warning',
    });
  };

  const handleOpenAIAnalysis = (incident: CyberIncident) => {
    setActiveModalIncident(incident);
    setIsAIModalOpen(true);
  };

  const handleOpenJudicialDossier = (incident: CyberIncident) => {
    setActiveModalIncident(incident);
    setIsDossierModalOpen(true);
  };

  // Filtered computation
  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const match =
          inc.id.toLowerCase().includes(q) ||
          inc.cfcfrmsTicketId.toLowerCase().includes(q) ||
          inc.victim.city.toLowerCase().includes(q) ||
          inc.beneficiaryMule.bank.toLowerCase().includes(q) ||
          inc.crimeCategory.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filters.selectedState !== 'ALL') {
        const matchState =
          inc.predictedTargetLocation.state.toLowerCase().includes(filters.selectedState.toLowerCase()) ||
          inc.victim.state.toLowerCase().includes(filters.selectedState.toLowerCase());
        if (!matchState) return false;
      }
      if (filters.selectedCrimeCategory !== 'ALL' && inc.crimeCategory !== filters.selectedCrimeCategory) {
        return false;
      }
      if (filters.selectedSeverity !== 'ALL' && inc.riskSeverity !== filters.selectedSeverity) {
        return false;
      }
      return true;
    });
  }, [incidents, filters]);

  const savedPercentage = Number(((totalFrozenCr / totalDefraudedCr) * 100).toFixed(1));

  return (
    <div className="max-w-[1780px] mx-auto px-4 sm:px-6 lg:px-8 py-5 w-full space-y-4">
      {/* Ticker & Status Bar */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Map className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-100 font-mono">
                Pan-India GIS Risk Heatmap & Cash-Out Radar
              </h1>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                ACTIVE RADAR
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Spatio-temporal risk modeling • Predictive cash-out density • CFCFRMS 1930 Integration
            </p>
          </div>
        </div>

        {/* Live Metrics Counters */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px]">TODAY'S DEFRAUDED</span>
            <span className="text-red-400 font-bold text-sm">₹{totalDefraudedCr.toFixed(2)} Cr</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px]">SAVED VIA LIEN</span>
            <span className="text-emerald-400 font-bold text-sm">₹{totalFrozenCr.toFixed(2)} Cr ({savedPercentage}%)</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px]">AVG FREEZE LATENCY</span>
            <span className="text-cyan-400 font-bold text-sm">11.4 min</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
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

      {/* Main Grid: GIS Map (8 cols) + Radar Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 min-h-[580px] flex flex-col">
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

        <div className="lg:col-span-4 min-h-[580px] flex flex-col">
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

      {/* Predictive Analytics & Mule Graph Breakdown */}
      {selectedIncident && (
        <PredictiveAnalyticsWidget
          incident={selectedIncident}
          onFreezeAccount={handleFreezeAccount}
          onDispatchQRT={handleDispatchQRT}
          onAnalyzeAI={handleOpenAIAnalysis}
          qrtUnits={qrtUnits}
        />
      )}

      {/* Law Enforcement Coordinated Workbench */}
      <LawEnforcementInterface
        currentRole={currentRole}
        selectedIncident={selectedIncident}
        qrtUnits={qrtUnits}
        onFreezeAccount={handleFreezeAccount}
        onDispatchQRT={handleDispatchQRT}
        onGenerateDossier={handleOpenJudicialDossier}
      />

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
    </div>
  );
}
