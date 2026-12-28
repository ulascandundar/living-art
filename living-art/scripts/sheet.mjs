#!/usr/bin/env node
// Look at stills the way a viewer meets them, and mark findings on them.
// node sheet.mjs sheet out.png a.png b.png ...            stills side by side; below each: 64 pixels wide in grey, enlarged
// node sheet.mjs mark  out.png still.png x,y,w,h ...      numbered boxes, in the order given (pixels of the still)
// Needs Node 18+ and ffmpeg/ffprobe on the PATH. No fonts are needed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const die = t => { console.error(t); process.exit(2); };
const [cmd, out, ...rest] = process.argv.slice(2);
if (!['sheet', 'mark'].includes(cmd) || !out || !rest.length || (cmd === 'mark' && rest.length < 2)) die('Usage: node sheet.mjs sheet out.png a.png b.png ...  |  node sheet.mjs mark out.png still.png x,y,w,h ...');
const files = cmd === 'sheet' ? rest : rest.slice(0, 1);
for (const f of files) if (!fs.existsSync(f)) die('File not found: ' + f);
if (files.includes(out)) die('Choose another name for the output, so the still is not overwritten.');
const size = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).toString().trim().split(',').map(Number);
const run = (inputs, graph) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs.flatMap(f => ['-i', f]), '-filter_complex', graph, '-map', '[o]', '-frames:v', '1', out], { stdio: ['ignore', 'inherit', 'inherit'] });

if (cmd === 'sheet') {
  const cols = Math.min(files.length, 4), W = Math.floor(1920 / cols), [w0, h0] = size(files[0]), H = Math.round(W * h0 / w0 / 2) * 2, h = Math.max(2, Math.round(64 * h0 / w0));
  const one = files.map((_, i) => `[${i}]split[a${i}][b${i}];[a${i}]scale=${W}:${H},setsar=1,format=rgb24[c${i}];[b${i}]scale=64:${h}:flags=area,format=gray,scale=${W}:${H}:flags=neighbor,setsar=1,format=rgb24[d${i}];[c${i}][d${i}]vstack[e${i}]`).join(';');
  run(files, `${one};${files.map((_, i) => `[e${i}]`).join('')}concat=n=${files.length}:v=1,tile=${cols}x${Math.ceil(files.length / cols)}:nb_frames=${files.length}:padding=6[o]`);
  console.log(`${files.length} still(s) in ${out}. In the grey row, is the subject still there? Does anything read as a face, an animal or a map?`);
} else {
  const [w, h] = size(files[0]), u = Math.max(2, Math.round(Math.min(w, h) / 270)), draw = [], box = (x, y, a, b, c) => draw.push(`drawbox=x=${x}:y=${y}:w=${a}:h=${b}:color=${c}:t=fill`);
  const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']; // seven-segment digits
  rest.slice(1).forEach((r, i) => {
    if (!/^\d+,\d+,\d+,\d+$/.test(r)) die('Cannot read the box: ' + r + '. Use x,y,w,h');
    const [x, y, a, b] = r.split(',').map(Number); if (x + a > w || y + b > h) die(`Box ${r} lies outside the still (${w}x${h}).`);
    draw.push(`drawbox=x=${x}:y=${y}:w=${a}:h=${b}:color=black:t=${u * 2}`, `drawbox=x=${x}:y=${y}:w=${a}:h=${b}:color=white:t=${u}`);
    const text = String(i + 1), tw = u * (3 + 7 * text.length), th = u * 13, tx = Math.min(x, w - tw), ty = y >= th ? y - th : y; box(tx, ty, tw, th, 'black');
    [...text].forEach((ch, k) => { const X = tx + u * (3 + 7 * k), Y = ty + u * 2, S = { a: [0, 0, 4, 1], b: [3, 0, 1, 5], c: [3, 4, 1, 5], d: [0, 8, 4, 1], e: [0, 4, 1, 5], f: [0, 0, 1, 5], g: [0, 4, 4, 1] }; for (const s of LIT[ch]) { const [p, q, m, n] = S[s]; box(X + p * u, Y + q * u, m * u, n * u, 'white'); } });
  });
  run(files, `[0]format=rgb24,${draw.join(',')}[o]`); console.log(`${rest.length - 1} finding(s) marked in ${out}`);
}
