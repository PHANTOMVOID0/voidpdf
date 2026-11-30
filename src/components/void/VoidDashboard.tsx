'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, ShieldAlert, Cpu, Sparkles, Zap, FileText } from 'lucide-react';
import BlackHoleHero from './BlackHoleHero';
import { allTools } from '@/config/tools';

const VOID_CATEGORIES = [
  { id: 'all', label: 'All Modules' },
  { id: 'organize', label: 'Organize' },
  { id: 'edit-annotate', label: 'Edit & Sign' },
  { id: 'convert-to-pdf', label: 'Convert to PDF' },
  { id: 'convert-from-pdf', label: 'Convert from PDF' },
  { id: 'optimize-repair', label: 'Optimize' },
  { id: 'security', label: 'Security' },
];

export default function VoidDashboard({ locale = 'en' }: { locale?: string }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Extract all tools from your repo's config/tools registry
  const filteredTools = useMemo(() => {
    const list = Object.values(allTools || {});
    return list.filter((tool: any) => {
      const matchesCategory =
        selectedCategory === 'all' || tool.category === selectedCategory;
      const matchesSearch =
        tool.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.id?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#020205] text-zinc-100 selection:bg-purple-500 selection:text-white">
      {/* Black Hole Hero & Event Horizon */}
      <div className="relative">
        <BlackHoleHero />

        {/* Foreground Content floating over the Singularity */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono font-medium tracking-wide bg-purple-950/60 text-purple-300 border border-purple-800/60 backdrop-blur-md mb-3 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            ZERO-TRACE • IN-MEMORY WEB ASSEMBLY
          </div>

          <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.2)]">
            VOID <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-cyan-400">PDF</span>
          </h1>

          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mt-3 font-normal leading-relaxed">
            Your files enter the event horizon, are processed directly in browser memory, and vanish without leaving a trace on any server.
          </p>

          {/* Interactive Search Console */}
          <div className="mt-8 w-full max-w-lg pointer-events-auto px-4">
            <div className="relative group">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-purple-400 transition-colors" />
              <input
                type="text"
                placeholder="Search modules (e.g., merge, sign, convert, protect)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus:border-purple-500/80 focus:ring-4 focus:ring-purple-950/50 backdrop-blur-xl text-zinc-100 placeholder-zinc-500 outline-none transition-all duration-200 text-sm shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Tool Deck Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Navigation Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none border-b border-zinc-900">
          {VOID_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-purple-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.4)]'
                  : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-zinc-800/60'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Status Metrics Bar */}
        <div className="flex justify-between items-center my-6 text-xs text-zinc-500 font-mono">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>ACTIVE MODULES: {filteredTools.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-400" />
            <span>ENCRYPTION: 100% CLIENT MEMORY</span>
          </div>
        </div>

        {/* Floating Void Module Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredTools.map((tool: any) => (
            <Link
              key={tool.id}
              href={`/${locale}/tools/${(tool as any).slug || tool.id}`}
              className="group relative bg-[#09090f]/70 border border-zinc-800/80 hover:border-purple-500/60 hover:bg-[#0e0e18] p-5 rounded-2xl transition-all duration-300 hover:shadow-[0_0_25px_rgba(147,51,234,0.15)] hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-950/40 border border-purple-800/40 text-purple-300 flex items-center justify-center group-hover:scale-110 group-hover:border-purple-500 transition-all">
                    <FileText className="w-5 h-5 text-purple-400" />
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-cyan-400" /> WASM
                  </span>
                </div>

                <h3 className="font-semibold text-base text-zinc-100 group-hover:text-purple-300 transition-colors">
                  {tool.title || tool.id}
                </h3>
                <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {tool.description || 'Process this document in-memory using WebAssembly.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-900/80 flex items-center justify-between text-[11px] font-mono text-zinc-500 group-hover:text-purple-400">
                <span>EXECUTE MODULE</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}