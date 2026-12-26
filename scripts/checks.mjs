#!/usr/bin/env node
// Runs every browser check in scripts/ against one preview server and fails if any check fails.
// Usage: npm run build && npm run checks        (starts vite preview on CHECKS_PORT, default 4183)
//        node scripts/checks.mjs <baseUrl>     (use a preview server that is already running)
// Needs a real GPU (Chrome with Metal on macOS), so this is local only and not part of CI.
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const RESERVED = new Set(['5173', '5180', '3000', '4321', '4173']);
const port = process.env.CHECKS_PORT || '4183';
let base = process.argv[2];
let server = null;

if (!base) {
  if (RESERVED.has(port)) { console.error(`checks: port ${port} is reserved; set CHECKS_PORT to another port`); process.exit(1); }
  base = `http://127.0.0.1:${port}/`;
  server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { stdio: 'ignore' });
  let up = false;
  for (let i = 0; i < 60 && !up; i++) {
    try { up = (await fetch(base)).ok; } catch { /* not up yet */ }
    if (!up) await new Promise((r) => setTimeout(r, 500));
  }
  if (!up) { server.kill(); console.error(`checks: preview did not start on ${base}; run npm run build first`); process.exit(1); }
}

const scripts = readdirSync('scripts').filter((f) => f.endsWith('-check.mjs') && !['docs-check.mjs', 'i18n-check.mjs'].includes(f)).sort();
const results = [];
for (const s of scripts) {
  const r = spawnSync(process.execPath, [`scripts/${s}`, base], { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  // bar-check and credit-check report failures in their output; treat a BAD line as a failure too.
  const failed = r.status !== 0 || /^BAD\b/m.test(out);
  results.push([s, failed]);
  console.log(`\n=== ${s}: ${failed ? 'FAIL' : 'ok'} (exit ${r.status})\n${out.trim()}`);
}
if (server) server.kill();
const failed = results.filter(([, f]) => f);
console.log(`\nchecks: ${results.length - failed.length}/${results.length} passed${failed.length ? `; failed: ${failed.map(([s]) => s).join(', ')}` : ''}`);
process.exit(failed.length ? 1 : 0);
