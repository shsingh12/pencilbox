// "Share result" and "Print" for calculators.
// The inputs travel in the part of the link after '#', which browsers never send to a server,
// and analytics is set to record pages without it. Nothing is stored anywhere.
import { track } from './analytics';

const SKIP_TYPES = new Set(['file', 'password', 'hidden', 'button', 'submit', 'reset', 'image']);
const KEY = 'r'; // #r&id=value&...

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function all(work: Element): Field[] {
  return [...work.querySelectorAll<Field>('input, select, textarea')]
    .filter((f) => !(f instanceof HTMLInputElement && SKIP_TYPES.has(f.type)) && !f.closest('[data-noshare]'));
}
const fields = (work: Element) => all(work).filter((f) => f.id);
/** Fields without an id (rows, grids) are saved by position, with their count so rows can be rebuilt. */
const unnamed = (work: Element) => all(work).filter((f) => !f.id);
/** Buttons that act as a choice (mode chips, tabs). Saved by position so they can be clicked again. */
function toggles(work: Element) {
  return [...work.querySelectorAll<HTMLButtonElement>('button[aria-pressed], [role="tab"][aria-selected]')]
    .filter((b) => !b.closest('[data-noshare]') && !b.closest('.rbar'));
}
const isOn = (b: HTMLElement) => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true';

function changed(f: Field) {
  if (f instanceof HTMLInputElement && (f.type === 'checkbox' || f.type === 'radio')) return f.checked !== f.defaultChecked;
  if (f instanceof HTMLSelectElement) return [...f.options].some((o) => o.selected !== o.defaultSelected);
  return f.value !== (f as HTMLInputElement).defaultValue;
}
const value = (f: Field) => (f instanceof HTMLInputElement && (f.type === 'checkbox' || f.type === 'radio') ? (f.checked ? '1' : '0') : f.value);

export function resultLink(work: Element, startOn: boolean[]) {
  const q = new URLSearchParams();
  toggles(work).forEach((b, i) => { if (isOn(b) && !startOn[i]) q.append('_t', String(i)); });
  fields(work).forEach((f) => { if (changed(f)) q.set(f.id, value(f).slice(0, 2000)); });
  const u = unnamed(work);
  // Row tools redraw their rows on each edit, so "changed" can't be trusted there: send every row value.
  if (u.length) { q.set('_n', String(u.length)); u.forEach((f, i) => { const v = value(f); if (v !== '') q.set('_' + i, v.slice(0, 500)); }); }
  return location.href.split('#')[0] + '#' + KEY + (q.toString() ? '&' + q.toString() : '');
}

function fire(el: Element) {
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Fill the calculator from the link. Returns true if anything was restored. */
function restore(work: Element) {
  const h = location.hash.slice(1);
  if (h !== KEY && !h.startsWith(KEY + '&')) return false;
  const q = new URLSearchParams(h.slice(KEY.length + 1));
  const ts = toggles(work);
  q.getAll('_t').forEach((i) => ts[+i]?.click()); // modes first: they can reveal fields
  let n = 0;
  for (const [id, v] of q) {
    if (id.startsWith('_')) continue;
    const f = document.getElementById(id) as Field | null;
    if (!f || !work.contains(f)) continue;
    if (f instanceof HTMLInputElement && (f.type === 'checkbox' || f.type === 'radio')) f.checked = v === '1';
    else f.value = v;
    fire(f); n++;
  }
  const want = +(q.get('_n') || 0);
  if (want) {
    const btns = () => [...work.querySelectorAll<HTMLButtonElement>('button')];
    const add = btns().find((b) => /^\s*\+\s*add/i.test(b.textContent || ''));
    for (let k = 0; k < 40 && unnamed(work).length < want && add; k++) add.click();
    for (let k = 0; k < 40 && unnamed(work).length > want; k++) {
      const rm = btns().filter((b) => /^Remove/i.test(b.getAttribute('aria-label') || '') || b.classList.contains('rm') || b.classList.contains('es-x'));
      const last = rm[rm.length - 1]; if (!last) break; last.click();
    }
    if (unnamed(work).length === want) {
      for (let i = 0; i < want; i++) {
        const f = unnamed(work)[i]; if (!f) break; // look it up again: the tool may have redrawn its rows
        const v = q.get('_' + i) ?? '';
        if (f instanceof HTMLInputElement && (f.type === 'checkbox' || f.type === 'radio')) { if (f.checked === (v === '1')) continue; f.checked = v === '1'; }
        else { if (f.value === v) continue; f.value = v; }
        fire(f); n++;
      }
    }
  }
  // Tidy the address bar so the numbers aren't left sitting in it after a refresh-and-edit.
  history.replaceState(null, '', location.pathname + location.search);
  return n > 0 || q.getAll('_t').length > 0;
}

export function initResults(slug: string, name: string) {
  const work = document.querySelector('.work');
  if (!work) return;
  const startOn = toggles(work).map(isOn);

  const bar = document.createElement('div');
  bar.className = 'rbar';
  bar.innerHTML = `<button class="btn ghost small" type="button" data-r="share">🔗 Share this result</button>`
    + `<button class="btn ghost small" type="button" data-r="print">🖨 Print or save PDF</button>`
    + `<span class="rbar-note" role="status">Your numbers ride in the link.</span>`;
  work.after(bar);
  const note = bar.querySelector<HTMLElement>('.rbar-note')!;
  const say = (t: string) => { note.textContent = t; setTimeout(() => (note.textContent = 'Your numbers ride in the link.'), 3000); };

  bar.querySelector('[data-r="share"]')!.addEventListener('click', async () => {
    const url = resultLink(work, startOn);
    track('result_shared', { tool_name: slug });
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: `${name} · Pencil Box`, url }); return; } } catch { /* fall back to copy */ }
    try { await navigator.clipboard.writeText(url); say('Link copied ✓ Opens with these numbers.'); }
    catch { prompt('Copy this link:', url); }
  });

  // Print: a header the screen never shows, with the tool name and date.
  const head = document.createElement('div');
  head.className = 'print-head';
  const stamp = () => {
    head.innerHTML = `<b>${name}</b><span>pencilbox.online · ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>`;
  };
  work.before(head);
  addEventListener('beforeprint', stamp);
  bar.querySelector('[data-r="print"]')!.addEventListener('click', () => { stamp(); track('result_printed', { tool_name: slug }); print(); });

  // Opening a shared link can overwrite what this tool saved on the device, so keep a copy and offer it back.
  const mine = Object.keys(localStorage).filter((k) => k.startsWith('pb.') && !/^pb\.(v1|noga)$/.test(k));
  const snap: Record<string, string> = {}; mine.forEach((k) => (snap[k] = localStorage.getItem(k)!));

  // Wait for the tool's own script to finish wiring up before filling it in.
  // A link pasted into a tab already on this tool doesn't reload the page, so listen for that too.
  addEventListener('hashchange', () => apply());
  setTimeout(() => apply(), 0);
  function apply() {
    if (!restore(work)) return;
    track('result_opened', { tool_name: slug }); say('Opened with the shared numbers.');
    setTimeout(() => {
      const lost = mine.filter((k) => localStorage.getItem(k) !== snap[k]);
      if (!lost.length) return;
      const back = document.createElement('button');
      back.className = 'btn ghost small'; back.type = 'button'; back.textContent = '↩ Back to my numbers';
      back.addEventListener('click', () => { lost.forEach((k) => localStorage.setItem(k, snap[k])); location.reload(); });
      bar.querySelector('.rbar-back')?.remove(); back.classList.add('rbar-back');
      bar.prepend(back);
    }, 1200);
  }
}
