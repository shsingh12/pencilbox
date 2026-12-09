// Heavy libraries load only when a tool actually needs them (after a file is picked), not when the page opens.
// warm() starts the download as soon as someone reaches for the tool, so it's usually ready by the time they've chosen a file.
let pl: Promise<typeof import('pdf-lib')> | null = null;
export const pdfLib = () => (pl ??= import('pdf-lib'));

let pj: Promise<typeof import('pdfjs-dist')> | null = null;
export const pdfJs = () => (pj ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([m, w]) => {
  m.GlobalWorkerOptions.workerSrc = new URL(w.default.replace(/^\//, '../'), location.href).href;
  return m;
}));

let ocr: Promise<typeof import('./ocr')> | null = null;
export const ocrLib = () => (ocr ??= import('./ocr'));

let vid: Promise<typeof import('./videoops')> | null = null;
export const videoLib = () => (vid ??= import('./videoops'));

let qr: Promise<typeof import('jsqr').default> | null = null;
export const qrLib = () => (qr ??= import('jsqr').then((m) => m.default));

/** Start loading the given libraries on the first tap, drag or focus inside the tool area. */
export function warm(...loaders: (() => Promise<unknown>)[]) {
  const area = document.querySelector('.work') || document.body;
  const go = () => { loaders.forEach((l) => l().catch(() => {})); ['pointerdown', 'dragenter', 'focusin', 'keydown'].forEach((e) => area.removeEventListener(e, go)); };
  ['pointerdown', 'dragenter', 'focusin', 'keydown'].forEach((e) => area.addEventListener(e, go, { passive: true }));
}
