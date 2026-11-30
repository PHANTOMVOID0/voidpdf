'use client';
import React, { useState } from 'react';
import { Upload, GitCompare } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function ComparePDFTool() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="cosmic-gray-glass p-8 text-center rounded-2xl border border-white/10 relative">
          <input type="file" accept=".pdf" onChange={(e) => { setFileA(e.target.files?.[0] || null); toast.success('Loaded Document A'); }} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Upload className="w-12 h-12 mx-auto mb-3 text-purple-400" />
          <h3 className="text-lg font-bold text-white mb-1">Document A (Original)</h3>
          <p className="text-xs text-zinc-400">{fileA ? fileA.name : 'Click to select first PDF'}</p>
        </div>
        <div className="cosmic-gray-glass p-8 text-center rounded-2xl border border-white/10 relative">
          <input type="file" accept=".pdf" onChange={(e) => { setFileB(e.target.files?.[0] || null); toast.success('Loaded Document B'); }} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Upload className="w-12 h-12 mx-auto mb-3 text-rose-400" />
          <h3 className="text-lg font-bold text-white mb-1">Document B (Modified)</h3>
          <p className="text-xs text-zinc-400">{fileB ? fileB.name : 'Click to select second PDF'}</p>
        </div>
      </div>

      {fileA && fileB && (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 text-center space-y-4">
          <GitCompare className="w-12 h-12 mx-auto text-purple-400" />
          <h3 className="text-lg font-bold text-white">Both Documents Loaded</h3>
          <p className="text-xs text-zinc-400">Selected: {fileA.name} ({Math.round(fileA.size / 1024)} KB) vs {fileB.name} ({Math.round(fileB.size / 1024)} KB)</p>
        </div>
      )}
    </div>
  );
}