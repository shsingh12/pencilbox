import { siteTools, iconFor, LIVE } from '../data/site';

// Small index the search box loads on first focus (not on page load).
export function GET() {
  const rows = siteTools.map((t) => ({
    n: t.short, f: t.name, s: t.slug, c: t.cat, g: [t.group, ...t.also], i: iconFor(t), l: LIVE.has(t.slug) ? 1 : 0,
  }));
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
