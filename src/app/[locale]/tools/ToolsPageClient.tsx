'use client';

import React, { useState, useMemo } from 'react';
import { Search, Cpu, Sparkles } from 'lucide-react';
import { ToolCard } from '@/components/tools/ToolCard';
import { getAllTools } from '@/config/tools';
import { type Locale } from '@/lib/i18n/config';

const CATEGORIES = [
  { id: 'all', label: 'All Modules' },
  { id: 'organize-manage', label: 'Organize' },
  { id: 'edit-annotate', label: 'Edit & Sign' },
  { id: 'convert-to-pdf', label: 'Convert To PDF' },
  { id: 'convert-from-pdf', label: 'Convert From PDF' },
  { id: 'optimize-repair', label: 'Optimize' },
  { id: 'secure-pdf', label: 'Security' },
];

export default function ToolsPageClient({ locale, localizedToolContent }: { locale: any; localizedToolContent?: any; [key: string]: any }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const allTools = getAllTools();

  const filtered = useMemo(() => {
    return allTools.filter((tool) => {
      const matchCat = selectedCat === 'all' || tool.category === selectedCat;
      const matchSearch =
        ((tool as any).title || (tool as any).name || "")?.toLowerCase().includes(search.toLowerCase()) ||
        ((tool as any).description || (tool as any).desc || "")?.toLowerCase().includes(search.toLowerCase()) ||
        ((tool as any).id || "")?.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCat, search, allTools]);

  return (
    <div className="min-h-screen text-zinc-100 selection:bg-purple-500 selection:text-white flex flex-col justify-between relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full py-10 space-y-8 flex-1 relative z-10">
        
        {/* Glowing Hero Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.08] pb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-purple-950/70 text-purple-300 border border-purple-800/70 backdrop-blur-md mb-3 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>THE ZERO-TRACE REGISTRY</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
              void<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-cyan-400">pdf</span> Modules
            </h1>
            <p className="text-sm text-zinc-400 mt-2 max-w-xl">
              132+ High-performance WebAssembly tools. Process documents entirely in your browser's private memory.
            </p>
          </div>

          {/* Glowing Futuristic Search Bar */}
          <div className="w-full md:w-96 relative group">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-purple-400 transition-colors" />
            <input
              type="text"
              placeholder="Search 132+ modules (e.g. merge, ocr, split)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-zinc-950/80 border border-white/[0.09] hover:border-purple-500/50 focus:border-purple-500 focus:ring-4 focus:ring-purple-950/40 text-sm text-zinc-100 placeholder-zinc-500 outline-none backdrop-blur-2xl transition-all shadow-xl"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500 hover:text-white px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800"
              >
                ESC
              </button>
            )}
          </div>
        </div>

        {/* Category Pills & Telemetry */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all whitespace-nowrap ${
                  selectedCat === cat.id
                    ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.4)] border border-purple-400/40'
                    : 'bg-zinc-950/70 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80 border border-white/[0.06]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
            <span className="flex items-center gap-1.5 bg-zinc-950/80 px-3 py-1.5 rounded-xl border border-white/[0.06]">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>{filtered.length} AVAILABLE</span>
            </span>
          </div>
        </div>

        {/* Robust Cyber Tool Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((tool) => (
            <ToolCard key={tool.id} tool={tool} locale={locale as any} />
          ))}
        </div>
      </div>

    </div>
  );
}
