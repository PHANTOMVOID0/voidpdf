'use client';

import { useLayoutEffect } from 'react';

/**
 * Keeps <html lang> and <html dir> in sync with the active locale.
 * The root layout is static (no request access allowed in a static export),
 * so the locale-specific values are applied here on the client.
 */
export default function LocaleHtmlSync({ locale, dir }: { locale: string; dir: 'ltr' | 'rtl' }) {
  useLayoutEffect(() => {
    const el = document.documentElement;
    el.lang = locale;
    el.dir = dir;
  }, [locale, dir]);
  return null;
}
