import { BY_SYMBOL } from './elements';
export type Counts = Map<string, number>;
export function add(a: Counts, b: Counts, k = 1) { b.forEach((n, s) => a.set(s, (a.get(s) || 0) + n * k)); }
/** Parse a formula like K4[Fe(CN)6] or CuSO4·5H2O into element counts. */
export function parseFormula(raw: string): Counts {
  const src = raw.replace(/\s+/g, '').replace(/\^\d*[+-]$|[+-]$/, '').replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 8320));
  if (!src) throw new Error('Type a formula');
  const total: Counts = new Map();
  for (const part of src.split(/[·.*•]/)) {
    if (!part) throw new Error('Something is missing around the dot');
    const m = part.match(/^(\d+)(.*)$/), k = m ? +m[1] : 1, body = m ? m[2] : part;
    let i = 0;
    const group = (close?: string): Counts => {
      const c: Counts = new Map();
      while (i < body.length) {
        const ch = body[i];
        if (ch === '(' || ch === '[' || ch === '{') {
          i++; const inner = group(ch === '(' ? ')' : ch === '[' ? ']' : '}');
          const n = body.slice(i).match(/^\d+/); i += n ? n[0].length : 0; add(c, inner, n ? +n[0] : 1);
        } else if (ch === ')' || ch === ']' || ch === '}') {
          if (ch !== close) throw new Error(`Bracket “${ch}” doesn’t match`);
          i++; return c;
        } else {
          const e = body.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
          if (!e) throw new Error(/[a-z]/.test(ch) ? `Element symbols start with a capital: “${ch.toUpperCase()}…”` : `Can’t read “${ch}”`);
          let sym = e[1];
          if (!BY_SYMBOL.has(sym) && sym.length === 2 && BY_SYMBOL.has(sym[0])) throw new Error(`“${sym}” isn’t an element. Did you mean ${sym[0]}${sym[1].toUpperCase()}?`);
          if (!BY_SYMBOL.has(sym)) throw new Error(`“${sym}” isn’t an element`);
          const n = body.slice(i + sym.length).match(/^\d*/)![0];
          c.set(sym, (c.get(sym) || 0) + (n ? +n : 1)); i += sym.length + n.length;
        }
      }
      if (close) throw new Error(`Missing “${close}”`);
      return c;
    };
    add(total, group(), k);
  }
  return total;
}

/** Molar mass in g/mol from a formula, or throws with a readable message. */
export function molarMass(raw: string): number {
  let m = 0;
  parseFormula(raw).forEach((n, s) => { m += BY_SYMBOL.get(s)!.mass * n; });
  return m;
}
