#!/usr/bin/env node
// Which way does time run?
// node blind.mjs make  <out> a.mp4 b.mp4 ... [--start s] [--seconds s] [--frames 12]
// node blind.mjs score <out> "1=f,2=r,..."        f = forward, r = reversed
// node blind.mjs pair  <out> a.mp4 ... [--start s] [--seconds s]     a film for people: one half is reversed
// Needs Node 18+ and ffmpeg/ffprobe on the PATH.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const die = t => { console.error(t); process.exit(2); };
const args = process.argv.slice(2), opt = { start: 0, seconds: 8, frames: 12 };
for (const k in opt) { const i = args.indexOf('--' + k); if (i >= 0) { opt[k] = Number(args[i + 1]); args.splice(i, 2); if (!Number.isFinite(opt[k])) die(`--${k} needs a number`); } }
const [cmd, out, ...files] = args;
if (!['make', 'score', 'pair'].includes(cmd) || !out || !files.length) die('Usage: node blind.mjs make|pair <out> clip.mp4 ...  |  node blind.mjs score <out> "1=f,2=r"');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const keyDir = path.resolve(out) + '_key', ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const seconds = f => { const d = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])) - opt.start; if (!(d > 0.5)) die(`${f} is too short for --start ${opt.start}`); return Math.min(d, opt.seconds); };
const save = (n, o) => { fs.mkdirSync(keyDir, { recursive: true }); fs.writeFileSync(path.join(keyDir, n), JSON.stringify(o, null, 1)); };

if (cmd === 'score') {
  if (!fs.existsSync(path.join(keyDir, 'sheets.json'))) die(`No key in ${keyDir}. Run make first, with the same <out>.`);
  const key = JSON.parse(fs.readFileSync(path.join(keyDir, 'sheets.json'))), got = {};
  for (const p of files.join(',').split(',')) { const q = p.trim().match(/^0*(\d+)\s*=\s*([fr])/i); if (!q) die('Cannot read: ' + p); got[q[1]] = q[2].toLowerCase(); }
  let right = 0, n = 0;
  for (const k of key) { const g = got[k.no]; if (!g) { console.log(k.no, 'no answer', k.file); continue; } n++; const ok = (g === 'r') === k.reversed; right += ok; console.log(String(k.no).padStart(2), k.reversed ? 'reversed' : 'forward ', ok ? 'right' : 'WRONG', k.file); }
  if (!n) die('No answers matched the clips.');
  let p = 0, c = 1; for (let i = 0; i <= n; i++) { if (i >= right) p += c; c = c * (n - i) / (i + 1); }
  console.log(`\n${right} of ${n} right. Guessing does at least this well ${(100 * p / 2 ** n).toFixed(1)}% of the time.`);
  if (n < 5) console.log('With fewer than five clips even a perfect score can be luck. Read the cues, not the score.');
  process.exit();
}
for (const f of files) if (!fs.existsSync(f)) die('File not found: ' + f);
fs.mkdirSync(out, { recursive: true });
if (cmd === 'make') {
  for (const f of fs.readdirSync(out)) if (/^clip_\d+\.jpg$/.test(f)) fs.rmSync(path.join(out, f)); // sheets of an earlier run
  if (new Set(files.map(f => path.resolve(f))).size < files.length) console.warn('WARNING: the same film is used twice. A judge can match the two and work out the direction.');
  const extra = files.length % 2 ? crypto.randomInt(2) : 1, flip = shuffle(files.map((_, i) => i % 2 === extra)), key = [];
  shuffle([...files]).forEach((f, i) => {
    const d = seconds(f), n = Math.max(2, Math.round(opt.frames));
    ff(['-ss', String(opt.start), '-t', String(d), '-i', f, '-vf', `fps=${n / d},${flip[i] ? 'reverse,' : ''}scale=560:-2,tile=3x${Math.ceil(n / 3)}:nb_frames=${n}:padding=6`, '-frames:v', '1', path.join(out, `clip_${String(i + 1).padStart(2, '0')}.jpg`)]);
    key.push({ no: i + 1, file: f, reversed: flip[i] });
  });
  save('sheets.json', key);
  console.log(`${files.length} sheets in ${out}. Key kept apart in ${keyDir}: do not show it to the judge.`);
} else {
  const key = files.map((f, i) => {
    const d = seconds(f), low = crypto.randomInt(2) === 1, name = `pair_${String(i + 1).padStart(2, '0')}.mp4`;
    ff(['-ss', String(opt.start), '-t', String(d), '-i', f, '-filter_complex', `[0:v]scale=960:-2,split[a][b];[b]reverse[r];${low ? '[a][r]' : '[r][a]'}vstack[v]`, '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, name)]);
    return { film: name, file: f, reversed: low ? 'bottom' : 'top' };
  });
  save('pairs.json', key);
  console.log(`${files.length} pair film(s) in ${out}. In each, either the top or the bottom runs backwards. Answers in ${keyDir}.`);
}
