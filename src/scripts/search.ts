interface Row { n: string; f: string; s: string; c: string; g: string[]; i: string; l: number }
const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

let rows: Row[] | null = null;

/** After someone stops typing, tell analytics whether the search found a ready tool. Gaps show what to build or which words to add. */
let noteTimer = 0;
function noteResults(term: string, hits: Row[]) {
  clearTimeout(noteTimer);
  noteTimer = window.setTimeout(() => {
    const t = term.trim().toLowerCase().slice(0, 60);
    if (t.length < 3) return;
    const ready = hits.filter((h) => h.l).length;
    if (!ready) window.dispatchEvent(new CustomEvent('pb:search-gap', { detail: { term: t, soon: hits.length ? hits[0].s : '' } }));
  }, 1500);
}
async function index(root: string) {
  if (!rows) {
    try { rows = await (await fetch(`${root}search.json`)).json(); } catch { rows = []; }
  }
  return rows!;
}

// Short words people actually type, mapped to tool words.
const ALIAS: Record<string, string> = { jpg: 'image', jpeg: 'image', png: 'image', photo: 'image', pic: 'image', doc: 'word', docx: 'word', salary: 'ctc', attendence: 'attendance', cgpa: 'cgpa', gst: 'gst', resume: 'resume', cv: 'resume', kb: 'compress' };

export function rank(list: Row[], q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => ALIAS[w] || w);
  return list
    .map((r) => {
      const hay = `${r.f} ${r.c} ${r.g.join(' ')}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) return null;
      const name = r.f.toLowerCase();
      const score = (name.startsWith(words[0]) ? 4 : 0) + words.filter((w) => name.includes(w)).length * 2 + r.l;
      return { r, score };
    })
    .filter(Boolean)
    .sort((a, b) => b!.score - a!.score)
    .slice(0, 8)
    .map((x) => x!.r);
}

/** A result row: ready tools are links; tools not built yet show as a dimmed "Soon" row that opens the coming-soon note. */
const row = (root: string, r: Row, i: number) => r.l
  ? `<a role="option" id="sr${i}" href="${root}tools/${esc(r.s)}.html"><img src="${root}${esc(r.i)}" alt="" width="36" height="36"><span>${esc(r.n)}<small>${esc(r.c)}</small></span></a>`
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
