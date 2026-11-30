'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, Scissors } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function ExtractPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageRange, setPageRange] = useState<string>('1');
  const [totalPages, setTotalPages] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setTotalPages(doc.getPageCount());
    setPageRange(`1-${Math.min(doc.getPageCount(), 3)}`);
    toast.success(`Loaded ${f.name} (${doc.getPageCount()} pages)`);
  };

  const handleExtract = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const newDoc = await PDFDocument.create();

      const pageIndices: number[] = [];
      const parts = pageRange.split(',').map(s => s.trim());
      for (const part of parts) {
        if (part.includes('-')) {
          const [start, end] = part.split('-').map(Number);
          for (let i = start; i <= end; i++) {
            if (i >= 1 && i <= totalPages) pageIndices.push(i - 1);
          }
        } else {
          const p = Number(part);
          if (p >= 1 && p <= totalPages) pageIndices.push(p - 1);
        }
      }

      const uniqueIndices = Array.from(new Set(pageIndices));
      if (uniqueIndices.length === 0) {
        toast.error('No valid pages specified in range!');
        setIsProcessing(false);
        return;
      }

      const copied = await newDoc.copyPages(srcDoc, uniqueIndices);
      copied.forEach(page => newDoc.addPage(page));

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extracted-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success(`Extracted ${uniqueIndices.length} pages successfully!`);
    } catch (err: any) {
      toast.error('Extraction failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Scissors className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Extract Pages</h3>
          <p className="text-zinc-400 text-sm">Specify custom page ranges like 1-5, 8, 11-14</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Extract Pages from {file.name}</h2>
          <p className="text-sm text-zinc-400">Total available pages: <span className="text-purple-400 font-bold">{totalPages}</span></p>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-2">Page Range (e.g. 1-3, 5, 7-9)</label>
            <input
              type="text"
              value={pageRange}
              onChange={(e) => setPageRange(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-base focus:border-purple-500"
            />
          </div>

          <button
            onClick={handleExtract}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Extract & Download Pages
          </button>
        </div>
      )}
    </div>
  );
}