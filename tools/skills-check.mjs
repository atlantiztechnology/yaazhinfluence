#!/usr/bin/env node
// Detects duplicate / overlapping skills. Usage: node tools/skills-check.mjs [skillsDir]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dir = path.resolve(process.argv[2] || '.agent/skills');
if (!fs.existsSync(dir)) { console.error(`No such dir: ${dir}`); process.exit(1); }
const problems = [];
const skills = [];
const STOP = new Set('the a an and or to of for in on with use when this that is are it be as by from any your you all'.split(' '));
const tokens = (s) => new Set(s.toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => !STOP.has(w) && w.length > 2) ?? []);
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');

for (const d of fs.readdirSync(dir, { withFileTypes: true }).filter((x) => x.isDirectory() && !x.name.startsWith('_'))) {
  const f = path.join(dir, d.name, 'SKILL.md');
  if (!fs.existsSync(f)) { problems.push(`${d.name}: missing SKILL.md`); continue; }
  const txt = fs.readFileSync(f, 'utf8');
  const name = /^name:\s*(.+)$/m.exec(txt)?.[1].trim();
  const desc = /^description:\s*(.+)$/m.exec(txt)?.[1].trim() ?? '';
  if (!name) problems.push(`${d.name}: no name in frontmatter`);
  else if (name !== d.name) problems.push(`${d.name}: folder name differs from frontmatter name "${name}"`);
  skills.push({ folder: d.name, name, desc, body: txt.replace(/^---[\s\S]*?---/, '').trim(), tok: tokens(desc) });
}
for (let i = 0; i < skills.length; i++)
  for (let j = i + 1; j < skills.length; j++) {
    const a = skills[i], b = skills[j];
    if (a.name && a.name === b.name) problems.push(`DUPLICATE NAME: ${a.folder} and ${b.folder}`);
    if (hash(a.body) === hash(b.body)) problems.push(`IDENTICAL BODY: ${a.folder} and ${b.folder}`);
    const inter = [...a.tok].filter((w) => b.tok.has(w)).length;
    const sim = inter / (new Set([...a.tok, ...b.tok]).size || 1);
    if (sim >= 0.5) problems.push(`OVERLAPPING DESCRIPTIONS (${Math.round(sim * 100)}%): ${a.folder} and ${b.folder}. Merge them or narrow one.`);
  }
// identical reference files copied into several skills
const seen = new Map();
(function walk(p) {
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const q = path.join(p, e.name);
    if (e.isDirectory()) walk(q);
    else if (e.name !== 'SKILL.md') {
      const h = hash(fs.readFileSync(q));
      if (seen.has(h)) problems.push(`DUPLICATE FILE: ${path.relative(dir, q)} == ${path.relative(dir, seen.get(h))}`);
      else seen.set(h, q);
    }
  }
})(dir);

console.log(`${skills.length} skills: ${skills.map((s) => s.folder).join(', ')}`);
if (problems.length) { console.log('\nProblems:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('No duplicates or overlaps found.');
