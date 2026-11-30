'use client';

import { useEffect } from 'react';
import { saveBlob } from '@/lib/utils/save-blob';

/**
 * DownloadGuard
 * -------------
 * Safety net so that NOTHING in the app can navigate the tab to a blob: URL.
 *
 * When a tab navigates to `blob:https://.../<uuid>`, Chrome shows its bare PDF viewer, and
 * that viewer's own Save button fails with "Check internet connection" (the blob belonged
 * to the page we left). We prevent that in three layers:
 *
 *  1. Top-level Navigation API: any navigation of this tab to a blob: URL that is not an
 *     explicit download is cancelled and turned into a real file download instead. This
 *     catches `location.href = blobUrl`, `<a href="blob:..">` without `download`, etc.,
 *     no matter which tool's code triggered it.
 *  2. Every blob: <a> (page + same-origin iframes) loses its target and always carries a
 *     download filename.
 *  3. window.open(blob:) (page + iframes) becomes a normal download, not a new/blank page.
 */
const MARK = '__voidDownloadGuard__';

function fallbackName(given?: string | null): string {
  if (given && !/^[0-9a-f-]{32,}$/i.test(given)) return given;
  return `voidpdf-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.pdf`;
}

/** Fetch a blob: URL (must still be alive) and save it as a file. */
async function downloadBlobUrl(url: string, name?: string | null) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    await saveBlob(blob, fallbackName(name));
  } catch (err) {
    console.error('[DownloadGuard] could not save blob URL', err);
  }
}

function harden(a: HTMLAnchorElement) {
  const href = a.getAttribute('href') || '';
  if (!href.startsWith('blob:')) return;
  a.removeAttribute('target');
  a.setAttribute('download', fallbackName(a.getAttribute('download')));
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

    // 3) window.open(blob:...) -> download instead of a new/blank page (top page too)
    if (typeof win.open === 'function') {
      const origOpen = win.open.bind(win);
      (win as any).open = (url?: string | URL, ...rest: any[]) => {
        const u = String(url ?? '');
        const isViewerBlob = u.includes('?file=blob');
        if (u.startsWith('blob:') || isViewerBlob) {
          const blobUrl = u.startsWith('blob:')
            ? u
            : decodeURIComponent((u.split('?file=')[1] || '').split('#')[0]);
          const a = doc.createElement('a');
          a.href = blobUrl;
          a.setAttribute('download', fallbackName());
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

/** Layer 1: cancel top-level navigation to blob: and download it instead. */
function guardTopNavigation(): (() => void) | undefined {
  const nav = (window as any).navigation;
  if (!nav || typeof nav.addEventListener !== 'function') return; // Firefox/Safari: no such bug
  const onNavigate = (e: any) => {
    const dest = String(e?.destination?.url ?? '');
    if (!dest.startsWith('blob:')) return;
    if (e.downloadRequest != null) return; // a real <a download> - let it save
    if (!e.cancelable) return;
    e.preventDefault();
    void downloadBlobUrl(dest);
  };
  nav.addEventListener('navigate', onNavigate);
  return () => nav.removeEventListener('navigate', onNavigate);
}

export default function DownloadGuard() {
  useEffect(() => {
    patchWindow(window, true);
    const stopNav = guardTopNavigation();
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
    return () => {
      mo.disconnect();
      stopNav?.();
    };
  }, []);
  return null;
}
