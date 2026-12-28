# Getting repeatable frames from a live piece

Needed for the cause test (switching elements off) and useful for fair side-by-side versions. The goal: the same moment, rendered twice, is pixel-identical.

## Contents
1. Setup
2. Making time stand still
3. Switching elements off
4. Hidden state
5. Long runs
6. Tuning a simulation
7. Checks

## 1. Setup
`scripts/capture.mjs` does sections 1 and 2 for most single-page canvas or WebGL pieces. It serves the piece with patches applied in memory (to the page or to any script or shader file beside it), takes over the clock and randomness, saves stills and films, and closes its own browser. Begin with a job that has no patches and only takes stills; it needs no knowledge of the source. Add patches for the cause test afterwards. You write each job as a small file, outside the piece's folder:

```js
// job.mjs
export const patches = [
  ['uniform float T;', 'uniform float T, k_glow;'],
  ['color += glow;', 'color += k_glow * glow;'],
  ['gl.drawArrays(', 'gl.uniform1f(gl.getUniformLocation(program, "k_glow"), window.K?.glow ?? 1); gl.drawArrays('],
];
export async function run(cap) {          // runs in the page, so it sees the page's own variables
  window.K = { glow: 1 };
  cap.tick(1 / 30, 300);                  // ten seconds
  cap.tick(0); await cap.still('base');
  cap.tick(0); await cap.still('base_again');
  K.glow = 0; cap.tick(0); await cap.still('no_glow');
}
```

```bash
node scripts/capture.mjs piece/index.html job.mjs --out frames/ --size 1600x900
```

- Variables inside `<script type="module">` are private. Expose them with a patch, such as `window.sim = sim`.
- `dt` of 1/30 hides trouble in effects written per frame. Use 1/60 for a piece that will run on a normal screen, and compare 1/60 with 1/120 for one second of time.
- Films play at 30 frames a second unless you say `--fps`. To speed up a slow piece, call `cap.tick(1 / 60, 10)` before each film frame.
- As a rough guide, 7,200 steps of a 720p piece take one to three minutes. Run variants on different ports, two at a time.
- To test touch, use `cap.pointer('down', .5, .5)`, then `cap.tick()`, then `'move'` and `'up'`. Real phones also send `pointercancel` when the system takes over the finger; check that the piece lets go then.
- Long runs are slow because every step is drawn. If the piece has separate step and draw functions, patch the draw call so it can be skipped (`if (!window.SKIP) draw()`), and turn it on again before a still.
- The still has the canvas's own pixels. A canvas that CSS stretches will look right here and squashed on screen, so check the shape in a real window too.
- Set a page variable directly to jump in time (`T = 13`), if the piece has no memory.
- Pages that load files first must be waited for in `run`, for example `while (!window.ready) await new Promise(r => setTimeout(r, 50))`.
- In a container or as root, Chromium may refuse to start. Pass `--browser-args "--no-sandbox"` only there, and only for a piece you trust.
- A project that needs a build step (Vite, webpack, TypeScript): build it into a folder of your own and point the script at that `index.html`. Patch texts must then match the built code, so build without minifying.
- Animation driven by `setInterval`, CSS or SVG is not under its clock, and WebGPU canvases cannot be read. Record a film and use `video.mjs`.
- It does not control `<video>` textures, workers or sound. For those, build your own from the notes below.

If you build your own:
- Work on a copy, or serve the original through a small local server that patches the page text in memory. Write all output outside the piece's folder.
- A headless browser works for WebGL (`--headless=new`). Real speed must be judged separately, on a real screen.
- Capture with `gl.readPixels` right after drawing, or `canvas.toBlob` for 2D. Browser screenshots may catch a half-updated or colour-shifted frame.
- One capture run per process and port. Independent moments can run in parallel, but two or three GPU captures at once is usually the limit.

## 2. Making time stand still
Before the piece's own scripts run:

```js
let s = 7;                                   // fixed randomness
Math.random = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
window.requestAnimationFrame = () => 0;      // you drive the clock
```

Then call the piece's own step function with a fixed `dt` (1/30). If it only has a `requestAnimationFrame` loop, keep the callback and call it yourself with increasing timestamps. Replace `Date.now()` and `performance.now()` in the same way. Feed video textures from extracted frames, chosen by simulated time, not from a playing `<video>`.

Pieces with memory (fluid, trails, feedback) carry their past. Start each moment from a freshly loaded page and run it for several seconds before capturing.

## 3. Switching elements off
Give each suspect a multiplier that is 1 by default and 0 when off:

```glsl
uniform float k_glow;           // 1 = as published
color += k_glow * glow;
```

If every frame is drawn from scratch, run the simulation once to the chosen moment. Then, without advancing time, redraw once per switch: all on, all on again, glow off, grain off. This beats running a separate simulation per variant: it is faster and nothing else can drift.

**If the canvas keeps its old picture** (trails, a slow fade, `clearRect` never called), a redraw does not remove anything, and `tick(0)` may add to it. Then run the whole clip from the start for each variant: the same job with `--vars off=glow`, read as `cap.vars.off`, in separate output folders. Randomness and time are fixed, so the runs stay comparable.

The switch must be in the drawing stage. If the element feeds the simulation (it leaves a trail, pushes the fluid), turning it off at the last frame only shows its direct effect. Say so, or run the whole clip with it off.

If the patch looks for a piece of source text, make it fail loudly unless the text occurs exactly once.

## 4. Hidden state
If "all on" twice is not identical, something still moves when `dt = 0`. Usual suspects:
- smoothing written per frame instead of per second: `x += (target - x) * 0.1`
- chains or bodies re-solved on every draw
- ping-pong buffers swapped on every draw
- adaptive resolution

Save those values and restore them before each redraw. Per-frame smoothing is also a finding in itself: the piece behaves differently on a 120 Hz screen.

## 5. Long runs
Installations run for days, and tests usually last a minute. First let the piece run for 15 minutes or more and look: is it full, empty or standing still? Then set the clock, and every value that only grows (distance travelled, total amount added, frame count), to what it would be after 1 hour, 12 hours and 7 days. At each one, switch every element off and on again. If switching it off changes nothing, the element has died.

Check for each of these:
- **It gets slower.** Lists that only grow, or sums over them on every frame. Read the code for `push` without a matching removal, fill the list to its size after a day, and compare `cap.cost()` before and after.
- **The background changes colour.** A very faint fade (`rgba(..., .01)`) on an ordinary 8-bit canvas never finishes: rounding leaves a dirty or tinted residue. Compare an empty corner at the start and after some minutes. A stronger fade every few frames, or a float buffer, solves it.
- **The data runs out** or jumps when it starts again.
- **Something never moves.** A bright, still shape can burn into a screen that is always on.
- **An element dies.** The usual cause is `fract(sin(x) * 43758.5)` noise fed with a growing number: sand, rain or grain fades out after some hours. Wrap the number, or use an integer hash.
- Precision differs between graphics chips, so the hour at which it breaks is only true for the chip you tested. Test on the machine that will show the piece.
- A piece with memory cannot simply be jumped. Call its own step function many times without drawing; that often runs much faster than real time. Say how far you got.

## 6. Tuning a simulation
When you make a piece with memory (fluid, cloth, growth), most of the work is finding values that stay alive for an hour. Looking at stills is too slow for that.

1. **Choose three or four numbers that say whether it is alive**, for instance how much of the picture is covered, how much moves, how many events happened in the last minute. Log them every simulated minute, and only then look at pictures.
2. **Skip the drawing** while you measure, and draw only for a still.
3. **Try several random starts.** One good start proves nothing. Repeat the job with `--seed 8`, `--seed 9` and look at the worst.
4. Change one value at a time and write down what it did.
5. If it always ends full, empty or still, the rule is missing something that pulls back. A new value will not solve that.

```js
// hour.mjs: one hour of the piece, with numbers every minute and a few stills
export const patches = [['draw();', 'if (!window.SKIP) draw(); window.sim = sim;']];   // names from your own code
export async function run(cap) {
  for (let minute = 1; minute <= 60; minute++) {
    window.SKIP = true;
    cap.tick(1 / 60, 3599);
    window.SKIP = false;
    cap.tick(1 / 60);
    if ([1, 5, 15, 60].includes(minute)) await cap.still('m' + String(minute).padStart(2, '0'));
    cap.log(minute + ' min, covered ' + sim.covered().toFixed(2));
  }
}
```

```bash
node scripts/capture.mjs draft1/index.html hour.mjs --out frames_hour/ --seed 8 --timeout 1800
```

Run it in the background and go on working. If an hour takes too long, use a smaller picture or fewer cells for the search, and check the final values once at full size.

## 7. Checks
- All on, twice: 0% difference.
- All switches at 1: identical to the untouched piece.
- Hash the original files before and after, to show that the review changed nothing.
- Stop only the servers and browsers you started.
