// Signatures: draw with finger or mouse, or type in a handwriting font. Everything stays on the device.
// Fonts are OFL/Apache licensed, served from /fonts.

export const SIG_FONTS = [
  { id: 'dancing', name: 'Dancing Script', file: 'dancing-script-latin-700-normal.woff2', weight: '700' },
  { id: 'vibes', name: 'Great Vibes', file: 'great-vibes-latin-400-normal.woff2', weight: '400' },
  { id: 'sacramento', name: 'Sacramento', file: 'sacramento-latin-400-normal.woff2', weight: '400' },
  { id: 'caveat', name: 'Caveat', file: 'caveat-latin-700-normal.woff2', weight: '700' },
  { id: 'apple', name: 'Homemade Apple', file: 'homemade-apple-latin-400-normal.woff2', weight: '400' },
] as const;
export const INKS = { black: '#111111', blue: '#1B3FA0' } as const;

const loaded = new Map<string, Promise<void>>();
export function loadFont(f: (typeof SIG_FONTS)[number]) {
  if (!loaded.has(f.id)) {
    const url = new URL(`../fonts/${f.file}`, location.href).href;
    const face = new FontFace(`pb-${f.id}`, `url(${url})`, { weight: f.weight });
    loaded.set(f.id, face.load().then((ff) => { document.fonts.add(ff); }).catch(() => {}));
  }
  return loaded.get(f.id)!;
}

/** A drawing pad on a canvas. Strokes are kept as points so ink colour can change afterwards. */
export function pad(canvas: HTMLCanvasElement, onChange?: () => void) {
  type P = { x: number; y: number; t: number };
  let strokes: P[][] = [], cur: P[] | null = null, ink: string = INKS.blue, width = 3;
  const g = canvas.getContext('2d')!;
  const fit = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d));
    g.setTransform(d, 0, 0, d, 0, 0); redraw();
  };
  const pos = (e: PointerEvent): P => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; };
  function line(ctx: CanvasRenderingContext2D, s: P[], k = 1, dx = 0, dy = 0) {
    ctx.strokeStyle = ink; ctx.lineWidth = width * k; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    if (s.length === 1) { ctx.arc((s[0].x - dx) * k, (s[0].y - dy) * k, (width * k) / 2, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill(); return; }
    ctx.moveTo((s[0].x - dx) * k, (s[0].y - dy) * k);
    for (let i = 1; i < s.length - 1; i++) {
      const mx = (s[i].x + s[i + 1].x) / 2, my = (s[i].y + s[i + 1].y) / 2;
      ctx.quadraticCurveTo((s[i].x - dx) * k, (s[i].y - dy) * k, (mx - dx) * k, (my - dy) * k);
    }
    const l = s[s.length - 1]; ctx.lineTo((l.x - dx) * k, (l.y - dy) * k); ctx.stroke();
  }
  function redraw() { g.clearRect(0, 0, canvas.width, canvas.height); strokes.forEach((s) => line(g, s)); if (cur) line(g, cur); }
  canvas.style.touchAction = 'none';
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); cur = [pos(e)]; redraw(); };
  canvas.onpointermove = (e) => { if (!cur) return; const p = pos(e), q = cur[cur.length - 1]; if (Math.hypot(p.x - q.x, p.y - q.y) > 1) { cur.push(p); redraw(); } };
  canvas.onpointerup = canvas.onpointercancel = () => { if (cur) { strokes.push(cur); cur = null; redraw(); onChange?.(); } };
  new ResizeObserver(fit).observe(canvas);
  return {
    clear() { strokes = []; redraw(); onChange?.(); },
    undo() { strokes.pop(); redraw(); onChange?.(); },
    empty: () => strokes.length === 0,
    setInk(c: string) { ink = c; redraw(); }, setWidth(w: number) { width = w; redraw(); },
    /** The drawing cropped to its ink, at `scale`× the screen size, on a transparent background. */
    export(scale = 4): HTMLCanvasElement | null {
      if (!strokes.length) return null;
      const pts = strokes.flat(), pad = width * 2;
      const x0 = Math.min(...pts.map((p) => p.x)) - pad, y0 = Math.min(...pts.map((p) => p.y)) - pad;
      const x1 = Math.max(...pts.map((p) => p.x)) + pad, y1 = Math.max(...pts.map((p) => p.y)) + pad;
      const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * scale); c.height = Math.ceil((y1 - y0) * scale);
      const cg = c.getContext('2d')!; strokes.forEach((s) => line(cg, s, scale, x0, y0));
      return c;
    },
  };
}

/** A typed name drawn in a handwriting font, cropped tight, transparent background. */
export async function typed(text: string, font: (typeof SIG_FONTS)[number], ink: string, px = 160): Promise<HTMLCanvasElement | null> {
  if (!text.trim()) return null;
  await loadFont(font);
  const f = `${font.weight} ${px}px "pb-${font.id}"`;
  const m = document.createElement('canvas').getContext('2d')!; m.font = f;
  const w = Math.ceil(m.measureText(text).width + px), h = Math.ceil(px * 2);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.font = f; g.fillStyle = ink; g.textBaseline = 'middle'; g.fillText(text, px / 2, h / 2);
  return trim(c);
}

/** Crop away fully transparent edges, keeping a small margin. */
export function trim(c: HTMLCanvasElement, margin = 12): HTMLCanvasElement {
  const g = c.getContext('2d', { willReadFrequently: true })!, d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c;
  x0 = Math.max(0, x0 - margin); y0 = Math.max(0, y0 - margin); x1 = Math.min(c.width - 1, x1 + margin); y1 = Math.min(c.height - 1, y1 + margin);
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d')!.drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}

/** Turn a photo of a signature on paper into ink on a transparent background. */
export function lift(img: HTMLImageElement, ink: string | null = null): HTMLCanvasElement {
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0, c.width, c.height);
  const px = g.getImageData(0, 0, c.width, c.height), d = px.data;
  // Paper brightness = a high percentile of luminance, so uneven light still reads as paper.
  const lum = new Uint8Array(d.length / 4);
  for (let i = 0; i < lum.length; i++) lum[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) | 0;
  const sorted = Uint8Array.from(lum).sort(), paper = sorted[Math.floor(sorted.length * 0.9)];
  const ir = ink ? parseInt(ink.slice(1, 3), 16) : 0, ig = ink ? parseInt(ink.slice(3, 5), 16) : 0, ib = ink ? parseInt(ink.slice(5, 7), 16) : 0;
  for (let i = 0; i < lum.length; i++) {
    const dark = Math.min(1, Math.max(0, (paper - 18 - lum[i]) / 70));
    d[i * 4 + 3] = Math.round(dark * 255);
    if (ink) { d[i * 4] = ir; d[i * 4 + 1] = ig; d[i * 4 + 2] = ib; }
  }
  g.putImageData(px, 0, 0);
  return trim(c);
}

const KEY = 'pb.sig';
export function saveSig(c: HTMLCanvasElement) { try { localStorage.setItem(KEY, c.toDataURL('image/png')); } catch {} }
export function savedSig(): string | null { try { return localStorage.getItem(KEY); } catch { return null; } }
export function forgetSig() { try { localStorage.removeItem(KEY); } catch {} }
