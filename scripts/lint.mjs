/* My Health Sport — Zero-Dependency Static Linter (Node 22) */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const errors = [];
let checks = 0;

function check(label, fn) {
  checks++;
  try {
    fn();
    console.log(`  PASS  ${label}`);
  } catch (err) {
    errors.push(`${label}: ${err.message}`);
    console.error(`  FAIL  ${label} -> ${err.message}`);
  }
}

console.log('My Health Sport — Static Linter');

// 1. Node syntax check across js/*.js, sw.js, scripts/*.mjs, tests/*.mjs
check('Syntax check js/*.js, sw.js, scripts/*.mjs & tests/*.mjs', () => {
  const targets = [path.join(ROOT, 'sw.js')];
  for (const dir of ['js', 'scripts', 'tests']) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    const ext = dir === 'js' ? '.js' : '.mjs';
    for (const f of fs.readdirSync(abs)) {
      if (f.endsWith(ext)) targets.push(path.join(abs, f));
    }
  }
  for (const file of targets) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }
});

// 2. index.html <-> sw.js ASSETS parity
check('index.html <-> sw.js ASSETS precache parity', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const assetMatch = sw.match(/const ASSETS = \[([\s\S]*?)\];/);
  if (!assetMatch) throw new Error('ASSETS array not found in sw.js');
  const assets = new Set(Array.from(assetMatch[1].matchAll(/['"]([^'"]+)['"]/g), (m) => m[1]));

  const scripts = Array.from(html.matchAll(/<script\s+src="([^"]+)"/g), (m) => m[1]);
  const styles = Array.from(html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g), (m) => m[1])
    .filter((href) => !/^https?:\/\//.test(href));

  for (const rel of [...scripts, ...styles]) {
    if (!fs.existsSync(path.join(ROOT, rel))) {
      throw new Error(`Referenced file missing on disk: ${rel}`);
    }
    const key = rel.startsWith('./') ? rel : './' + rel;
    if (!assets.has(key)) {
      throw new Error(`Local asset missing from sw.js ASSETS: ${key}`);
    }
  }
});

// 3. Version parity between sw.js CACHE and js/app.js footer
check('Version parity (sw.js CACHE === js/app.js About version)', () => {
  const sw = read('sw.js');
  const app = read('js/app.js');
  const cMatch = sw.match(/const CACHE = ['"]mhs-v([^'"]+)['"]/);
  const aMatch = app.match(/My Health Sport v(\d+\.\d+(?:\.\d+)?)/);
  if (!cMatch) throw new Error('CACHE version not found in sw.js');
  if (!aMatch) throw new Error('About version not found in js/app.js');
  if (cMatch[1] !== aMatch[1]) {
    throw new Error(`Version mismatch: sw.js has ${cMatch[1]}, js/app.js has ${aMatch[1]}`);
  }
});

// 4. js/app.js action table duplicates & static data-action integrity
check('Action handler uniqueness & static data-action integrity', () => {
  const html = read('index.html');
  const app = read('js/app.js');
  const m = app.match(/  const A = \{\n([\s\S]*?)\n  \};\n/);
  if (!m) throw new Error('const A action map not found in js/app.js');
  const keys = Array.from(m[1].matchAll(/^    ([a-zA-Z0-9_]+)\s*:/gm), (x) => x[1]);
  const seen = new Set();
  const dups = [];
  for (const k of keys) {
    if (seen.has(k)) dups.push(k);
    seen.add(k);
  }
  if (dups.length) throw new Error(`Duplicate keys in A: ${dups.join(', ')}`);
  const used = new Set(Array.from((html + '\n' + app).matchAll(/data-action="([a-zA-Z0-9_]+)"/g), (x) => x[1]));
  const missing = [...used].filter((a) => !seen.has(a)).sort();
  if (missing.length) throw new Error(`Missing A handlers for data-action: ${missing.join(', ')}`);
});

// 5. Undefined CSS custom properties without fallback
check('styles.css has zero undefined CSS custom properties (no fallback)', () => {
  const css = read('styles.css');
  const defs = new Set(Array.from(css.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g), (m) => m[1]));
  const undef = new Set();
  for (const m of css.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,([^)]+))?\)/g)) {
    const [, name, fb] = m;
    if (!defs.has(name) && !fb) undef.add(name);
  }
  if (undef.size) throw new Error(`Undefined CSS variables: ${[...undef].sort().join(', ')}`);
});

// 6. Hygiene & security guards across js/*.js
check('Hygiene & security guards across js/*.js', () => {
  const forbidden = [
    { label: 'debugger;', re: /\bdebugger\s*;/ },
    { label: 'eval(', re: /\beval\s*\(/ },
    { label: 'document.write(', re: /\bdocument\.write\s*\(/ },
    { label: 'console.log(', re: /\bconsole\.log\s*\(/ },
    { label: 'curLang(', re: /\bcurLang\s*\(/ },
    { label: 'SFX.done(', re: /\bSFX\.done\s*\(/ },
    { label: 'devUnlocked', re: /\bdevUnlocked\b/ },
    { label: 'openDevGate', re: /\bopenDevGate\b/ },
    { label: 'saiTestCloud', re: /\bsaiTestCloud\b/ },
    { label: 'layer-devgate', re: /layer-devgate/ }
  ];
  const jsDir = path.join(ROOT, 'js');
  for (const f of fs.readdirSync(jsDir).filter((x) => x.endsWith('.js'))) {
    const txt = fs.readFileSync(path.join(jsDir, f), 'utf8');
    for (const rule of forbidden) {
      if (rule.re.test(txt)) {
        throw new Error(`${f} contains forbidden pattern: ${rule.label}`);
      }
    }
  }
});

// 7. French vouvoiement regression check on js/app.js
check('French vouvoiement regression check on js/app.js', () => {
  const app = read('js/app.js');
  const forbiddenTu = ['Choisis la', 'Contrôle chaque', 'réactive dans', 'vérifie l’', 'Entre d’abord'];
  for (const phrase of forbiddenTu) {
    if (app.includes(phrase)) {
      throw new Error(`js/app.js still contains tutoiement phrase: "${phrase}"`);
    }
  }
});

if (errors.length) {
  console.error(`\nLINT FAILED (${errors.length}/${checks} checks failed)`);
  process.exit(1);
}
console.log(`\nALL ${checks} LINT CHECKS PASSED`);
