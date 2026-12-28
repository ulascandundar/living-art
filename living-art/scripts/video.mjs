#!/usr/bin/env node
// What can be measured when there is only a recording?
// node video.mjs clip.mp4 --out dir [--start s] [--seconds s]
//   - does the picture come back to where it was: undone (same way back) or looped (starts again)?
//   - do small bright spots flash on a fixed clock?
//   - does a large part of the picture flash more than three times a second? (a rough warning, not a safety certificate)
//   - writes similarity.png (every moment against every other) and still_*.png at the telling moments
// Needs Node 18+ and ffmpeg/ffprobe on the PATH. The clip must be longer than the cycle you are looking for.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const die = t => { console.error(t); process.exit(2); };
const args = process.argv.slice(2), opt = { out: null, start: '0', seconds: '600' };
for (const k in opt) { const i = args.indexOf('--' + k); if (i >= 0) opt[k] = args.splice(i, 2)[1]; }
const file = args[0], start = Number(opt.start), limit = Number(opt.seconds);
if (!file || !opt.out || !(start >= 0) || !(limit > 0)) die('Usage: node video.mjs clip.mp4 --out dir [--start s] [--seconds s]');
if (!fs.existsSync(file)) die('File not found: ' + file);
const [w0, h0] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',').map(Number);
const whole = Math.min(limit, Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])) - start);
const dur = whole;
if (!(dur >= 4)) die('Too short: at least 4 seconds are needed.');
const grab = (fps, w, h, dur = whole) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(start), '-t', String(dur), '-i', file, '-vf', `fps=${fps},scale=${w}:${h}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 2 ** 31 - 1 }); return { b, n: Math.floor(b.length / (w * h)), size: w * h }; };
const median = a => [...a].sort((x, y) => x - y)[a.length >> 1], even = x => Math.max(2, Math.round(x / 2) * 2), sec = i => (start + i).toFixed(1) + ' s';
fs.mkdirSync(opt.out, { recursive: true });

// 1. Every moment against every other, small and grey
const fps = Math.min(8, 240 / dur), w = 96, h = even(96 * h0 / w0), { b, n, size } = grab(fps, w, h), D = new Float32Array(n * n);
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let s = 0; for (let k = 0; k < size; k++) s += Math.abs(b[i * size + k] - b[j * size + k]); D[i * n + j] = D[j * n + i] = s / size; }
const d = (i, j) => D[i * n + j], all = []; let top = 0;
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { all.push(d(i, j)); top = Math.max(top, d(i, j)); }
const typical = median(all), step = median(Array.from({ length: n - 1 }, (_, i) => d(i, i + 1)));
console.log(`${dur.toFixed(1)} s read. Difference between two moments: typical ${typical.toFixed(2)}, largest ${top.toFixed(2)}, neighbouring frames ${step.toFixed(2)} (grey levels of 255)`);
console.log(`First against last moment: ${d(0, n - 1).toFixed(2)}\n`);

// Compare only moments that are far apart, otherwise everything looks alike
const far = Math.max(2, Math.round(n / 5)); let mirror = null, loop = null;
for (let c = far; c < 2 * n - far - 1; c++) { // c = i + j
  let s = 0, base = 0, m = 0; const mid = c / 2;
  for (let i = Math.max(0, c - n + 1); c - 2 * i >= far; i++) { const j = c - i; s += d(i, j); base += (d(i, Math.round(mid)) + d(j, Math.round(mid))) / 2; m++; }
  if (m >= n / 8 && base / m > typical / 3 && s / m < typical / 2) { const r = s / Math.max(base, 1e-9); if (!mirror || r < mirror.r) mirror = { r, at: mid / fps, span: (m * 2 + far) / fps }; }
}
for (let L = far; L <= n * .7; L++) { let s = 0, half = 0; for (let i = 0; i + L < n; i++) { s += d(i, i + L); half += d(i, i + (L >> 1)); } if (s / (n - L) > typical / 2) continue; const r = s / Math.max(half, 1e-9); if (!loop || r < loop.r) loop = { r, lag: L / fps }; }
if (mirror && mirror.r < .5 && loop && loop.r > mirror.r) loop = null; // a mirrored cycle also looks slightly like a loop
const word = r => r < .25 ? 'YES, almost completely' : r < .5 ? 'PARTLY' : 'no clear sign';
if (typical < 1.5) console.log('The picture hardly changes as a whole, so undone and looped cannot be judged. Compare two far moments with ablate.mjs.');
else console.log(`Undone (goes back the way it came): ${mirror ? word(mirror.r) : 'no clear sign'}${mirror && mirror.r < .5 ? `. Turning point near ${sec(mirror.at)}; moments at equal distance from it differ ${(100 * mirror.r).toFixed(0)}% as much as they differ from the turning point` : ''}`);
if (typical >= 1.5) console.log(`Looped (starts again): ${loop ? word(loop.r) : 'no clear sign'}${loop && loop.r < .5 ? `. Length near ${loop.lag.toFixed(1)} s` : ''}`);

// 2. Small bright flashes on a clock
const part = Math.min(dur, 120), F = 10, W = 480, H = even(480 * h0 / w0), v = grab(F, W, H, part), cell = 12, cw = W / cell, ch = Math.floor(H / cell), hits = [];
for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
  const s = new Float32Array(v.n);
  for (let t = 0; t < v.n; t++) { let hi = 0, sum = 0; for (let a = 0; a < cell; a++) for (let c = 0, o = t * v.size + (y * cell + a) * W + x * cell; c < cell; c++) { const p = v.b[o + c]; sum += p; if (p > hi) hi = p; } s[t] = hi - sum / (cell * cell); }
  const mid = median(s), peaks = []; for (let t = 1; t < v.n - 1; t++) if (s[t] > mid + 40 && s[t] >= s[t - 1] && s[t] > s[t + 1] && (!peaks.length || t - peaks.at(-1) > F * .4)) peaks.push(t);
  if (peaks.length < 3 || (peaks.at(-1) - peaks[0]) / F < part * .4) continue; // a passing edge can flicker for a moment
  const gaps = peaks.slice(1).map((p, i) => (p - peaks[i]) / F), g = median(gaps);
  if (gaps.every(q => Math.abs(q - g) < Math.max(.25, g * .06))) hits.push({ x: Math.round((x + .5) * cell / W * w0), y: Math.round((y + .5) * cell / H * h0), g, n: peaks.length, t: peaks[0] / F });
}
hits.sort((a, b) => a.t - b.t);
if (part < dur) console.log(`Only the first ${part} s are searched for small flashes. Use --start for a later part.`);
for (let i = 0; i < hits.length; i++) for (let j = hits.length - 1; j > i; j--) if (Math.abs(hits[j].t - hits[i].t) < .7 && Math.hypot(hits[j].x - hits[i].x, hits[j].y - hits[i].y) < w0 / 16) hits.splice(j, 1); // one flash can cover several cells
if (!hits.length) console.log('Flashes on a clock: none found (only small, bright, regular flashes that occur three times or more are looked for)');
else { console.log(`Flashes on a clock: ${hits.length} place(s), about every ${median(hits.map(q => q.g)).toFixed(1)} s`); for (const q of hits.slice(0, 12)) console.log(`  x ${q.x}, y ${q.y}: ${q.n} times, every ${q.g.toFixed(1)} s, first at ${sec(q.t)}`); }

// 3. Large fast flashes
const rate = Math.min(60, eval0(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate', '-of', 'csv=p=0', file]).toString().trim())), g = grab(rate, 32, 18, part), turns = new Array(g.n).fill(0);
function eval0(q) { const [a, b = 1] = q.split('/').map(Number); return a / b || 30; }
for (let k = 0; k < g.size; k++) { // a turn = brightness changed direction after moving at least 25 of 255
  let ref = g.b[k], dir = 0; const list = [];
  for (let t = 1; t < g.n; t++) { const q = g.b[t * g.size + k]; if (dir >= 0 && ref - q >= 25 || dir <= 0 && q - ref >= 25) { dir = q > ref ? 1 : -1; list.push(t); ref = q; } else if (dir > 0 && q > ref || dir < 0 && q < ref) ref = q; }
  const bad = new Set(); for (let i = 0; i + 6 < list.length; i++) if (list[i + 6] - list[i] <= rate) bad.add(list[i]);
  for (const t of bad) for (let u = t; u < Math.min(g.n, t + rate); u++) turns[u]++;
}
const worst = turns.reduce((m, q, i) => q > turns[m] ? i : m, 0), share = Math.min(1, turns[worst] / g.size / 3);
console.log(share > .06 ? `DANGER: a large area flashes more than three times a second near ${sec(worst / rate)}. This can trigger seizures. Fix it before anything else.` : 'Large fast flashes: none found (a rough check, not a safety test)');

// 4. Pictures
const img = Buffer.alloc(n * n); for (let i = 0; i < n * n; i++) img[i] = Math.min(255, 255 * D[i] / Math.max(top, 1e-9));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${n}x${n}`, '-i', '-', '-vf', 'scale=720:720:flags=neighbor', '-frames:v', '1', path.join(opt.out, 'similarity.png')], { input: img });
const turn = mirror && mirror.r < .5 ? mirror.at : dur / 2, reach = Math.min(turn, dur - turn) * .9;
for (const [name, t] of [['1_before', turn - reach], ['2_middle', turn], ['3_after', turn + reach]]) execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(start + t), '-i', file, '-frames:v', '1', path.join(opt.out, `still_${name}.png`)]);
console.log(`\nStills at ${[turn - reach, turn, turn + reach].map(sec).join(', ')} and similarity.png are in ${path.resolve(opt.out)}`);
console.log('similarity.png: time runs right and down, dark = alike. A dark line crossing the main diagonal means undone, a dark line parallel to it means looped.');
console.log('A recording may have been made to loop on purpose. Ask before calling a return a fault.');
