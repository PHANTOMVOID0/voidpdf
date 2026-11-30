'use client';
import React, { useState } from 'react';
import { PDFDocument, degrees, rgb } from 'pdf-lib';
import { Upload, Download, RefreshCw, Trash2, RotateCw } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PDFMultiTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pages, setPages] = useState<{ index: number; rotation: number; deleted: boolean }[]>([]);
  const [watermark, setWatermark] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const arrayBuffer = await f.arrayBuffer();
    const doc = await PDFDocument.load(arrayBuffer);
    const count = doc.getPageCount();
    setPageCount(count);
    setPages(Array.from({ length: count }, (_, i) => ({ index: i, rotation: 0, deleted: false })));
    toast.success(`Loaded ${f.name} (${count} pages)`);
  };

  const rotatePage = (idx: number) => {
    setPages(prev => prev.map(p => p.index === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p));
  };

  const toggleDelete = (idx: number) => {
    setPages(prev => prev.map(p => p.index === idx ? { ...p, deleted: !p.deleted } : p));
  };

  const handleProcessAndDownload = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(arrayBuffer);
      const newDoc = await PDFDocument.create();

      const validPages = pages.filter(p => !p.deleted);
      if (validPages.length === 0) {
        toast.error('All pages are deleted!');
        setIsProcessing(false);
        return;
      }

      for (const p of validPages) {
        const [copied] = await newDoc.copyPages(srcDoc, [p.index]);
        if (p.rotation !== 0) {
          copied.setRotation(degrees((copied.getRotation().angle + p.rotation) % 360));
        }
        if (watermark.trim()) {
          const { width, height } = copied.getSize();
          copied.drawText(watermark, {
            x: width / 4,
            y: height / 2,
            size: 32,
            color: rgb(0.7, 0.2, 0.4),
            rotate: degrees(45),
            opacity: 0.35,
          });
        }
        newDoc.addPage(copied);
      }

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `voidpdf-multi-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Multi-tool processing complete!');
    } catch (err: any) {
      toast.error('Failed to process PDF: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Upload className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Drop your PDF here for Multi-Tool editing</h3>
          <p className="text-zinc-400 text-sm">Merge, rotate, delete pages, and add watermarks in real-time</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="cosmic-gray-glass p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">{file.name}</h2>
              <p className="text-xs text-zinc-400">{pageCount} total pages • {pages.filter(p => !p.deleted).length} active</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Watermark text (optional)..."
                value={watermark}
                onChange={(e) => setWatermark(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleProcessAndDownload}
                disabled={isProcessing}
                className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 via-violet-600 to-rose-600 hover:brightness-110 text-white flex items-center gap-2 shadow-lg shadow-purple-900/40"
              >
                {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Export PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {pages.map((p) => (
              <div
                key={p.index}
                className={`cosmic-gray-glass p-4 rounded-xl border relative flex flex-col items-center justify-between transition-all ${
                  p.deleted ? 'opacity-40 border-rose-500/30' : 'border-white/10 hover:border-purple-500/50'
                }`}
              >
                <div className="w-full aspect-[3/4] bg-zinc-900/80 rounded-lg flex items-center justify-center border border-white/5 relative overflow-hidden">
                  <span className="text-2xl font-black text-white/20 select-none">#{p.index + 1}</span>
                  {p.rotation > 0 && (
                    <span className="absolute top-2 left-2 text-[10px] bg-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded font-mono">
                      {p.rotation}°
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between w-full mt-3 pt-2 border-t border-white/5">
                  <button onClick={() => rotatePage(p.index)} className="p-1.5 hover:bg-white/10 rounded text-zinc-300">
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggleDelete(p.index)} className={`p-1.5 rounded ${p.deleted ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-rose-400 hover:bg-rose-500/10'}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}