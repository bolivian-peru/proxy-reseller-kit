#!/usr/bin/env node
// Drift check: the reseller routes this kit calls or documents, against production.
//
//   node scripts/check-reseller-routes.mjs
//
// 1. Reads every `/reseller/...` request in packages/sdk/src/client.ts (path and
//    method), plus the documented routes with no SDK method (DOCUMENTED_ONLY).
// 2. Fetches the public reseller OpenAPI and lists its `/reseller/...` paths.
// 3. Sends each route once without credentials: 401 means it exists, 404 means
//    it is gone. Nothing is authenticated and nothing is written.
// Exits 1 on any dead route or any route missing from the served spec.

import { readFileSync } from 'node:fs';

const API = process.env.PROXIES_SX_API_URL ?? 'https://api.proxies.sx/v1';
const SPEC = `${API}/reseller/docs/openapi`;
const DOCUMENTED_ONLY = [
  ['GET', '/reseller/pool-keys/key-prefix'],
  ['PUT', '/reseller/pool-keys/key-prefix'],
];
const SAMPLE_ID = '000000000000000000000000';

function sdkRoutes() {
  const src = readFileSync(new URL('../packages/sdk/src/client.ts', import.meta.url), 'utf8');
  const routes = [];
  // A request path is a literal passed straight to a call: `('/reseller/…'` or `(\`/reseller/…\``.
  for (const m of src.matchAll(/\(\s*(?:'(\/reseller\/[^']*)'|`(\/reseller\/[^`]*)`)/g)) {
    const path = (m[1] ?? m[2])
      .replace(/\$\{encodeURIComponent\(\w+\)\}/g, '{id}')
      .replace(/\$\{[^}]*\}.*$/, '')
      .replace(/\?.*$/, '');
    const rest = src.slice(m.index + m[0].length).split(/\brequest\b/)[0];
    const method = (rest.match(/method: '(\w+)'/) ?? [, 'GET'])[1];
    routes.push([method, path]);
  }
  return routes;
}

const key = ([method, path]) => `${method} ${path.replace(/\{[^}]+\}/g, '{id}')}`;

async function main() {
  const documented = [...new Map([...sdkRoutes(), ...DOCUMENTED_ONLY].map((r) => [key(r), r])).values()]
    .sort((a, b) => key(a).localeCompare(key(b)));

  const spec = await (await fetch(SPEC)).json();
  const served = new Set();
  for (const [path, ops] of Object.entries(spec.paths ?? {})) {
    const p = path.replace(/^\/v1/, '');
    if (!p.startsWith('/reseller/')) continue;
    for (const method of Object.keys(ops)) served.add(key([method.toUpperCase(), p]));
  }

  const dead = [];
  const notInSpec = [];
  for (const route of documented) {
    const [method, path] = route;
    const res = await fetch(`${API}${path.replace(/\{[^}]+\}/g, SAMPLE_ID)}`, { method });
    const inSpec = served.has(key(route));
    if (res.status === 404) dead.push(key(route));
    if (!inSpec) notInSpec.push(key(route));
    console.log(`${String(res.status).padEnd(4)} ${inSpec ? 'spec   ' : 'NO-SPEC'} ${key(route)}`);
  }
  const documentedKeys = new Set(documented.map(key));
  const undocumented = [...served].filter((k) => k.includes('/pool-keys') && !documentedKeys.has(k));

  console.log(`\n${documented.length} documented routes; ${served.size} reseller operations in ${SPEC}`);
  console.log(`dead (404): ${dead.length}${dead.length ? '\n  ' + dead.join('\n  ') : ''}`);
  console.log(`missing from the served spec: ${notInSpec.length}${notInSpec.length ? '\n  ' + notInSpec.join('\n  ') : ''}`);
  console.log(`pool-key operations in the spec the kit does not document: ${undocumented.length}${undocumented.length ? '\n  ' + undocumented.join('\n  ') : ''}`);
  if (dead.length || notInSpec.length) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
