import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'www');
const ENTRIES = [
  'index.html',
  'privacy.html',
  'styles.css',
  'sw.js',
  'manifest.webmanifest',
  'icons',
  'js',
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const name of ENTRIES) {
  const src = path.join(ROOT, name);
  const dst = path.join(OUT, name);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing web asset: ${name}`);
  }
  fs.cpSync(src, dst, { recursive: true });
}

console.log('Synced web assets to www/');
