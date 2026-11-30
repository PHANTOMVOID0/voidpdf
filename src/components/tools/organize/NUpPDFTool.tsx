'use client';
import React, { useState } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { Download, RefreshCw, Grid } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function NUpPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [nUp, setNUp] = useState<number>(2);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleProcess = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const newDoc = await PDFDocument.create();
      const srcPages = srcDoc.getPages();

      const [sheetWidth, sheetHeight] = PageSizes.A4;

      if (nUp === 2) {
        for (let i = 0; i < srcPages.length; i += 2) {
          const sheet = newDoc.addPage([sheetHeight, sheetWidth]);
          const [embed1] = await newDoc.embedPages([srcPages[i]]);
          sheet.drawPage(embed1, {
            x: 20,
            y: 20,
            width: sheetHeight / 2 - 30,
            height: sheetWidth - 40,
          });
          if (i + 1 < srcPages.length) {
            const [embed2] = await newDoc.embedPages([srcPages[i + 1]]);
            sheet.drawPage(embed2, {
              x: sheetHeight / 2 + 10,
              y: 20,
              width: sheetHeight / 2 - 30,
              height: sheetWidth - 40,
            });
          }
        }
      } else {
        for (let i = 0; i < srcPages.length; i += 4) {
          const sheet = newDoc.addPage([sheetWidth, sheetHeight]);
          const w = (sheetWidth - 60) / 2;
          const h = (sheetHeight - 60) / 2;
          for (let slot = 0; slot < 4; slot++) {
            if (i + slot < srcPages.length) {
              const [embed] = await newDoc.embedPages([srcPages[i + slot]]);
              const col = slot % 2;
              const row = Math.floor(slot / 2);
              sheet.drawPage(embed, {
                x: 20 + col * (w + 20),
                y: sheetHeight - (row + 1) * (h + 20),
                width: w,
                height: h,
              });
            }
          }
        }
      }

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${nUp}-up-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success(`${nUp}-Up PDF created successfully!`);
    } catch (err: any) {
      toast.error('N-Up conversion failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Grid className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF for N-Up Layout</h3>
          <p className="text-zinc-400 text-sm">Combine multiple pages into a single sheet</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Select Layout Style</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setNUp(2)}
              className={`p-4 rounded-xl border text-center ${nUp === 2 ? 'border-purple-500 bg-purple-950/30' : 'border-white/10'}`}
            >
              <div className="text-lg font-bold text-white">2 Pages / Sheet</div>
              <div className="text-xs text-zinc-400">Side-by-side landscape layout</div>
            </button>
            <button
              onClick={() => setNUp(4)}
              className={`p-4 rounded-xl border text-center ${nUp === 4 ? 'border-purple-500 bg-purple-950/30' : 'border-white/10'}`}
            >
              <div className="text-lg font-bold text-white">4 Pages / Sheet</div>
              <div className="text-xs text-zinc-400">2x2 grid portrait layout</div>
            </button>
          </div>
          <button
            onClick={handleProcess}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Generate N-Up PDF
          </button>
        </div>
      )}
    </div>
  );
}