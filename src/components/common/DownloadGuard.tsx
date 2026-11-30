'use client';

import { useEffect } from 'react';

/**
 * DownloadGuard
 * -------------
 * Several tools save files from inside iframes (PDF.js viewers, the Direct Editor) by
 * clicking a temporary <a href="blob:..."> link. In Chrome that link can end up
 * NAVIGATING the whole tab to the blob (a bare PDF viewer) instead of saving, and a
 * revoked blob then fails with "Check internet connection".
 *
 * This guard patches the page and every same-origin iframe so that any blob: link
 *   - never keeps a target (_parent/_top/_blank) -> can never navigate away, and
 *   - always carries a download filename -> always saves,
 * and window.open(blob:) inside iframes becomes a normal download too.
 */
const MARK = '__voidDownloadGuard__';

function fallbackName(a: HTMLAnchorElement): string {
  const given = a.getAttribute('download');
  if (given && !/^[0-9a-f-]{32,}$/i.test(given)) return given;
  return `voidpdf-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.pdf`;
}

function harden(a: HTMLAnchorElement) {
  const href = a.getAttribute('href') || '';
  if (!href.startsWith('blob:')) return;
  a.removeAttribute('target');
  a.setAttribute('download', fallbackName(a));
}

function patchWindow(win: Window | null, isTop: boolean) {
  try {
    if (!win || (win as any)[MARK]) return;
    (win as any)[MARK] = true;
    const doc = win.document;

    // 1) programmatic a.click()
    const proto = (win as any).HTMLAnchorElement?.prototype;
    if (proto && typeof proto.click === 'function') {
      const origClick = proto.click;
      proto.click = function (this: HTMLAnchorElement) {
        harden(this);
        return origClick.apply(this, arguments as any);
      };
    }

    // 2) real user clicks on blob links (capture phase, before the browser acts)
    doc.addEventListener(
      'click',
      (e: Event) => {
        const a = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null;
        if (a) harden(a);
      },
      true
    );

    // 3) window.open(blob:...) from inside tools/iframes -> download instead of a new/blank page
    if (!isTop && typeof win.open === 'function') {
      const origOpen = win.open.bind(win);
      (win as any).open = (url?: string | URL, ...rest: any[]) => {
        const u = String(url ?? '');
        if (u.startsWith('blob:') || u.includes('?file=blob')) {
          const a = doc.createElement('a');
          a.href = u.startsWith('blob:') ? u : decodeURIComponent((u.split('?file=')[1] || '').split('#')[0]);
          a.setAttribute('download', fallbackName(a));
          doc.body.appendChild(a);
          a.click();
          a.remove();
          return null;
        }
        return origOpen(url as any, ...rest);
      };
    }
  } catch {
    /* cross-origin iframe: nothing we can (or should) patch */
  }
}

function watchIframe(frame: HTMLIFrameElement) {
  const run = () => patchWindow(frame.contentWindow, false);
  frame.addEventListener('load', run);
  run();
}

export default function DownloadGuard() {
  useEffect(() => {
    patchWindow(window, true);
    document.querySelectorAll('iframe').forEach((f) => watchIframe(f as HTMLIFrameElement));
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLIFrameElement) watchIframe(n);
          else if (n instanceof HTMLElement) n.querySelectorAll?.('iframe').forEach((f) => watchIframe(f as HTMLIFrameElement));
        });
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
