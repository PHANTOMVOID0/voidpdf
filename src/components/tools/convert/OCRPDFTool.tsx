'use client';
import React, { useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import { RefreshCw, Scan, Copy, Check } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function OCRPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleRunOCR = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: buf });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const text = await page.getTextContent();
        const pageStr = text.items.map((item: any) => item.str).join(' ');
        fullText += `--- Page ${i} ---\n` + pageStr + '\n\n';
      }

      setExtractedText(fullText.trim() || 'No text detected in document stream.');
      toast.success('Text extraction complete!');
    } catch (err: any) {
      toast.error('Text extraction failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Text copied to clipboard!');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Scan className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF for Text Recognition</h3>
          <p className="text-zinc-400 text-sm">Extract Bangla and Unicode text layers in your browser</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">{file.name}</h2>
            <button
              onClick={handleRunOCR}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center gap-2"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Scan className="w-4 h-4" />}
              Extract Text
            </button>
          </div>

          {extractedText && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Extracted Content</span>
                <button
                  onClick={copyToClipboard}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Text'}
                </button>
              </div>
              <textarea
                readOnly
                value={extractedText}
                rows={10}
                className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-sm text-zinc-200 font-mono leading-relaxed"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}