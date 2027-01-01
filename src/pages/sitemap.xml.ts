// sitemap.xml: home, the A–Z list and every tool that's ready (tools still being built are left out).
import { tools, LIVE } from '../data/site';
import { EXAM_PAGES } from '../data/exam-pages';
export function GET() {
  const day = new Date().toISOString().slice(0, 10);
  const urls = ['', 'all-tools.html', 'privacy.html', 'party.html', ...tools.filter((t) => LIVE.has(t.slug)).map((t) => `tools/${t.slug}.html`), ...EXAM_PAGES.map((e) => `tools/${e.slug}.html`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>https://pencilbox.online/${u}</loc><lastmod>${day}</lastmod>${u ? '' : '<priority>1.0</priority>'}</url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
