#!/usr/bin/env node
// How much of the frame does each element change?
// node ablate.mjs base.png base_again.png off_a.png [off_b.png ...] [--maps dir]
// node ablate.mjs one.png other.png              two moments or versions, without the noise check
// --crop x,y,width,height   look at one part only, for example to leave out a moving element
// Needs Node 18+ and ffmpeg/ffprobe on the PATH.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), m = args.indexOf('--maps');
const maps = m >= 0 ? args.splice(m, 2)[1] : null, k = args.indexOf('--crop'), crop = k >= 0 ? args.splice(k, 2)[1] : null;
if (crop !== null && !/^\d+,\d+,\d+,\d+$/.test(crop || '')) { console.error('--crop needs x,y,width,height'); process.exit(2); }
const cut = crop ? ['-vf', (([x, y, w, h]) => `crop=${w}:${h}:${x}:${y}`)(crop.split(','))] : [];
if (args.length < 2 || (m >= 0 && !maps)) {
  console.error('Usage: node ablate.mjs base.png base_again.png off_a.png [off_b.png ...] [--maps dir]');
  process.exit(2);
}
for (const f of args) if (!fs.existsSync(f)) { console.error('File not found: ' + f); process.exit(2); }
for (const f of args) if (/\.(mp4|mov|webm|mkv|avi|gif)$/i.test(f)) { console.error(`${f} is a film. Take a still first: ffmpeg -ss 12 -i film.mp4 -frames:v 1 still.png`); process.exit(2); }
if (args.length === 2) args.splice(1, 0, args[0]);
const pair = args.length === 3 && args[0] === args[1];

const size = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', f]).toString().trim();
const read = f => execFileSync('ffmpeg', ['-v', 'error', '-i', f, ...cut, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 29 });
const [base, again, ...rest] = args, s0 = size(base), A = read(base);

function compare(f) {
  if (size(f) !== s0) { console.error(`${f} is ${size(f)}, but the base is ${s0}`); process.exit(2); }
  const B = read(f); let any = 0, visible = 0, strong = 0, peak = 0;
  for (let i = 0; i < A.length; i += 3) {
    const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
    if (d > peak) peak = d; if (d > 0) any++; if (d > 10) visible++; if (d > 40) strong++;
  }
  const n = A.length / 300;
  return { any: any / n, visible: visible / n, strong: strong / n, peak };
}
const pc = x => (x.toFixed(2) + '%').padStart(9);
const zero = compare(again);
console.log('Share of pixels that change (any: >0, visible: >10 of 255 in any channel, strong: >40), and the largest single change\n');
const row = (n, r) => console.log(n.padEnd(28), pc(r.any), pc(r.visible), pc(r.strong), String(r.peak).padStart(6));
console.log('element'.padEnd(28), '      any', '  visible', '   strong', '  peak');
if (!pair) row('(same frame twice)', zero);
for (const [f, r] of rest.map(f => [f, compare(f)]).sort((a, b) => b[1].strong - a[1].strong || b[1].visible - a[1].visible)) {
  row(path.parse(f).name, r);
  if (maps) {
    fs.mkdirSync(maps, { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', base, '-i', f, '-filter_complex', '[0]format=gbrp[a];[1]format=gbrp[b];[a][b]blend=all_mode=difference,eq=brightness=0:contrast=1,lutrgb=r=val*4:g=val*4:b=val*4', '-frames:v', '1', path.join(maps, path.parse(f).name + '_map.png')]);
  }
}
console.log("\nArea is not importance: a tiny element with a high peak can still be the first thing people see.");
if (zero.any > 0) {
  console.log(`\nWARNING: the same frame rendered twice differs in ${zero.any.toFixed(2)}% of pixels, so the numbers above contain noise.\nSomething still moves when time stands still. See references/harness.md, "Hidden state".`);
  process.exitCode = 1;
}
