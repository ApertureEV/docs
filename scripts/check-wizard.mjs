// Checks that the setup helper (lib/setup-wizard.ts) only names files and variables that exist in the main
// repo, so it never drifts into a fork of deploy/compose/.
//
//   pnpm check:wizard                      # against the main repo's main branch on GitHub
//   APERTURE_DIR=../aperture pnpm check:wizard   # against a local checkout
//
// Docker: every variable the helper puts in .env must be in deploy/compose/.env.example (compose passes only
// those into the container). Railway: every variable must be one the backend reads (backend/src/config.rs) or a
// connector variable from the overlays.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { site } from '../site.config.mjs';

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src = await readFile(path.join(root, 'lib/setup-wizard.ts'), 'utf8');
const local = process.env.APERTURE_DIR;
const branch = process.env.APERTURE_REF || site.branch;

async function get(file) {
  if (local) return readFile(path.join(local, file), 'utf8').catch(() => null);
  const res = await fetch(`https://raw.githubusercontent.com/${site.owner}/${site.mainRepo}/${branch}/${file}`);
  return res.ok ? res.text() : null;
}

/** The body of `function name(` up to the next top-level `\n}`. */
function body(name) {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`lib/setup-wizard.ts: function ${name} not found`);
  return src.slice(start, src.indexOf('\n}\n', start));
}
const varsIn = (code) => [...new Set([...code.matchAll(/['"`]([A-Z][A-Z0-9_]{2,})=/g)].map((m) => m[1]))];

const errors = [];
const files = [...src.matchAll(/'((?:deploy|egress-proxy)\/[^']+)'/g)].map((m) => m[1]);
const text = {};
for (const f of new Set(files)) {
  text[f] = await get(f);
  if (text[f] == null) errors.push(`missing file in ${site.mainRepo}: ${f}`);
}

const envExample = text['deploy/compose/.env.example'] ?? '';
const composeBuiltins = new Set(['COMPOSE_FILE']);
for (const v of varsIn(body('dockerEnv'))) {
  if (!composeBuiltins.has(v) && !new RegExp(`^#?\\s*${v}=`, 'm').test(envExample))
    errors.push(`Docker: ${v} is not in deploy/compose/.env.example`);
}

const config = (await get('backend/src/config.rs')) ?? '';
const secrets = (await get('backend/src/secrets_file.rs')) ?? '';
const overlays = ['compose.yml', 'compose.mirror.yml', 'compose.tailscale.yml', 'compose.pangolin.yml', 'compose.cloudflare.yml']
  .map((f) => text[`deploy/compose/${f}`] ?? '')
  .join('\n');
const railwayBuiltins = new Set(['RAILWAY_RUN_UID']);
for (const v of varsIn(body('railwayEnv'))) {
  if (railwayBuiltins.has(v)) continue;
  const known = config.includes(`"${v}"`) || secrets.includes(`"${v}"`) || new RegExp(`\\b${v}:`).test(overlays);
  if (!known) errors.push(`Railway: ${v} is not read by the backend or an overlay`);
}

// Allowlist hosts the helper tells you to keep must be in the example allowlist.
const allow = text['egress-proxy/allowlist.example.toml'] ?? '';
for (const h of [...body('allowlistFor').matchAll(/push\('([^']+)'\)/g)].map((m) => m[1])) {
  const want = h === 'your-team.cloudflareaccess.com' ? '*.cloudflareaccess.com' : h;
  if (!allow.includes(`"${want}"`)) errors.push(`allowlist: ${want} is not in allowlist.example.toml`);
}

if (errors.length) {
  console.error(`check:wizard failed against ${local ?? `${site.owner}/${site.mainRepo}@${branch}`}:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check:wizard: ${new Set(files).size} files and every variable found in ${local ?? `${site.owner}/${site.mainRepo}@${branch}`}`);
