'use client';

import React from 'react';
import Link from 'next/link';
import { type Tool } from '@/types/tool';
import { type Locale } from '@/lib/i18n/config';
import {
  Merge,
  Split,
  Scissors,
  Minimize2,
  PenTool,
  Edit3,
  Lock,
  Unlock,
  Stamp,
  ScanText,
  Image,
  RotateCw,
  Crop,
  Trash2,
  Repeat,
  FileCode,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  Zap,
  Sparkles,
  ShieldAlert,
  FileDown,
  Eye,
} from 'lucide-react';

export interface ToolCardProps {
  tool: Tool;
  locale: Locale;

  [key: string]: any;
}

// Convert slug (e.g., "pdf-multi-tool" -> "PDF Multi Tool", "pdf-to-docx" -> "PDF to DOCX")
function formatToolTitle(id: string, currentTitle?: string): string {
  if (currentTitle && !currentTitle.includes('-') && currentTitle !== id) {
    return currentTitle;
  }
  return id
    .split('-')
    .map((word) => {
      const upper = word.toUpperCase();
      if (['PDF', 'DOCX', 'PPTX', 'JPG', 'PNG', 'OCR', 'SVG', 'ZIP', 'JSON', 'HTML', 'TIFF', 'EPUB', 'TXT'].includes(upper)) {
        return upper;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

// Dynamic Icon Matching based on tool slug
function getToolIcon(id: string) {
  const s = id.toLowerCase();
  if (s.includes('merge') || s.includes('combine')) return Merge;
  if (s.includes('split') || s.includes('extract')) return Split;
  if (s.includes('compress') || s.includes('shrink')) return Minimize2;
  if (s.includes('sign') || s.includes('signature')) return PenTool;
  if (s.includes('edit') || s.includes('annotat')) return Edit3;
  if (s.includes('protect') || s.includes('encrypt')) return Lock;
  if (s.includes('unlock') || s.includes('decrypt')) return Unlock;
  if (s.includes('watermark') || s.includes('stamp')) return Stamp;
  if (s.includes('ocr') || s.includes('scan')) return ScanText;
  if (s.includes('image') || s.includes('jpg') || s.includes('png')) return Image;
  if (s.includes('rotate')) return RotateCw;
  if (s.includes('crop')) return Crop;
  if (s.includes('delete') || s.includes('remove')) return Trash2;
  if (s.includes('word') || s.includes('docx')) return FileCode;
  if (s.includes('excel') || s.includes('table')) return FileSpreadsheet;
  if (s.includes('convert')) return Repeat;
  if (s.includes('sanitize') || s.includes('redact')) return ShieldAlert;
  if (s.includes('read') || s.includes('view')) return Eye;
  return Layers;
}

// Distinct category theme colors
const CATEGORY_STYLES: Record<string, { badge: string; iconBg: string; iconColor: string; borderHover: string; glow: string }> = {
  'organize-manage': {
    badge: 'text-purple-400 bg-purple-950/60 border-purple-800/60',
    iconBg: 'bg-purple-950/50 border-purple-700/50',
    iconColor: 'text-purple-300',
    borderHover: 'group-hover:border-purple-500/80',
    glow: 'group-hover:shadow-[0_0_25px_rgba(168,85,247,0.22)]',
  },
  'edit-annotate': {
    badge: 'text-cyan-400 bg-cyan-950/60 border-cyan-800/60',
    iconBg: 'bg-cyan-950/50 border-cyan-700/50',
    iconColor: 'text-cyan-300',
    borderHover: 'group-hover:border-cyan-500/80',
    glow: 'group-hover:shadow-[0_0_25px_rgba(6,182,212,0.22)]',
  },
  'convert-to-pdf': {
    badge: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60',
    iconBg: 'bg-emerald-950/50 border-emerald-700/50',
    iconColor: 'text-emerald-300',
    borderHover: 'group-hover:border-emerald-500/80',
    glow: 'group-hover:shadow-[0_0_25px_rgba(16,185,129,0.22)]',
  },
  'convert-from-pdf': {
    badge: 'text-amber-400 bg-amber-950/60 border-amber-800/60',
    iconBg: 'bg-amber-950/50 border-amber-700/50',
    iconColor: 'text-amber-300',
    borderHover: 'group-hover:border-amber-500/80',
    glow: 'group-hover:shadow-[0_0_25px_rgba(245,158,11,0.22)]',
  },
  'optimize-repair': {
    badge: 'text-rose-400 bg-rose-950/60 border-rose-800/60',
    iconBg: 'bg-rose-950/50 border-rose-700/50',
    iconColor: 'text-rose-300',
    borderHover: 'group-hover:border-rose-500/80',
    glow: 'group-hover:shadow-[0_0_25px_rgba(244,63,94,0.22)]',
  },
  'secure-pdf': {
    badge: 'text-blue-400 bg-blue-950/60 border-blue-800/60',
    iconBg: 'bg-blue-950/50 border-blue-700/50',
    iconColor: 'text-blue-300',
    borderHover: 'group-hover:border-blue-500/80',
    glow: 'group-hover:shadow-[0_0_25px_rgba(59,130,246,0.22)]',
  },
};

export function ToolCard({ tool, locale }: ToolCardProps) {
  const title = formatToolTitle(tool.id, tool.title);
  const IconComponent = getToolIcon(tool.id);
  const categoryStyle = CATEGORY_STYLES[tool.category] || CATEGORY_STYLES['organize-manage'];

  const description =
    tool.description ||
    `Process and transform ${title} in-memory using ultra-fast WebAssembly.`;

  return (
    <Link
      href={`/${locale}/tools/${(tool as any).slug || tool.id}`}
      className={`group relative rounded-2xl bg-gradient-to-b from-zinc-900/70 via-[#070711]/90 to-[#030308] border border-white/[0.07] ${categoryStyle.borderHover} p-5 transition-all duration-300 ${categoryStyle.glow} hover:-translate-y-1.5 active:scale-[0.98] flex flex-col justify-between backdrop-blur-xl overflow-hidden`}
    >
      {/* Ambient Top Light Beam */}
      <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:via-purple-400/60 transition-all duration-500" />

      <div>
        {/* Header Micro-Row */}
        <div className="flex items-center justify-between mb-4">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center ${categoryStyle.iconBg} ${categoryStyle.iconColor} group-hover:scale-110 group-hover:rotate-2 shadow-lg transition-all duration-300`}
          >
            <IconComponent className="w-5 h-5" />
          </div>

          <span
            className={`text-[10px] font-mono tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${categoryStyle.badge}`}
          >
            {tool.category?.split('-')[0] || 'MODULE'}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-base text-zinc-100 group-hover:text-white group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.4)] transition-all">
          {title}
        </h3>

        {/* Concise Description */}
        <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed font-normal">
          {description}
        </p>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs font-mono text-zinc-500 group-hover:text-zinc-200 transition-colors">
        <span className="flex items-center gap-1.5">
          <Zap className="w-3 h-3 text-cyan-400 fill-cyan-400" /> ZERO-TRACE
        </span>
        <span className="flex items-center gap-1 font-semibold group-hover:translate-x-1 transition-transform text-purple-400">
          EXECUTE <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
}
