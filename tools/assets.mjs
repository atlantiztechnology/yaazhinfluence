#!/usr/bin/env node
// assets.mjs  claim | release | ingest | merge | status
// Run from the project root. Needs: Node 20+, `sharp` (npm i -D sharp), ffmpeg on PATH (videos only).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const CA = path.join(ROOT, 'creative-assets');
const MANIFEST = path.join(CA, 'manifest.json');
const CLAIMS = path.join(CA, '.claims');
const STATUS = path.join(CA, '.status');
const IMG_OUT = path.join(ROOT, 'public', 'images');
const VID_OUT = path.join(ROOT, 'public', 'videos');
[CLAIMS, STATUS, IMG_OUT, VID_OUT].forEach((d) => fs.mkdirSync(d, { recursive: true }));

const [cmd, ...rest] = process.argv.slice(2);
const args = {};
for (const a of rest) {
  if (!a.startsWith('--')) continue;
  const i = a.indexOf('=');
  args[i === -1 ? a.slice(2) : a.slice(2, i)] = i === -1 ? 'true' : a.slice(i + 1);
}
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const ageMin = (iso) => (Date.now() - new Date(iso).getTime()) / 60000;

function loadManifest() {
  if (!fs.existsSync(MANIFEST)) die('creative-assets/manifest.json not found');
  const m = readJson(MANIFEST);
  if (Array.isArray(m.images)) m.images.forEach((e) => { e.type = e.type || 'image'; });
  if (Array.isArray(m.videos)) m.videos.forEach((e) => { e.type = e.type || 'video'; });
  const list = Array.isArray(m) ? m : m.assets ?? [...(m.images ?? []), ...(m.videos ?? [])];
  list.forEach((e) => {
    const refPath = e.filename || e.file || e.output || '';
    e.id = e.id || path.parse(refPath).name;
    e.type = e.type || (/\.(mp4|webm|mov)$/i.test(refPath) ? 'video' : 'image');
  });
  return { raw: m, list };
}
const entryFor = (id) => loadManifest().list.find((e) => e.id === id);
const statusOf = (id) => {
  const p = path.join(STATUS, `${id}.json`);
  return fs.existsSync(p) ? readJson(p) : null;
};

if (cmd === 'claim') {
  const { id, agent = 'agent', force } = args;
  if (!id) die('usage: claim --id=<asset-id> --agent=<name>');
  if (!entryFor(id)) die(`"${id}" is not in manifest.json. Do not invent assets.`);
  const done = statusOf(id);
  if (done?.status === 'generated') die(`SKIP: ${id} already generated (${done.outputs.join(', ')})`, 3);
  const f = path.join(CLAIMS, `${id}.json`);
  try {
    fs.writeFileSync(f, JSON.stringify({ id, agent, at: new Date().toISOString() }), { flag: 'wx' });
    console.log(`CLAIMED ${id} for ${agent}`);
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    const c = readJson(f);
    if (force === 'true' && ageMin(c.at) > 45) {
      fs.writeFileSync(f, JSON.stringify({ id, agent, at: new Date().toISOString() }));
      console.log(`TOOK OVER stale claim on ${id} (was ${c.agent})`);
    } else die(`BUSY: ${id} is claimed by ${c.agent} (${Math.round(ageMin(c.at))} min ago). Pick another asset.`, 2);
  }
} else if (cmd === 'release') {
  fs.rmSync(path.join(CLAIMS, `${args.id}.json`), { force: true });
  console.log(`released ${args.id}`);
} else if (cmd === 'ingest') {
  const { id, file, agent = 'agent', scrub } = args;
  if (!id || !file) die('usage: ingest --id=<asset-id> --file=<downloaded file> [--scrub] [--agent=name]');
  const e = entryFor(id);
  if (!e) die(`"${id}" is not in manifest.json`);
  if (!fs.existsSync(file) || fs.statSync(file).size < 1024) die(`File missing or empty: ${file}. Not marking as generated.`);
  const hash = sha(file);
  for (const s of fs.readdirSync(STATUS).filter((n) => n.endsWith('.json'))) {
    const o = readJson(path.join(STATUS, s));
    if (o.sha256 === hash && o.id !== id) die(`DUPLICATE: identical to already-ingested asset "${o.id}". Regenerate instead of re-saving.`, 4);
  }
  const outputs = [];
  const warn = [];
  let meta = {};
  const outBase = e.output ? path.basename(e.output, path.extname(e.output)) : id;
  if (e.type === 'video') {
    const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
    const mp4 = path.join(VID_OUT, `${outBase}.mp4`);
    if (!hasFfmpeg) {
      fs.copyFileSync(file, mp4);
      outputs.push(mp4);
      warn.push('ffmpeg not on PATH: copied source MP4 directly without WebM/poster transcode');
      if (fs.statSync(mp4).size > 6 * 1024 * 1024) warn.push('mp4 > 6 MB: shorten clip or transcode with ffmpeg');
    } else {
      const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file]);
      const pj = JSON.parse(probe.stdout.toString() || '{}');
      meta = { width: pj.streams?.[0]?.width, height: pj.streams?.[0]?.height, duration: Number(pj.format?.duration) };
      const gop = scrub === 'true' ? ['-g', '2', '-keyint_min', '2'] : ['-g', '48'];
      const scale = "scale='min(1920,iw)':-2";
      const webm = path.join(VID_OUT, `${outBase}.webm`);
      const poster = path.join(IMG_OUT, `${outBase}-poster.jpg`);
      const run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]); if (r.status !== 0) die(r.stderr.toString()); };
      run(['-i', file, '-an', '-vf', scale, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', ...gop, '-movflags', '+faststart', mp4]);
      run(['-i', file, '-an', '-vf', scale, '-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', '0', webm]);
      run(['-i', file, '-ss', '0.1', '-vframes', '1', '-vf', scale, '-q:v', '3', poster]);
      outputs.push(mp4, webm, poster);
      if (fs.statSync(mp4).size > 6 * 1024 * 1024) warn.push('mp4 > 6 MB: shorten clip or raise CRF');
      if (meta.duration > 12) warn.push('clip > 12 s: too long for a background loop');
    }
  } else {
    let sharp;
    try { sharp = (await import('sharp')).default; } catch { die('sharp missing: npm i -D sharp'); }
    const m = await sharp(file).metadata();
    meta = { width: m.width, height: m.height };
    if (m.width < 1280) warn.push('source < 1280 px wide: regenerate at higher resolution');
    for (const w of [640, 1024, 1280, 1920]) {
      if (w > m.width && w !== 640) continue;
      const out = path.join(IMG_OUT, `${outBase}-${w}.webp`);
      await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
      outputs.push(out);
    }
    const blur = await sharp(file).resize(24).jpeg({ quality: 40 }).toBuffer();
    meta.blurDataURL = `data:image/jpeg;base64,${blur.toString('base64')}`;
  }
  const rel = outputs.map((o) => path.relative(ROOT, o).split(path.sep).join('/'));
  fs.writeFileSync(path.join(STATUS, `${id}.json`), JSON.stringify({ id, type: e.type, status: 'generated', sha256: hash, source: path.basename(file), outputs: rel, ...meta, warnings: warn, agent, at: new Date().toISOString() }, null, 2));
  fs.rmSync(path.join(CLAIMS, `${id}.json`), { force: true });
  console.log(`INGESTED ${id}\n  ${rel.join('\n  ')}${warn.length ? '\n  WARN: ' + warn.join('; ') : ''}`);
} else if (cmd === 'merge') {
  // Integrator only. Writes manifest.json atomically.
  const { raw, list } = loadManifest();
  for (const e of list) {
    const s = statusOf(e.id);
    const ok = s && s.outputs.every((o) => fs.existsSync(path.join(ROOT, o)));
    e.status = ok ? 'generated' : 'pending';
    if (ok) Object.assign(e, { files: s.outputs, width: s.width, height: s.height, duration: s.duration, blurDataURL: s.blurDataURL, warnings: s.warnings });
  }
  const tmp = MANIFEST + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(raw, null, 2));
  fs.renameSync(tmp, MANIFEST);
  console.log(`manifest updated: ${list.filter((e) => e.status === 'generated').length}/${list.length} generated`);
} else if (cmd === 'status') {
  for (const e of loadManifest().list) {
    const s = statusOf(e.id);
    const c = fs.existsSync(path.join(CLAIMS, `${e.id}.json`)) ? readJson(path.join(CLAIMS, `${e.id}.json`)) : null;
    console.log(`${e.id.padEnd(36)} ${s ? 'generated' : c ? `claimed by ${c.agent}` : 'pending'}`);
  }
} else die('commands: claim | release | ingest | merge | status');
