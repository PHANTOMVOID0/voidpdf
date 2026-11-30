'use client';
import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, QrCode } from 'lucide-react';
import { toast } from '@/lib/toast';

export default function QRCodePDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [qrText, setQrText] = useState<string>('https://voidpdf.online');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      toast.success(`Loaded ${f.name}`);
    }
  };

  const handleStampQR = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrText)}`;
      const qrRes = await fetch(qrApiUrl);
      const qrBlob = await qrRes.blob();
      const qrArrayBuf = await qrBlob.arrayBuffer();

      const docBuf = await file.arrayBuffer();
      const doc = await PDFDocument.load(docBuf);
      const qrImage = await doc.embedPng(qrArrayBuf);

      const pages = doc.getPages();
      const firstPage = pages[0];
      const { width, height } = firstPage.getSize();

      firstPage.drawImage(qrImage, {
        x: width - 120,
        y: height - 120,
        width: 90,
        height: 90,
      });

      const pdfBytes = await doc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-stamped-${file.name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 600000);
      toast.success('QR Code embedded onto PDF!');
    } catch (err: any) {
      toast.error('Failed to embed QR code: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {!file ? (
        <div className="cosmic-gray-glass p-12 text-center rounded-2xl border border-white/10 relative overflow-hidden group">
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          <QrCode className="w-16 h-16 mx-auto mb-4 text-purple-400 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">Upload PDF to Stamp QR Code</h3>
          <p className="text-zinc-400 text-sm">Embed scannable URL / text QR codes into any page</p>
        </div>
      ) : (
        <div className="cosmic-gray-glass p-8 rounded-2xl border border-white/10 space-y-6">
          <h2 className="text-lg font-bold text-white">QR Code Destination</h2>
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-2">Target URL or Data</label>
            <input
              type="text"
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500"
            />
          </div>
          <button
            onClick={handleStampQR}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-rose-600 hover:brightness-110 text-white flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Stamp QR Code & Download
          </button>
        </div>
      )}
    </div>
  );
}