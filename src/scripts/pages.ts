/**
 * Read a page list like "1-3, 5, 8-" (1-based, open-ended ranges allowed) into 0-based indices.
 * Returns null when the text can't be read or names pages outside 1…total.
 */
export function parsePages(text: string, total: number): number[] | null {
  const t = text.trim();
  if (!t) return [...Array(total).keys()];
  const out: number[] = [];
  for (const part of t.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*[-–]\s*(\d*)$/);
    let a: number, b: number;
    if (m) { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : total; }
    else if (/^\d+$/.test(part)) a = b = +part;
    else return null;
    if (a < 1 || b > total || a > b) return null;
    for (let p = a; p <= b; p++) out.push(p - 1);
  }
  return out;
}

/** Turn indices back into a short label: [0,1,2,4] → "1-3, 5". */
export function pagesLabel(idx: number[]): string {
  const parts: string[] = [];
  for (let i = 0; i < idx.length; i++) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++;
    parts.push(i === j ? `${idx[i] + 1}` : `${idx[i] + 1}-${idx[j] + 1}`);
    i = j;
  }
  return parts.join(', ');
}
