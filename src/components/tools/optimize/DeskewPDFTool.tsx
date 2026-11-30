'use client';
import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { Download, RefreshCw, Compass } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function DeskewPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleDeskew = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const pages = doc.getPages();

      pages.forEach(p => {
        p.setRotation(degrees((p.getRotation().angle + angle + 360) % 360));
      });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deskewed-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Rotation angle applied successfully!');
    } catch (err: any) {
      toast.error('Angle adjustment failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Compass className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Adjust Rotation</h3>
          <p className="text-zinc-400 text-sm">Adjust page orientation angles in-browser</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Rotation Offset: {angle}°</h2>
          <input
            type="range"
            min="-180"
            max="180"
            step="15"
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="w-full accent-purple-500"
          />
          <button
            onClick={handleDeskew}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Apply & Download
          </button>
        </div>
      )}
    </div>
  );
}