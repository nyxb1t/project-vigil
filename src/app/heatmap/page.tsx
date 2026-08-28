import React from 'react';
import Link from 'next/link';
import { Map, AlertCircle, ArrowLeft, ShieldAlert } from 'lucide-react';

export default function HeatmapPlaceholderPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full rounded-2xl bg-slate-900/90 border border-slate-800 p-8 shadow-2xl text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-purple-950/60 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-5 shadow-lg shadow-purple-950/50">
          <Map className="w-8 h-8" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-mono mb-4">
          <span>TEAM SCOPE BOUNDARY</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-100 mb-2">GIS Risk Heatmap Module</h1>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          The India District GIS Heatmap layer is developed by <strong className="text-purple-300">Person C</strong>. This frontend portal (Person D) provides the core <strong className="text-cyan-300">Money-Flow Path Graph</strong>, <strong className="text-cyan-300">Case Feed</strong>, and <strong className="text-cyan-300">Investigator Decision-Support Interface</strong>.
        </p>

        <div className="w-full p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-left text-slate-400 space-y-2 mb-6 font-mono">
          <div className="flex items-center justify-between text-slate-300 font-semibold border-b border-slate-800 pb-2">
            <span>Subsystem Allocation</span>
            <span className="text-purple-400">SIH 2026</span>
          </div>
          <div className="flex justify-between">
            <span>Person A</span>
            <span className="text-slate-300">ML / Mule-Likelihood Models</span>
          </div>
          <div className="flex justify-between">
            <span>Person B</span>
            <span className="text-slate-300">Backend / Supabase / API Server</span>
          </div>
          <div className="flex justify-between text-purple-300">
            <span>Person C</span>
            <span className="font-semibold">GIS District Risk Heatmap</span>
          </div>
          <div className="flex justify-between text-cyan-300">
            <span>Person D (Active)</span>
            <span className="font-semibold">Investigative Flow Frontend</span>
          </div>
        </div>

        <Link
          href="/cases"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-cyan-950/40"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Active Case Feed</span>
        </Link>
      </div>
    </div>
  );
}
