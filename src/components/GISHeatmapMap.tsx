import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CyberIncident, HeatmapGeoPoint, QRTUnit, FilterState } from '../types';
import { Shield, AlertTriangle, Radio, Navigation, Building2, MapPin, Zap, RefreshCw, ZoomIn, ZoomOut, Layers, Target, Clock, ArrowRight } from 'lucide-react';
import { MAJOR_HOTSPOT_REGIONS } from '../data/mockData';

interface GISHeatmapMapProps {
  incidents: CyberIncident[];
  heatmapPoints: HeatmapGeoPoint[];
  qrtUnits: QRTUnit[];
  filters: FilterState;
  onSelectIncident: (incident: CyberIncident) => void;
  onFreezeAccount: (incident: CyberIncident) => void;
  onDispatchQRT: (incident: CyberIncident, qrt: QRTUnit) => void;
  onAnalyzeAI: (incident: CyberIncident) => void;
  selectedIncident: CyberIncident | null;
}

export const GISHeatmapMap: React.FC<GISHeatmapMapProps> = ({
  incidents,
  heatmapPoints,
  qrtUnits,
  filters,
  onSelectIncident,
  onFreezeAccount,
  onDispatchQRT,
  onAnalyzeAI,
  selectedIncident,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const geofenceCircleRef = useRef<L.Circle | null>(null);

  const [activeTileLayer, setActiveTileLayer] = useState<'dark' | 'osm' | 'light'>('dark');
  const [geofenceRadiusKm, setGeofenceRadiusKm] = useState<number>(3);
  const [activeGeofenceCenter, setActiveGeofenceCenter] = useState<[number, number] | null>(null);
  const [geofenceAlertSent, setGeofenceAlertSent] = useState<boolean>(false);
  const [selectedRegionKey, setSelectedRegionKey] = useState<string>('Pan India');

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [22.9734, 78.6569],
        zoom: 5,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstanceRef.current = map;
      layerGroupRef.current = L.layerGroup().addTo(map);

      // Add click handler to place geofence if user clicks on map
      map.on('click', (e: L.LeafletMouseEvent) => {
        setActiveGeofenceCenter([e.latlng.lat, e.latlng.lng]);
        setGeofenceAlertSent(false);
      });
    }

    return () => {
      // Map cleanup on unmount handled gracefully
    };
  }, []);

  // Update Tile Layer
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Remove existing tile layers
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        mapInstanceRef.current?.removeLayer(layer);
      }
    });

    let url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    let attribution = '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://openstreetmap.org">OSM</a>';

    if (activeTileLayer === 'osm') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '&copy; OpenStreetMap contributors';
    } else if (activeTileLayer === 'light') {
      url = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
      attribution = '&copy; CARTO &copy; OSM';
    }

    L.tileLayer(url, {
      attribution,
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(mapInstanceRef.current);
  }, [activeTileLayer]);

  // Jump to selected region
  const handleJumpToRegion = (regionKey: string) => {
    setSelectedRegionKey(regionKey);
    const region = MAJOR_HOTSPOT_REGIONS[regionKey];
    if (region && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([region.lat, region.lng], region.zoom, {
        duration: 1.5,
      });
    }
  };

  // Center on selected incident when selected externally
  useEffect(() => {
    if (selectedIncident && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [selectedIncident.predictedTargetLocation.lat, selectedIncident.predictedTargetLocation.lng],
        13,
        { duration: 1.2 }
      );
    }
  }, [selectedIncident]);

  // Render Map Markers, Hotspot Layers, Vectors, and QRT units
  useEffect(() => {
    if (!mapInstanceRef.current || !layerGroupRef.current) return;

    layerGroupRef.current.clearLayers();

    // 1. Render Heatmap Risk Density Zones (Circles)
    if (filters.layerToggles.heatDensity) {
      heatmapPoints.forEach((point) => {
        const color = point.riskLevel === 'CRITICAL' ? '#ef4444' : point.riskLevel === 'HIGH' ? '#f59e0b' : '#3b82f6';
        const radius = point.riskLevel === 'CRITICAL' ? 45000 : point.riskLevel === 'HIGH' ? 32000 : 22000;

        const heatCircle = L.circle([point.lat, point.lng], {
          color: color,
          fillColor: color,
          fillOpacity: 0.18,
          weight: 1.5,
          radius: radius,
        });

        heatCircle.bindTooltip(`
          <div class="text-xs p-1">
            <div class="font-bold text-slate-100 flex items-center gap-1">
              <span class="w-2 h-2 rounded-full" style="background-color: ${color}"></span>
              ${point.district}
            </div>
            <div class="text-slate-300 text-[11px] mt-0.5">${point.state}</div>
            <div class="mt-1 flex justify-between gap-3 text-[10px] text-slate-400">
              <span>Incidents: <b class="text-slate-200">${point.incidentCount}</b></span>
              <span>Defrauded: <b class="text-amber-400">₹${point.totalDefraudedCr} Cr</b></span>
            </div>
          </div>
        `, { sticky: true, className: 'leaflet-custom-tooltip' });

        layerGroupRef.current?.addLayer(heatCircle);
      });
    }

    // 2. Render Incident Markers & Predicted ATM Hotspots
    incidents.forEach((incident) => {
      const isCritical = incident.riskSeverity === 'CRITICAL';
      const isHigh = incident.riskSeverity === 'HIGH';
      const isSelected = selectedIncident?.id === incident.id;

      // Filter check
      if (filters.selectedCrimeCategory !== 'ALL' && incident.crimeCategory !== filters.selectedCrimeCategory) return;
      if (filters.selectedSeverity !== 'ALL' && incident.riskSeverity !== filters.selectedSeverity) return;
      if (incident.amountDefrauded < filters.minAmount) return;

      // ATM Predicted Cashout Icon
      if (filters.layerToggles.atmHotspots) {
        const atmIconHtml = `
          <div class="relative flex items-center justify-center cursor-pointer group">
            <div class="absolute w-8 h-8 rounded-full ${isCritical ? 'bg-red-500/30 animate-radar' : 'bg-amber-500/30'}"></div>
            <div class="w-6 h-6 rounded-full flex items-center justify-center shadow-lg transition-transform transform group-hover:scale-125 ${
              isSelected ? 'ring-4 ring-cyan-400 scale-125' : ''
            } ${isCritical ? 'bg-red-600 text-white' : isHigh ? 'bg-amber-500 text-slate-950' : 'bg-cyan-600 text-white'}">
              <span class="text-[10px] font-extrabold">₹</span>
            </div>
            <div class="absolute -top-5 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[9px] font-mono text-cyan-300 whitespace-nowrap shadow pointer-events-none">
              ${incident.predictedAtmCluster.estimatedMinutesToWithdrawal}m cashout
            </div>
          </div>
        `;

        const atmIcon = L.divIcon({
          html: atmIconHtml,
          className: 'custom-atm-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const atmMarker = L.marker(
          [incident.predictedAtmCluster.lat, incident.predictedAtmCluster.lng],
          { icon: atmIcon }
        );

        // Interactive popup content
        const popupContent = document.createElement('div');
        popupContent.className = 'text-xs text-slate-200 min-w-[260px] p-1';
        popupContent.innerHTML = `
          <div class="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-700">
            <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${
              incident.riskSeverity === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
            }">
              ${incident.riskSeverity} RISK
            </span>
            <span class="font-mono text-[11px] text-cyan-400 font-bold">${incident.id}</span>
          </div>
          
          <div class="font-bold text-slate-100 text-sm mb-1">${incident.crimeCategory}</div>
          
          <div class="bg-slate-900/80 rounded p-2 border border-slate-800 mb-2 space-y-1">
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-400">Victim Origin:</span>
              <span class="font-medium text-slate-200">${incident.victim.city}, ${incident.victim.state}</span>
            </div>
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-400">Total Defrauded:</span>
              <span class="font-bold text-red-400 font-mono">₹${incident.amountDefrauded.toLocaleString('en-IN')}</span>
            </div>
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-400">Predicted Cashout ATM:</span>
              <span class="text-amber-300 font-medium text-right truncate max-w-[150px]">${incident.predictedAtmCluster.name}</span>
            </div>
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-400">Estimated Withdrawal:</span>
              <span class="font-mono font-bold text-emerald-400">in ${incident.predictedAtmCluster.estimatedMinutesToWithdrawal} mins</span>
            </div>
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-400">Mule Status:</span>
              <span class="font-medium ${incident.beneficiaryMule.status === 'ACTIVE' ? 'text-red-400' : 'text-emerald-400'}">
                ${incident.beneficiaryMule.status}
              </span>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-1.5 mt-2">
            <button id="btn-freeze-${incident.id}" class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-2 rounded text-[11px] flex items-center justify-center gap-1 transition shadow">
              ⚡ 1930 Freeze
            </button>
            <button id="btn-dispatch-${incident.id}" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-2 rounded text-[11px] flex items-center justify-center gap-1 transition shadow">
              🚔 Dispatch QRT
            </button>
          </div>
          <button id="btn-ai-${incident.id}" class="w-full mt-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/60 font-semibold py-1 px-2 rounded text-[10px] flex items-center justify-center gap-1">
            ✨ AI Syndicate Profile & Legal Dossier
          </button>
        `;

        atmMarker.bindPopup(popupContent);

        atmMarker.on('popupopen', () => {
          onSelectIncident(incident);
          const freezeBtn = document.getElementById(`btn-freeze-${incident.id}`);
          const dispatchBtn = document.getElementById(`btn-dispatch-${incident.id}`);
          const aiBtn = document.getElementById(`btn-ai-${incident.id}`);

          if (freezeBtn) freezeBtn.onclick = () => onFreezeAccount(incident);
          if (dispatchBtn) dispatchBtn.onclick = () => onDispatchQRT(incident, qrtUnits[0]);
          if (aiBtn) aiBtn.onclick = () => onAnalyzeAI(incident);
        });

        atmMarker.on('click', () => {
          onSelectIncident(incident);
        });

        layerGroupRef.current?.addLayer(atmMarker);
      }

      // 3. Directional Fund Flow Vectors (Polyline Arc from Victim -> Target Cashout Hub)
      if (filters.layerToggles.fundVectors) {
        const polyline = L.polyline(
          [
            [incident.victim.lat, incident.victim.lng],
            [incident.predictedTargetLocation.lat, incident.predictedTargetLocation.lng],
          ],
          {
            color: isCritical ? '#ef4444' : '#38bdf8',
            weight: isSelected ? 3 : 1.8,
            opacity: isSelected ? 0.9 : 0.6,
            dashArray: '6, 8',
          }
        );

        polyline.bindTooltip(`
          <div class="text-[10px] text-slate-200">
            <span class="text-slate-400">Flow Vector:</span> <b>${incident.victim.city}</b> ➔ <b>${incident.predictedTargetLocation.city}</b>
            <div class="text-red-400 font-mono">₹${incident.amountDefrauded.toLocaleString('en-IN')}</div>
          </div>
        `, { sticky: true });

        layerGroupRef.current?.addLayer(polyline);

        // Add victim origin marker
        const victimCircle = L.circleMarker([incident.victim.lat, incident.victim.lng], {
          radius: 5,
          color: '#38bdf8',
          fillColor: '#0284c7',
          fillOpacity: 0.8,
          weight: 1.5,
        });

        victimCircle.bindTooltip(`Victim: ${incident.victim.name} (${incident.victim.city})`);
        layerGroupRef.current?.addLayer(victimCircle);
      }
    });

    // 4. Render QRT Units
    if (filters.layerToggles.qrtUnits) {
      qrtUnits.forEach((qrt) => {
        const qrtIconHtml = `
          <div class="relative flex items-center justify-center cursor-pointer group">
            <div class="w-6 h-6 rounded-md bg-blue-700 border border-blue-400 text-white flex items-center justify-center shadow-lg text-[10px] font-bold">
              🚔
            </div>
            <div class="absolute -bottom-4 px-1 rounded bg-slate-900 text-[8px] text-blue-300 font-mono whitespace-nowrap border border-slate-700">
              ${qrt.callSign}
            </div>
          </div>
        `;

        const qrtIcon = L.divIcon({
          html: qrtIconHtml,
          className: 'custom-qrt-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const qrtMarker = L.marker([qrt.currentLat, qrt.currentLng], { icon: qrtIcon });
        qrtMarker.bindPopup(`
          <div class="text-xs p-1 text-slate-200">
            <div class="font-bold text-blue-400 flex items-center gap-1">${qrt.name}</div>
            <div class="text-[11px] text-slate-300 mt-1">Officer: ${qrt.officerInCharge}</div>
            <div class="text-[10px] text-slate-400">Jurisdiction: ${qrt.jurisdiction}</div>
            <div class="mt-1 flex items-center justify-between text-[11px]">
              <span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${
                qrt.status === 'PATROLLING' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                qrt.status === 'DISPATCHED' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-slate-800 text-slate-300'
              }">${qrt.status}</span>
              <span class="font-mono text-slate-400">${qrt.phone}</span>
            </div>
          </div>
        `);

        layerGroupRef.current?.addLayer(qrtMarker);
      });
    }

    // 5. Render Active Geofence Circle if placed
    if (activeGeofenceCenter) {
      if (geofenceCircleRef.current) {
        mapInstanceRef.current.removeLayer(geofenceCircleRef.current);
      }

      const circle = L.circle(activeGeofenceCenter, {
        color: '#f59e0b',
        fillColor: '#f59e0b',
        fillOpacity: 0.15,
        weight: 2,
        dashArray: '4, 4',
        radius: geofenceRadiusKm * 1000,
      }).addTo(mapInstanceRef.current);

      geofenceCircleRef.current = circle;
    }
  }, [incidents, heatmapPoints, qrtUnits, filters, selectedIncident, activeGeofenceCenter, geofenceRadiusKm]);

  // Count incidents inside active geofence
  const getAtmsInGeofence = () => {
    if (!activeGeofenceCenter) return [];
    return incidents.filter((inc) => {
      const latDiff = inc.predictedAtmCluster.lat - activeGeofenceCenter[0];
      const lngDiff = inc.predictedAtmCluster.lng - activeGeofenceCenter[1];
      const approxDistKm = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111;
      return approxDistKm <= geofenceRadiusKm;
    });
  };

  const atmsInGeofence = getAtmsInGeofence();

  return (
    <div className="relative w-full h-full min-h-[520px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl flex flex-col">
      {/* Top Map Action Bar */}
      <div className="absolute top-3 left-3 right-3 z-[400] pointer-events-none flex flex-wrap items-center justify-between gap-2">
        {/* Hotspot Quick Jumper Pill Bar */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-lg border border-slate-700/80 shadow-xl overflow-x-auto max-w-full">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1 pl-1.5 pr-1 whitespace-nowrap">
            <Target className="w-3.5 h-3.5 text-cyan-400" /> Hotspot Focus:
          </span>
          {Object.keys(MAJOR_HOTSPOT_REGIONS).map((key) => (
            <button
              key={key}
              onClick={() => handleJumpToRegion(key)}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-all ${
                selectedRegionKey === key
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40 font-semibold'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        {/* Tile & Layer Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Base Layer Switcher */}
          <div className="flex items-center bg-slate-900/90 backdrop-blur-md p-1 rounded-lg border border-slate-700/80 shadow-xl">
            <button
              onClick={() => setActiveTileLayer('dark')}
              className={`px-2 py-1 rounded text-xs font-semibold ${
                activeTileLayer === 'dark' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tactical Dark
            </button>
            <button
              onClick={() => setActiveTileLayer('osm')}
              className={`px-2 py-1 rounded text-xs font-semibold ${
                activeTileLayer === 'osm' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Street OSM
            </button>
            <button
              onClick={() => setActiveTileLayer('light')}
              className={`px-2 py-1 rounded text-xs font-semibold ${
                activeTileLayer === 'light' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Light
            </button>
          </div>
        </div>
      </div>

      {/* Actual Map Container Element */}
      <div ref={mapContainerRef} className="w-full h-full flex-1 z-0" />

      {/* Floating Geofence Broadcast Card (if geofence placed by clicking map) */}
      {activeGeofenceCenter && (
        <div className="absolute bottom-4 left-4 z-[400] bg-slate-900/95 backdrop-blur-md border border-amber-500/40 p-3 rounded-xl shadow-2xl max-w-sm text-xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-400">
              <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
              LEA Tactical Radius Geofence
            </div>
            <button
              onClick={() => setActiveGeofenceCenter(null)}
              className="text-slate-400 hover:text-white text-xs px-1"
            >
              ✕
            </button>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span>Radius:</span>
            <div className="flex items-center gap-1">
              {[2, 3, 5, 10].map((r) => (
                <button
                  key={r}
                  onClick={() => setGeofenceRadiusKm(r)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                    geofenceRadiusKm === r ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/70 p-2 rounded border border-slate-800 space-y-1">
            <div className="flex justify-between text-slate-400 text-[11px]">
              <span>Suspect ATMs in Zone:</span>
              <span className="font-bold text-amber-400 font-mono">{atmsInGeofence.length} ATM Hubs</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[11px]">
              <span>Active QRT Units:</span>
              <span className="font-bold text-blue-400 font-mono">3 Patrol Cars</span>
            </div>
          </div>

          <button
            onClick={() => setGeofenceAlertSent(true)}
            disabled={geofenceAlertSent}
            className={`w-full py-2 px-3 rounded font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-lg ${
              geofenceAlertSent
                ? 'bg-emerald-600 text-white'
                : 'bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500 text-white'
            }`}
          >
            {geofenceAlertSent ? (
              <>✓ Geofence Alert Broadcasted to LEA & Bank Switch</>
            ) : (
              <>🚨 Broadcast {geofenceRadiusKm}km ATM Geofence Lockdown Alert</>
            )}
          </button>
        </div>
      )}

      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 right-14 z-[400] bg-slate-900/90 backdrop-blur-md border border-slate-800 p-2.5 rounded-lg shadow-xl text-[11px] space-y-1.5 hidden md:block">
        <div className="font-bold text-slate-300 text-[10px] uppercase tracking-wider mb-1">GIS Map Legend</div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-red-600 flex items-center justify-center text-[8px] text-white font-bold">₹</span>
          <span>Predicted Cashout ATM (Critical &lt;20m)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-amber-500 flex items-center justify-center text-[8px] text-slate-950 font-bold">₹</span>
          <span>Predicted ATM (High Risk)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded bg-blue-700 flex items-center justify-center text-[8px] text-white">🚔</span>
          <span>Cyber QRT Fast Response Unit</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-4 h-0.5 bg-cyan-400 inline-block"></span>
          <span>Victim ➔ Target Mule Fund Trail</span>
        </div>
        <div className="text-[9px] text-slate-500 pt-1 border-t border-slate-800">
          * Click anywhere on map to deploy tactical LEA geofence
        </div>
      </div>
    </div>
  );
};
