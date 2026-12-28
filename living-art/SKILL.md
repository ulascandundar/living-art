---
name: living-art
description: Make, critique and test moving visual art - generative art, shaders, TouchDesigner, Processing, p5.js, WebGL or canvas pieces, fluid and particle simulations, data-driven or AI-made animation, projections, LED walls, live or recorded. Use it when someone starts, reviews or compares a visual piece made to be looked at rather than used, wants an original idea for one, says it feels like a screensaver, AI slop, stuck-on, lifeless, repetitive or ordinary, or asks what people find beautiful, how fast it should move, whether viewers will notice a slow change, whether it loops, or how to word an AI art label, in any language. Gives a way to find ideas, three tests (one material, cause, reversal), measuring scripts, and an evidence table that separates research from popular art advice. Not for websites, app interfaces, debugging app code, animated backgrounds or loaders, charts, logos, brand graphics, explainer or character animation, or still images, apart from AI label wording.
license: MIT
compatibility: Scripts need Node.js 18+ and ffmpeg/ffprobe on the PATH. Measuring a web piece also needs a Chromium-based browser. The text guidance works without any of them.
---

# Living art

Moving pieces fail in ways that are hard to name. People say "it looks like a screensaver" and the usual response is to add something: a motif, a glow, a story. That tends to make it worse, because the problem is usually an element that does not belong to the piece's material, a motion with no cause, or time that goes nowhere. This skill checks for those three things, with frames and numbers to point at. Finding none of them is a real result: say the piece works, and what to protect.

Two honest limits to carry into every answer:
- The three tests turn art theory into something you can do. They are not validated instruments. The artist's eye outranks them.
- Almost no research tests living generative art directly. Findings from paintings, clips and textures are borrowed, so say so.

Paths such as `scripts/ablate.mjs` are relative to this skill's own folder, not to the project being reviewed. Run the scripts by their full path and give full paths for inputs and outputs.

## Which path

- **Reviewing something that exists**: do not open its source yet. Look at it running first, then run the three tests below. If there is only a recording, or a project you cannot run, read "If you cannot change the piece" first.
- **Starting or changing a piece**: read "Making" below, then test the drafts.
- **Looking for an idea, or a piece that is well made but ordinary**: read `references/ideas.md`.
- **A question about what people like, notice or feel**: read `references/evidence.md` first and answer from it. Do not quote studies from memory; the popular version is often wrong, and the file says which ones.

## The three tests

**Safety first.** Nothing large may flash more than three times a second, because it can trigger seizures. If the piece strobes or flickers, report that before everything else. `scripts/video.mjs` gives a rough warning from a recording; it is not a safety certificate.

Look before reading the code: once you know why something is there, you stop seeing that it looks wrong. Take a plain screenshot, write down your first impressions, and only then open the source. You do need the source afterwards if there is one, because the cause test cannot be done by eye.

Cover the piece's range, not one flattering frame. Pick three or four different states (quiet and busy, start and several minutes in). A live piece is judged by its weakest minute.

If it answers touch, a hand or a sensor, that is one of its states. Capture before, during, just after and a few minutes after the touch: does the answer come at once, does it leave a trace, does it stop when the hand is gone?

For a piece that runs for hours, also look at 15 minutes, 1 hour, 12 hours and 7 days, as far as you can reach. Things go wrong slowly: it fills up or stops, gets slower, changes colour, or loses an element. `references/harness.md` section 5 says how.

### 1. One material
Freeze a frame. For everything visible ask: *did the material do this, or was it placed on top?*

Typical failures:
- thin, crisp or glossy details on something soft (outlines, sparkles, wires)
- a layer rendered in a different manner, such as photographic fog over flat drawn shapes
- texture or grain fixed to the screen while the material moves underneath
- a mark inherited from a source image or texture that never moves
- a shape that accidentally reads as a face, animal or object. Once seen it cannot be unseen, so check several moments and look at thumbnails too

### 2. Cause
For each colour, glint, swirl and event, name its cause *inside the piece's world*: wind, light, touch, another element. Trace it in the code.

- "It is driven by `sin(time)`", "every 20 seconds" or "random" is not a cause. It is a clock.
- A cause that stops applying is a failure too, like leaves that keep swaying after the wind drops.
- If the piece claims to be driven by data, swap in clearly different data (turned upside down, or flat) and compare the two runs. If nobody could tell, the data is decoration.

No cause does not mean delete. Some uncaused elements are simply beautiful. Report it as a choice for the artist.

**Measure before recommending a fix.** Switch off one element at a time on the same frozen frame and compare. An element that looks damning in code can turn out to change almost nothing on screen, and then it is not worth anyone's time. `references/harness.md` explains how to get repeatable frames, and `scripts/capture.mjs` does it for most canvas and WebGL pages. Then:

```bash
node scripts/ablate.mjs base.png base_again.png no_glow.png no_grain.png --maps maps/
```

`base_again.png` is the same frame rendered twice. If it is not identical to `base.png`, the harness is leaking state and every other number is noise. Fix that first.

The numbers measure area, not importance. A small, bright, sharp sparkle can cover 0.05% of the frame and still be the first thing everyone sees. Read the `peak` column and trust your eye for those; use the area to rule out things nobody can see.

### 3. Reversal
Play it backwards. If nobody can tell, time passes in the piece but does nothing.

```bash
node scripts/blind.mjs make out/ opening.mp4 middle.mp4 busy.mp4 late.mp4
node scripts/blind.mjs score out/ "1=f,2=r,3=f,4=r"
node scripts/blind.mjs pair out/ opening.mp4
```

`make` builds shuffled contact sheets, some reversed, and keeps the key apart. Give the sheets to someone who does not know the answer: a person, a fresh subagent, or a new session, told to open only the sheets. Do not judge them yourself if you have seen the clips; say the test is still open instead. Ask for direction, confidence and the cue. The cues are worth more than the score.

- Use clips that do not overlap or share a starting state. A judge who recognises the same layout in two clips can work out the direction by matching them, which says nothing about the piece.
- An AI judge looks at still frames. It is a cheap first pass, not evidence about human viewers. Offer the artist the `pair` film so they can try it themselves.
- **Check symmetric time without a judge.** Anything driven by a plain `sin` or `cos` undoes itself. Render two moments at equal distances from its turning point, with the unrelated elements off, and compare them with `ablate.mjs`. No difference means the change is undone completely. This is the strongest evidence of the three, and it works when you are alone:

  ```bash
  node scripts/ablate.mjs before_turn.png after_turn.png
  ```
- If the code only ever adds (growth, wear, deposit), time has a direction and no judge is needed. Show an early and a late frame, and check that the difference can be seen and not only measured.

Reversible is not always wrong. Gentle drifting may be fine both ways. It is a real flaw when the piece is *about* change: growing, eroding, melting, remembering.

### If you cannot change the piece
Often there is only a video, or a project in TouchDesigner, Unity, Blender or Processing that you cannot run.
- From a video, start with:

  ```bash
  node scripts/video.mjs recording.mp4 --out measured/
  ```

  It finds out whether the picture returns the way it came (undone) or starts again (looped), finds small flashes that run on a fixed clock, and saves stills at the telling moments. No sign only means no sign within this recording.
- Compare any two moments with `ablate.mjs`, after taking stills with `ffmpeg -ss 12 -i recording.mp4 -frames:v 1 a.png`. Its "same frame twice" check needs two real renders, so with a recording give it two neighbouring frames instead: the result is the normal movement plus compression, and only larger differences count. It will print a warning; that is expected here.
- A recording may loop on purpose. Ask whether the return belongs to the piece or only to the film.
- What cannot be measured is how much each element contributes, because nothing was switched off. Say so, and ask the artist what drives the things that seem uncaused.
- From a project you cannot run: `ablate.mjs` and `blind.mjs` accept frames and clips from any tool. Ask the artist to export the same frame twice, then once per element with that element off.

## From finding to fix

These come from practice and theory, not from studies. In a review offer one, not all, and prefer removing to adding. In your own early drafts, change as much as you need.

| Finding | Try first |
|---|---|
| Something looks placed on top | Remove it and look again. If it is missed, let the material make it: same rendering, same softness, same light |
| A sparkle, pulse or event runs on a clock | Fire it when something inside the piece crosses a limit: a gust, a collision, a fresh surface |
| Change undoes itself | Add to a stored total that never goes down, and let that total alter the shape, not only the brightness |
| Every minute looks the same | Give it states that differ in light, density or speed, moved by one slow cause. Do not add objects |
| The data makes no visible difference | Drive one large, visible thing with it instead of many small ones |
| It reads as an animal or a face by accident | Change the outline or the light-dark pattern, then check thumbnails again |
| The surface goes soft on a big screen | Add detail at the size of one or two real pixels, moving with the material |
| An element does almost nothing | Delete it |
| It fills up, dies out or stops | Limit the supply, or let something remove what was added. Decide with the artist whether an ending is wanted |

## Reporting

Artists act on what they can see, so lead with marked frames, not tables.

1. One or two frames per work with numbered boxes on the findings: `node scripts/sheet.mjs mark out.png still.png 100,60,80,80 900,300,300,200`. Show a change over time as two or three stills side by side.
2. A short list, worst first: what it is, where it is, which test it failed, how sure you are. Five items at most, and none if nothing failed. Do not add small things to fill the list.
3. What passed and should be protected. Fixes often destroy the part that worked.
4. One recommended first step, tried on a copy when possible, with its price. If everything passed, the step is "leave it alone".
5. What was not checked (real phone, sound, live speed, human viewers).

Separate measured facts ("changes 4% of the frame") from your judgement ("reads as stuck on"). Do not change the piece during a review; work on copies and keep outputs outside its folder.

## Making

A rough order from practice. Where research stands behind an item, `references/evidence.md` has the source and how strong it is; items 2, 9 and 11 are craft, and item 1 is a mixture.

1. **Find an idea worth building.** Read `references/ideas.md` and go through it before any code. In short: get one real detail from the artist or from a source outside art, write the first dozen ideas down and treat them as everyone's, let `scripts/draw.mjs` decide by real chance which habits to break, strip the props and find a material in which the idea really happens, choose one that both stops a stranger and fits no other subject, then let small sketches change the plan.

   The clever idea is as crowded as the cliché. In a trial, six AI agents that could not see each other were asked for new ideas about waiting, and all six proposed a field of hairs leaning towards an empty edge. If the artist already has an idea, do not replace it: use the same checks to sharpen it.
2. **Put the meaning in the material's behaviour.** Changing how the material acts usually beats adding a symbol, caption or story on top of it.
3. **Aim for hard-but-effortless.** One theory, from dance: ease impresses when the viewer can sense that the thing is difficult. Let the difficulty show in the material (resistance, weight, slow uptake), not in the software.
4. **Match speed to complexity.** Slowing down helped rich motion and hurt simple motion in short clips. If a calm scene is dull, add small varied movement before adding speed.
5. **Give very slow change a yardstick.** People miss gradual change even when looking for it. Keep an unchanged area for comparison, a visible edge between old and new, or a time-lapse beside the piece.
6. **Let things emerge.** A figure that is sensed, then recognised, may hold interest longer than one that pops in. Leave something unresolved.
7. **Keep one level of realism.** A realistic part on a stylised body explains eeriness better than the popular "nearly real is creepy", in animals as well as people.
8. **Answer touch at once.** A small response in the next frame, the large event afterwards.
9. **Check light and dark first.** `node scripts/sheet.mjs sheet out.png a.png b.png c.png` puts stills next to each other, with each shrunk to 64 pixels in grey below. If the subject disappears, fix values before colour or detail. Look also at the whole: where does the eye land, is there a quiet area, does it read by accident as a map, a horizon or a figure?
10. **Compare versions blind.** Hide which is new, randomise sides, repeat. Seven votes of ten prove nothing; nine of ten do. Then look at the winner alone.
11. **Freeze every version** the artist approves, with a note on what must never change.

Three choices are easy to forget:
- **The opening.** Decide what the first second shows. A blank or half-formed start is what many people will see. Compare several starting states or random seeds, and keep a good one if chance makes some of them weak.
- **The passer-by.** In museums people gave a work about 20 seconds. Something should visibly happen within that time, and something else should reward the person who stays or returns.
- **The ending.** Know what the piece looks like after an hour. If it fills up, empties or repeats, plan that. `references/harness.md` section 6 has a ready job for running an hour and for tuning a simulation.

### Before you hand it over
For anything that stays on for hours (`references/harness.md` section 5 has the details):
- every growing value has a limit, and no list grows for ever
- the frame cost is the same at the start and after a long run
- the speed is the same at 30, 60 and 120 frames a second
- it survives a changed window size, a hidden tab and a lost graphics context
- the pointer is hidden, the screen is kept awake, and nothing bright stands still for days
- nothing large flashes more than three times a second
- say plainly which of these you did not check

For wall text, credit the human decisions concretely: what the model did, what it was trained on, what is computed live, what the artist chose and threw away. In studies an AI label lowered perceived meaning most, and naming the human part seems to help.

## Working with the artist

- Write down what they reject and why, in their words. A few rejections define the taste better than a brief.
- When they say "boring" or "slop", run the tests before suggesting an addition. They may also simply be wrong, or be repeating someone else.
- Show old and new side by side under identical conditions.
