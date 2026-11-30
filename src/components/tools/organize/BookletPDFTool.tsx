'use client';
import React, { useState } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { Download, RefreshCw, BookOpen } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function BookletPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleMakeBooklet = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const newDoc = await PDFDocument.create();

      let pageCount = srcDoc.getPageCount();
      const padCount = (4 - (pageCount % 4)) % 4;
      for (let i = 0; i < padCount; i++) {
        srcDoc.addPage(PageSizes.A4);
      }
      pageCount = srcDoc.getPageCount();

      const [sheetWidth, sheetHeight] = PageSizes.A4;

      for (let i = 0; i < pageCount / 2; i += 2) {
        const sheet1 = newDoc.addPage([sheetHeight, sheetWidth]);
        const [pLeft1] = await newDoc.embedPages([srcDoc.getPage(pageCount - 1 - i)]);
        const [pRight1] = await newDoc.embedPages([srcDoc.getPage(i)]);
        sheet1.drawPage(pLeft1, { x: 20, y: 20, width: sheetHeight / 2 - 30, height: sheetWidth - 40 });
        sheet1.drawPage(pRight1, { x: sheetHeight / 2 + 10, y: 20, width: sheetHeight / 2 - 30, height: sheetWidth - 40 });

        const sheet2 = newDoc.addPage([sheetHeight, sheetWidth]);
        const [pLeft2] = await newDoc.embedPages([srcDoc.getPage(i + 1)]);
        const [pRight2] = await newDoc.embedPages([srcDoc.getPage(pageCount - 2 - i)]);
        sheet2.drawPage(pLeft2, { x: 20, y: 20, width: sheetHeight / 2 - 30, height: sheetWidth - 40 });
        sheet2.drawPage(pRight2, { x: sheetHeight / 2 + 10, y: 20, width: sheetHeight / 2 - 30, height: sheetWidth - 40 });
      }

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `booklet-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Booklet imposition created!');
    } catch (err: any) {
      toast.error('Booklet creation failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Create Booklet</h3>
          <p className="text-zinc-400 text-sm">Automatically imposes sheets for double-sided folding and binding</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Generate Foldable Booklet for {file.name}</h2>
          <p className="text-sm text-zinc-400">Pages will be padded and ordered for standard duplex booklet printing.</p>
          <button
            onClick={handleMakeBooklet}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Build & Download Booklet
          </button>
        </div>
      )}
    </div>
  );
}