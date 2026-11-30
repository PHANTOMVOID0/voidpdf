'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, Info } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function PDFMetadataTool() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>('');
  const [author, setAuthor] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [keywords, setKeywords] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setTitle(doc.getTitle() || '');
    setAuthor(doc.getAuthor() || '');
    setSubject(doc.getSubject() || '');
    setKeywords(doc.getKeywords() || '');
    toast.success(`Loaded metadata from ${f.name}`);
  };

  const handleSave = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);

      doc.setTitle(title);
      doc.setAuthor(author);
      doc.setSubject(subject);
      doc.setKeywords(keywords.split(',').map(s => s.trim()).filter(Boolean));

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meta-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('Metadata saved successfully!');
    } catch (err: any) {
      toast.error('Failed to save metadata: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Info className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Edit Metadata</h3>
          <p className="text-zinc-400 text-sm">Update document title, author, subject, and search keywords</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-4">
          <h2 className="text-lg font-bold text-white">Metadata Editor</h2>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Author</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Subject</label>
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Keywords (comma-separated)</label>
            <input type="text" value={keywords} onChange={(e) => setKeywords(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" />
          </div>
          <button
            onClick={handleSave}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2 mt-4"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Save & Download Updated PDF
          </button>
        </div>
      )}
    </div>
  );
}