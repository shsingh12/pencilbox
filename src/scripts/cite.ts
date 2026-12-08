// Citation formatting for APA 7, MLA 9, Harvard (Cite Them Right), IEEE and Chicago (bibliography).
// Output is HTML with <i> for italics; use toPlain() for plain text.

export type Kind = 'book' | 'journal' | 'website' | 'news' | 'video';
export type Style = 'apa' | 'mla' | 'harvard' | 'ieee' | 'chicago';
export interface Src {
  kind: Kind; authors: string; title: string; container: string; publisher: string; place: string;
  year: string; month: string; day: string; volume: string; issue: string; pages: string; edition: string;
  url: string; doi: string; accessed: string; // accessed: yyyy-mm-dd
}
type Name = { org?: string; last: string; first: string[] };

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const it = (s: string) => (s ? `<i>${esc(s)}</i>` : '');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MLA_MON = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
const IEEE_MON = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];

const ORG = /\b(academy|university|college|school|institute|ministry|department|government|govt|bank|council|board|commission|association|foundation|organi[sz]ation|society|trust|agency|authority|corporation|company|ltd|limited|inc|llp|news|times|bureau|committee|centre|center|ncert|cbse|unicef|who|rbi|sebi|npci|isro)\b/i;
export function parseNames(raw: string): Name[] {
  return raw.split(/\n|;/).map((s) => s.trim()).filter(Boolean).map((s) => {
    const org = s.match(/^\{(.+)\}$/); if (org) return { org: org[1].trim(), last: org[1].trim(), first: [] };
    if (ORG.test(s) && !s.includes(',')) return { org: s, last: s, first: [] };
    if (s.includes(',')) { const [l, f] = s.split(',', 2); return { last: l.trim(), first: f.trim().split(/\s+/).filter(Boolean) }; }
    const p = s.split(/\s+/); if (p.length === 1) return { last: p[0], first: [] };
    return { last: p[p.length - 1], first: p.slice(0, -1) };
  });
}
const ini = (f: string[], sep = ' ') => f.map((x) => x.split('-').map((y) => y[0].toUpperCase() + '.').join('-')).join(sep);
const full = (n: Name) => (n.org ? n.org : [n.first.join(' '), n.last].filter(Boolean).join(' '));
const inv = (n: Name) => (n.org ? n.org : n.first.length ? `${n.last}, ${n.first.join(' ')}` : n.last);
const end = (s: string) => (/[.?!]$/.test(s.replace(/<[^>]+>/g, '')) ? s : s + '.');
const ord = (e: string) => { const n = parseInt(e); if (!n || n < 2) return ''; const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'; return n + s; };
const pagesTxt = (p: string, dash = '–') => p.replace(/\s*[-–—]\s*/, dash);
const doiUrl = (d: string) => (d ? 'https://doi.org/' + d.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '') : '');
const link = (s: Src) => doiUrl(s.doi) || s.url;
const m = (s: Src) => (s.month ? +s.month - 1 : -1);
function acc(s: Src): Date | null { if (!s.accessed) return null; const d = new Date(s.accessed + 'T00:00:00'); return isNaN(+d) ? null : d; }

function apaAuthors(ns: Name[]) {
  const one = (n: Name) => (n.org ? n.org : n.first.length ? `${n.last}, ${ini(n.first)}` : n.last);
  if (ns.length === 1) return one(ns[0]);
  if (ns.length === 2) return `${one(ns[0])}, & ${one(ns[1])}`;
  if (ns.length <= 20) return ns.slice(0, -1).map(one).join(', ') + ', & ' + one(ns[ns.length - 1]);
  return ns.slice(0, 19).map(one).join(', ') + ', . . . ' + one(ns[ns.length - 1]);
}
function apa(s: Src, ns: Name[]) {
  let date = s.year || 'n.d.';
  if ((s.kind === 'website' || s.kind === 'news' || s.kind === 'video') && s.year && m(s) >= 0) date += `, ${MONTHS[m(s)]}${s.day ? ' ' + +s.day : ''}`;
  const who = ns.length ? end(esc(apaAuthors(ns))) : '';
  const L = link(s) ? ' ' + esc(link(s)) : '';
  const ed = ord(s.edition) ? ` (${ord(s.edition)} ed.)` : '';
  let t = '', rest = '';
  switch (s.kind) {
    case 'book': t = `${it(s.title)}${ed}.`; rest = s.publisher ? esc(s.publisher) + '.' : ''; break;
    case 'journal': t = end(esc(s.title)); rest = `${it(s.container)}${s.volume ? ', ' + it(s.volume) : ''}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? ', ' + esc(pagesTxt(s.pages)) : ''}.`; break;
    case 'website': t = `${it(s.title)}.`; rest = s.container && s.container !== ns.map(full).join() ? esc(s.container) + '.' : ''; break;
    case 'news': t = end(esc(s.title)); rest = `${it(s.container)}.`; break;
    case 'video': t = `${it(s.title)} [Video].`; rest = `${esc(s.container || 'YouTube')}.`; break;
  }
  // No author: the title moves into the author position
  return who ? `${who} (${date}). ${t} ${rest}${L}` : `${t} (${date}). ${rest}${L}`;
}

function mlaAuthors(ns: Name[]) {
  if (ns.length === 1) return inv(ns[0]);
  if (ns.length === 2) return `${inv(ns[0])}, and ${full(ns[1])}`;
  return `${inv(ns[0])}, et al`;
}
function mlaDate(s: Src) { return [s.day ? +s.day : '', m(s) >= 0 ? MLA_MON[m(s)] : '', s.year].filter(Boolean).join(' '); }
function mla(s: Src, ns: Name[]) {
  const who = ns.length ? end(esc(mlaAuthors(ns))) + ' ' : '';
  const url = s.doi ? doiUrl(s.doi) : s.url.replace(/^https?:\/\//, '');
  const parts: string[] = [];
  let title = '';
  switch (s.kind) {
    case 'book': title = end(it(s.title)); if (ord(s.edition)) parts.push(`${ord(s.edition)} ed.`); if (s.publisher) parts.push(esc(s.publisher)); if (s.year) parts.push(s.year); break;
    case 'journal': title = `“${end(esc(s.title))}”`; parts.push(it(s.container)); if (s.volume) parts.push('vol. ' + esc(s.volume)); if (s.issue) parts.push('no. ' + esc(s.issue)); if (s.year) parts.push(mlaDate({ ...s, day: '' })); if (s.pages) parts.push((/[-–]/.test(s.pages) ? 'pp. ' : 'p. ') + esc(pagesTxt(s.pages))); break;
    case 'website': case 'news': title = `“${end(esc(s.title))}”`; if (s.container) parts.push(it(s.container)); if (s.kind === 'website' && s.publisher && s.publisher !== s.container) parts.push(esc(s.publisher)); if (s.year) parts.push(mlaDate(s)); break;
    case 'video': title = `“${end(esc(s.title))}”`; parts.push(it(s.container || 'YouTube')); if (ns.length) parts.push('uploaded by ' + esc(ns.map(full).join(' and '))); if (s.year) parts.push(mlaDate(s)); break;
  }
  if (url && s.kind !== 'book') parts.push(esc(url));
  const d = acc(s);
  let out = (s.kind === 'video' ? '' : who) + title + ' ' + parts.filter(Boolean).join(', ') + '.';
  if (d && s.kind !== 'book' && s.kind !== 'journal') out += ` Accessed ${d.getDate()} ${MLA_MON[d.getMonth()]} ${d.getFullYear()}.`;
  return out.replace(/\s+/g, ' ').replace(/ \./g, '.');
}

function harvAuthors(ns: Name[]) {
  const one = (n: Name) => (n.org ? n.org : n.first.length ? `${n.last}, ${ini(n.first, '')}` : n.last);
  if (ns.length >= 4) return `${one(ns[0])} et al.`;
  if (ns.length === 1) return one(ns[0]);
  return ns.slice(0, -1).map(one).join(', ') + ' and ' + one(ns[ns.length - 1]);
}
function harvard(s: Src, ns: Name[]) {
  const who = ns.length ? esc(harvAuthors(ns)) : '';
  const d = acc(s), A = link(s) ? ` Available at: ${esc(link(s))}${d ? ` (Accessed: ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()})` : ''}.` : '';
  const ed = ord(s.edition) ? ` ${ord(s.edition)} edn.` : '';
  const y = `(${s.year || 'no date'})`;
  switch (s.kind) {
    case 'book': return `${who} ${y} ${end(it(s.title))}${ed} ${[s.place, s.publisher].filter(Boolean).map(esc).join(': ')}${s.place || s.publisher ? '.' : ''}${s.url || s.doi ? A : ''}`.trim();
    case 'journal': return `${who} ${y} ‘${esc(s.title)}’, ${it(s.container)}${s.volume ? ', ' + esc(s.volume) : ''}${s.issue ? `(${esc(s.issue)})` : ''}${s.pages ? ', pp. ' + esc(pagesTxt(s.pages)) : ''}.${A}`.trim();
    case 'news': return `${who} ${y} ‘${esc(s.title)}’, ${it(s.container)}${m(s) >= 0 ? `, ${s.day ? +s.day + ' ' : ''}${MONTHS[m(s)]}` : ''}${s.pages ? ', p. ' + esc(s.pages) : ''}.${A}`.trim();
    case 'video': return `${who} ${y} ${end(it(s.title))}${A}`.trim();
    default: return `${who || esc(s.container)} ${y} ${end(it(s.title))}${A}`.trim();
  }
}

function ieeeAuthors(ns: Name[]) {
  const one = (n: Name) => (n.org ? n.org : [ini(n.first), n.last].filter(Boolean).join(' '));
  if (ns.length > 6) return one(ns[0]) + ' <i>et al.</i>';
  if (ns.length <= 2) return ns.map(one).join(' and ');
  return ns.slice(0, -1).map(one).join(', ') + ', and ' + one(ns[ns.length - 1]);
}
function ieee(s: Src, ns: Name[]) {
  const who = ns.length ? ieeeAuthors(ns) : '';
  const mon = m(s) >= 0 ? IEEE_MON[m(s)] + ' ' : '', d = acc(s);
  const accTxt = d ? ` (accessed ${IEEE_MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()})` : '';
  switch (s.kind) {
    case 'book': return `${who}, ${it(s.title)}${ord(s.edition) ? `, ${ord(s.edition)} ed` : ''}. ${[s.place, s.publisher].filter(Boolean).map(esc).join(': ')}${s.place || s.publisher ? ', ' : ''}${esc(s.year)}.`;
    case 'journal': return `${who}, “${esc(s.title)},” ${it(s.container)}${s.volume ? ', vol. ' + esc(s.volume) : ''}${s.issue ? ', no. ' + esc(s.issue) : ''}${s.pages ? ', pp. ' + esc(pagesTxt(s.pages)) : ''}${s.year ? `, ${mon}${esc(s.year)}` : ''}${s.doi ? ', doi: ' + esc(s.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')) : ''}.`;
    case 'news': return `${who}, “${esc(s.title)},” ${it(s.container)}, ${mon}${s.day ? +s.day + ', ' : ''}${esc(s.year)}. [Online]. Available: ${esc(s.url)}`;
    case 'video': return `${who}. ${it(s.title)}. (${esc(s.year)}). [Online Video]. Available: ${esc(s.url)}${accTxt.replace(' (accessed', '. Accessed:').replace(')', '')}`;
    default: return `${who ? who + '. ' : ''}“${esc(s.title)}.” ${esc(s.container)}. ${esc(s.url)}${accTxt}.`.replace(/\.\s*\./g, '.');
  }
}

function chiAuthors(ns: Name[]) {
  if (ns.length === 1) return inv(ns[0]);
  if (ns.length <= 10) return inv(ns[0]) + ', ' + ns.slice(1, -1).map(full).map((x) => x + ', ').join('') + 'and ' + full(ns[ns.length - 1]);
  return ns.slice(0, 7).map((n, i) => (i ? full(n) : inv(n))).join(', ') + ', et al';
}
function chicago(s: Src, ns: Name[]) {
  const who = ns.length ? end(esc(chiAuthors(ns))) + ' ' : '';
  const date = `${m(s) >= 0 ? MONTHS[m(s)] + ' ' : ''}${s.day && m(s) >= 0 ? +s.day + ', ' : ''}${s.year}`;
  const L = link(s) ? ' ' + esc(link(s)) + '.' : '';
  switch (s.kind) {
    case 'book': return `${who}${end(it(s.title))}${ord(s.edition) ? ` ${ord(s.edition)} ed.` : ''} ${[s.place, s.publisher].filter(Boolean).map(esc).join(': ')}${s.place || s.publisher ? ', ' : ''}${esc(s.year)}.${L}`;
    case 'journal': return `${who}“${end(esc(s.title))}” ${it(s.container)}${s.volume ? ' ' + esc(s.volume) : ''}${s.issue ? ', no. ' + esc(s.issue) : ''} (${esc(s.year)})${s.pages ? ': ' + esc(pagesTxt(s.pages)) : ''}.${L}`;
    case 'news': return `${who}“${end(esc(s.title))}” ${it(s.container)}, ${esc(date)}.${L}`;
    case 'video': return `${who}“${end(esc(s.title))}” ${esc(s.container || 'YouTube')} video, ${esc(date)}.${L}`;
    default: return `${who}“${end(esc(s.title))}” ${esc(s.container)}${s.container ? '. ' : ''}${date ? esc(date) + '.' : ''}${L}`;
  }
}

export function format(style: Style, s: Src): string {
  const ns = parseNames(s.authors);
  const f = { apa, mla, harvard, ieee, chicago }[style];
  return f(s, ns).replace(/\s{2,}/g, ' ').replace(/\.\./g, '.').replace(/,\s*\./g, '.').trim();
}

/** Short in-text form, e.g. (Sharma & Rao, 2024). */
export function inText(style: Style, s: Src, n: number): string {
  const ns = parseNames(s.authors), y = s.year || (style === 'harvard' ? 'no date' : 'n.d.');
  const last = (k: Name) => (k.org ? k.org : k.last);
  const who = !ns.length ? `“${s.title.slice(0, 30)}${s.title.length > 30 ? '…' : ''}”` : ns.length === 1 ? last(ns[0])
    : ns.length === 2 ? `${last(ns[0])} ${style === 'apa' ? '&' : 'and'} ${last(ns[1])}`
    : style === 'harvard' && ns.length === 3 ? `${last(ns[0])}, ${last(ns[1])} and ${last(ns[2])}` : `${last(ns[0])} et al.`;
  if (style === 'ieee') return `[${n}]`;
  if (style === 'mla') return `(${who}${s.pages ? ' ' + pagesTxt(s.pages).split('–')[0] : ''})`;
  if (style === 'chicago') return `(${who} ${y})`;
  return `(${who}, ${y})`;
}

export const toPlain = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
export const sortKey = (s: Src) => toPlain(format('apa', s)).toLowerCase();
