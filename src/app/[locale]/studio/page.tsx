"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useCosmicPortal } from "@/components/cosmic/CosmicPortalProvider";
import { UploadCloud, Layers, ShieldCheck, Cpu, ArrowRight, Grid } from "lucide-react";

export default function StudioPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const locale = useLocale();
  const { navigate } = useCosmicPortal();

  const handleLaunch = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Open the multi tool in the current language, through the black hole.
      navigate(`/${locale}/tools/pdf-multi-tool`);
    }
  };

  return (
    <div className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4">
      {/* Dynamic Cosmic Studio Workspace Center */}
      <div className="cosmic-studio-card w-full max-w-xl bg-slate-950/80 backdrop-blur-2xl border-2 border-purple-500/40 rounded-3xl p-8 sm:p-12 flex flex-col items-center text-center transition-all hover:scale-[1.01]">
        
        {/* Pulsing Upload Icon with Event Horizon Rings */}
        <div className="relative mb-6">
          <div className="absolute -inset-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full blur-xl opacity-50 animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/30 to-indigo-600/30 border border-purple-400/50 flex items-center justify-center shadow-2xl">
            <UploadCloud className="w-10 h-10 text-purple-300 animate-bounce" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
          Import PDF to Launch Studio Workspace
        </h1>
        <p className="text-sm text-slate-400 max-w-md mb-8">
          No more jumping between tools or re-uploading. Rotate, watermark, compress, sign, and organize pages seamlessly in a single in-place view.
        </p>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-8">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="application/pdf"
            className="hidden"
            onChange={handleLaunch}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-600/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <Layers className="w-4 h-4" />
            <span>Select PDF Files (Multi-Select)</span>
          </button>

          <Link
            href={`/${locale}/tools`}
            className="px-6 py-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Grid className="w-4 h-4" />
            <span>Back to All Tools</span>
          </Link>
        </div>

        {/* Live Dynamic Status Chips */}
        <div className="grid grid-cols-3 gap-2 w-full pt-6 border-t border-purple-500/20 text-[11px] text-slate-400">
          <div className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-slate-900/50 border border-slate-800/80">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Client WASM</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-slate-900/50 border border-slate-800/80">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% In-Memory</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-slate-900/50 border border-slate-800/80">
            <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
            <span>Multi-Tab Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
