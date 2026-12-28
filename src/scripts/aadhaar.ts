// Finds 12-digit Aadhaar numbers in OCR words and returns the box to cover the first 8 digits,
// the way UIDAI's own "masked Aadhaar" shows XXXX XXXX 1234. Pure functions: no DOM, easy to test.
export interface OcrWord { text: string; x0: number; y0: number; x1: number; y1: number; line: number }
export interface Box { x: number; y: number; w: number; h: number; auto?: boolean }

// Letters Tesseract often reads in place of digits on ID cards.
const LOOKALIKE: Record<string, string> = { O: '0', o: '0', D: '0', Q: '0', I: '1', l: '1', '|': '1', i: '1', Z: '2', z: '2', S: '5', s: '5', B: '8', G: '6', b: '6', g: '9', q: '9', T: '7' };

/** The token as digits, if it is mostly digits (at most one look-alike letter); otherwise null. */
function digitsOf(text: string): string | null {
  const t = text.replace(/[.,:;'"`’‘_\-–—]/g, '');
  if (!t) return null;
  let swaps = 0, out = '';
  for (const ch of t) {
    if (/\d/.test(ch)) out += ch;
    else if (LOOKALIKE[ch] !== undefined) { out += LOOKALIKE[ch]; swaps++; }
    else return null;
  }
  return swaps <= 1 && out.length > swaps ? out : null;
}

/**
 * Boxes over the first 8 digits of every Aadhaar number found.
 * A number is a run of digit tokens on one line (side by side, no words in between) that adds up to 12 digits:
 * "1234 5678 9012" or "123456789012". A run of 16 digits is a Virtual ID (VID) and is left alone.
 */
export function findAadhaar(words: OcrWord[]): Box[] {
  const lines = new Map<number, OcrWord[]>();
  for (const w of words) { if (!lines.has(w.line)) lines.set(w.line, []); lines.get(w.line)!.push(w); }
  const boxes: Box[] = [];
  for (const ws of lines.values()) {
    ws.sort((a, b) => a.x0 - b.x0);
    let run: { w: OcrWord; d: string }[] = [];
    const flush = () => {
      const all = run.map((r) => r.d).join('');
      // Groups must look like an ID: 4-4-4, or one 12-digit block (OCR sometimes joins them: 8+4, 4+8).
      if (all.length === 12 && run.every((r) => r.d.length % 4 === 0)) boxes.push(cover(run, 8));
      run = [];
    };
    for (const w of ws) {
      const d = digitsOf(w.text);
      const prev = run[run.length - 1];
      // A big horizontal gap means a separate number (e.g. a date or PIN further along the line).
      const h = w.y1 - w.y0, gap = prev ? w.x0 - prev.w.x1 : 0;
      if (d && (!prev || gap < h * 2.5)) run.push({ w, d });
      else { flush(); if (d) run.push({ w, d }); }
    }
    flush();
  }
  return boxes;
}

/** Box over the first n digits of a run, estimating where a digit ends inside a token by its share of the width. */
function cover(run: { w: OcrWord; d: string }[], n: number): Box {
  let left = 0, x0 = run[0].w.x0, x1 = x0, y0 = Infinity, y1 = -Infinity;
  for (const { w, d } of run) {
    if (left >= n) break;
    const take = Math.min(d.length, n - left);
    x1 = w.x0 + (w.x1 - w.x0) * (take / d.length);
    y0 = Math.min(y0, w.y0); y1 = Math.max(y1, w.y1);
    left += take;
  }
  const h = y1 - y0, padX = h * 0.25, padY = h * 0.3;
  return { x: x0 - padX, y: y0 - padY, w: x1 - x0 + padX * 1.6, h: h + padY * 2, auto: true };
}

/** Scale boxes found on a smaller copy of the picture back to the full picture. */
export const scaleBoxes = (bs: Box[], k: number): Box[] => bs.map((b) => ({ ...b, x: b.x * k, y: b.y * k, w: b.w * k, h: b.h * k }));

/** Paint the boxes onto a picture. Found numbers read "XXXX XXXX", like UIDAI's masked Aadhaar. */
export function paint(g: CanvasRenderingContext2D, boxes: Box[]) {
  for (const b of boxes) {
    g.fillStyle = '#111'; g.fillRect(b.x, b.y, b.w, b.h);
    if (b.auto && b.h > 8) {
      g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
      const size = Math.min(b.h * 0.62, b.w / 6);
      g.font = `700 ${size}px system-ui, sans-serif`;
      g.fillText('XXXX XXXX', b.x + b.w / 2, b.y + b.h / 2);
    }
  }
}
