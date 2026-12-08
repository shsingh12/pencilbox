// Read plain text out of .txt, .md, .docx and .pdf files, on the device.
export async function readText(f: File): Promise<string> {
  const name = f.name.toLowerCase();
  if (name.endsWith('.docx')) {
    const { unzipSync, strFromU8 } = await import('fflate');
    const files = unzipSync(new Uint8Array(await f.arrayBuffer()), { filter: (x) => x.name === 'word/document.xml' });
    const xml = files['word/document.xml'] ? strFromU8(files['word/document.xml']) : '';
    return xml.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").trim();
  }
  if (name.endsWith('.pdf')) {
    const pdfjs = await import('pdfjs-dist');
    const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(workerUrl.replace(/^\//, '../'), location.href).href;
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
    const out: string[] = [];
    for (let i = 1; i <= Math.min(doc.numPages, 200); i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      out.push(tc.items.map((it: any) => it.str + (it.hasEOL ? '\n' : ' ')).join(''));
    }
    return out.join('\n').replace(/[ \t]+\n/g, '\n').trim();
  }
  if (name.endsWith('.doc')) throw new Error('Old .doc files can’t be read. Save it as .docx or PDF first.');
  return (await f.text()).trim();
}
export const ACCEPT_TEXT = '.txt,.md,.docx,.pdf,text/plain';
