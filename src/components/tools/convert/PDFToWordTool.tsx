'use client';
import React, { useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import { Download, RefreshCw, FileText } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PDFToWordTool() {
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
      const buf = await file.arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: buf });
      const pdf = await loadingTask.promise;
      let textContent = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const text = await page.getTextContent();
        const pageStr = text.items.map((item: any) => item.str).join(' ');
        textContent += `\n--- Page ${i} ---\n` + pageStr + '\n';
      }

      const docHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>${file.name}</title></head><body><pre style="font-family: Calibri, sans-serif; font-size: 11pt; white-space: pre-wrap;">${textContent}</pre></body></html>`;
      const blob = new Blob([docHtml], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}.doc`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Converted to Word document!');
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
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <FileText className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Convert to Word</h3>
          <p className="text-zinc-400 text-sm">Client-side document text layout reconstruction</p>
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
            Convert to Word (.doc)
          </button>
        </div>
      )}
    </div>
  );
}