// QR codes on the device, using qrcode-generator (MIT).
import qrcode from 'qrcode-generator';

export type Ecc = 'L' | 'M' | 'Q' | 'H';
export interface Qr { n: number; dark: (r: number, c: number) => boolean }

/** Build a QR code; throws 'toolong' when the text can't fit. */
export function makeQr(text: string, ecc: Ecc = 'M'): Qr {
  const q = qrcode(0, ecc);
  q.addData(unescape(encodeURIComponent(text)), 'Byte'); // UTF-8, so Hindi and ₹ work
  try { q.make(); } catch { throw new Error('toolong'); }
  const n = q.getModuleCount();
  return { n, dark: (r, c) => q.isDark(r, c) };
}

export function qrCanvas(qr: Qr, size: number, margin = 4, fg = '#000000', bg = '#ffffff') {
  // Exactly `size` px wide: whole-pixel modules, and the leftover pixels go into an evenly split quiet zone.
  const cells = qr.n + margin * 2, cell = Math.max(1, Math.floor(size / cells)), px = Math.max(size, cell * cells);
  const pad = Math.floor((px - cell * qr.n) / 2);
  const c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, px, px); g.fillStyle = fg;
  for (let r = 0; r < qr.n; r++) for (let k = 0; k < qr.n; k++) if (qr.dark(r, k)) g.fillRect(pad + k * cell, pad + r * cell, cell, cell);
  return c;
}

export function qrSvg(qr: Qr, margin = 4, fg = '#000000', bg = '#ffffff') {
  const s = qr.n + margin * 2;
  let d = '';
  for (let r = 0; r < qr.n; r++) for (let k = 0; k < qr.n; k++) if (qr.dark(r, k)) d += `M${k + margin} ${r + margin}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
}

/** WCAG-style contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string) {
  const L = (h: string) => {
    const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
