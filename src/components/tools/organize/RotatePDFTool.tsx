'use client';
import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { Download, RefreshCw, RotateCw, RotateCcw } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function RotatePDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [rotations, setRotations] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setRotations(new Array(doc.getPageCount()).fill(0));
    toast.success(`Loaded ${f.name} (${doc.getPageCount()} pages)`);
  };

  const rotateAll = (deg: number) => {
    setRotations(prev => prev.map(r => (r + deg + 360) % 360));
  };

  const rotateSingle = (idx: number) => {
    setRotations(prev => prev.map((r, i) => i === idx ? (r + 90) % 360 : r));
  };

  const handleSave = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const pages = doc.getPages();

      pages.forEach((page, idx) => {
        const extra = rotations[idx] || 0;
        if (extra !== 0) {
          page.setRotation(degrees((page.getRotation().angle + extra) % 360));
        }
      });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rotated-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Rotated PDF downloaded!');
    } catch (err: any) {
      toast.error('Rotation failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <RotateCw className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Rotate</h3>
          <p className="text-zinc-400 text-sm">Rotate all pages at once or individual sheets</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="cosmic-gray-glass p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button onClick={() => rotateAll(90)} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5" /> Rotate All +90°
              </button>
              <button onClick={() => rotateAll(-90)} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" /> Rotate All -90°
              </button>
            </div>
            <button
              onClick={handleSave}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center gap-2"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Save Rotated PDF
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {rotations.map((deg, idx) => (
              <div
                key={idx}
                onClick={() => rotateSingle(idx)}
                className="cosmic-gray-glass p-4 rounded-xl border border-white/10 hover:border-purple-400 cursor-pointer transition-all flex flex-col items-center justify-center aspect-[3/4] relative"
              >
                <div style={{ transform: `rotate(${deg}deg)` }} className="transition-transform duration-300">
                  <span className="text-3xl font-black text-white/30">#{idx + 1}</span>
                </div>
                <span className="text-xs text-purple-400 font-mono mt-3">{deg}°</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}