// Checks every internal link and #anchor in the static export (out/). Run after `pnpm build`.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { site } from '../site.config.mjs';

const OUT = 'out';
const base = site.basePath;
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) walk(p);
  else if (p.endsWith('.html')) files.push(p);
});
walk(OUT);

const idCache = new Map();
const ids = (f) => {
  if (!idCache.has(f)) idCache.set(f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idCache.get(f);
};
const decode = (s) => s.replaceAll('&amp;', '&');

const bad = [];
let checked = 0;
for (const f of files) {
  for (const [, raw] of readFileSync(f, 'utf8').matchAll(/href="([^"]+)"/g)) {
    const u = decode(raw);
    if (u.startsWith('#')) {
      if (u.length > 1 && u !== '#nd-page' && !ids(f).has(decodeURIComponent(u.slice(1)))) bad.push(`${f}: ${u}`);
      continue;
    }
    if (!(u === base || u.startsWith(`${base}/`)) || u.includes('/_next/')) continue;
    checked++;
    const [path, anchor] = u.slice(base.length).replace(/\?[^#]*/, '').split('#');
    let target = join(OUT, path);
    if (path === '' || path.endsWith('/')) target = join(target, 'index.html');
    if (!existsSync(target)) { bad.push(`${f}: ${u} (missing page)`); continue; }
    if (anchor && !ids(target).has(decodeURIComponent(anchor))) bad.push(`${f}: ${u} (missing anchor)`);
  }
}
console.log(`${checked} internal links checked in ${files.length} pages`);
if (!existsSync(join(OUT, 'api', 'search'))) bad.push('out/api/search (search index) is missing');
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
