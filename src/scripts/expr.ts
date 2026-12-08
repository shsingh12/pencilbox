// A small, safe maths parser (no eval). Shared by the scientific calculator and the graph plotter.
// Supports + − × ÷ ^, brackets, implicit multiplication (2x, 3(4), 2sin x), factorial !, percent %,
// functions, constants π and e, and the variable x.

export type Angle = 'deg' | 'rad';
type Node =
  | { k: 'n'; v: number }
  | { k: 'x' }
  | { k: 'ans' }
  | { k: 'u'; op: string; a: Node }
  | { k: 'b'; op: string; a: Node; b: Node }
  | { k: 'f'; name: string; a: Node[] };

const FUNCS: Record<string, number> = {
  sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1,
  sqrt: 1, cbrt: 1, abs: 1, ln: 1, log: 1, log2: 1, exp: 1, floor: 1, ceil: 1, round: 1,
  sec: 1, cosec: 1, csc: 1, cot: 1, ncr: 2, npr: 2, root: 2, mod: 2,
};
const ALIAS: Record<string, string> = { '√': 'sqrt', '∛': 'cbrt', 'sin⁻¹': 'asin', 'cos⁻¹': 'acos', 'tan⁻¹': 'atan', arcsin: 'asin', arccos: 'acos', arctan: 'atan', lg: 'log' };

type Tok = { t: 'num' | 'id' | 'op' | '(' | ')' | ','; v: string };

function tokens(src: string): Tok[] {
  const s = src.replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, ' pi ').replace(/\*\*/g, '^')
    .replace(/sin⁻¹/g, 'asin').replace(/cos⁻¹/g, 'acos').replace(/tan⁻¹/g, 'atan').replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').replace(/²/g, '^2').replace(/³/g, '^3');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
    if (num) { out.push({ t: 'num', v: num[0] }); i += num[0].length; continue; }
    const id = s.slice(i).match(/^(log2(?![a-z])|[a-z]+)/i);
    if (id) {
      let w = id[0].toLowerCase();
      // split runs like "xsin" or "pix" into known words
      if (!(w in FUNCS) && !['x', 'pi', 'e', 'ans'].includes(w)) {
        const parts = w.match(/(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|abs|log2|log|ln|exp|floor|ceil|round|cosec|csc|sec|cot|ncr|npr|root|mod|ans|pi|x|e)/g);
        if (!parts || parts.join('') !== w) throw new Error(`Unknown word “${id[0]}”`);
        parts.forEach((p) => out.push({ t: 'id', v: p }));
        i += w.length; continue;
      }
      out.push({ t: 'id', v: ALIAS[w] || w }); i += w.length; continue;
    }
    if ('+-*/^!%'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    if (c === '(' || c === '[' || c === '{') { out.push({ t: '(', v: '(' }); i++; continue; }
    if (c === ')' || c === ']' || c === '}') { out.push({ t: ')', v: ')' }); i++; continue; }
    if (c === ',') { out.push({ t: ',', v: ',' }); i++; continue; }
    throw new Error(`Can’t read “${c}”`);
  }
  return out;
}

export function parse(src: string): Node {
  const tk = tokens(src);
  let p = 0;
  const peek = () => tk[p], next = () => tk[p++];
  const startsValue = (t?: Tok) => !!t && (t.t === 'num' || t.t === 'id' || t.t === '(');
  function expr(): Node { // + -
    let a = term();
    while (peek()?.t === 'op' && (peek().v === '+' || peek().v === '-')) { const op = next().v; a = { k: 'b', op, a, b: term() }; }
    return a;
  }
  function term(): Node { // * / and implicit multiplication
    let a = unary();
    for (;;) {
      const t = peek();
      if (t?.t === 'op' && (t.v === '*' || t.v === '/')) { next(); a = { k: 'b', op: t.v, a, b: unary() }; }
      else if (startsValue(t)) a = { k: 'b', op: '*', a, b: unary() };
      else return a;
    }
  }
  function unary(): Node {
    const t = peek();
    if (t?.t === 'op' && (t.v === '-' || t.v === '+')) { next(); const a = unary(); return t.v === '-' ? { k: 'u', op: '-', a } : a; }
    return power();
  }
  function power(): Node { // right-assoc; -2^2 = -4
    const a = postfix();
    if (peek()?.t === 'op' && peek().v === '^') { next(); return { k: 'b', op: '^', a, b: unary() }; }
    return a;
  }
  function postfix(): Node {
    let a = atom();
    while (peek()?.t === 'op' && (peek().v === '!' || peek().v === '%')) a = { k: 'u', op: next().v, a };
    return a;
  }
  function atom(): Node {
    const t = next();
    if (!t) throw new Error('Incomplete expression');
    if (t.t === 'num') return { k: 'n', v: parseFloat(t.v) };
    if (t.t === '(') { const a = expr(); if (next()?.t !== ')') throw new Error('Missing )'); return a; }
    if (t.t === 'id') {
      if (t.v === 'x') return { k: 'x' };
      if (t.v === 'pi') return { k: 'n', v: Math.PI };
      if (t.v === 'e') return { k: 'n', v: Math.E };
      if (t.v === 'ans') return { k: 'ans' };
      if (t.v in FUNCS) {
        const n = FUNCS[t.v];
        if (peek()?.t === '(') {
          next(); const args = [expr()];
          while (peek()?.t === ',') { next(); args.push(expr()); }
          if (next()?.t !== ')') throw new Error('Missing )');
          if (args.length !== n) throw new Error(`${t.v} needs ${n} value${n > 1 ? 's' : ''}`);
          return { k: 'f', name: t.v, a: args };
        }
        if (n !== 1) throw new Error(`Use ${t.v}(a, b)`);
        return { k: 'f', name: t.v, a: [power()] }; // sin x, sin 2x → sin(2x)? keep it tight: sin 2x = sin(2)·x would surprise, so take a power term
      }
    }
    throw new Error('Unexpected ' + t.v);
  }
  const tree = expr();
  if (p < tk.length) throw new Error(tk[p].t === ')' ? 'Extra )' : 'Unexpected ' + tk[p].v);
  return tree;
}

function fact(n: number) {
  if (n < 0 || !Number.isInteger(n)) return gamma(n + 1);
  if (n > 170) return Infinity;
  let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
}
function gamma(z: number): number { // Lanczos (Numerical Recipes), accurate to about 10 digits
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  const cof = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = z, tmp = z + 5.5; tmp -= (z + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015; for (const c of cof) ser += c / ++y;
  return Math.exp(-tmp + Math.log((2.5066282746310005 * ser) / z));
}
const clean = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);

export function compile(tree: Node, angle: Angle = 'rad', ans = 0): (x: number) => number {
  const toR = angle === 'deg' ? Math.PI / 180 : 1;
  const ev = (n: Node, x: number): number => {
    switch (n.k) {
      case 'n': return n.v;
      case 'x': return x;
      case 'ans': return ans;
      case 'u': { const a = ev(n.a, x); return n.op === '-' ? -a : n.op === '!' ? fact(a) : a / 100; }
      case 'b': {
        const a = ev(n.a, x), b = ev(n.b, x);
        if (n.op === '+') return a + b; if (n.op === '-') return a - b; if (n.op === '*') return a * b; if (n.op === '/') return a / b;
        if (a < 0 && !Number.isInteger(b)) { const q = 1 / b; if (Number.isInteger(q) && q % 2 === 1) return -Math.pow(-a, b); } // (-8)^(1/3) = -2
        return Math.pow(a, b);
      }
      case 'f': {
        const v = n.a.map((a) => ev(a, x)), a = v[0];
        switch (n.name) {
          case 'sin': return clean(Math.sin(a * toR)); case 'cos': return clean(Math.cos(a * toR));
          case 'tan': { const c = Math.cos(a * toR); return Math.abs(c) < 1e-12 ? NaN : clean(Math.sin(a * toR) / c); }
          case 'sec': return 1 / Math.cos(a * toR); case 'cosec': case 'csc': return 1 / Math.sin(a * toR); case 'cot': return Math.cos(a * toR) / Math.sin(a * toR);
          case 'asin': return Math.asin(a) / toR; case 'acos': return Math.acos(a) / toR; case 'atan': return Math.atan(a) / toR;
          case 'sinh': return Math.sinh(a); case 'cosh': return Math.cosh(a); case 'tanh': return Math.tanh(a);
          case 'sqrt': return Math.sqrt(a); case 'cbrt': return Math.cbrt(a); case 'abs': return Math.abs(a);
          case 'ln': return Math.log(a); case 'log': return Math.log10(a); case 'log2': return Math.log2(a); case 'exp': return Math.exp(a);
          case 'floor': return Math.floor(a); case 'ceil': return Math.ceil(a); case 'round': return Math.round(a);
          case 'ncr': return fact(a) / (fact(v[1]) * fact(a - v[1]));
          case 'npr': return fact(a) / fact(a - v[1]);
          case 'root': return v[1] < 0 && a % 2 === 1 ? -Math.pow(-v[1], 1 / a) : Math.pow(v[1], 1 / a);
          case 'mod': return ((a % v[1]) + v[1]) % v[1];
        }
      }
    }
    return NaN;
  };
  return (x: number) => ev(tree, x);
}

export const usesX = (src: string) => { try { return JSON.stringify(parse(src)).includes('"k":"x"'); } catch { return false; } };

/** Format a result: up to 10 significant digits, no float noise. */
export function fmt(v: number): string {
  if (Number.isNaN(v)) return 'Not a number';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e12 || a < 1e-7) return v.toExponential(8).replace(/\.?0+e/, 'e').replace('e+', '×10^').replace('e-', '×10^-');
  return String(parseFloat(v.toPrecision(12)));
}
