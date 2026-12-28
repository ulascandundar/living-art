# living-art

**A second pair of eyes for moving visual art.** Show it your piece, live or as a recording, and ask "it feels like a screensaver, what is wrong?" It tells you which element does not belong, what moves without a reason and whether time really does anything in the piece. It points at marked frames and measurements, and names one thing to fix first. If the piece works, it says so.

It is a *skill*: a folder of instructions and small tools that an AI coding agent reads. It works with Claude Code, Codex, OpenCode and others. It can also help you find an idea for a new piece, and answer questions about what people like, notice or remember.

## Install
**The easy way:** download this repository (green *Code* button, *Download ZIP*), unzip it, and tell your agent:

> Install the living-art folder from my Downloads as a skill for all my projects.

**By hand:** copy the whole `living-art` folder, not only `SKILL.md`, into the folder your agent reads:

| Agent | For all your projects | For one project |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| OpenCode | `~/.agents/skills/` or `~/.config/opencode/skills/` | `.agents/skills/` or `.opencode/skills/` |
| GitHub Copilot | `~/.agents/skills/` or `~/.copilot/skills/` | `.agents/skills/` or `.github/skills/` |
| Gemini CLI, Antigravity | `~/.agents/skills/` | `.agents/skills/` |

`~` is your home folder. OpenCode also reads the Claude Code folders, so install it in one place only, or it may be listed twice. Folders were taken from each tool's documentation in December 2026.

The advice works on its own. The measuring tools also need [Node.js](https://nodejs.org) 18 or newer and [ffmpeg](https://ffmpeg.org), and for web pieces Chrome, Edge or Chromium.

## Use
Ask in your own words, in any language:
- "This piece feels cheap and I can't tell why. Here is the file."
- "I only have this recording. Does it loop too obviously?"
- "Will anyone notice a change that takes ten minutes?"
- "I want to make something about rust for an entrance hall. I need an idea that isn't the usual one."
- "It is well made, but ordinary. What would make it mine?"

To call it by name, type `/living-art` in Claude Code or Antigravity, `$living-art` in Codex or `@living-art` in OpenCode.

## What is inside
- **Three tests**: one material, cause, reversal
- **First fixes** for the usual findings, and a short guide to making new pieces
- **A way to find ideas** that are not everybody's. Separate AI agents asked for something new keep proposing the same thing, so the guide starts from a real detail of yours, lets real chance break habits, and then looks for a strong picture to carry the idea
- **Six small tools**
  - `capture.mjs` takes repeatable stills and films from a canvas or WebGL page without changing its files
  - `video.mjs` works from a recording alone: does the change undo itself, does it loop, do flashes run on a clock
  - `ablate.mjs` measures how much of the picture each element really changes
  - `sheet.mjs` puts stills side by side, tests them in tiny grey, and draws numbered boxes on what was found
  - `blind.mjs` makes shuffled forward and backward clips, so someone can guess which way time runs
  - `draw.mjs` draws random starting points, because an AI cannot pick at random
- **An evidence table**: what research supports, how strongly, whether the source was read or only its abstract, and which popular art advice does not hold up

## Know the limits
The tests turn art theory into practice and have not been validated in studies. Hardly any research tests living generative art directly. The flash warning is a rough check, not a safety certificate. The idea guide was tried only with AI agents and AI judges, in small numbers. It works best when you bring something of your own. The artist has the last word.

The skill follows the open [Agent Skills](https://agentskills.io/specification) format, so other tools that support it should work too. So far it has been run only in Claude Code.

Corrections are welcome, especially to the evidence table. Please include a source.

## Türkçe
**Hareketli görsel sanat için ikinci bir göz.** Eserini ya da kaydını göster, "ekran koruyucuya benziyor, sorun ne?" diye sor. Hangi öğenin eğreti durduğunu, neyin nedensiz hareket ettiğini ve zamanın eserde bir iş yapıp yapmadığını işaretli karelerle ve ölçümlerle gösterir, önce neyi düzelteceğini söyler. Eser iyi çalışıyorsa onu da söyler. Yeni bir eser için herkesin aklına gelmeyecek bir fikir ararken de yardım eder, en iyi sonucu kendi gördüğün gerçek bir ayrıntıyı verirsen alırsın.

Kurmak için yeşil *Code* düğmesinden *Download ZIP* ile indir, aç ve yapay zekâ aracına şunu yaz: "İndirilenler'deki living-art klasörünü bütün projelerim için skill olarak kur." Elle kurmak istersen klasörün tamamını Claude Code için `~/.claude/skills/`, Codex, OpenCode, Copilot, Gemini CLI ve Antigravity için `~/.agents/skills/` içine kopyala. Skill İngilizce yazılı ama Türkçe sorulara da cevap verir. Ölçüm araçları Node.js ve ffmpeg ister, öğütler onlar olmadan da çalışır.

## License
MIT
