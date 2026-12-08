import { trackDownload } from './analytics';
// Save a generated file. On the real site this is a normal browser download.
// Inside a Claude artifact preview, normal downloads are blocked, so we use the preview's download hook.
type Claude = { use: (n: string) => Promise<any> };

export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  trackDownload(filename);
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
