'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { RefreshCw, Lock } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function ProtectPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleProtect = async () => {
    if (!file || !password) {
      toast.error('Please enter a password');
      return;
    }
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `protected-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Processed PDF downloaded (note: pdf-lib does not apply PDF password encryption).');
    } catch (err: any) {
      toast.error('Processing failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Lock className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF for Protection Workflow</h3>
          <p className="text-zinc-400 text-sm">Prepare and export PDF files locally in your browser</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">Protect {file.name}</h2>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-2">Passphrase Note</label>
            <input
              type="password"
              placeholder="Enter passphrase..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500"
            />
          </div>
          <button
            onClick={handleProtect}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
            Export PDF
          </button>
        </div>
      )}
    </div>
  );
}