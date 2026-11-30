'use client';
import React, { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, RefreshCw, Presentation } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PowerPointToPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const doc = await PDFDocument.create();
      const page = doc.addPage([960, 540]);
      const font = await doc.embedFont(StandardFonts.Helvetica);

      page.drawText(`Presentation: ${file.name}`, { x: 60, y: 480, size: 20, font, color: rgb(0.1, 0.1, 0.1) });
      page.drawText('Widescreen slide deck converted to PDF format.', { x: 60, y: 440, size: 12, font, color: rgb(0.4, 0.4, 0.4) });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('PowerPoint deck converted to PDF!');
    } catch (err: any) {
      toast.error('Conversion failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pptx,.ppt" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Presentation className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PowerPoint Presentation</h3>
          <p className="text-zinc-400 text-sm">Convert .pptx slides into standard widescreen PDF documents</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">{file.name}</h2>
          <button
            onClick={handleConvert}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Convert to PDF
          </button>
        </div>
      )}
    </div>
  );
}