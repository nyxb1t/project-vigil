import React from 'react';
import { FilterState, CrimeCategory, RiskSeverity } from '../types';
import { CRIME_CATEGORIES, INDIAN_STATES } from '../data/mockData';
import { Filter, Search, Clock, MapPin, AlertTriangle, Layers, SlidersHorizontal, RotateCcw } from 'lucide-react';

interface FiltersBarProps {
  filters: FilterState;
  onChangeFilters: (updater: (prev: FilterState) => FilterState) => void;
  onResetFilters: () => void;
  totalFilteredCount: number;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  filters,
  onChangeFilters,
  onResetFilters,
  totalFilteredCount,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg space-y-2.5">
      {/* Top Filter Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by NCRP ID, Mobile, Beneficiary IFSC, Account, ATM..."
            value={filters.searchQuery}
            onChange={(e) =>
              onChangeFilters((prev) => ({ ...prev, searchQuery: e.target.value }))
            }
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
          />
          {filters.searchQuery && (
            <button
              onClick={() => onChangeFilters((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Time Window Buttons */}
        <div className="flex items-center bg-slate-950 border border-slate-800 p-1 rounded-lg">
          <span className="text-[10px] text-slate-400 font-bold px-2 flex items-center gap-1">
            <Clock className="w-3 h-3 text-cyan-400" /> Window:
          </span>
          {(['LIVE', '1H', '6H', '24H', '7D', '30D'] as const).map((win) => (
            <button
              key={win}
              onClick={() => onChangeFilters((prev) => ({ ...prev, timeWindow: win }))}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition ${
                filters.timeWindow === win
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {win === 'LIVE' ? '🔴 Live' : win}
            </button>
          ))}
        </div>

        {/* State Selector */}
        <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={filters.selectedState}
            onChange={(e) =>
              onChangeFilters((prev) => ({ ...prev, selectedState: e.target.value }))
            }
            className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer"
          >
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st === 'All States & UTs' ? 'ALL' : st} className="bg-slate-900 text-slate-200">
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Crime Category Selector */}
        <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={filters.selectedCrimeCategory}
            onChange={(e) =>
              onChangeFilters((prev) => ({ ...prev, selectedCrimeCategory: e.target.value }))
            }
            className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer max-w-[180px] truncate"
          >
            <option value="ALL" className="bg-slate-900 text-slate-200">All Crime Categories</option>
            {CRIME_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-slate-900 text-slate-200">
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Severity Selector */}
        <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <select
            value={filters.selectedSeverity}
            onChange={(e) =>
              onChangeFilters((prev) => ({ ...prev, selectedSeverity: e.target.value }))
            }
            className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-slate-900 text-slate-200">All Severity</option>
            <option value="CRITICAL" className="bg-slate-900 text-red-400 font-bold">🔴 Critical Risk</option>
            <option value="HIGH" className="bg-slate-900 text-amber-400 font-bold">🟠 High Risk</option>
            <option value="MEDIUM" className="bg-slate-900 text-blue-400 font-bold">🔵 Medium Risk</option>
          </select>
        </div>

        {/* Reset */}
        <button
          onClick={onResetFilters}
          title="Reset Filters"
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg border border-slate-700 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Second Row: GIS Layer Toggles & Active Results Metric */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1 mr-1">
            <Layers className="w-3.5 h-3.5 text-cyan-400" /> GIS Layers:
          </span>

          <label className="flex items-center gap-1.5 bg-slate-950/80 px-2 py-1 rounded border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={filters.layerToggles.heatDensity}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  layerToggles: { ...prev.layerToggles, heatDensity: e.target.checked },
                }))
              }
              className="accent-red-500 rounded"
            />
            <span className="text-slate-300 font-medium">Risk Heatmap Density</span>
          </label>

          <label className="flex items-center gap-1.5 bg-slate-950/80 px-2 py-1 rounded border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={filters.layerToggles.atmHotspots}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  layerToggles: { ...prev.layerToggles, atmHotspots: e.target.checked },
                }))
              }
              className="accent-amber-500 rounded"
            />
            <span className="text-slate-300 font-medium">Predicted Cashout ATMs</span>
          </label>

          <label className="flex items-center gap-1.5 bg-slate-950/80 px-2 py-1 rounded border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={filters.layerToggles.fundVectors}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  layerToggles: { ...prev.layerToggles, fundVectors: e.target.checked },
                }))
              }
              className="accent-cyan-500 rounded"
            />
            <span className="text-slate-300 font-medium">Victim ➔ Mule Flow Vectors</span>
          </label>

          <label className="flex items-center gap-1.5 bg-slate-950/80 px-2 py-1 rounded border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={filters.layerToggles.qrtUnits}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  layerToggles: { ...prev.layerToggles, qrtUnits: e.target.checked },
                }))
              }
              className="accent-blue-500 rounded"
            />
            <span className="text-slate-300 font-medium">Police Cyber QRT Units</span>
          </label>
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-2">
          <span>Active Filtered Cases:</span>
          <span className="font-mono font-bold text-cyan-400 px-1.5 py-0.5 bg-cyan-950/80 border border-cyan-800 rounded">
            {totalFilteredCount} Incidents
          </span>
        </div>
      </div>
    </div>
  );
};
