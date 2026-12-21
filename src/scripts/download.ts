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

/** After a download: a button to send this tool's link to a WhatsApp group, and on phones that can share files,
 *  a button to send the file itself. Shown by the button that made the file. */
function offerShare(filename: string, data: Blob) {
  const ext = filename.split('.').pop()!.toLowerCase();
  let file: File | null = null;
  try { file = new File([data], filename, { type: data.type || TYPES[ext] || 'application/octet-stream' }); } catch { /* old browser */ }
  const canFile = !!file && !!navigator.canShare?.({ files: [file] });
  const work = document.querySelector('.work');
  if (!work) return;
  const anchor = lastBtn?.closest('.work') ? lastBtn : null;
  document.querySelectorAll('.sharebar').forEach((b) => b.remove());
  const bar = document.createElement('div');
  bar.className = 'sharebar';
  const name = (document.querySelector('h1')?.textContent || 'Pencil Box').trim();
  const page = location.href.split(/[?#]/)[0];
  const link = `${page}?utm_source=whatsapp&utm_medium=share&utm_campaign=after_download`;
  const text = `${name}: free, no login, files stay on your phone 👉 ${link}`;
  bar.innerHTML = `<a class="btn ghost small wa" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">💬 Send to class group</a>`
    + (canFile ? '<button class="btn ghost small" type="button">📤 Send the file</button>' : '');
  bar.querySelector('.wa')!.addEventListener('click', () => track('tool_link_shared', { channel: 'whatsapp' }));
  bar.querySelector('button')?.addEventListener('click', async () => {
    try { await navigator.share({ files: [file!], title: filename }); track('file_shared', { file_type: ext }); }
    catch { /* closed the share sheet */ }
  });
  const done = [...document.querySelectorAll<HTMLElement>('.work .done')].find((d) => d.offsetParent);
  // Best spot: the "Done" box with the result; else beside the button that made the file.
  if (done) done.append(bar);
  else if (anchor && anchor.offsetParent) anchor.insertAdjacentElement('afterend', bar);
  else work.append(bar);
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
