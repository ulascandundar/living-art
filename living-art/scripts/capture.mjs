#!/usr/bin/env node
// Repeatable stills and films from a web piece (WebGL or 2D canvas), without touching its files.
// node capture.mjs path/to/index.html job.mjs --out frames/ [--size 1600x900] [--port 4310] [--browser path] [--browser-args "..."] [--vars name=value,...] [--seed 7] [--fps 30] [--timeout 180]
//
// job.mjs:
//   export const patches = [['text that occurs once', 'replacement'], ...];   // optional, applied in memory
//                                                                             // to index.html or any js/css/glsl/json file beside it
//   export async function run(cap) { ... }                                     // runs inside the page
// Inside run:
//   cap.tick(dt = 1/30, times = 1)   move the page's clock and draw. cap.tick(0) redraws the same moment
//   await cap.still('name')          save the canvas as name.png     (call it right after tick)
//   await cap.film('name')           add one frame to name.mp4       (call it right after tick)
//   cap.pointer('down', .5, .5)      press at the middle; also 'move' and 'up'. Positions run from 0 to 1
//   cap.vars.name                    value given with --vars, to run one job in several variants
//   await cap.cost(60)               real milliseconds per frame over 60 frames (compare moments, not machines)
//   cap.log(value)                   print in the terminal
// run is copied into the page as text: it sees the page's own variables, but nothing else from job.mjs.
// Needs Node 18+, ffmpeg and a Chromium-based browser. <video> textures and Web Workers are not controlled.
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const die = t => { console.error(t); process.exit(2); };
const args = process.argv.slice(2), opt = { out: null, size: '1600x900', port: '4310', browser: null, 'browser-args': '', vars: '', seed: '7', fps: '30', timeout: '180' };
for (const k in opt) { const i = args.indexOf('--' + k); if (i >= 0) opt[k] = args.splice(i, 2)[1]; }
const [page, jobFile] = args;
if (!page || !jobFile || !opt.out || !/^\d+x\d+$/.test(opt.size)) die('Usage: node capture.mjs index.html job.mjs --out dir [--size 1600x900] [--port 4310] [--browser path] [--timeout 180]');
if (!/^\d{1,9}$/.test(opt.seed)) die('--seed must be a whole number, for example 8.');
const root = path.dirname(path.resolve(page)), out = path.resolve(opt.out), [w, h] = opt.size.split('x').map(Number);
if ((out + path.sep).startsWith(root + path.sep)) die('The output folder must not be inside the folder that holds index.html. Put both side by side, for example draft1/index.html and frames/.');
if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) die('ffmpeg was not found on the PATH.');
const job = await import(pathToFileURL(path.resolve(jobFile)));
if (typeof job.run !== 'function') die('job.mjs must export an async function called run.');

const found = [opt.browser, process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'].find(f => f && fs.existsSync(f));
if (!found) die('No Chromium-based browser found. Give one with --browser.');

const before = `<script>{let s=${opt.seed},now=0,id=0,q=new Map();const D=Date,t0=1767225600000,real=performance.now.bind(performance);
Math.random=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
window.requestAnimationFrame=f=>(q.set(++id,f),id);window.cancelAnimationFrame=i=>q.delete(i);
performance.now=()=>now;window.Date=class extends D{constructor(...a){a.length?super(...a):super(t0+now)}static now(){return t0+now}};
Object.defineProperty(window,'devicePixelRatio',{value:1,configurable:true});let told=0,live=0;
const shown=()=>[...document.querySelectorAll('canvas')].filter(c=>{const r=c.getBoundingClientRect(),s=getComputedStyle(c);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&c.width&&c.height});
const flat=(all,c)=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d',{willReadFrequently:true}),R=c.getBoundingClientRect(),k=c.width/R.width;x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);
 for(const e of[document.documentElement,document.body]){x.fillStyle=getComputedStyle(e).backgroundColor;x.fillRect(0,0,o.width,o.height)}
 for(const e of all){const r=e.getBoundingClientRect();x.globalAlpha=+getComputedStyle(e).opacity;x.drawImage(e,(r.left-R.left)*k,(r.top-R.top)*k,r.width*k,r.height*k)}return[c,new Uint8Array(x.getImageData(0,0,o.width,o.height).data.buffer),0]};
const read=()=>{const all=shown(),c=[...all].sort((a,b)=>b.width*b.height-a.width*a.height)[0];if(!c)throw Error('No visible canvas on the page');const r=raw(c);let clear=false;for(let i=3;i<r[1].length&&!clear;i+=4)clear=r[1][i]<255;
 if(!told){told=1;window.__cap.log('Picture size '+c.width+'x'+c.height+(all.length>1?'. '+all.length+' canvases are laid over each other in page order':'')+(clear?'. The canvas is see-through, so the page colour is put behind it':''))}return all.length>1||clear?flat(all,c):r};
const raw=c=>{const g=c.getContext('webgl2')||c.getContext('webgl');
 if(g){if(!live&&!g.getContextAttributes().preserveDrawingBuffer)throw Error('A WebGL picture is gone once the frame is over. Call cap.tick() or cap.tick(0) right before every still and film');const b=new Uint8Array(c.width*c.height*4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,b);return[c,b,1]}const x=c.getContext('2d');if(!x)throw Error('This canvas is neither WebGL nor 2D (WebGPU?). Record a film of it and use video.mjs');return[c,new Uint8Array(x.getImageData(0,0,c.width,c.height).data.buffer),0]};
const send=async(kind,name)=>{const[c,b,flip]=read(),r=await fetch('/__save?'+new URLSearchParams({kind,name,size:c.width+'x'+c.height,flip}),{method:'POST',body:b});if(!r.ok)throw Error(await r.text())};
window.__cap={vars:${JSON.stringify(Object.fromEntries(opt.vars.split(',').filter(Boolean).map(p => { const [k, ...v] = p.split('='); return [k, v.join('=')]; })))},async cost(n=60){this.tick(0);read();const a=real();for(let i=0;i<n;i++)this.tick(1/60);read();return +((real()-a)/n).toFixed(2)},tick(dt=1/30,n=1){for(let i=0;i<n;i++){now+=dt*1000;const l=[...q.values()];q.clear();if(!l.length)throw Error('Nothing is waiting for the next frame. Has the piece started?');for(const f of l)f(now)}live=1;setTimeout(()=>live=0)},pointer(kind,fx,fy){const X=fx*innerWidth,Y=fy*innerHeight,el=document.elementFromPoint(X,Y)||document.body,o={bubbles:true,cancelable:true,clientX:X,clientY:Y,pointerId:1,isPrimary:true,button:0,buttons:kind==='up'?0:1};el.dispatchEvent(new PointerEvent('pointer'+kind,o));el.dispatchEvent(new MouseEvent('mouse'+kind,o))},still:n=>send('still',n),film:n=>send('film',n),log:x=>fetch('/__log',{method:'POST',body:typeof x==='string'?x:JSON.stringify(x)})};
window.addEventListener('error',e=>window.__cap.log('Page error: '+e.message))}</script>`;
const after = `<script>window.addEventListener('load',async()=>{let ok=1;try{await(${job.run.toString()})(window.__cap)}catch(e){ok=0;await window.__cap.log('FAILED '+(e.stack||e))}await fetch('/__done?ok='+ok,{method:'POST'})})</script>`;
const TEXT = /\.(html?|m?js|css|json|glsl|frag|vert|wgsl|txt)$/i, texts = new Map([[path.resolve(page), fs.readFileSync(page, 'utf8')]]);
(function walk(dir, depth) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (depth < 6 && e.name !== 'node_modules' && !e.name.startsWith('.')) walk(p, depth + 1); }
    else if (e.isFile() && TEXT.test(e.name) && !texts.has(p) && p !== path.resolve(jobFile) && fs.statSync(p).size < 8e6) texts.set(p, fs.readFileSync(p, 'utf8'));
  }
})(root, 0);
for (const [a, b] of job.patches || []) { // the page itself first, then the files beside it
  const count = list => list.flatMap(([f, t]) => Array(t.split(a).length - 1).fill(f)), own = count([...texts].slice(0, 1)), where = own.length ? own : count([...texts]);
  if (where.length !== 1) die(`This patch text occurs ${where.length} times, it must occur once: ${a.slice(0, 80)}${where.length ? '\nFound in: ' + [...new Set(where)].map(f => path.relative(root, f)).join(', ') : ''}`);
  texts.set(where[0], texts.get(where[0]).replace(a, () => b));
}
let html = texts.get(path.resolve(page));
const at = html.search(/<script/i); html = (at < 0 ? before + html : html.slice(0, at) + before + html.slice(at)) + after;

fs.mkdirSync(out, { recursive: true });
for (const d of fs.readdirSync(os.tmpdir())) if (/^living-art-\w{6}$/.test(d)) { const p = path.join(os.tmpdir(), d); try { if (Date.now() - fs.statSync(p).mtimeMs > 36e5) fs.rmSync(p, { recursive: true, force: true }); } catch {} } // left by a run that was cut off
const TYPE = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', wasm: 'application/wasm' };
const films = {}, errors = [], profile = fs.mkdtempSync(path.join(os.tmpdir(), 'living-art-')); let browser, timer, opened = false, saved = 0;
const encoder = (size, flip, rest) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', size, '-r', opt.fps, '-i', '-', '-vf', `${flip === '1' ? 'vflip,' : ''}${rest.film ? 'crop=trunc(iw/2)*2:trunc(ih/2)*2' : 'format=rgb24'}`, ...rest.args], { stdio: ['pipe', 'inherit', 'inherit'] });
async function finish(code) {
  clearTimeout(timer);
  for (const f of Object.values(films)) { f.stdin.end(); await once(f, 'close'); }
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(browser.pid), '/T', '/F'], { stdio: 'ignore' }); else browser.kill();
  for (let i = 0; i < 50 && fs.existsSync(profile); i++) { await new Promise(r => setTimeout(r, 300)); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} } // the browser lets go of its files slowly
  if (fs.existsSync(profile)) console.error('The temporary browser folder is still locked. A later run will remove it: ' + profile);
  process.exit(code);
}
const server = http.createServer(async (q, r) => {
  try {
    const u = new URL(q.url, 'http://x');
    if (q.method === 'POST') {
      const parts = []; for await (const c of q) parts.push(c); const b = Buffer.concat(parts), p = u.searchParams;
      if (u.pathname === '/__log') console.log(b.toString());
      if (u.pathname === '/__save') {
        const name = p.get('name'), size = p.get('size'); saved++; if (!/^[\w-]+$/.test(name) || !/^\d+x\d+$/.test(size)) throw Error('Use only letters, digits, - and _ in names');
        if (p.get('kind') === 'film') {
          films[name] ??= encoder(size, p.get('flip'), { film: true, args: ['-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, name + '.mp4')] });
          if (!films[name].stdin.write(b)) await once(films[name].stdin, 'drain');
        } else { const e = encoder(size, p.get('flip'), { args: ['-frames:v', '1', path.join(out, name + '.png')] }); e.stdin.end(b); const [c] = await once(e, 'close'); if (c) throw Error('ffmpeg failed'); }
      }
      r.end('ok'); if (u.pathname === '/__done') { console.log(p.get('ok') === '1' ? 'Done: ' + out : 'Stopped with an error.'); await finish(p.get('ok') === '1' ? 0 : 1); }
      return;
    }
    const file = path.join(root, decodeURIComponent(u.pathname));
    if (u.pathname === '/__frame') { r.setHeader('content-type', 'text/html'); return r.end(`<!doctype html><style>html,body{margin:0;overflow:hidden}iframe{border:0;display:block;width:${w}px;height:${h}px}</style><iframe src="/"></iframe>`); }
    if (u.pathname === '/') { opened = true; r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(html); }
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TYPE[file.split('.').pop().toLowerCase()] || 'application/octet-stream'); r.end(texts.get(file) ?? fs.readFileSync(file));
  } catch (e) { r.statusCode = 500; r.end(e.message); }
});
server.on('error', e => die(e.code === 'EADDRINUSE' ? `Port ${opt.port} is in use. Choose another with --port.` : e.message));
server.listen(Number(opt.port), '127.0.0.1', () => {
  browser = spawn(found, ['--headless=new', '--no-first-run', '--disable-component-update', '--disable-background-networking', '--disable-sync', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `--user-data-dir=${profile}`, '--force-device-scale-factor=1', `--window-size=${w + 40},${h + 200}`, ...opt['browser-args'].split(' ').filter(Boolean), `http://127.0.0.1:${opt.port}/__frame`], { stdio: ['ignore', 'ignore', 'pipe'] });
  browser.stderr.on('data', b => { errors.push(String(b)); if (errors.length > 20) errors.shift(); });
  browser.on('error', e => die('The browser could not start: ' + e.message));
  browser.on('exit', c => setTimeout(() => { if (!opened) { console.error(`The browser closed (code ${c}) before opening the piece.\n` + errors.join('').trim().split('\n').slice(-4).join('\n')); finish(1); } }, 3000));
  const begun = Date.now(); setInterval(() => console.log(`... ${Math.round((Date.now() - begun) / 1000)} s, ${saved} picture(s) saved`), 20000).unref();
  timer = setTimeout(() => { console.error(`No result after ${opt.timeout} s. Shorten the run or raise --timeout.`); finish(1); }, Number(opt.timeout) * 1000);
});
