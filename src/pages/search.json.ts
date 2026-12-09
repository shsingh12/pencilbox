import { siteTools, iconFor, LIVE } from '../data/site';
import ALIASES from '../data/aliases.json';

// Small index the search box loads on first focus (not on page load).
export function GET() {
  const extra = ALIASES.tools as Record<string, string[]>;
  const rows = siteTools.map((t) => ({
    n: t.short, f: t.name, s: t.slug, c: t.cat, g: [t.group, ...t.also], i: iconFor(t), l: LIVE.has(t.slug) ? 1 : 0,
    k: extra[t.slug] || [],
  }));
  return new Response(JSON.stringify({ w: ALIASES.words, r: rows }), { headers: { 'Content-Type': 'application/json' } });
}
