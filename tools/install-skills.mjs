#!/usr/bin/env node
// Copies kit skills + tools into the project WITHOUT overwriting anything that exists.
// Usage (from project root): node <kit>/tools/install-skills.mjs [--update=<skill-name>]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = process.cwd();
const update = process.argv.find((a) => a.startsWith('--update='))?.split('=')[1];
const h = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function copyTree(src, dst, label) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) { copyTree(s, d, label); continue; }
    if (fs.existsSync(d)) {
      const same = h(s) === h(d);
      if (update && label === update && !same) { fs.copyFileSync(s, d); console.log(`  updated  ${path.relative(root, d)}`); }
      else console.log(`  ${same ? 'same    ' : 'KEPT    '} ${path.relative(root, d)}${same ? '' : ' (differs; not overwritten)'}`);
    } else { fs.copyFileSync(s, d); console.log(`  added    ${path.relative(root, d)}`); }
  }
}
for (const s of fs.readdirSync(path.join(kit, 'skills'))) {
  console.log(`skill ${s}`);
  copyTree(path.join(kit, 'skills', s), path.join(root, '.agent', 'skills', s), s);
}
console.log('tools');
copyTree(path.join(kit, 'tools'), path.join(root, 'tools'), '__tools__');
console.log('\nNow run: node tools/skills-check.mjs');
