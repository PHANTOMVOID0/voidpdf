'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function DeletePagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<{ index: number; selected: boolean }[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    const count = doc.getPageCount();
    setPages(Array.from({ length: count }, (_, i) => ({ index: i, selected: false })));
    toast.success(`Loaded ${f.name} (${count} pages)`);
  };

  const togglePage = (idx: number) => {
    setPages(prev => prev.map(p => p.index === idx ? { ...p, selected: !p.selected } : p));
  };

  const handleDelete = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const newDoc = await PDFDocument.create();

      const remaining = pages.filter(p => !p.selected).map(p => p.index);
      if (remaining.length === 0) {
        toast.error('You cannot delete all pages!');
        setIsProcessing(false);
        return;
      }

      const copied = await newDoc.copyPages(srcDoc, remaining);
      copied.forEach(p => newDoc.addPage(p));

      const pdfBytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cleaned-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success(`Saved PDF without deleted pages!`);
    } catch (err: any) {
      toast.error('Failed to delete pages: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Trash2 className="w-16 h-16 mx-auto mb-4 text-rose-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Remove Pages</h3>
          <p className="text-zinc-400 text-sm">Click any page thumbnail to mark for removal</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="cosmic-gray-glass p-6 rounded-2xl flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{file.name}</h2>
              <p className="text-xs text-zinc-400">{pages.filter(p => p.selected).length} pages marked for deletion</p>
            </div>
            <button
              onClick={handleDelete}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl font-semibold bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-2"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Delete & Save PDF
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {pages.map((p) => (
              <div
                key={p.index}
                onClick={() => togglePage(p.index)}
                className={`cosmic-gray-glass p-4 rounded-xl border cursor-pointer transition-all flex flex-col items-center justify-center aspect-[3/4] relative ${
                  p.selected ? 'border-rose-500 bg-rose-950/30 ring-2 ring-rose-500' : 'border-white/10 hover:border-purple-400'
                }`}
              >
                <span className="text-3xl font-black text-white/30">#{p.index + 1}</span>
                {p.selected && (
                  <div className="absolute top-2 right-2 bg-rose-500 text-white p-1 rounded-full">
                    <Trash2 className="w-3.5 h-3.5" />
                  </div>
                )}
                <span className={`text-xs mt-3 font-semibold ${p.selected ? 'text-rose-400' : 'text-zinc-400'}`}>
                  {p.selected ? 'Delete' : 'Keep'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}