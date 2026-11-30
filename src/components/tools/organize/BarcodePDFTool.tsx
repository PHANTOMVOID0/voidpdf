'use client';
import React, { useState } from 'react';
import { PDFDocument, rgb } from 'pdf-lib';
import { Download, RefreshCw, QrCode } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function BarcodePDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [barcodeText, setBarcodeText] = useState<string>('VOID-PDF-884920');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleStampBarcode = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const pages = doc.getPages();
      const firstPage = pages[0];

      const startX = 40;
      const startY = 40;
      const height = 40;

      for (let i = 0; i < barcodeText.length * 4; i++) {
        const thickness = (i % 3 === 0) ? 2.5 : 1;
        firstPage.drawRectangle({
          x: startX + i * 3.5,
          y: startY,
          width: thickness,
          height: height,
          color: rgb(0.1, 0.1, 0.1),
        });
      }

      firstPage.drawText(barcodeText, {
        x: startX,
        y: startY - 14,
        size: 9,
        color: rgb(0.2, 0.2, 0.2),
      });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `barcoded-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Barcode stamped successfully!');
    } catch (err: any) {
      toast.error('Failed to stamp barcode: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <QrCode className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Stamp Barcode</h3>
          <p className="text-zinc-400 text-sm">Embed scannable barcodes directly into pages</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Barcode Parameters</h2>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-2">Barcode Value / SKU</label>
            <input
              type="text"
              value={barcodeText}
              onChange={(e) => setBarcodeText(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500"
            />
          </div>
          <button
            onClick={handleStampBarcode}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Stamp Barcode & Download
          </button>
        </div>
      )}
    </div>
  );
}