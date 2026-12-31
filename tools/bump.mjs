// Run after changing any site file, before committing: gives the files a new version so
// browsers fetch them again instead of showing a saved old copy.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const old = JSON.parse(readFileSync(new URL('version.json', root), 'utf8')).v;
const files = readdirSync(root).filter(f => /\.(html|js|mjs|css|svg)$/.test(f)).sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(new URL(f, root), 'utf8').replaceAll(old, ''));
const v = hash.digest('hex').slice(0, 10);
for (const f of files) {
  const s = readFileSync(new URL(f, root), 'utf8');
  if (s.includes(old)) writeFileSync(new URL(f, root), s.replaceAll(old, v));
}
writeFileSync(new URL('version.json', root), JSON.stringify({ v }));
console.log(old, '->', v);
