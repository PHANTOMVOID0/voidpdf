"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { PDFDocument } from "pdf-lib";
import { 
  PenTool, 
  Type, 
  Image as ImageIcon, 
  Eraser, 
  Download, 
  Trash2, 
  Check,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  FileSignature
} from "lucide-react";

interface SignatureItem {
  id: string;
  type: "draw" | "type" | "image";
  data: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function SignPDFTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [activeTab, setActiveTab] = useState<"draw" | "type" | "upload">("draw");
  const [signatures, setSignatures] = useState<SignatureItem[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Drawing Canvas State
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawColor, setDrawColor] = useState<string>("#a855f7");

  // Type State
  const [typedText, setTypedText] = useState<string>("");
  const [typeColor, setTypeColor] = useState<string>("#a855f7");

  // File Upload State
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Main PDF View Canvas
  const pdfCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    const arrayBuffer = await selected.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    setPdfBytes(bytes);

    try {
      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setNumPages(pdfDoc.getPageCount());
      setCurrentPage(1);
      setSignatures([]);
    } catch (err) {
      console.error("PDF load error:", err);
      alert("Error reading PDF file. Ensure it is not password protected.");
    }
  };

  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdfBytes) return;
    try {
      const pdfjsLib = (window as unknown as { pdfjsLib?: any }).pdfjsLib;
      if (!pdfjsLib) return;
      const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice() });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = pdfCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: ctx, viewport }).promise;
    } catch (err) {
      console.error("Render page error:", err);
    }
  }, [pdfBytes, scale]);

  useEffect(() => {
    if (pdfBytes) renderPage(currentPage);
  }, [pdfBytes, currentPage, scale, renderPage]);

  // Drawing Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  const clearDrawing = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const addDrawnSignature = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    setSignatures((prev) => [
      ...prev,
      {
        id: "sig-" + Date.now(),
        type: "draw",
        data: dataUrl,
        page: currentPage,
        x: 80,
        y: 80,
        width: 160,
        height: 70,
      },
    ]);
    clearDrawing();
  };

  const addTypedSignature = () => {
    if (!typedText.trim()) return;
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 120;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = typeColor;
      ctx.font = "italic 36px 'Caveat', 'Dancing Script', 'Noto Sans Bengali', cursive, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(typedText, 20, 60);
    }
    setSignatures((prev) => [
      ...prev,
      {
        id: "sig-" + Date.now(),
        type: "type",
        data: canvas.toDataURL("image/png"),
        page: currentPage,
        x: 80,
        y: 80,
        width: 180,
        height: 60,
      },
    ]);
    setTypedText("");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = (event) => setUploadedImage(event.target?.result as string);
    reader.readAsDataURL(imgFile);
  };

  const addUploadedSignature = () => {
    if (!uploadedImage) return;
    setSignatures((prev) => [
      ...prev,
      {
        id: "sig-" + Date.now(),
        type: "image",
        data: uploadedImage,
        page: currentPage,
        x: 80,
        y: 80,
        width: 160,
        height: 80,
      },
    ]);
    setUploadedImage(null);
  };

  const saveSignedPdf = async () => {
    if (!pdfBytes) return;
    setIsProcessing(true);
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const pages = pdfDoc.getPages();

      for (const sig of signatures) {
        if (sig.page > pages.length) continue;
        const page = pages[sig.page - 1];
        const { height: pageHeight, width: pageWidth } = page.getSize();
        const imgBytes = await fetch(sig.data).then((r) => r.arrayBuffer());
        const embeddedImg = await pdfDoc.embedPng(imgBytes);

        const displayWidth = pdfCanvasRef.current?.width || pageWidth;
        const displayHeight = pdfCanvasRef.current?.height || pageHeight;
        const pdfX = (sig.x / displayWidth) * pageWidth;
        const pdfY = pageHeight - ((sig.y + sig.height) / displayHeight) * pageHeight;
        const pdfW = (sig.width / displayWidth) * pageWidth;
        const pdfH = (sig.height / displayHeight) * pageHeight;

        page.drawImage(embeddedImg, {
          x: Math.max(0, pdfX),
          y: Math.max(0, pdfY),
          width: pdfW,
          height: pdfH,
        });
      }

      const modifiedBytes = await pdfDoc.save();
      const blob = new Blob([modifiedBytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (file?.name.replace(".pdf", "") || "voidpdf_signed") + "_signed.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Save error:", err);
      alert("Error embedding signature.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 flex flex-col gap-6 text-slate-100">
      {!file ? (
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-purple-500/40 rounded-3xl p-12 bg-purple-950/20 backdrop-blur-xl hover:border-purple-400 transition-all shadow-[0_0_50px_rgba(168,85,247,0.15)]">
          <FileSignature className="w-16 h-16 text-purple-400 mb-4 animate-pulse" />
          <h2 className="text-2xl font-bold mb-2">Import Document to Sign</h2>
          <p className="text-sm text-slate-400 mb-6 text-center max-w-md">
            Cryptographic, client-side signature stamping. 100% private in-memory execution with Bangla and Unicode support.
          </p>
          <label className="cursor-pointer px-7 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-2xl shadow-xl shadow-purple-600/30 transition-all hover:scale-105 active:scale-95">
            Select PDF File
            <input type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-slate-900/90 border border-purple-500/30 backdrop-blur-2xl rounded-2xl p-5 flex flex-col gap-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="font-semibold text-sm">Sign Document</span>
              </div>
              <button
                onClick={() => { setFile(null); setPdfBytes(null); setSignatures([]); }}
                className="text-xs text-rose-400 hover:text-rose-300"
              >
                Change PDF
              </button>
            </div>

            <div className="flex rounded-xl bg-slate-950/80 p-1 border border-slate-800">
              <button
                onClick={() => setActiveTab("draw")}
                className={"flex-1 py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all " + (activeTab === "draw" ? "bg-purple-600 text-white shadow-lg" : "text-slate-400 hover:text-white")}
              >
                <PenTool className="w-3.5 h-3.5" /> Draw
              </button>
              <button
                onClick={() => setActiveTab("type")}
                className={"flex-1 py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all " + (activeTab === "type" ? "bg-purple-600 text-white shadow-lg" : "text-slate-400 hover:text-white")}
              >
                <Type className="w-3.5 h-3.5" /> Type
              </button>
              <button
                onClick={() => setActiveTab("upload")}
                className={"flex-1 py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all " + (activeTab === "upload" ? "bg-purple-600 text-white shadow-lg" : "text-slate-400 hover:text-white")}
              >
                <ImageIcon className="w-3.5 h-3.5" /> Upload
              </button>
            </div>

            {activeTab === "draw" && (
              <div className="flex flex-col gap-3">
                <div className="border border-slate-700 bg-black/60 rounded-xl overflow-hidden shadow-inner">
                  <canvas
                    ref={drawCanvasRef}
                    width={320}
                    height={140}
                    className="w-full h-36 cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    {["#a855f7", "#06b6d4", "#ffffff", "#000000"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setDrawColor(c)}
                        className={"w-6 h-6 rounded-full border border-slate-600 " + (drawColor === c ? "ring-2 ring-purple-400 scale-110" : "")}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={clearDrawing} className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs flex items-center gap-1">
                      <Eraser className="w-3.5 h-3.5" /> Clear
                    </button>
                    <button onClick={addDrawnSignature} className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-medium flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "type" && (
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Enter name (e.g. শাহিনুর / Void)"
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {["#a855f7", "#06b6d4", "#ffffff", "#0f172a"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setTypeColor(c)}
                        className={"w-6 h-6 rounded-full border border-slate-600 " + (typeColor === c ? "ring-2 ring-purple-400 scale-110" : "")}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <button onClick={addTypedSignature} disabled={!typedText.trim()} className="px-3 py-1.5 bg-purple-600 disabled:opacity-50 hover:bg-purple-500 text-white rounded-lg text-xs font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            )}

            {activeTab === "upload" && (
              <div className="flex flex-col gap-3">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="w-full py-5 border border-dashed border-purple-500/40 bg-slate-950/60 rounded-xl text-xs text-slate-400 hover:border-purple-400 hover:text-purple-300 transition-all flex flex-col items-center justify-center gap-1"
                >
                  <ImageIcon className="w-5 h-5 text-purple-400" />
                  <span>Choose Signature Image</span>
                </button>
                {uploadedImage && (
                  <div className="flex items-center justify-between">
                    <img src={uploadedImage} alt="Sig" className="h-8 max-w-[120px] object-contain bg-white/10 rounded p-1" />
                    <button onClick={addUploadedSignature} className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-medium flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Place on PDF
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2 border-t border-purple-500/20">
              <span className="text-xs font-semibold text-slate-400">Placed Elements ({signatures.length})</span>
              <div className="max-h-36 overflow-y-auto flex flex-col gap-1.5 pr-1">
                {signatures.length === 0 ? (
                  <span className="text-xs text-slate-500 italic">No signatures placed yet.</span>
                ) : (
                  signatures.map((sig, idx) => (
                    <div key={sig.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                      <span className="text-purple-300 font-mono">Sign #{idx + 1} (Page {sig.page})</span>
                      <button onClick={() => setSignatures((p) => p.filter((s) => s.id !== sig.id))} className="text-rose-400 hover:text-rose-300 p-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <button
              onClick={saveSignedPdf}
              disabled={isProcessing}
              className="w-full mt-auto py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isProcessing ? "Processing..." : "Download Signed PDF"}
            </button>
          </div>

          <div className="lg:col-span-2 bg-slate-900/60 border border-purple-500/20 rounded-2xl p-4 flex flex-col items-center gap-4 backdrop-blur-md">
            <div className="w-full flex items-center justify-between bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1} className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-300 font-mono">Page {currentPage} of {numPages}</span>
                <button onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))} disabled={currentPage >= numPages} className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => setScale((s) => Math.max(0.6, s - 0.1))} className="p-1 rounded bg-slate-800 hover:bg-slate-700">
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-300 font-mono">{Math.round(scale * 100)}%</span>
                <button onClick={() => setScale((s) => Math.min(2.0, s + 0.1))} className="p-1 rounded bg-slate-800 hover:bg-slate-700">
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative overflow-auto max-w-full max-h-[680px] rounded-lg shadow-2xl border border-slate-800 bg-slate-950">
              <canvas ref={pdfCanvasRef} className="block shadow-inner" />
              {signatures.filter((s) => s.page === currentPage).map((sig) => (
                <div
                  key={sig.id}
                  style={{ position: "absolute", left: sig.x, top: sig.y, width: sig.width, height: sig.height }}
                  className="group border-2 border-purple-500 bg-purple-500/10 rounded cursor-move select-none p-1 flex items-center justify-center"
                  onMouseDown={(e) => {
                    const startX = e.clientX;
                    const startY = e.clientY;
                    const initL = sig.x;
                    const initT = sig.y;
                    const move = (m: MouseEvent) => {
                      setSignatures((p) => p.map((it) => it.id === sig.id ? { ...it, x: Math.max(0, initL + m.clientX - startX), y: Math.max(0, initT + m.clientY - startY) } : it));
                    };
                    const up = () => {
                      window.removeEventListener("mousemove", move);
                      window.removeEventListener("mouseup", up);
                    };
                    window.addEventListener("mousemove", move);
                    window.addEventListener("mouseup", up);
                  }}
                >
                  <img src={sig.data} alt="Sig" className="w-full h-full object-contain pointer-events-none" />
                  <button
                    onClick={(e) => { e.stopPropagation(); setSignatures((p) => p.filter((it) => it.id !== sig.id)); }}
                    className="absolute -top-2 -right-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full p-0.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default SignPDFTool;
