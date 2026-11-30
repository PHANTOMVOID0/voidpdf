'use client';
import React, { useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { Upload, Download, RefreshCw, Type } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function EditPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>('voidpdf text stamp');
  const [fontSize, setFontSize] = useState<number>(24);
  const [posX, setPosX] = useState<number>(50);
  const [posY, setPosY] = useState<number>(50);
  const [color, setColor] = useState<string>('#9333ea');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleSave = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const doc = await PDFDocument.load(arrayBuffer);
      doc.registerFontkit(fontkit);

      const pages = doc.getPages();
      const firstPage = pages[0];
      const { height } = firstPage.getSize();

      const hexToRgb = (hex: string) => {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        return rgb(r, g, b);
      };

      try {
        const fontRes = await fetch('https://cdn.jsdelivr.net/fontsource/fonts/noto-sans-bengali@latest/bn-400-normal.ttf');
        if (fontRes.ok) {
          const fontBuf = await fontRes.arrayBuffer();
          const customFont = await doc.embedFont(fontBuf);
          firstPage.drawText(text, {
            x: posX,
            y: height - posY,
            size: fontSize,
            font: customFont,
            color: hexToRgb(color),
          });
        } else {
          throw new Error('Fallback to standard');
        }
      } catch {
        const helvetica = await doc.embedFont(StandardFonts.Helvetica);
        firstPage.drawText(text, {
          x: posX,
          y: height - posY,
          size: fontSize,
          font: helvetica,
          color: hexToRgb(color),
        });
      }

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Edited PDF exported successfully!');
    } catch (err: any) {
      toast.error('Failed to edit PDF: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Upload className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Add Text & Annotations</h3>
          <p className="text-zinc-400 text-sm">Supports Unicode, Bengali typography, and exact positioning</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Type className="w-5 h-5 text-purple-400" /> PDF Text Stamping Studio
            </h2>
            <button
              onClick={handleSave}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center gap-2"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Save & Download
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Text Content (Bangla / English / Unicode)</label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Font Size ({fontSize}px)</label>
                  <input
                    type="range"
                    min="10"
                    max="72"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Color</label>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-9 bg-transparent cursor-pointer rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">X Offset ({posX}px)</label>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={posX}
                  onChange={(e) => setPosX(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Y Offset ({posY}px)</label>
                <input
                  type="range"
                  min="0"
                  max="700"
                  value={posY}
                  onChange={(e) => setPosY(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}