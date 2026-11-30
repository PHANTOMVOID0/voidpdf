'use client';
import React, { useState, useEffect, useRef } from 'react';
import * as pdfjs from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, BookOpen } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PDFReaderTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfInstance, setPdfInstance] = useState<any>(null);
  const [pageNum, setPageNum] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const renderPage = async (pdfDoc: any, num: number, zoom: number) => {
    if (!pdfDoc) return;
    const page = await pdfDoc.getPage(num);
    const viewport = page.getViewport({ scale: zoom });
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport }).promise;
      }
    }
  };

  useEffect(() => {
    if (pdfInstance) {
      renderPage(pdfInstance, pageNum, scale);
    }
  }, [pdfInstance, pageNum, scale]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: buf });
    const pdf = await loadingTask.promise;
    setPdfInstance(pdf);
    setTotalPages(pdf.numPages);
    setPageNum(1);
    toast.success(`Loaded ${f.name}`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Read</h3>
          <p className="text-zinc-400 text-sm">Dark mode reader with page navigation and zoom</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="cosmic-gray-glass p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-white">{file.name}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setScale(s => Math.max(0.6, Number((s - 0.2).toFixed(1))))} className="p-1.5 hover:bg-white/10 rounded text-white">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs text-zinc-300 font-mono">{Math.round(scale * 100)}%</span>
              <button onClick={() => setScale(s => Math.min(2.5, Number((s + 0.2).toFixed(1))))} className="p-1.5 hover:bg-white/10 rounded text-white">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button disabled={pageNum <= 1} onClick={() => setPageNum(p => Math.max(1, p - 1))} className="p-1.5 hover:bg-white/10 rounded disabled:opacity-20 text-white">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs text-zinc-300 font-mono">Page {pageNum} / {totalPages}</span>
              <button disabled={pageNum >= totalPages} onClick={() => setPageNum(p => Math.min(totalPages, p + 1))} className="p-1.5 hover:bg-white/10 rounded disabled:opacity-20 text-white">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="cosmic-gray-glass p-6 rounded-2xl flex justify-center overflow-auto border border-white/10 max-h-[80vh]">
            <canvas ref={canvasRef} className="rounded-lg shadow-2xl max-w-full" />
          </div>
        </div>
      )}
    </div>
  );
}