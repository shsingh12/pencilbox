// After build:
// 1. give script files short names without a leading "_" (some hosts reserve those),
// 2. make /assets/ links relative so the site works from any folder (preview link, sub-path or domain root).
import { readdirSync, readFileSync, writeFileSync, statSync, renameSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
const dist = new URL('../dist/', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const assets = join(dist, 'assets');
const ren = {};
for (const f of readdirSync(assets)) {
  const nf = f.replace(/\.astro_astro_type_script_index_\d+_lang/, '').replace(/^_+/, '').replace(/^slug_/, 'tool').replace(/\.mjs$/, '.js'); // .js is served as JavaScript everywhere
  if (nf !== f) { renameSync(join(assets, f), join(assets, nf)); ren[f] = nf; }
}
const fix = (s) => Object.entries(ren).reduce((a, [o, n]) => a.replaceAll(o, n), s);
for (const f of readdirSync(assets).filter((f) => f.endsWith('.js'))) writeFileSync(join(assets, f), fix(readFileSync(join(assets, f), 'utf8')));
let n = 0;
for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
  const up = relative(dirname(f), dist);
  const html = fix(readFileSync(f, 'utf8')).replaceAll('"/assets/', `"${up ? up + '/' : ''}assets/`);
  writeFileSync(f, html); n++;
}
console.log(`renamed ${Object.keys(ren).length} scripts, relative paths in ${n} pages`);
