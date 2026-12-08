// Person cut-out on the device: MediaPipe selfie segmentation (Apache-2.0), loaded only when asked for.
// Files live in /vendor/selfie/, so nothing is fetched from another site and the photo never leaves the browser.

declare global { interface Window { SelfieSegmentation?: any; __pbSelfie?: Record<string, string> } }

const base = () => new URL('../vendor/selfie/', location.href).href;
let ready: Promise<any> | null = null;

function loadScript(src: string) {
  return new Promise<void>((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(new Error('load'));
    document.head.appendChild(s);
  });
}

function model() {
  if (!ready) {
    ready = (async () => {
      if (!window.SelfieSegmentation) await loadScript(base() + 'selfie_segmentation.js');
      if (!window.__pbSelfie) await loadScript(base() + 'selfie_model.js');
      // Model files arrive inside selfie_model.js; hand them to MediaPipe as in-memory blobs.
      const blobs: Record<string, string> = {};
      for (const [name, b64] of Object.entries(window.__pbSelfie!)) {
        const bin = atob(b64), u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        blobs[name] = URL.createObjectURL(new Blob([u]));
      }
      const m = new window.SelfieSegmentation!({ locateFile: (f: string) => blobs[f] ?? base() + f });
      m.setOptions({ modelSelection: 0, selfieMode: false });
      await m.initialize();
      return m;
    })();
    ready.catch(() => { ready = null; });
  }
  return ready;
}

/** Mask of the person (0–255 alpha) at w×h. */
async function mask(src: HTMLCanvasElement): Promise<Uint8ClampedArray> {
  const m = await model();
  const out = await new Promise<CanvasImageSource>((res, rej) => {
    const t = setTimeout(() => rej(new Error('timeout')), 30000);
    m.onResults((r: any) => { clearTimeout(t); res(r.segmentationMask); });
    m.send({ image: src }).catch(rej);
  });
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(out, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  // The model's soft edge is wide; tighten it so hair and shoulders end cleanly.
  const a = new Uint8ClampedArray(c.width * c.height);
  for (let i = 0; i < a.length; i++) {
    const v = Math.max(d[i * 4], d[i * 4 + 3]) / 255; // mask colour lives in red or alpha depending on the browser
    const t = Math.min(1, Math.max(0, (v - 0.35) / 0.35));
    a[i] = Math.round(t * t * (3 - 2 * t) * 255);
  }
  return a;
}

export interface Head { top: number; chin: number; cx: number; width: number }
export interface Cutout { canvas: HTMLCanvasElement; head: Head | null }

/**
 * Put the person on a plain white background, with white margins added round the photo so a
 * close-up can still be framed. Also estimates where the head is, from the outline alone.
 */
export async function whiteBackground(img: HTMLImageElement, maxSide = 1600): Promise<Cutout> {
  const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const sg = src.getContext('2d', { willReadFrequently: true })!;
  sg.drawImage(img, 0, 0, w, h);
  const a = await mask(src);
  keepLargest(a, w, h);
  // The model often fades the body out near the bottom edge; carry each column down to the edge.
  for (let x = 0; x < w; x++) {
    let yb = -1;
    for (let y = h - 1; y > h * 0.6; y--) if (a[y * w + x] > 127) { yb = y; break; }
    if (yb > h * 0.72) for (let y = yb + 1; y < h; y++) a[y * w + x] = a[yb * w + x];
  }
  const px = sg.getImageData(0, 0, w, h);
  let solid = 0;
  for (let i = 0; i < a.length; i++) {
    const t = a[i] / 255, j = i * 4;
    if (a[i] > 127) solid++;
    px.data[j] = px.data[j] * t + 255 * (1 - t);
    px.data[j + 1] = px.data[j + 1] * t + 255 * (1 - t);
    px.data[j + 2] = px.data[j + 2] * t + 255 * (1 - t);
    px.data[j + 3] = 255;
  }
  if (solid < a.length * 0.01) throw new Error('noperson');
  sg.putImageData(px, 0, 0);
  // White margin above and to the sides only: the body should still run off the bottom edge.
  const pad = Math.round(Math.max(w, h) * 0.35);
  const c = document.createElement('canvas'); c.width = w + 2 * pad; c.height = h + pad;
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, pad, pad);
  const head = findHead(a, w, h);
  return { canvas: c, head: head && { top: head.top + pad, chin: head.chin + pad, cx: head.cx + pad, width: head.width } };
}

/** Keep only the biggest connected shape (the person); drop specks and bits of background. */
function keepLargest(a: Uint8ClampedArray, w: number, h: number) {
  const lab = new Int32Array(w * h), stack = new Int32Array(w * h);
  let best = 0, bestN = 0, id = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] <= 127 || lab[i]) continue;
    id++; let n = 0, sp = 0; stack[sp++] = i; lab[i] = id;
    while (sp) {
      const j = stack[--sp]; n++;
      const x = j % w, y = (j - x) / w;
      if (x > 0 && a[j - 1] > 127 && !lab[j - 1]) { lab[j - 1] = id; stack[sp++] = j - 1; }
      if (x < w - 1 && a[j + 1] > 127 && !lab[j + 1]) { lab[j + 1] = id; stack[sp++] = j + 1; }
      if (y > 0 && a[j - w] > 127 && !lab[j - w]) { lab[j - w] = id; stack[sp++] = j - w; }
      if (y < h - 1 && a[j + w] > 127 && !lab[j + w]) { lab[j + w] = id; stack[sp++] = j + w; }
    }
    if (n > bestN) { bestN = n; best = id; }
  }
  if (!best) return;
  // Soft edge pixels (≤127) keep their value only if they touch the kept shape within a few pixels.
  const near = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) if (lab[i] === best) near[i] = 1;
  for (let pass = 0; pass < 6; pass++) {
    const prev = near.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!prev[i] && ((x > 0 && prev[i - 1]) || (x < w - 1 && prev[i + 1]) || (y > 0 && prev[i - w]) || (y < h - 1 && prev[i + w]))) near[i] = 1;
    }
  }
  for (let i = 0; i < a.length; i++) if (lab[i] ? lab[i] !== best : !near[i]) a[i] = 0;
}

/** Top of the head, rough chin line and centre, read from the width of the outline row by row. */
function findHead(a: Uint8ClampedArray, w: number, h: number): Head | null {
  // The run of solid pixels around column `c` on row y.
  const run = (y: number, c: number) => {
    c = Math.round(c);
    if (c < 0 || c >= w || a[y * w + c] <= 127) return null;
    let l = c, r = c;
    while (l > 0 && a[y * w + l - 1] > 127) l--;
    while (r < w - 1 && a[y * w + r + 1] > 127) r++;
    return { l, r, n: r - l + 1 };
  };
  let top = -1, cx = 0;
  for (let y = 0; y < h && top < 0; y++) {
    let l = -1, r = -1;
    for (let x = 0; x < w; x++) if (a[y * w + x] > 127) { if (l < 0) l = x; r = x; }
    if (l >= 0 && r - l > w * 0.01) { top = y; cx = (l + r) / 2; }
  }
  if (top < 0) return null;
  // Follow the head down row by row. Head width = widest row while we are still within roughly a
  // square below the crown; the chin sits just above the narrowest row (the neck) after that.
  const widths: number[] = [];
  let head = 0, sumC = 0, cnt = 0;
  for (let y = top; y < h; y++) {
    const s = run(y, cx);
    if (!s) { if (widths.length) break; widths.push(0); continue; }
    widths.push(s.n);
    if (y - top <= Math.max(head, 8)) { head = Math.max(head, s.n); cx = (s.l + s.r) / 2; sumC += cx; cnt++; }
    if (y - top > head * 1.9) break;
  }
  if (!cnt || head < 4) return null;
  let neck = -1, least = Infinity;
  for (let i = Math.round(head * 0.8); i < Math.min(widths.length, Math.round(head * 1.8)); i++) {
    if (widths[i] && widths[i] < least) { least = widths[i]; neck = i; }
  }
  let len = neck > 0 && least < head * 0.85 ? neck - head * 0.08 : head * 1.3;
  len = Math.min(head * 1.5, Math.max(head * 1.05, len));
  return { top, chin: top + len, cx: sumC / cnt, width: head };
}

/** The person on a see-through background, at up to `maxSide` px. Throws 'noperson' if nobody is found. */
export async function cutoutPerson(img: HTMLImageElement, maxSide = 2000): Promise<HTMLCanvasElement> {
  const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const g = src.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  const a = await mask(src);
  keepLargest(a, w, h);
  const px = g.getImageData(0, 0, w, h);
  let solid = 0;
  for (let i = 0; i < a.length; i++) { px.data[i * 4 + 3] = a[i]; if (a[i] > 127) solid++; }
  if (solid < a.length * 0.01) throw new Error('noperson');
  g.putImageData(px, 0, 0);
  return src;
}
