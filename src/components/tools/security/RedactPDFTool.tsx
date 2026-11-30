'use client';
import React, { useState } from 'react';
import { PDFDocument, rgb } from 'pdf-lib';
import { RefreshCw, EyeOff } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function RedactPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [boxY, setBoxY] = useState<number>(100);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleRedact = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const firstPage = doc.getPages()[0];
      const { width, height } = firstPage.getSize();

      firstPage.drawRectangle({
        x: 50,
        y: height - boxY - 30,
        width: width - 100,
        height: 30,
        color: rgb(0, 0, 0),
      });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `redacted-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Blackout bar applied!');
    } catch (err: any) {
      toast.error('Redaction failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <EyeOff className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Redact</h3>
          <p className="text-zinc-400 text-sm">Place an opaque blackout bar on the first page</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Redaction Settings for {file.name}</h2>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-2">Vertical Redaction Line ({boxY}px)</label>
            <input
              type="range"
              min="50"
              max="700"
              value={boxY}
              onChange={(e) => setBoxY(Number(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>
          <button
            onClick={handleRedact}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <EyeOff className="w-5 h-5" />}
            Apply Redaction & Download
          </button>
        </div>
      )}
    </div>
  );
}