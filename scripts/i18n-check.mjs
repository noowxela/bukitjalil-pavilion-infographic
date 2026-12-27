#!/usr/bin/env node
// i18n and number-format check.
// Usage: node scripts/i18n-check.mjs   (exit 1 on any problem)
//   1. No empty string values in src/i18n/{en,zh,ms}.ts, and the inline loader dictionary in index.html has en/zh/ms with the same keys.
//   2. No hardcoded user-facing text in src/**/*.ts outside src/i18n/: string literals assigned to textContent, innerText,
//      innerHTML, title or placeholder, or passed to setAttribute('title' | 'aria-label' | 'placeholder' | 'alt').
//      Template expressions and HTML tags are ignored; units and symbols are allowed.
//   3. Numbers shown as text go through fmt() from src/format.ts: no toLocaleString( outside src/format.ts, and no
//      .toFixed( whose result is not a CSS length, transform or percentage.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const problems = [];
const bad = (file, line, msg) => problems.push(`${file}:${line}: ${msg}`);
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

// 1. dictionaries
for (const lang of ['en', 'zh', 'ms']) {
  const f = `src/i18n/${lang}.ts`;
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(/:\s*(''|"")\s*[,}]/g)) bad(f, lineOf(text, m.index), 'empty translation');
}
{
  const html = readFileSync('index.html', 'utf8');
  const block = html.match(/var S = \{([\s\S]*?)\n\s*\};/);
  if (!block) bad('index.html', 1, 'inline loader dictionary (var S = {...}) not found');
  else {
    const keys = {};
    for (const m of block[1].matchAll(/^\s*(en|zh|ms): \{(.*)\},?\s*$/gm)) keys[m[1]] = [...m[2].matchAll(/(\w+):/g)].map((k) => k[1]).sort().join(',');
    for (const lang of ['en', 'zh', 'ms']) if (!keys[lang]) bad('index.html', lineOf(html, block.index), `loader dictionary has no ${lang}`);
    if (keys.en && (keys.zh !== keys.en || keys.ms !== keys.en)) bad('index.html', lineOf(html, block.index), 'loader dictionary keys differ between en, zh and ms');
    if (/:\s*(''|"")/.test(block[1])) bad('index.html', lineOf(html, block.index), 'empty loader string');
  }
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.ts')) out.push(p);
  }
  return out;
}
const files = walk('src');

// Minimal scanner: returns [{ start, end, text }] for every string / template literal, where text is the literal
// content with ${...} expressions removed (nested templates inside expressions are handled).
function literals(src) {
  const out = [];
  const scanTemplate = (i) => { // i at first char after the opening backtick
    let text = '';
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { text += src[i + 1]; i += 2; continue; }
      if (c === '`') return { i: i + 1, text };
      if (c === '$' && src[i + 1] === '{') { i = skipExpr(i + 2); text += ' '; continue; }
      text += c; i++;
    }
    return { i, text };
  };
  const skipExpr = (i) => { // i after '${'; returns index after the matching '}'
    let depth = 1;
    while (i < src.length && depth) {
      const c = src[i];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '`') { i = scanTemplate(i + 1).i; continue; }
      else if (c === "'" || c === '"') { i = skipQuoted(i); continue; }
      i++;
    }
    return i;
  };
  const skipQuoted = (i) => {
    const q = src[i]; i++;
    while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; }
    return i + 1;
  };
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2 || src.length; continue; }
    if (c === "'" || c === '"') {
      const end = skipQuoted(i);
      out.push({ start: i, end, text: src.slice(i + 1, end - 1) });
      i = end; continue;
    }
    if (c === '`') {
      const r = scanTemplate(i + 1);
      out.push({ start: i, end: r.i, text: r.text });
      i = r.i; continue;
    }
    i++;
  }
  return out;
}

// 2. hardcoded UI text
const ALLOW_TEXT = new Set(['Camera controls']); // dev-only camera GUI (src/dev/cameraGui.ts), not shipped in the build
const UI_ASSIGN = /(?:\.(?:textContent|innerText|innerHTML|title|placeholder)\s*=|setAttribute\(\s*['"](?:title|aria-label|placeholder|alt)['"]\s*,)\s*$/;
for (const f of files) {
  if (f.startsWith('src/i18n/')) continue;
  const text = readFileSync(f, 'utf8');
  for (const lit of literals(text)) {
    if (!UI_ASSIGN.test(text.slice(Math.max(0, lit.start - 80), lit.start))) continue;
    const visible = lit.text.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]{2,}/.test(visible) || ALLOW_TEXT.has(visible)) continue;
    bad(f, lineOf(text, lit.start), `hardcoded UI text "${visible.slice(0, 60)}"; put it in src/i18n/`);
  }
}

// 3. number formatting
for (const f of [...files, 'index.html']) {
  const text = readFileSync(f, 'utf8');
  if (f !== 'src/format.ts') {
    for (const m of text.matchAll(/\.toLocaleString\(/g)) bad(f, lineOf(text, m.index), 'toLocaleString( outside src/format.ts; use fmt()');
  }
  text.split('\n').forEach((line, i) => {
    if (!line.includes('.toFixed(') || f === 'src/format.ts') return;
    const css = /style\.|\.style|transform|setAttribute\(\s*['"](?:transform|width|height|d|points)|px|%/.test(line);
    if (!css) bad(f, i + 1, '.toFixed( on displayed text; use fmt() from src/format.ts');
  });
}

if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`i18n-check: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log('i18n-check OK (dictionaries, hardcoded UI text, number formatting)');
