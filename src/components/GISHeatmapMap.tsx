import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CyberIncident, HeatmapGeoPoint, QRTUnit, FilterState } from '../types';
import { Shield, AlertTriangle, Radio, Navigation, Building2, MapPin, Zap, RefreshCw, ZoomIn, ZoomOut, Layers, Target, Clock, ArrowRight, Sun, Moon, Map as MapIcon, Globe } from 'lucide-react';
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
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const geofenceCircleRef = useRef<L.Circle | null>(null);

  const [activeTileLayer, setActiveTileLayer] = useState<'dark' | 'osm' | 'light' | 'satellite'>('dark');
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

      // Initial dark tile layer
      const initialLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png', {
        attribution: '&copy; CARTO &copy; OpenStreetMap',
        maxZoom: 19,
        subdomains: 'abcd',
        crossOrigin: true,
      });
      initialLayer.addTo(map);
      baseTileLayerRef.current = initialLayer;

      mapInstanceRef.current = map;
      layerGroupRef.current = L.layerGroup().addTo(map);

      // Add click handler to place geofence if user clicks on map
      map.on('click', (e: L.LeafletMouseEvent) => {
        setActiveGeofenceCenter([e.latlng.lat, e.latlng.lng]);
        setGeofenceAlertSent(false);
      });

      // Invalidate size after initial layout render
      setTimeout(() => {
        map.invalidateSize();
      }, 250);
    }

    return () => {
      // Map cleanup
    };
  }, []);

  // Update Tile Layer cleanly when switching modes
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Remove previous base tile layer
    if (baseTileLayerRef.current && mapInstanceRef.current.hasLayer(baseTileLayerRef.current)) {
      mapInstanceRef.current.removeLayer(baseTileLayerRef.current);
    }

    let url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png';
    let attribution = '&copy; CARTO &copy; OpenStreetMap';
    let subdomains: string | string[] = 'abcd';
    let maxZoom = 19;

    if (activeTileLayer === 'osm') {
      // Standard reliable OSM with a,b,c subdomains
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '&copy; OpenStreetMap contributors';
      subdomains = ['a', 'b', 'c'];
      maxZoom = 19;
    } else if (activeTileLayer === 'light') {
      // Carto Light tiles
      url = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';
      attribution = '&copy; CARTO &copy; OpenStreetMap';
      subdomains = 'abcd';
      maxZoom = 19;
    } else if (activeTileLayer === 'satellite') {
      // ESRI World Imagery
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = '&copy; Esri, Maxar, Earthstar Geographics';
      subdomains = 'abcd';
      maxZoom = 18;
    }

    const newTileLayer = L.tileLayer(url, {
      attribution,
      maxZoom,
      subdomains,
      crossOrigin: true,
    });

    newTileLayer.addTo(mapInstanceRef.current);
    baseTileLayerRef.current = newTileLayer;

    // Bring data layers to front
    if (layerGroupRef.current) {
      layerGroupRef.current.eachLayer((l: any) => {
        if (l.bringToFront) l.bringToFront();
      });
    }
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
          <div class="font-mono text-xs p-1">
            <div class="font-bold text-slate-100">${point.district}, ${point.state}</div>
            <div class="text-slate-300 mt-1">Risk Density: ${(point.intensity * 100).toFixed(0)}% (${point.riskLevel})</div>
            <div class="text-[10px] text-slate-400">ATM Density: ${point.atmCountBucket} | Digital Tx: ${point.digitalTxDensityBucket}</div>
          </div>
        `, { sticky: true, className: 'leaflet-popup-content-wrapper' });

        layerGroupRef.current?.addLayer(heatCircle);
      });
    }

    // 2. Render Bank Branches
    if (filters.layerToggles.bankBranches) {
      incidents.forEach((inc) => {
        const branchIconHtml = `
          <div class="w-6 h-6 rounded-md bg-indigo-950 border border-indigo-400/60 flex items-center justify-center text-indigo-300 shadow-md">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
          </div>
        `;
        const branchIcon = L.divIcon({
          html: branchIconHtml,
          className: 'custom-bank-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const branchMarker = L.marker(
          [inc.predictedTargetLocation.lat - 0.015, inc.predictedTargetLocation.lng + 0.012],
          { icon: branchIcon }
        );

        branchMarker.bindPopup(`
          <div class="text-xs p-1 text-slate-200">
            <div class="font-bold text-indigo-400">${inc.beneficiaryMule.bank} - Nodal Branch</div>
            <div class="text-[11px] text-slate-300 mt-1">IFSC: <span class="font-mono">${inc.beneficiaryMule.ifsc}</span></div>
            <div class="text-[10px] text-slate-400">Account: ${inc.beneficiaryMule.accountNumber}</div>
            <div class="mt-2 text-[10px] bg-slate-900 p-1.5 rounded border border-slate-800 text-slate-300">
              ⚡ 1930 Nodal Liaison Desk Active
            </div>
          </div>
        `);

        layerGroupRef.current?.addLayer(branchMarker);
      });
    }

    // 3. Render Incidents, Fund Vector Paths, and Predicted ATMs
    incidents.forEach((incident) => {
      const isSelected = selectedIncident?.id === incident.id;
      const isCritical = incident.riskSeverity === 'CRITICAL';
      const isFrozen = incident.status === 'FROZEN';

      // (A) Victim Origin Marker
      if (filters.layerToggles.activeIncidents) {
        const victimIconHtml = `
          <div class="w-6 h-6 rounded-full bg-blue-600/90 border border-blue-200 flex items-center justify-center text-white shadow-lg text-[10px] font-bold">
            V
          </div>
        `;
        const victimIcon = L.divIcon({
          html: victimIconHtml,
          className: 'custom-victim-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const victimMarker = L.marker([incident.victim.lat, incident.victim.lng], { icon: victimIcon });
        victimMarker.bindPopup(`
          <div class="text-xs p-1 text-slate-200">
            <div class="font-bold text-blue-400 flex items-center justify-between">
              <span>Victim Origin Point</span>
              <span class="text-[9px] bg-blue-950 px-1.5 py-0.5 rounded text-blue-300">${incident.victim.city}</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Defrauded: ₹${incident.amountDefrauded.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-slate-400">Bank: ${incident.victim.bank} (A/C: ${incident.victim.accountNumber})</div>
            <div class="text-[10px] text-slate-400">Category: ${incident.crimeCategory}</div>
          </div>
        `);
        layerGroupRef.current?.addLayer(victimMarker);
      }

      // (B) Predicted Cash-Out ATM Hotspot Cluster Marker
      if (filters.layerToggles.atmHotspots) {
        const atmBgColor = isFrozen ? 'bg-emerald-600' : isCritical ? 'bg-red-600' : 'bg-amber-600';
        const atmPulse = !isFrozen ? (isCritical ? 'animate-ping' : 'animate-pulse') : '';

        const atmIconHtml = `
          <div class="relative flex items-center justify-center">
            ${!isFrozen ? `<span class="absolute w-8 h-8 rounded-full ${atmBgColor} opacity-75 ${atmPulse}"></span>` : ''}
            <div class="relative w-7 h-7 rounded-full ${atmBgColor} border-2 ${isSelected ? 'border-cyan-300 scale-125' : 'border-white'} flex items-center justify-center text-white font-bold text-xs shadow-2xl transition-transform">
              ${isFrozen ? '✓' : '₹'}
            </div>
          </div>
        `;

        const atmIcon = L.divIcon({
          html: atmIconHtml,
          className: 'custom-atm-marker',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const atmMarker = L.marker(
          [incident.predictedAtmCluster.lat, incident.predictedAtmCluster.lng],
          { icon: atmIcon }
        );

        atmMarker.on('click', () => {
          onSelectIncident(incident);
        });

        atmMarker.bindTooltip(`
          <div class="font-mono text-xs p-1">
            <div class="font-bold text-slate-100">${incident.predictedAtmCluster.name}</div>
            <div class="text-amber-400 mt-1 font-bold">Predicted Cashout: ${incident.predictedAtmCluster.estimatedMinutesToWithdrawal} min left</div>
            <div class="text-slate-300">Target Defrauded: ₹${incident.amountDefrauded.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">District: ${incident.predictedTargetLocation.district} (${incident.predictedTargetLocation.state})</div>
          </div>
        `, { sticky: true, className: 'leaflet-popup-content-wrapper' });

        layerGroupRef.current?.addLayer(atmMarker);
      }

      // (C) Animated Fund Flow Siphoning Path (Polyline)
      if (filters.layerToggles.fundVectors) {
        const polylineColor = isFrozen ? '#10b981' : isCritical ? '#ef4444' : '#38bdf8';
        const polyline = L.polyline(
          [
            [incident.victim.lat, incident.victim.lng],
            [incident.predictedTargetLocation.lat, incident.predictedTargetLocation.lng],
          ],
          {
            color: polylineColor,
            weight: isSelected ? 3.5 : 2,
            opacity: 0.85,
            className: isFrozen ? '' : isCritical ? 'leaflet-flow-path-exit' : 'leaflet-flow-path',
          }
        );

        polyline.on('click', () => {
          onSelectIncident(incident);
        });

        layerGroupRef.current?.addLayer(polyline);
      }
    });

    // 4. Render Active Quick Response Teams (QRT Patrol Vehicles)
    if (filters.layerToggles.qrtUnits) {
      qrtUnits.forEach((qrt) => {
        const qrtBgColor = qrt.status === 'PATROLLING' ? 'bg-blue-600' : qrt.status === 'DISPATCHED' ? 'bg-amber-600' : 'bg-slate-600';
        const qrtIconHtml = `
          <div class="relative flex items-center justify-center">
            ${qrt.status === 'DISPATCHED' ? '<span class="absolute w-8 h-8 rounded-full bg-amber-500 opacity-60 animate-ping"></span>' : ''}
            <div class="w-6 h-6 rounded bg-slate-950 border border-cyan-400/80 flex items-center justify-center text-white shadow-lg text-[10px]">
              🚔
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
        <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-900/95 backdrop-blur-md p-1.5 rounded-lg border border-slate-700/80 shadow-xl overflow-x-auto max-w-full">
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
          <div className="flex items-center bg-slate-900/95 backdrop-blur-md p-1 rounded-lg border border-slate-700/80 shadow-xl gap-1">
            <button
              onClick={() => setActiveTileLayer('dark')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTileLayer === 'dark'
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-900/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
              title="Dark High-Contrast Tactical View"
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
            <button
              onClick={() => setActiveTileLayer('osm')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTileLayer === 'osm'
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-900/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
              title="OpenStreetMap Standard Street View"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Street OSM</span>
            </button>
            <button
              onClick={() => setActiveTileLayer('light')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTileLayer === 'light'
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-900/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
              title="Carto Light Street View"
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              onClick={() => setActiveTileLayer('satellite')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTileLayer === 'satellite'
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-900/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
              title="Satellite Imagery View"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Satellite</span>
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
