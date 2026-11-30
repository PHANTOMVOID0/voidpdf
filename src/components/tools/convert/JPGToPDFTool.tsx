'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function JPGToPDFTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const arr = Array.from(e.target.files);
      setFiles(arr);
      toast.success(`Selected ${arr.length} images`);
    }
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const doc = await PDFDocument.create();
      for (const file of files) {
        const buf = await file.arrayBuffer();
        const img = await doc.embedJpg(buf);
        const { width, height } = img.scale(1);
        const page = doc.addPage([width, height]);
        page.drawImage(img, { x: 0, y: 0, width, height });
      }
      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'converted-images.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('JPG images converted to PDF!');
    } catch (err: any) {
      toast.error('Conversion failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {files.length === 0 ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" multiple accept="image/jpeg,image/jpg" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <ImageIcon className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload JPG Images</h3>
          <p className="text-zinc-400 text-sm">Convert multiple JPG files into a single PDF</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">{files.length} JPG images selected</h2>
          <button
            onClick={handleConvert}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Convert to PDF & Download
          </button>
        </div>
      )}
    </div>
  );
}