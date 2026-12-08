// Shared image helpers: load, crop, and save a JPEG inside a KB range. Everything runs on the device.

export async function loadImage(file: File): Promise<HTMLImageElement> {
  if (!/^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
    throw new Error(/heic|heif/i.test(file.type + file.name)
      ? 'iPhone HEIC photos aren’t supported yet. In Settings › Camera › Formats, pick “Most Compatible”, or share the photo as JPG.'
      : 'Choose a JPG, PNG or WebP image.');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new Error('Couldn’t open this image. Try another file.');
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

/** Draw `src` region onto a new canvas of w×h with a white background (so transparent PNGs don't turn black). */
export function render(img: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c;
}

const toJpeg = (c: HTMLCanvasElement, q: number) => new Promise<Blob>((r, j) => c.toBlob((b) => (b ? r(b) : j(new Error('encode'))), 'image/jpeg', q));

/** A JPEG comment segment adds bytes without changing a single pixel: used to lift a tiny file up to a portal's minimum. */
async function padTo(blob: Blob, bytes: number): Promise<Blob> {
  const need = bytes - blob.size;
  if (need <= 0) return blob;
  const buf = new Uint8Array(await blob.arrayBuffer());
  const parts: BlobPart[] = [buf.slice(0, 2)];
  let left = need;
  while (left > 0) {
    const n = Math.min(65533, Math.max(1, left - 4));
    const seg = new Uint8Array(n + 4);
    seg[0] = 0xff; seg[1] = 0xfe; seg[2] = (n + 2) >> 8; seg[3] = (n + 2) & 0xff;
    seg.fill(0x20, 4);
    parts.push(seg); left -= seg.length;
  }
  parts.push(buf.slice(2));
  return new Blob(parts, { type: 'image/jpeg' });
}

export interface Fit { blob: Blob; quality: number; width: number; height: number; padded: boolean; ok: boolean; note?: string }

/**
 * Save as JPEG between minKB and maxKB at the best quality that fits.
 * If `canShrink`, pixel size may be reduced when even low quality is too big; otherwise dimensions stay fixed.
 */
export async function fitJpeg(c: HTMLCanvasElement, minKB: number, maxKB: number, canShrink = false): Promise<Fit> {
  // Portals differ on whether 1 KB is 1000 or 1024 bytes: aim inside both readings.
  const max = maxKB * 1000, min = minKB * 1024;
  let canvas = c;
  for (let round = 0; round < 8; round++) {
    let lo = 0.08, hi = 0.95, best: Blob | null = null, bestQ = 0;
    const top = await toJpeg(canvas, hi);
    if (top.size <= max) { best = top; bestQ = hi; }
    else {
      for (let i = 0; i < 8; i++) {
        const q = (lo + hi) / 2;
        const b = await toJpeg(canvas, q);
        if (b.size <= max) { best = b; bestQ = q; lo = q; } else hi = q;
      }
    }
    if (best) {
      const padded = best.size < min;
      const out = padded ? await padTo(best, min + 512) : best;
      return { blob: out, quality: bestQ, width: canvas.width, height: canvas.height, padded, ok: out.size <= max };
    }
    if (!canShrink) break;
    canvas = render(canvas, 0, 0, canvas.width, canvas.height, canvas.width * 0.8, canvas.height * 0.8);
  }
  const smallest = await toJpeg(canvas, 0.08);
  return { blob: smallest, quality: 0.08, width: canvas.width, height: canvas.height, padded: false, ok: false, note: 'Can’t get under the limit without making the image unreadable.' };
}

/**
 * Pan-and-zoom cropper on a canvas: drag to move, slider or pinch/wheel to zoom.
 * Returns a function that gives the crop rectangle in image pixels.
 */
type Pic = HTMLImageElement | HTMLCanvasElement;
const dims = (p: Pic) => (p instanceof HTMLImageElement ? { w: p.naturalWidth, h: p.naturalHeight } : { w: p.width, h: p.height });
export function cropper(stage: HTMLCanvasElement, zoomInput: HTMLInputElement, img: Pic, aspect: number, onChange?: () => void) {
  const { w: IW, h: IH } = dims(img);
  const g = stage.getContext('2d')!;
  const W = stage.width, H = Math.round(W / aspect);
  stage.height = H;
  const cover = Math.max(W / IW, H / IH);
  const ZMAX = 8;
  let zoom = 1, cx = IW / 2, cy = IH / 2;
  const scale = () => cover * zoom;
  const clamp = () => {
    const s = scale(), hw = W / s / 2, hh = H / s / 2;
    cx = Math.min(Math.max(cx, hw), IW - hw);
    cy = Math.min(Math.max(cy, hh), IH - hh);
  };
  const draw = () => {
    clamp();
    const s = scale();
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.drawImage(img, cx - W / s / 2, cy - H / s / 2, W / s, H / s, 0, 0, W, H);
    onChange?.();
  };
  zoomInput.min = '1'; zoomInput.max = String(ZMAX); zoomInput.step = '0.01'; zoomInput.value = '1';
  zoomInput.oninput = () => { zoom = +zoomInput.value; draw(); };
  let drag: { x: number; y: number } | null = null;
  const pts = new Map<number, { x: number; y: number }>();
  let pinch0 = 0, zoom0 = 1;
  stage.style.touchAction = 'none';
  stage.onpointerdown = (e) => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = zoom; } };
  stage.onpointermove = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; zoom = Math.min(ZMAX, Math.max(1, zoom0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch0)); zoomInput.value = String(zoom); draw(); return; }
    if (!drag) return;
    const k = stage.width / stage.getBoundingClientRect().width / scale();
    cx -= (e.clientX - drag.x) * k; cy -= (e.clientY - drag.y) * k;
    drag = { x: e.clientX, y: e.clientY }; draw();
  };
  stage.onpointerup = stage.onpointercancel = (e) => { pts.delete(e.pointerId); drag = null; };
  stage.onwheel = (e) => { e.preventDefault(); zoom = Math.min(ZMAX, Math.max(1, zoom * (e.deltaY < 0 ? 1.08 : 0.92))); zoomInput.value = String(zoom); draw(); };
  stage.onkeydown = (e) => {
    const step = 10 / scale();
    if (e.key === 'ArrowLeft') cx -= step; else if (e.key === 'ArrowRight') cx += step;
    else if (e.key === 'ArrowUp') cy -= step; else if (e.key === 'ArrowDown') cy += step; else return;
    e.preventDefault(); draw();
  };
  draw();
  const get = () => { const s = scale(); return { sx: cx - W / s / 2, sy: cy - H / s / 2, sw: W / s, sh: H / s }; };
  /** Frame a region: centre (x, y) in image pixels, crop height in image pixels. */
  get.frame = (x: number, y: number, cropH: number) => {
    zoom = Math.min(ZMAX, Math.max(1, H / cropH / cover)); zoomInput.value = String(zoom);
    cx = x; cy = y; draw();
  };
  return get;
}

export const kb = (b: number) => (Math.floor((b / 1024) * 10) / 10).toFixed(1) + ' KB';
