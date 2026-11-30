'use client';
import React, { useState } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { Download, RefreshCw, Maximize } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PosterPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [gridSize, setGridSize] = useState<number>(2);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleMakePoster = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const newDoc = await PDFDocument.create();
      const firstPage = srcDoc.getPages()[0];
      const [tileW, tileH] = PageSizes.A4;

      const [embed] = await newDoc.embedPages([firstPage]);

      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          const sheet = newDoc.addPage([tileW, tileH]);
          sheet.drawPage(embed, {
            x: -col * tileW,
            y: -(gridSize - 1 - row) * tileH,
            width: tileW * gridSize,
            height: tileH * gridSize,
          });
        }
      }

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poster-${gridSize}x${gridSize}-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success(`Poster split into ${gridSize * gridSize} printable sheets!`);
    } catch (err: any) {
      toast.error('Poster split failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Maximize className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Tile as Poster</h3>
          <p className="text-zinc-400 text-sm">Split high-res graphics across standard A4 sheets for banner printing</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Poster Grid Size</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setGridSize(2)}
              className={`p-4 rounded-xl border text-center ${gridSize === 2 ? 'border-purple-500 bg-purple-950/30' : 'border-white/10'}`}
            >
              <div className="text-lg font-bold text-white">2 x 2 Grid</div>
              <div className="text-xs text-zinc-400">4 sheets total (200% size)</div>
            </button>
            <button
              onClick={() => setGridSize(3)}
              className={`p-4 rounded-xl border text-center ${gridSize === 3 ? 'border-purple-500 bg-purple-950/30' : 'border-white/10'}`}
            >
              <div className="text-lg font-bold text-white">3 x 3 Grid</div>
              <div className="text-xs text-zinc-400">9 sheets total (300% size)</div>
            </button>
          </div>
          <button
            onClick={handleMakePoster}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Generate Poster Tiles
          </button>
        </div>
      )}
    </div>
  );
}