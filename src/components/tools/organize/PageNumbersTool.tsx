'use client';
import React, { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, RefreshCw, Hash } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PageNumbersTool() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<'bottom-right' | 'bottom-center' | 'top-right'>('bottom-right');
  const [format, setFormat] = useState<'num' | 'page_n_of_total'>('page_n_of_total');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleAddNumbers = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();
        const text = format === 'num' ? `${idx + 1}` : `Page ${idx + 1} of ${total}`;
        const textWidth = font.widthOfTextAtSize(text, 10);

        let x = width - textWidth - 36;
        let y = 30;

        if (position === 'bottom-center') {
          x = (width - textWidth) / 2;
          y = 30;
        } else if (position === 'top-right') {
          x = width - textWidth - 36;
          y = height - 40;
        }

        page.drawText(text, {
          x,
          y,
          size: 10,
          font,
          color: rgb(0.3, 0.3, 0.3),
        });
      });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `numbered-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Page numbers stamped successfully!');
    } catch (err: any) {
      toast.error('Failed to add page numbers: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Hash className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Stamp Page Numbers</h3>
          <p className="text-zinc-400 text-sm">Choose position and numbering formats</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Numbering Settings for {file.name}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-2">Position</label>
              <select
                value={position}
                onChange={(e: any) => setPosition(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-center">Bottom Center</option>
                <option value="top-right">Top Right</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-2">Format</label>
              <select
                value={format}
                onChange={(e: any) => setFormat(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white"
              >
                <option value="page_n_of_total">Page X of Y</option>
                <option value="num">X (Number only)</option>
              </select>
            </div>
          </div>
          <button
            onClick={handleAddNumbers}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Apply & Download PDF
          </button>
        </div>
      )}
    </div>
  );
}