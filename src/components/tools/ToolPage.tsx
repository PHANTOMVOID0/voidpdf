'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Zap, ShieldCheck } from 'lucide-react';
import { type Locale } from '@/lib/i18n/config';
import { type Tool } from '@/types/tool';

export interface ToolPageProps {
  tool: any;
  content?: any;
  locale?: string;
  localizedRelatedTools?: any;
  children?: React.ReactNode;
  [key: string]: any;
}

export function ToolPage({ tool, locale, children }: ToolPageProps) {
  return (
    <div className="min-h-screen text-zinc-100 flex flex-col justify-between selection:bg-purple-500 selection:text-white pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full pt-8 space-y-6">
        
        {/* Minimal Breadcrumb & Back */}
        <div className="flex items-center justify-between">
          <Link
            href={`/${locale}/tools`}
            className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-purple-300 transition-colors bg-zinc-950/80 border border-zinc-800/80 px-3 py-1.5 rounded-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> ALL TOOLS
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-2.5 py-1 rounded-md flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> 100% IN-MEMORY
            </span>
            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-900/60 px-2.5 py-1 rounded-md flex items-center gap-1">
              <Zap className="w-3 h-3" /> WASM ACCELERATED
            </span>
          </div>
        </div>

        {/* Minimal Tool Header (No heavy essays) */}
        <div className="text-center space-y-2 py-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {tool.title || tool.id}
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto">
            {tool.description}
          </p>
        </div>

        {/* The Tool Execution Canvas / Workspace */}
        <div className="relative rounded-2xl bg-[#080811]/90 border border-zinc-800/80 p-4 sm:p-6 shadow-[0_0_35px_rgba(0,0,0,0.8)]">
          {children}
        </div>
      </div>
    </div>
  );
}
