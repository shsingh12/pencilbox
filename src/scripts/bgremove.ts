// Background removal on the device: U²-Net small (u2netp, Apache-2.0) run with ONNX Runtime Web (MIT).
// Both live in /vendor/, load only when the tool is used, and the photo never leaves the browser.
// Works on people, products, pets and objects, unlike the selfie model used for passport photos.

declare global { interface Window { ort?: any } }

const vendor = (p: string) => new URL('../vendor/' + p, location.href).href;
const SIZE = 320;
let session: Promise<any> | null = null;

function loadScript(src: string) {
  return new Promise<void>((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(new Error('load'));
    document.head.appendChild(s);
  });
}

function model() {
  if (!session) {
    session = (async () => {
      if (!window.ort) await loadScript(vendor('ort/ort.wasm.min.js'));
      const ort = window.ort;
      ort.env.wasm.wasmPaths = vendor('ort/');
      ort.env.wasm.numThreads = 1; // GitHub Pages can't turn on the headers threads need
      return ort.InferenceSession.create(vendor('u2netp/u2netp.onnx'), { executionProviders: ['wasm'] });
    })();
    session.catch(() => { session = null; });
  }
  return session;
}

/** Start downloading the model early, e.g. when the page opens. */
export const warmBg = () => { model().catch(() => {}); };

/** The photo at up to maxSide pixels, with the background made see-through. */
export async function removeBackground(img: HTMLImageElement, maxSide = 2000): Promise<HTMLCanvasElement> {
  const s = await model();
  const ort = window.ort;
  // 1. Model input: 320×320, ImageNet-normalised, channels first.
  const small = document.createElement('canvas'); small.width = small.height = SIZE;
  const sg = small.getContext('2d', { willReadFrequently: true })!;
  sg.imageSmoothingQuality = 'high';
  sg.drawImage(img, 0, 0, SIZE, SIZE);
  const px = sg.getImageData(0, 0, SIZE, SIZE).data;
  const n = SIZE * SIZE, x = new Float32Array(3 * n);
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (px[i * 4 + c] / 255 - mean[c]) / std[c];
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, SIZE, SIZE]) });
  const m = out[s.outputNames[0]].data as Float32Array;
  // 2. Stretch the mask to 0–1, then sharpen its soft edge a little.
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { if (m[i] < lo) lo = m[i]; if (m[i] > hi) hi = m[i]; }
  const mk = sg.createImageData(SIZE, SIZE);
  let solid = 0;
  for (let i = 0; i < n; i++) {
    const v = (m[i] - lo) / (hi - lo || 1);
    const t = Math.min(1, Math.max(0, (v - 0.15) / 0.7));
    const a = Math.round(t * t * (3 - 2 * t) * 255);
    if (a > 127) solid++;
    mk.data[i * 4 + 3] = a;
  }
  if (solid < n * 0.005) throw new Error('nothing');
  sg.clearRect(0, 0, SIZE, SIZE); sg.putImageData(mk, 0, 0);
  // 3. Draw the photo at full size and cut it with the mask, scaled up smoothly.
  const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(small, 0, 0, w, h);
  g.globalCompositeOperation = 'source-in';
  g.drawImage(img, 0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  return c;
}
