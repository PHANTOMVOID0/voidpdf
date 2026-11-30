/**
 * saveBlob
 * --------
 * One place that turns a Blob into a file on the user's disk, without EVER
 * navigating the tab to a blob: URL.
 *
 * Why this exists: if a tab is navigated to `blob:https://site/<uuid>`, Chrome shows its
 * built-in PDF viewer. That viewer's own "Save" button re-fetches the blob URL, but the
 * blob belonged to the page we just navigated away from, so it is gone and Chrome reports
 * "Check internet connection". The fix is to make sure we always *download*, never navigate.
 */

/** Keep blob URLs alive long enough for slow disks / "Save as" dialogs. */
const REVOKE_AFTER_MS = 10 * 60 * 1000;

function isAbort(err: unknown): boolean {
  return !!err && typeof err === 'object' && (err as { name?: string }).name === 'AbortError';
}

/** Classic anchor download. A fresh blob URL every time; never has a target. */
export function anchorDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 0);
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* already gone */
    }
  }, REVOKE_AFTER_MS);
}

/**
 * Save a blob to disk.
 * @param opts.picker  Ask Chrome/Edge for a "Save as" dialog (File System Access API).
 *                     Off by default so downloads land straight in the Downloads folder.
 * @returns true if a save was started, false if the user cancelled the picker.
 */
export async function saveBlob(
  blob: Blob,
  filename: string,
  opts: { picker?: boolean } = {}
): Promise<boolean> {
  if (opts.picker && typeof (window as any).showSaveFilePicker === 'function') {
    try {
      const ext = (filename.split('.').pop() || '').toLowerCase();
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: filename,
        types: blob.type && ext ? [{ description: filename, accept: { [blob.type]: [`.${ext}`] } }] : undefined,
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch (err) {
      if (isAbort(err)) return false; // user closed the dialog
      // any other failure -> fall through to the anchor download
    }
  }
  anchorDownload(blob, filename);
  return true;
}
