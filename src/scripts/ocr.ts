// Text recognition on the device with Tesseract (Apache-2.0). Everything it needs is served from /vendor/tesseract.
import { createWorker, type Worker } from 'tesseract.js';

declare global { interface Window { __pbTess?: Record<string, string> } }
const base = () => new URL('../vendor/tesseract/', location.href).href;

function script(src: string) {
  return new Promise<void>((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error('load')); document.head.appendChild(s); });
}
/** Put the language data where Tesseract's worker looks first: its IndexedDB cache (idb-keyval's default store). */
function seed(key: string, data: Uint8Array) {
  return new Promise<void>((res, rej) => {
    const open = indexedDB.open('keyval-store');
    open.onupgradeneeded = () => open.result.createObjectStore('keyval');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('keyval', 'readwrite');
      tx.objectStore('keyval').put(data, key);
      tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(tx.error);
    };
  });
}
const seeded = new Map<string, Promise<void>>();
function lang(code: 'eng' | 'hin') {
  if (!seeded.has(code)) {
    const p = (async () => {
      if (!window.__pbTess?.[code]) await script(base() + `lang-${code}.js`);
      const b = atob(window.__pbTess![code]), u = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      await seed(`./${code}.traineddata`, u);
      delete window.__pbTess![code];
    })();
    p.catch(() => seeded.delete(code));
    seeded.set(code, p);
  }
  return seeded.get(code)!;
}

let worker: Worker | null = null, loadedFor = '';
async function ready(langs: ('eng' | 'hin')[], onProgress?: (p: number, what: string) => void): Promise<Worker> {
  const key = langs.join('+');
  onProgress?.(0, 'Getting the reader ready…');
  await Promise.all(langs.map(lang));
  if (!worker || loadedFor !== key) {
    await worker?.terminate();
    worker = await createWorker(key, 1, {
      workerPath: base() + 'worker.min.js', corePath: base(), langPath: base(), workerBlobURL: false, cacheMethod: 'readOnly',
      logger: (m) => { if (m.status === 'recognizing text') onProgress?.(m.progress, 'Reading the text…'); },
    });
    loadedFor = key;
  }
  return worker;
}
export async function recognise(img: HTMLCanvasElement | Blob, langs: ('eng' | 'hin')[], onProgress?: (p: number, what: string) => void): Promise<string> {
  const { data } = await (await ready(langs, onProgress)).recognize(img);
  return data.text.replace(/\n{3,}/g, '\n\n').trim();
}
export interface Word { text: string; x0: number; y0: number; x1: number; y1: number; line: number }
/** Every word Tesseract read, with its box in image pixels and a line number (words on one line share it). */
export async function recogniseWords(img: HTMLCanvasElement | Blob, onProgress?: (p: number, what: string) => void): Promise<Word[]> {
  const { data } = await (await ready(['eng'], onProgress)).recognize(img);
  const out: Word[] = [];
  (data.lines || []).forEach((l, line) => l.words.forEach((w) => out.push({ text: w.text, ...w.bbox, line })));
  return out;
}
