interface Row { n: string; f: string; s: string; c: string; g: string[]; i: string; l: number; k: string[] }
interface Indexed extends Row { name: string; hay: string; tokens: string[]; alias: string[]; size: number }
interface Index { rows: Indexed[]; canon: Map<string, string> }
export type Hit = Indexed & { how: 'name' | 'alias' | 'typo' };
const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

let idx: Index | null = null;

/** After someone stops typing, tell analytics how the search went. Gaps show what to build; typo matches show words to add to aliases.json. */
let noteTimer = 0;
function noteResults(term: string, hits: Hit[]) {
  clearTimeout(noteTimer);
  noteTimer = window.setTimeout(() => {
    const t = term.trim().toLowerCase().slice(0, 60);
    if (t.length < 3) return;
    const ready = hits.filter((h) => h.l);
    if (!ready.length) window.dispatchEvent(new CustomEvent('pb:search-gap', { detail: { term: t, soon: hits.length ? hits[0].s : '' } }));
    else if (ready[0].how === 'typo') window.dispatchEvent(new CustomEvent('pb:search-typo', { detail: { term: t, tool: ready[0].s } }));
  }, 1500);
}

// Words that carry no meaning for finding a tool, in English, Hinglish and Hindi.
const STOP = new Set(('to ko ka ki ke kaise kese karo kare karein karna karne kar do de dena dijiye se me mein main ek my mera meri mere for the a an of in on and aur ' +
  'wala wali vala chahiye please pls plz online free best app tool tools website site how make maker banao banana bana create generate generator builder ' +
  'nikalo nikale nikalna into with from file files my i want need का की के को से में करें करो कैसे और').split(' '));

/** Lower-case words (any script) and '%', with each variant swapped for its main word. */
function words(text: string, canon: Map<string, string>) {
  return (text.toLowerCase().match(/\p{N}+|[\p{L}\p{M}]+|%/gu) || []).map((w) => {
    if (canon.has(w)) return canon.get(w)!;
    if (w.length > 3 && w.endsWith('s') && canon.has(w.slice(0, -1))) return canon.get(w.slice(0, -1))!;
    return w;
  });
}

async function index(root: string): Promise<Index> {
  if (!idx) {
    let data: { w: Record<string, string[]>; r: Row[] } = { w: {}, r: [] };
    try { data = await (await fetch(`${root}search.json`)).json(); } catch { /* offline: empty */ }
    const canon = new Map<string, string>();
    Object.entries(data.w || {}).forEach(([main, vars]) => vars.forEach((v) => canon.set(v.toLowerCase(), main)));
    const rows = (data.r || []).map((r) => {
      // Names and aliases are compared without filler words, the same way the query is.
      const key = (t: string) => { const w = words(t, canon), k = w.filter((x) => !STOP.has(x)); return (k.length ? k : w).join(' '); };
      const name = key(r.f);
      const alias = (r.k || []).map(key);
      const hay = `${key(r.n)} ${name} ${words(`${r.c} ${r.g.join(' ')}`, canon).join(' ')} ${alias.join(' ')}`;
      return { ...r, name, alias, hay, size: name.split(' ').length, tokens: [...new Set(hay.split(' ').filter(Boolean))] };
    });
    idx = { rows, canon };
  }
  return idx;
}

/** Edit distance where swapped neighbours ("mreg") count as one slip; stops early once it's over the limit. */
function near(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  let pp: number[] = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1);
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    pp = prev; prev = cur;
  }
  return prev[b.length] <= max;
}

/** A query word matches the start of a word ("compress" → "compressor"), never the middle ("age" ≠ "percentage"). */
const has = (r: Indexed, w: string) => r.tokens.some((t) => t.startsWith(w));
const fuzzy = (r: Indexed, w: string) => {
  if (w.length < 4) return false;
  const max = w.length >= 7 ? 2 : 1;
  // Compare with the whole word and with its start, so half-typed slips ("mreg" → "merge") still count.
  return r.tokens.some((t) => t.length >= 3 && (near(w, t, max) || (t.length > w.length && near(w, t.slice(0, w.length), max))));
};

export function rank(ix: Index, q: string): Hit[] {
  const all = words(q, ix.canon);
  let ws = all.filter((w) => !STOP.has(w));
  if (!ws.length) ws = all;
  if (!ws.length) return [];
  const phrase = ws.join(' ');
  const score = (r: Indexed, how: Hit['how']) => {
    const nameWords = r.name.split(' ');
    let s = r.l * 3 - r.size * 0.4; // shorter, more exact names win ties
    if (nameWords[0].startsWith(ws[0])) s += 4;
    s += ws.filter((w) => nameWords.some((t) => t.startsWith(w))).length * 2;
    if (r.name === phrase || r.alias.includes(phrase)) s += 8;
    else if (r.alias.some((a) => a.includes(phrase))) s += 4;
    s += ws.filter((w) => r.alias.some((a) => a.split(' ').some((t) => t.startsWith(w)))).length;
    return { r: { ...r, how } as Hit, s: how === 'typo' ? s - 2 : s };
  };
  let found = ix.rows.filter((r) => ws.every((w) => has(r, w))).map((r) => score(r, ws.every((w) => r.name.split(' ').some((t) => t.startsWith(w))) ? 'name' : 'alias'));
  if (!found.length) {
    // Nothing exact: allow small typos, and if that fails, all but one word.
    found = ix.rows.filter((r) => ws.every((w) => has(r, w) || fuzzy(r, w))).map((r) => score(r, 'typo'));
    if (!found.length && ws.length > 2) found = ix.rows.filter((r) => ws.filter((w) => has(r, w) || fuzzy(r, w)).length >= ws.length - 1).map((r) => score(r, 'typo'));
  }
  return found.sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.r);
}

/** A result row: ready tools are links; tools not built yet show as a dimmed "Soon" row that opens the coming-soon note. */
const row = (root: string, r: Hit, i: number) => r.l
  ? `<a role="option" id="sr${i}" data-how="${r.how}" href="${root}tools/${esc(r.s)}.html"><img src="${root}${esc(r.i)}" alt="" width="36" height="36"><span>${esc(r.n)}<small>${esc(r.c)}</small></span></a>`
  : `<div class="soon-row" data-soon="${esc(r.s)}" data-name="${esc(r.n)}" role="button" tabindex="-1"><img src="${root}${esc(r.i)}" alt="" width="36" height="36" style="filter:grayscale(.6)"><span>${esc(r.n)}<small>${esc(r.c)}</small></span><b>Soon</b></div>`;
const none = (root: string, term: string) => `<p>No tool called “${esc(term)}” yet. <a href="${root}index.html#request" style="display:inline;padding:0;color:var(--peri-700)">Ask us for it</a></p>`;

export function initSearch() {
  const root = document.body.dataset.root || '';
  const q = document.getElementById('q') as HTMLInputElement | null;
  const box = document.getElementById('sres');
  const top = document.getElementById('top');
  const btn = document.getElementById('sbtn');
  if (!q || !box) return;
  let active = -1;
  const close = () => { box.classList.remove('open'); q.setAttribute('aria-expanded', 'false'); active = -1; };
  const draw = async () => {
    const term = q.value.trim();
    if (!term) return close();
    const hits = rank(await index(root), term);
    box.innerHTML = hits.length ? hits.map((r, i) => row(root, r, i)).join('') : none(root, term);
    noteResults(term, hits);
    box.classList.add('open'); q.setAttribute('aria-expanded', 'true'); active = -1;
  };
  q.addEventListener('focus', () => { index(root); });
  q.addEventListener('input', draw);
  q.addEventListener('keydown', (e) => {
    const items = [...box.querySelectorAll('a[role=option]')] as HTMLAnchorElement[];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.classList.toggle('on', i === active));
      q.setAttribute('aria-activedescendant', items[active].id);
    } else if (e.key === 'Enter') {
      const go = items[active] || items[0];
      if (go) { e.preventDefault(); location.href = go.href; }
    } else if (e.key === 'Escape') { close(); top?.classList.remove('searching'); }
  });
  document.addEventListener('click', (e) => { if (!(e.target as Element).closest('.sbox, #sbtn')) close(); });
  btn?.addEventListener('click', () => { top?.classList.toggle('searching'); if (top?.classList.contains('searching')) q.focus(); });
  // Any element with data-focus-search opens the header search (used by the hero on phones).
  document.querySelectorAll('[data-search-input]').forEach((el) => {
    const hero = el as HTMLInputElement;
    const heroBox = document.getElementById(hero.getAttribute('aria-controls') || '');
    if (!heroBox) return;
    hero.addEventListener('focus', () => { index(root); });
    hero.addEventListener('input', async () => {
      const term = hero.value.trim();
      if (!term) { heroBox.classList.remove('open'); return; }
      const hits = rank(await index(root), term);
      heroBox.innerHTML = hits.length ? hits.map((r, i) => row(root, r, i + 100)).join('') : none(root, term);
      noteResults(term, hits);
      heroBox.classList.add('open');
    });
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const a = heroBox.querySelector('a[href*="tools/"]') as HTMLAnchorElement | null; if (a) { e.preventDefault(); location.href = a.href; } }
    });
    document.addEventListener('click', (e) => { if (!(e.target as Element).closest('.hero-search')) heroBox.classList.remove('open'); });
  });
}
