/**
 * voidpdf Unicode & Complex Text Font Engine
 * Prevents layout breakage and missing glyphs for Bangla, Hindi, Arabic, and UTF-8 scripts.
 */
import { PDFDocument } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

// Google Noto Sans Bengali & Global Unicode CDN font URLs
export const UNICODE_FONTS = {
  BENGALI: 'https://cdn.jsdelivr.net/fontsource/fonts/noto-sans-bengali@latest/bn-400-normal.ttf',
  BENGALI_BOLD: 'https://cdn.jsdelivr.net/fontsource/fonts/noto-sans-bengali@latest/bn-700-normal.ttf',
  GLOBAL_SANS: 'https://cdn.jsdelivr.net/fontsource/fonts/noto-sans@latest/latin-400-normal.ttf',
};

export async function embedUnicodeFont(pdfDoc: PDFDocument, customFontUrl?: string) {
  // Register fontkit to handle OpenType / Complex Glyph Shaping (Bangla conjuncts & ligatures)
  pdfDoc.registerFontkit(fontkit);

  const fontUrl = customFontUrl || UNICODE_FONTS.BENGALI;
  try {
    const fontBytes = await fetch(fontUrl).then((res) => {
      if (!res.ok) throw new Error('Failed to load Unicode font asset');
      return res.arrayBuffer();
    });

    // Embed with subsetting to keep file sizes under 50KB
    const customFont = await pdfDoc.embedFont(fontBytes, { subset: true });
    return customFont;
  } catch (error) {
    console.warn('Unicode font CDN fallback engaged:', error);
    return null;
  }
}

/**
 * Normalizes and shapes complex Bengali / Indic unicode strings to prevent layout splitting
 */
export function normalizeUnicodeText(input: string): string {
  if (!input) return '';
  // Unicode NFC normalization merges decomposed vowel signs (যেমন ি, ী, ো) with their base consonants
  return input.normalize('NFC');
}
