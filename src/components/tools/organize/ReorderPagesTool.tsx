'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function ReorderPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setPageOrder(Array.from({ length: doc.getPageCount() }, (_, i) => i));
    toast.success(`Loaded ${f.name} (${doc.getPageCount()} pages)`);
  };

  const movePage = (from: number, to: number) => {
    if (to < 0 || to >= pageOrder.length) return;
    setPageOrder(prev => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleSave = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const newDoc = await PDFDocument.create();

      const copied = await newDoc.copyPages(srcDoc, pageOrder);
      copied.forEach(p => newDoc.addPage(p));

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reordered-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Reordered PDF saved!');
    } catch (err: any) {
      toast.error('Reordering failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <MoveHorizontal className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Reorder Pages</h3>
          <p className="text-zinc-400 text-sm">Shift pages left or right into your preferred sequence</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="cosmic-gray-glass p-6 rounded-2xl flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{file.name}</h2>
              <p className="text-xs text-zinc-400">Shift pages using arrow controls</p>
            </div>
            <button
              onClick={handleSave}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center gap-2"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Save New Order
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {pageOrder.map((origIdx, currentIdx) => (
              <div key={origIdx} className="cosmic-gray-glass p-4 rounded-xl border border-white/10 flex flex-col items-center justify-between aspect-[3/4]">
                <span className="text-xs text-zinc-400 font-mono">Pos {currentIdx + 1}</span>
                <span className="text-2xl font-black text-purple-400">Page {origIdx + 1}</span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentIdx === 0}
                    onClick={() => movePage(currentIdx, currentIdx - 1)}
                    className="p-1 hover:bg-white/10 rounded disabled:opacity-20 text-white"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={currentIdx === pageOrder.length - 1}
                    onClick={() => movePage(currentIdx, currentIdx + 1)}
                    className="p-1 hover:bg-white/10 rounded disabled:opacity-20 text-white"
                  >
                    <ArrowRight className="w-4 h-4" />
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