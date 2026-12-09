import { trackDownload, track } from './analytics';
// Save a generated file. On the real site this is a normal browser download.
// Inside a Claude artifact preview, normal downloads are blocked, so we use the preview's download hook.
type Claude = { use: (n: string) => Promise<any> };

// Remember which button started the save, so the share option can appear next to it.
let lastBtn: HTMLElement | null = null;
if (typeof document !== 'undefined') document.addEventListener('click', (e) => { lastBtn = (e.target as HTMLElement).closest('button') || lastBtn; }, true);

const TYPES: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', zip: 'application/zip',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv', txt: 'text/plain', mp4: 'video/mp4', webm: 'video/webm', vcf: 'text/vcard' };

/** On phones that can share files, put a "send to apps" button by the button that made the file. */
function offerShare(filename: string, data: Blob) {
  const ext = filename.split('.').pop()!.toLowerCase();
  let file: File;
  try { file = new File([data], filename, { type: data.type || TYPES[ext] || 'application/octet-stream' }); } catch { return; }
  if (!navigator.canShare?.({ files: [file] })) return; // most computers: nothing to show
  const anchor = lastBtn?.closest('.work') ? lastBtn : null;
  const work = document.querySelector('.work');
  document.querySelectorAll('.sharebar').forEach((b) => b.remove());
  const bar = document.createElement('div');
  bar.className = 'sharebar';
  bar.innerHTML = '<button class="btn ghost small" type="button">📤 Send to WhatsApp, Instagram…</button>';
  bar.querySelector('button')!.addEventListener('click', async () => {
    try { await navigator.share({ files: [file], title: filename }); track('file_shared', { file_type: ext }); }
    catch { /* closed the share sheet */ }
  });
  const done = [...document.querySelectorAll<HTMLElement>('.work .done')].find((d) => d.offsetParent);
  // Best spot: the "Done" box with the result; else beside the button that made the file.
  if (done) done.append(bar);
  else if (anchor && anchor.offsetParent) anchor.insertAdjacentElement('afterend', bar);
  else work?.append(bar);
}

export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  trackDownload(filename);
  setTimeout(() => offerShare(filename, data), 0);
  const claude = (window as unknown as { claude?: Claude }).claude;
  if (claude?.use) {
    try {
      const dl = await claude.use('downloads');
      if (dl) {
        await dl.save({ filename, data });
        return true;
      }
    } catch {
      return false; // viewer declined or it failed
    }
  }
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return true;
}

export const prettySize = (b: number) =>
  b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(1)} MB`;
