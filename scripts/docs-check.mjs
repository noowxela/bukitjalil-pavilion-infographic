#!/usr/bin/env node
// Docs drift check: agent-facing markdown must agree with the code and config.
// Usage: node scripts/docs-check.mjs   (exit 1 on any problem)
// Checks:
//   1. README "Chapters" table lists exactly the chapter ids in src/chapters.ts, with the English tab names from src/i18n/en.ts.
//   2. The Node major required by package.json "engines" (.nvmrc too) is the one named in README, AGENTS.md and scripts/doctor.mjs.
//   3. Every relative markdown link in the repo's own *.md files resolves.
//   4. Every src/... path named in those docs exists here or in map-assets (docs/sdd/archive/ is exempt: historical records).
//   5. README does not claim the site is undeployed while package.json has a GitHub Pages homepage.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const problems = [];
const bad = (file, msg) => problems.push(`${file}: ${msg}`);
const read = (p) => readFileSync(p, 'utf8');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'map-assets', 'dist', '.git'].includes(name) || name.startsWith('shots')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}
const docs = walk('.').map((p) => p.replace(/^\.\//, ''));

// 1. chapter table
{
  const ids2 = [...read('src/chapters.ts').matchAll(/^\s*id: (\d+),/gm)].map((m) => +m[1]);
  const tabs = [...read('src/i18n/en.ts').matchAll(/tab: '([^']+)'/g)].map((m) => m[1]);
  const readme = read('README.md');
  const section = readme.split(/^## Chapters\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const rows = [...section.matchAll(/^\| (\d\d) \| ([^|]+?) \|/gm)].map((m) => ({ id: +m[1], name: m[2].trim() }));
  if (!ids2.length) bad('src/chapters.ts', 'no chapter ids found');
  if (rows.length !== ids2.length) bad('README.md', `chapter table has ${rows.length} rows, src/chapters.ts defines ${ids2.length} chapters`);
  ids2.forEach((id, i) => {
    const row = rows[i];
    if (!row) return;
    if (row.id !== id) bad('README.md', `chapter table row ${i + 1} is ${String(row.id).padStart(2, '0')}, code has ${String(id).padStart(2, '0')}`);
    if (tabs[i] && row.name !== tabs[i]) bad('README.md', `chapter ${String(id).padStart(2, '0')} is "${row.name}" in the table, "${tabs[i]}" in src/i18n/en.ts`);
  });
}

// 2. Node version
{
  const pkg = JSON.parse(read('package.json'));
  const want = +String(pkg.engines?.node ?? '').replace(/\D/g, '');
  const nvmrc = +read('.nvmrc').trim();
  if (nvmrc !== want) bad('.nvmrc', `says ${nvmrc}, package.json engines says ${want}`);
  const mentions = [];
  for (const f of ['README.md', 'AGENTS.md']) {
    for (const m of read(f).matchAll(/Node(?:\.js)? (\d+)(\+)?/g)) mentions.push([f, +m[1], m[0]]);
  }
  const doc = read('scripts/doctor.mjs');
  for (const m of doc.matchAll(/major >= (\d+)/g)) mentions.push(['scripts/doctor.mjs', +m[1], m[0]]);
  for (const m of doc.matchAll(/need (\d+)\+/g)) mentions.push(['scripts/doctor.mjs', +m[1], m[0]]);
  for (const [f, v, s] of mentions) if (v !== want) bad(f, `names "${s}", but engines requires Node ${want}+`);
}

// 3 + 4. links and src paths
for (const f of docs) {
  const text = read(f);
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const path = target.split('#')[0];
    if (!path) continue;
    if (!existsSync(resolve(dirname(f), path))) bad(f, `broken link ${target}`);
  }
  if (f.startsWith('docs/sdd/archive/')) continue;
  for (const m of text.matchAll(/\b(?:map-assets\/)?src\/[A-Za-z0-9_./-]+[A-Za-z0-9_]/g)) {
    const p = m[0];
    const rel = p.replace(/^map-assets\//, '');
    if (!(existsSync(p) || existsSync(rel) || existsSync(join('map-assets', rel)))) bad(f, `names ${p}, which does not exist`);
  }
}

// 5. deploy state
{
  const pkg = JSON.parse(read('package.json'));
  if (/github\.io/.test(pkg.homepage ?? '') && /not deployed yet/i.test(read('README.md'))) bad('README.md', 'says "Not deployed yet" although package.json homepage is the GitHub Pages site');
}

if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`docs-check: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`docs-check OK (${docs.length} markdown files)`);
