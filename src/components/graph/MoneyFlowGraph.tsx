'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Account, Transaction, Prediction } from '@/types/vigil';
import { NodeDetailsPanel } from './NodeDetailsPanel';
import { formatCurrency } from '@/lib/utils';
import { Maximize2, ZoomIn, ZoomOut, Globe } from 'lucide-react';
import type * as LType from 'leaflet';

// ─── Zoom Thresholds ────────────────────────────────────────────────────────
// Keep these values in sync with fitFlowBounds maxZoom (must be < ZOOM_LOW).
const ZOOM_LOW = 9;  // < 9   → dot beacons only  (initial view always here)
const ZOOM_MED = 12; // 9–11 → compact pill label
                     // ≥ 12 → full detail card

// ─── Interface ───────────────────────────────────────────────────────────────
interface MoneyFlowGraphProps {
  accounts: Account[];
  transactions: Transaction[];
  prediction: Prediction;
  className?: string;
}

// ─── Arc Geometry Helpers ────────────────────────────────────────────────────

/** Build quadratic bezier arc points between two lat/lng coordinates */
function buildArcPoints(
  start: [number, number],
  end: [number, number],
  curveFactor: number
): [number, number][] {
  const midLat = (start[0] + end[0]) / 2;
  const midLng = (start[1] + end[1]) / 2;
  const dx = end[1] - start[1];
  const dy = end[0] - start[0];
  const ctrl: [number, number] = [midLat + dx * curveFactor, midLng - dy * curveFactor];
  const pts: [number, number][] = [];
  for (let t = 0; t <= 1.001; t += 0.04) {
    const tc = Math.min(t, 1);
    pts.push([
      (1 - tc) ** 2 * start[0] + 2 * (1 - tc) * tc * ctrl[0] + tc ** 2 * end[0],
      (1 - tc) ** 2 * start[1] + 2 * (1 - tc) * tc * ctrl[1] + tc ** 2 * end[1],
    ]);
  }
  return pts;
}

/** Return the midpoint of an arc and the unit tangent at that midpoint */
function arcMidAndTangent(pts: [number, number][]): {
  midLat: number; midLng: number;
  tDLat: number; tDLng: number;
} {
  const i = Math.floor(pts.length / 2);
  const prev = pts[Math.max(0, i - 1)];
  const next = pts[Math.min(pts.length - 1, i + 1)];
  const tDLat = next[0] - prev[0];
  const tDLng = next[1] - prev[1];
  return { midLat: pts[i][0], midLng: pts[i][1], tDLat, tDLng };
}

// ─── Node Marker HTML Builders ───────────────────────────────────────────────

function nodeMarkerHtml(
  account: Account,
  isExit: boolean,
  isVictim: boolean,
  zoom: number,
  isSelected: boolean,
  confidence: number,
  hopIndex: number
): string {
  const col   = isExit ? '#ef4444' : isVictim ? '#38bdf8' : '#f59e0b';
  const glow  = isExit ? '0 0 14px rgba(239,68,68,0.85)' : isVictim ? '0 0 10px rgba(56,189,248,0.7)' : '0 0 10px rgba(245,158,11,0.7)';
  const pulse = isExit ? 'rgba(239,68,68,0.45)' : isVictim ? 'rgba(56,189,248,0.35)' : 'rgba(245,158,11,0.35)';
  const tag   = isVictim ? 'VICTIM' : isExit ? 'PREDICTED EXIT' : `MULE #${hopIndex}`;
  const dotSz = isExit ? (isSelected ? 22 : 17) : (isSelected ? 18 : 13);
  const pSz   = dotSz + (isSelected ? 20 : 14);

  // ─── LOW ZOOM: pure dot beacon ────────────────────────────────────────────
  if (zoom < ZOOM_LOW) {
    return `
      <div style="position:relative;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;width:${pSz}px;height:${pSz}px;border-radius:50%;background:${pulse};animation:subtle-pulse 2s infinite ease-out;opacity:0.6;"></div>
        <div style="
          width:${dotSz}px;height:${dotSz}px;border-radius:50%;
          background:${col};border:2px solid #050810;
          box-shadow:${glow};position:relative;z-index:1;
          ${isSelected ? 'border-color:#fff;' : ''}
        "></div>
      </div>`;
  }

  // ─── MEDIUM ZOOM: compact pill ─────────────────────────────────────────────
  if (zoom < ZOOM_MED) {
    return `
      <div style="position:relative;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;">
        ${isExit ? `
          <div style="font-family:monospace;font-size:8px;font-weight:900;background:#7f1d1d;color:#fca5a5;
            padding:1px 6px;border-radius:999px;white-space:nowrap;border:1px solid #ef4444;letter-spacing:.4px;">
            🎯 ${(confidence * 100).toFixed(0)}%
          </div>` : ''}
        <div style="position:relative;display:flex;align-items:center;justify-content:center;">
          <div style="position:absolute;width:${pSz}px;height:${pSz}px;border-radius:50%;background:${pulse};animation:subtle-pulse 2s infinite;opacity:0.5;"></div>
          <div style="width:${dotSz}px;height:${dotSz}px;border-radius:50%;background:${col};border:2px solid #050810;box-shadow:${glow};position:relative;z-index:1;${isSelected ? 'border-color:#fff;' : ''}"></div>
        </div>
        <div style="
          background:rgba(7,10,18,0.94);border:1px solid ${col};border-radius:7px;
          padding:2px 7px;font-family:monospace;white-space:nowrap;
          box-shadow:0 2px 12px rgba(0,0,0,0.7);backdrop-filter:blur(6px);text-align:center;
        ">
          <div style="font-size:7.5px;font-weight:900;color:${col};letter-spacing:.5px;">${tag}</div>
          <div style="font-size:10.5px;font-weight:900;color:#fff;letter-spacing:.5px;">${account.masked_number}</div>
          <div style="font-size:8px;color:#94a3b8;">${account.bank.split(' ')[0]} · ${account.city}</div>
        </div>
      </div>`;
  }

  // ─── HIGH ZOOM: full detail card (anchored below dot) ─────────────────────
  const muleLine = account.mule_probability !== undefined && !isExit
    ? `<div style="color:#fbbf24;font-weight:700;font-size:9px;">Mule Likelihood: ${(account.mule_probability * 100).toFixed(0)}%</div>` : '';
  const exitLine = isExit
    ? `<div style="color:#fca5a5;font-weight:700;font-size:9px;">🎯 Exit Confidence: ${(confidence * 100).toFixed(0)}%</div>` : '';
  const kycColor = account.kyc_status === 'VERIFIED' ? '#34d399' : '#f87171';

  return `
    <div style="position:relative;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;">
      <!-- Dot beacon at centre -->
      <div style="position:relative;display:flex;align-items:center;justify-content:center;z-index:2;">
        <div style="position:absolute;width:${pSz}px;height:${pSz}px;border-radius:50%;background:${pulse};animation:subtle-pulse 2s infinite;opacity:0.5;"></div>
        <div style="width:${dotSz}px;height:${dotSz}px;border-radius:50%;background:${col};border:2.5px solid #050810;box-shadow:${glow};position:relative;z-index:1;${isSelected ? 'border-color:#fff;' : ''}"></div>
      </div>
      <!-- Connector line from dot to card -->
      <div style="width:1.5px;height:8px;background:${col};opacity:0.4;z-index:1;"></div>
      <!-- Detail card -->
      <div style="
        background:rgba(5,8,14,0.97);border:1.5px solid ${col};border-radius:12px;
        padding:8px 12px;font-family:monospace;
        box-shadow:0 8px 24px rgba(0,0,0,0.9),0 0 20px ${col}1a;
        min-width:165px;max-width:210px;backdrop-filter:blur(10px);z-index:2;
      ">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.06);padding-bottom:4px;margin-bottom:5px;">
          <span style="font-size:8px;font-weight:900;color:${col};text-transform:uppercase;letter-spacing:.6px;">${tag}</span>
          <span style="font-size:8px;color:#64748b;">${account.account_age_months}mo</span>
        </div>
        <div style="font-size:13px;font-weight:900;color:#ffffff;margin-bottom:3px;letter-spacing:.5px;">${account.masked_number}</div>
        <div style="font-size:9.5px;color:#cbd5e1;font-weight:600;margin-bottom:1px;">${account.bank}</div>
        <div style="font-size:9px;color:#64748b;margin-bottom:4px;">📍 ${account.city}, ${account.state}</div>
        <div style="border-top:1px solid rgba(255,255,255,0.05);padding-top:4px;display:flex;flex-direction:column;gap:1px;">
          <div style="font-size:8.5px;color:${kycColor};">KYC: ${account.kyc_status.replace(/_/g, ' ')}</div>
          ${muleLine}
          ${exitLine}
        </div>
        <div style="margin-top:5px;font-size:8px;color:#38bdf8;border-top:1px solid rgba(56,189,248,0.1);padding-top:4px;">💡 Click to inspect forensics</div>
      </div>
    </div>`;
}

// ─── Edge Label HTML Builder ─────────────────────────────────────────────────

function edgeLabelHtml(
  amount: number,
  timeGapMin: number,
  timestamp: string,
  channel: string,
  isExitHop: boolean,
  zoom: number
): string {
  if (zoom < ZOOM_LOW) return '<div style="display:none"></div>';

  const col = isExitHop ? '#f87171' : '#38bdf8';
  const bg  = isExitHop ? 'rgba(30,8,8,0.93)' : 'rgba(5,18,30,0.93)';
  const bdr = isExitHop ? '#7f1d1d' : '#164e63';

  // Short time string (HH:MM)
  let timeStr = '';
  try {
    const d = new Date(timestamp);
    timeStr = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch { timeStr = `+${timeGapMin}m`; }

  if (zoom < ZOOM_MED) {
    // Medium: just the amount pill
    return `
      <div style="
        transform:translate(-50%,-50%);
        background:${bg};border:1px solid ${bdr};border-radius:6px;
        padding:1px 6px;font-family:monospace;font-size:9.5px;font-weight:800;
        color:${col};white-space:nowrap;
        box-shadow:0 2px 8px rgba(0,0,0,0.75);pointer-events:none;
      ">
        ${formatCurrency(amount)}
      </div>`;
  }

  // High: amount + time + channel
  return `
    <div style="
      transform:translate(-50%,-50%);
      background:${bg};border:1.5px solid ${bdr};border-radius:9px;
      padding:4px 9px;font-family:monospace;
      box-shadow:0 4px 14px rgba(0,0,0,0.85);
      white-space:nowrap;pointer-events:none;text-align:center;
    ">
      <div style="font-size:11px;font-weight:900;color:#fff;">${formatCurrency(amount)}</div>
      <div style="font-size:9px;font-weight:700;color:${col};">${timeStr} · +${timeGapMin}m · ${channel}</div>
    </div>`;
}

// ─── Perpendicular label offset (lat/lng space) ───────────────────────────────
function perpOffset(
  tDLat: number,
  tDLng: number,
  magnitude: number
): [number, number] {
  // Perpendicular to tangent: rotate 90° → (-tDLng, tDLat)
  const len = Math.sqrt(tDLat ** 2 + tDLng ** 2) || 1;
  return [(-tDLng / len) * magnitude, (tDLat / len) * magnitude];
}

// ─── Component ────────────────────────────────────────────────────────────────

export const MoneyFlowGraph: React.FC<MoneyFlowGraphProps> = ({
  accounts,
  transactions,
  prediction,
  className,
}) => {
  const mapContainerRef    = useRef<HTMLDivElement>(null);
  const leafletMapRef      = useRef<LType.Map | null>(null);
  const markersRef         = useRef<Map<string, LType.Marker>>(new Map());
  const edgeLabelsRef      = useRef<{ marker: LType.Marker; tx: Transaction; isExitHop: boolean }[]>([]);
  const selectedIdRef      = useRef<string | null>(null);

  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [currentZoom, setCurrentZoom]         = useState<number>(6);
  const [isMapReady, setIsMapReady]           = useState(false);

  // ─── Case Scope Detection ─────────────────────────────────────────────────
  const scopeInfo = useMemo(() => {
    const countries = Array.from(new Set(accounts.map((a) => a.country || 'India')));
    const states    = Array.from(new Set(accounts.map((a) => a.state)));
    const cities    = Array.from(new Set(accounts.map((a) => a.city)));
    if (countries.length > 1)
      return { level: 'INTERNATIONAL' as const, badge: '🌍 INTERNATIONAL FLOW', label: countries.join(' → '), curveFactor: 0.18, maxZoom: 8 };
    if (states.length > 1)
      return { level: 'NATIONAL_INDIA' as const, badge: '🇮🇳 MULTI-STATE FLOW', label: states.join(', '), curveFactor: 0.12, maxZoom: 10 };
    if (cities.length > 1)
      return { level: 'STATE_CORRIDOR' as const, badge: `📍 ${states[0].toUpperCase()}`, label: cities.join(' → '), curveFactor: 0.1, maxZoom: 12 };
    return { level: 'DISTRICT_FOCUS' as const, badge: `🎯 DISTRICT`, label: `${cities[0]}, ${states[0]}`, curveFactor: 0.08, maxZoom: 14 };
  }, [accounts]);

  // ─── Valid geographic points ───────────────────────────────────────────────
  const geoPoints = useMemo(() =>
    accounts
      .filter((a) => a.latitude != null && a.longitude != null)
      .map((a, idx) => ({
        account: a,
        lat:     a.latitude as number,
        lng:     a.longitude as number,
        isExit:  a.node_type === 'PREDICTED_EXIT' || a.id === prediction.predicted_exit_account_id,
        isVictim: a.node_type === 'VICTIM',
        hopIndex: idx,
      })),
  [accounts, prediction]);

  // ─── Pre-compute arc data (stable across zoom) ────────────────────────────
  const arcData = useMemo(() => {
    return transactions.flatMap((tx) => {
      const from = accounts.find((a) => a.id === tx.from_account_id);
      const to   = accounts.find((a) => a.id === tx.to_account_id);
      if (!from?.latitude || !to?.latitude) return [];
      const start: [number, number] = [from.latitude as number, from.longitude as number];
      const end:   [number, number] = [to.latitude   as number, to.longitude   as number];
      const pts    = buildArcPoints(start, end, scopeInfo.curveFactor);
      const { midLat, midLng, tDLat, tDLng } = arcMidAndTangent(pts);
      const isExitHop = to.node_type === 'PREDICTED_EXIT' || to.id === prediction.predicted_exit_account_id;

      // Perpendicular offset magnitude (degrees) scales with geographic spread
      const mag = scopeInfo.level === 'INTERNATIONAL' ? 0.9
                : scopeInfo.level === 'NATIONAL_INDIA' ? 0.25
                : scopeInfo.level === 'STATE_CORRIDOR' ? 0.04
                : 0.005;

      const [offLat, offLng] = perpOffset(tDLat, tDLng, mag);
      return [{ tx, pts, isExitHop, labelLat: midLat + offLat, labelLng: midLng + offLng, fromAcc: from, toAcc: to }];
    });
  }, [accounts, transactions, prediction, scopeInfo]);

  // ─── Rebuild all marker icons for a given zoom + selection state ──────────
  const refreshMarkers = useCallback((L: typeof LType, zoom: number, selId: string | null) => {
    geoPoints.forEach((pt) => {
      const marker = markersRef.current.get(pt.account.id);
      if (!marker) return;
      const html = nodeMarkerHtml(
        pt.account, pt.isExit, pt.isVictim,
        zoom, pt.account.id === selId,
        prediction.confidence_score, pt.hopIndex
      );
      marker.setIcon(L.divIcon({ className: 'vg-node', html, iconSize: [0, 0] }));
    });
  }, [geoPoints, prediction.confidence_score]);

  const refreshEdgeLabels = useCallback((L: typeof LType, zoom: number) => {
    edgeLabelsRef.current.forEach(({ marker, tx, isExitHop }) => {
      const html = edgeLabelHtml(tx.amount, tx.time_gap_minutes, tx.timestamp, tx.channel, isExitHop, zoom);
      marker.setIcon(L.divIcon({ className: 'vg-edge-label', html, iconSize: [0, 0] }));
    });
  }, []);

  // ─── FIT FLOW BOUNDS ──────────────────────────────────────────────────────
  // maxZoom is intentionally capped at ZOOM_LOW - 1 so "FIT FLOW" always
  // returns to the clean overview (dots only) state.
  const fitFlowBounds = useCallback(() => {
    const map = leafletMapRef.current;
    if (!map || geoPoints.length === 0) return;
    const L = (window as unknown as { L: typeof LType }).L;
    if (geoPoints.length === 1) {
      map.flyTo([geoPoints[0].lat, geoPoints[0].lng], ZOOM_LOW - 1, { animate: true, duration: 0.8 });
      return;
    }
    const bounds = L.latLngBounds(geoPoints.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: ZOOM_LOW - 1, animate: true });
  }, [geoPoints]);

  // ─── MAP INITIALIZATION ───────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    async function init() {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;

      const L = (await import('leaflet')).default;
      (window as unknown as { L: typeof LType }).L = L;
      if (!mounted || !mapContainerRef.current) return;

      // Tear down previous instance
      if (leafletMapRef.current) { leafletMapRef.current.remove(); leafletMapRef.current = null; }
      markersRef.current.clear();
      edgeLabelsRef.current = [];

      const initialZoom =
        scopeInfo.level === 'INTERNATIONAL'  ? 3 :
        scopeInfo.level === 'NATIONAL_INDIA' ? 5 :
        scopeInfo.level === 'STATE_CORRIDOR' ? 7 : 9;

      const map = L.map(mapContainerRef.current, {
        center:           [geoPoints[0]?.lat ?? 20.5937, geoPoints[0]?.lng ?? 78.9629],
        zoom:             initialZoom,
        zoomControl:      false,
        attributionControl: false,
        zoomSnap:         0.25,
        zoomDelta:        0.5,
        wheelPxPerZoomLevel: 80,
      });

      // Dark Matter basemap
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19, subdomains: 'abcd',
      }).addTo(map);

      leafletMapRef.current = map;
      setCurrentZoom(initialZoom);

      // ── Draw arcs ──────────────────────────────────────────────────────────
      arcData.forEach(({ pts, isExitHop, labelLat, labelLng, tx, fromAcc, toAcc }) => {
        const pathCol = isExitHop ? '#ef4444' : '#38bdf8';

        // Glow (wide, low-opacity)
        L.polyline(pts, {
          color:   isExitHop ? 'rgba(239,68,68,0.22)' : 'rgba(56,189,248,0.18)',
          weight:  isExitHop ? 8 : 6,
          lineCap: 'round',
        }).addTo(map);

        // Animated dashed line
        L.polyline(pts, {
          color:     pathCol,
          weight:    isExitHop ? 2.5 : 2,
          dashArray: '7 7',
          className: isExitHop ? 'leaflet-flow-path-exit' : 'leaflet-flow-path',
        }).addTo(map)
          .bindTooltip(`
            <div style="font-family:monospace;font-size:11px;padding:4px;">
              <div style="font-weight:800;color:${pathCol};">Hop #${tx.hop_number} · ${tx.channel}</div>
              <div style="color:#f1f5f9;font-weight:700;">${formatCurrency(tx.amount)} (+${tx.time_gap_minutes} min)</div>
              <div style="color:#94a3b8;font-size:10px;">${fromAcc.city} → ${toAcc.city}</div>
            </div>
          `, { sticky: true });

        // Edge label marker (offset from line)
        const labelHtml = edgeLabelHtml(tx.amount, tx.time_gap_minutes, tx.timestamp, tx.channel, isExitHop, initialZoom);
        const labelMkr  = L.marker([labelLat, labelLng], {
          icon:         L.divIcon({ className: 'vg-edge-label', html: labelHtml, iconSize: [0, 0] }),
          interactive:  false,
          zIndexOffset: -200,
        }).addTo(map);
        edgeLabelsRef.current.push({ marker: labelMkr, tx, isExitHop });
      });

      // ── Draw node markers ─────────────────────────────────────────────────
      geoPoints.forEach((pt) => {
        const { account, isExit, isVictim, lat, lng, hopIndex } = pt;
        const markerCol = isExit ? '#ef4444' : isVictim ? '#38bdf8' : '#f59e0b';
        const html      = nodeMarkerHtml(account, isExit, isVictim, initialZoom, false, prediction.confidence_score, hopIndex);

        const marker = L.marker([lat, lng], {
          icon:         L.divIcon({ className: 'vg-node', html, iconSize: [0, 0] }),
          zIndexOffset: isExit ? 900 : 100,
        }).addTo(map);

        // Hover tooltip (lightweight — no huge card)
        marker.bindTooltip(`
          <div style="font-family:monospace;font-size:11px;padding:5px;min-width:155px;">
            <div style="font-weight:900;color:${markerCol};margin-bottom:2px;">${account.masked_number}</div>
            <div style="color:#cbd5e1;">${account.bank}</div>
            <div style="color:#94a3b8;font-size:10px;">📍 ${account.city}, ${account.state}</div>
            ${account.mule_probability != null ? `<div style="color:#fbbf24;margin-top:2px;font-weight:700;">Mule: ${(account.mule_probability * 100).toFixed(0)}%</div>` : ''}
            <div style="color:#64748b;font-size:9.5px;margin-top:3px;">Click to inspect full forensics</div>
          </div>
        `, { offset: [0, -16] });

        // Click → zoom-in + open detail panel + highlight
        marker.on('click', (e: LType.LeafletMouseEvent) => {
          e.originalEvent?.stopPropagation();
          selectedIdRef.current = account.id;
          setSelectedAccount(account);

          // Fly to node if not already closely zoomed
          const z = map.getZoom();
          if (z < ZOOM_MED) {
            map.flyTo([lat, lng], ZOOM_MED + 0.5, { animate: true, duration: 0.7 });
          } else {
            map.panTo([lat, lng], { animate: true, duration: 0.5 });
          }

          refreshMarkers(L, map.getZoom(), account.id);
        });

        markersRef.current.set(account.id, marker);
      });

      // ── Zoom-end: progressive disclosure update ───────────────────────────
      map.on('zoomend', () => {
        const z = map.getZoom();
        setCurrentZoom(z);
        refreshMarkers(L, z, selectedIdRef.current);
        refreshEdgeLabels(L, z);
      });

      // ── Map click: deselect ───────────────────────────────────────────────
      map.on('click', () => {
        if (selectedIdRef.current) {
          selectedIdRef.current = null;
          setSelectedAccount(null);
          refreshMarkers(L, map.getZoom(), null);
        }
      });

      setIsMapReady(true);

      // Fit to full flow after tiles load
      setTimeout(() => { if (leafletMapRef.current) fitFlowBounds(); }, 250);
    }

    init();

    return () => {
      mounted = false;
      if (leafletMapRef.current) { leafletMapRef.current.remove(); leafletMapRef.current = null; }
    };
  }, [accounts, transactions, prediction, geoPoints, arcData, scopeInfo, fitFlowBounds, refreshMarkers, refreshEdgeLabels]);

  // ─── Close panel handler ──────────────────────────────────────────────────
  const handleClosePanel = useCallback(() => {
    selectedIdRef.current = null;
    setSelectedAccount(null);
    if (leafletMapRef.current) {
      const L = (window as unknown as { L: typeof LType }).L;
      refreshMarkers(L, leafletMapRef.current.getZoom(), null);
    }
  }, [refreshMarkers]);

  // ─── Zoom label for HUD ───────────────────────────────────────────────────
  const zoomLabel =
    currentZoom < ZOOM_LOW ? { text: '🔵 OVERVIEW', cls: 'text-slate-400 border-slate-700 bg-slate-900/80' }
    : currentZoom < ZOOM_MED ? { text: '🟡 LABELS',   cls: 'text-cyan-400 border-cyan-700/50 bg-cyan-950/60' }
    : { text: '🟢 DETAIL',   cls: 'text-emerald-400 border-emerald-700/50 bg-emerald-950/60' };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className={`relative flex flex-col w-full h-full rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl ${className ?? ''}`}>

      {/* ── Top HUD Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800/90 bg-slate-900/95 backdrop-blur z-20 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
                Geographic Money-Flow
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950/90 text-cyan-300 border border-cyan-500/40 whitespace-nowrap">
                {scopeInfo.badge}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border whitespace-nowrap ${zoomLabel.cls}`}>
                {zoomLabel.text}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5 hidden sm:block">
              {scopeInfo.label} &bull; {geoPoints.length} nodes &bull; {transactions.length} hops
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={fitFlowBounds}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-mono font-semibold transition-all hover:border-cyan-500/50"
            title="Reset view to fit full money trail"
          >
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>FIT FLOW</span>
          </button>

          <div className="flex items-center rounded-lg bg-slate-800 border border-slate-700 p-0.5">
            <button
              onClick={() => leafletMapRef.current?.zoomIn(0.5)}
              className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => leafletMapRef.current?.zoomOut(0.5)}
              className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Leaflet Map Canvas ── */}
      <div className="relative flex-1 w-full min-h-[500px] lg:min-h-[580px] bg-[#070b13]">
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0" />

        {/* ── Compact bottom legend ── */}
        <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-slate-950/88 border border-slate-800/80 backdrop-blur text-[11px] font-mono text-slate-300 shadow-xl">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_7px_rgba(56,189,248,0.8)]" />
              Victim Origin
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_7px_rgba(245,158,11,0.8)]" />
              Mule / Intermediary
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_9px_rgba(239,68,68,0.9)]" />
              <span className="text-red-300 font-bold">Predicted Exit</span>
            </span>
            <span className="hidden lg:flex items-center gap-1.5 text-slate-500">
              <span className="tracking-wider">- - -</span> Transfer Path
            </span>
          </div>

          <span className="text-[10px] text-slate-500 italic">
            {currentZoom < ZOOM_LOW
              ? 'Zoom in to reveal node labels'
              : currentZoom < ZOOM_MED
              ? 'Zoom further for account forensics'
              : 'Click any node to inspect'}
          </span>
        </div>
      </div>

      {/* ── Node Forensic Detail Panel (existing component) ── */}
      <NodeDetailsPanel
        account={selectedAccount}
        onClose={handleClosePanel}
      />
    </div>
  );
};
