import dynamic from 'next/dynamic';
import React from 'react';

const ToolLoader = () => (
  <div className="w-full h-72 rounded-2xl cosmic-gray-glass flex items-center justify-center">
    <div className="flex items-center gap-3 text-purple-400">
      <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-medium">Loading Tool Engine...</span>
    </div>
  </div>
);

const dyn = (importFn: () => Promise<any>) =>
  dynamic(importFn, {
    ssr: false,
    loading: ToolLoader,
  });

export const toolComponentMap: Record<string, React.ComponentType<any>> = {
  // Multi & Edit
  'multi': dyn(() => import('@/components/tools/multi/PDFMultiTool')),
  'pdf-multi-tool': dyn(() => import('@/components/tools/multi/PDFMultiTool')),
  'edit': dyn(() => import('@/components/tools/edit/EditPDFTool')),
  'edit-pdf': dyn(() => import('@/components/tools/edit/EditPDFTool')),
  'sign': dyn(() => import('@/components/tools/edit/SignPDFTool').catch(() => import('@/components/tools/security/SignPDFTool')).catch(() => import('@/components/tools/SignPDFTool'))),

  // Organize
  'merge': dyn(() => import('@/components/tools/organize/MergePDFTool').catch(() => import('@/components/tools/MergePDFTool'))),
  'split': dyn(() => import('@/components/tools/organize/SplitPDFTool').catch(() => import('@/components/tools/SplitPDFTool'))),
  'extract': dyn(() => import('@/components/tools/organize/ExtractPagesTool')),
  'extract-pages': dyn(() => import('@/components/tools/organize/ExtractPagesTool')),
  'delete': dyn(() => import('@/components/tools/organize/DeletePagesTool')),
  'delete-pages': dyn(() => import('@/components/tools/organize/DeletePagesTool')),
  'rotate': dyn(() => import('@/components/tools/organize/RotatePDFTool')),
  'rotate-pdf': dyn(() => import('@/components/tools/organize/RotatePDFTool')),
  'reorder': dyn(() => import('@/components/tools/organize/ReorderPagesTool')),
  'reorder-pages': dyn(() => import('@/components/tools/organize/ReorderPagesTool')),
  'page-numbers': dyn(() => import('@/components/tools/organize/PageNumbersTool')),
  'watermark': dyn(() => import('@/components/tools/organize/AddWatermarkTool')),
  'add-watermark': dyn(() => import('@/components/tools/organize/AddWatermarkTool')),
  'n-up': dyn(() => import('@/components/tools/organize/NUpPDFTool')),
  'booklet': dyn(() => import('@/components/tools/organize/BookletPDFTool')),
  'poster': dyn(() => import('@/components/tools/organize/PosterPDFTool')),
  'barcode': dyn(() => import('@/components/tools/organize/BarcodePDFTool')),
  'qrcode': dyn(() => import('@/components/tools/organize/QRCodePDFTool')),
  'qr-code': dyn(() => import('@/components/tools/organize/QRCodePDFTool')),

  // Convert
  'jpg-to-pdf': dyn(() => import('@/components/tools/convert/JPGToPDFTool')),
  'png-to-pdf': dyn(() => import('@/components/tools/convert/PNGToPDFTool')),
  'word-to-pdf': dyn(() => import('@/components/tools/convert/WordToPDFTool')),
  'excel-to-pdf': dyn(() => import('@/components/tools/convert/ExcelToPDFTool')),
  'powerpoint-to-pdf': dyn(() => import('@/components/tools/convert/PowerPointToPDFTool')),
  'pdf-to-jpg': dyn(() => import('@/components/tools/convert/PDFToJPGTool')),
  'pdf-to-png': dyn(() => import('@/components/tools/convert/PDFToPNGTool')),
  'pdf-to-word': dyn(() => import('@/components/tools/convert/PDFToWordTool')),
  'pdf-to-excel': dyn(() => import('@/components/tools/convert/PDFToExcelTool')),
  'pdf-to-powerpoint': dyn(() => import('@/components/tools/convert/PDFToPowerPointTool')),
  'pdf-to-pdfa': dyn(() => import('@/components/tools/convert/PDFToPDFA')),
  'ocr': dyn(() => import('@/components/tools/convert/OCRPDFTool')),
  'ocr-pdf': dyn(() => import('@/components/tools/convert/OCRPDFTool')),
  'extract-images': dyn(() => import('@/components/tools/convert/ExtractImagesTool')),
  'extract-text': dyn(() => import('@/components/tools/convert/ExtractTextTool')),

  // Security
  'protect': dyn(() => import('@/components/tools/security/ProtectPDFTool')),
  'protect-pdf': dyn(() => import('@/components/tools/security/ProtectPDFTool')),
  'unlock': dyn(() => import('@/components/tools/security/UnlockPDFTool')),
  'unlock-pdf': dyn(() => import('@/components/tools/security/UnlockPDFTool')),
  'redact': dyn(() => import('@/components/tools/security/RedactPDFTool')),
  'redact-pdf': dyn(() => import('@/components/tools/security/RedactPDFTool')),
  'flatten': dyn(() => import('@/components/tools/security/FlattenPDFTool')),
  'flatten-pdf': dyn(() => import('@/components/tools/security/FlattenPDFTool')),
  'sanitize': dyn(() => import('@/components/tools/security/SanitizePDFTool')),
  'sanitize-pdf': dyn(() => import('@/components/tools/security/SanitizePDFTool')),

  // Optimize
  'compress': dyn(() => import('@/components/tools/optimize/CompressPDFTool').catch(() => import('@/components/tools/CompressPDFTool'))),
  'repair': dyn(() => import('@/components/tools/optimize/RepairPDFTool')),
  'repair-pdf': dyn(() => import('@/components/tools/optimize/RepairPDFTool')),
  'grayscale': dyn(() => import('@/components/tools/optimize/GrayscalePDFTool')),
  'grayscale-pdf': dyn(() => import('@/components/tools/optimize/GrayscalePDFTool')),
  'compare': dyn(() => import('@/components/tools/optimize/ComparePDFTool')),
  'compare-pdf': dyn(() => import('@/components/tools/optimize/ComparePDFTool')),
  'metadata': dyn(() => import('@/components/tools/optimize/PDFMetadataTool')),
  'pdf-metadata': dyn(() => import('@/components/tools/optimize/PDFMetadataTool')),
  'deskew': dyn(() => import('@/components/tools/optimize/DeskewPDFTool')),
  'deskew-pdf': dyn(() => import('@/components/tools/optimize/DeskewPDFTool')),

  // View
  'reader': dyn(() => import('@/components/tools/view/PDFReaderTool')),
  'pdf-reader': dyn(() => import('@/components/tools/view/PDFReaderTool')),
};

export function getToolComponent(toolId: string): React.ComponentType<any> | null {
  return toolComponentMap[toolId] || null;
}
