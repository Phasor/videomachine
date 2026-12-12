---
name: make-video
description: Phase 3 of the video pipeline. Produce a narrated, captioned, animated explainer MP4 from a chosen idea - sourced figures, script, voice, coded scenes, review and render. Use when asked to make, build, produce, revise or render a video in this repo.
---

# Make a video

Each video is a folder in `videos/<name>/`, a HyperFrames project (HTML rendered to video). Read `/hyperframes` before writing scenes; it holds the rendering rules. `videos/hundred-households/` is the worked example.

The steps are loosely coupled: each reads and writes plain files, so any one can be redone or swapped.

| Step | Reads | Writes |
|---|---|---|
| 1. Facts | the idea | `data.json` |
| 2. Script | `data.json` | `script.json` |
| 3. Voice | `script.json` | `narration.json`, `assets/voice/*.wav` |
| 4. Scenes | `data.json`, word timings | `scenes.mjs` |
| 5. Build | all of the above | `index.html`, `compositions/*.html` |
| 6. Review and render | the built files | `renders/*.mp4` |

## Interview first

Before starting a new video, ask the person with the question dialog (AskUserQuestion; in a client without it, ask in plain text and wait). One round, skipping anything the conversation, the idea file or `channel/niche.md` already answers. Skip the interview entirely for a revision of an existing video.

1. **Which idea?** Offer the ideas from the latest `channel/ideas/` file, the recommended one first, unless one was already named.
2. **How long?** A short test of 1 to 2 minutes, or the full 8 to 12 minutes.
3. **Voice and character are not asked.** They were settled when the channel was set up: read "Voice" and "The character" in `channel/niche.md` and use them. If either is missing, run `/start-channel` for that step first. Only ask whether this is a test (free voice) or a video to publish (the channel's voice) when the channel records both.
4. **Stop for approval, or run through?** Either stop at the storyline, the script and the first frames, or build to a rendered draft and review that.

Later stops, when the person chose to be asked: the three storylines (step 2), the script before it is voiced, and frames from each scene before the render. At each, put the recommendation first.

## 0. Start the folder

```bash
npx hyperframes init videos/<name> --skip-skills
```

## 1. Facts: `data.json`

Every figure the film shows or says, each with its source and date in `sources`. Open the source page; do not rely on a search snippet or memory. Arithmetic on sourced figures is allowed and labelled as illustrative on screen. Never present a derived number as a published statistic, and never combine two separate distributions into one figure. If the nearest published figure is not the exact one wanted, word the line to match what was published.

## 2. Script: `script.json`

```json
{ "voice": { "provider": "kokoro", "id": "bm_george" },
  "music": { "file": "assets/bgm/track.mp3", "volume": 0.14 },
  "lines": [ { "id": "l1", "text": "The average home costs {£273,000|two hundred and seventy-three thousand pounds}." } ] }
```

- One line per sentence or two, about 19 spoken words at most. Speech runs about 2.2 words a second; 150 words is roughly a minute.
- `{shown|spoken}`: captions show the first part, the voice says the second. Use it for every number, symbol and abbreviation.
- One idea worked through one concrete example. The last line is the one idea, in one sentence.

### Study the winners first

Before writing, pull the transcripts of two or three videos from the idea's evidence list and note how each opens, where it re-hooks and how it ends: `python pipeline/research/yt_transcript.py <video id> <video id> --out research/transcripts`. Take patterns only, never wording, and check that our treatment is not the same as a video already out there: if it is, change the route through the facts. Findings so far are in `research/transcripts/ANALYSIS.md`. Aim for about 160 spoken words a minute, the pace of the winners.

### Story and hook: write these before the lines

Load the `hook-writing`, `script-structure` and `youtube-scriptwriting` skills if they are installed (README, Setup) and follow them. Whether or not they are, every script meets these:

**The hook is the first 30 seconds and is written first, in at least three versions, and the person picks.**

- The first sentence delivers on the title: the viewer clicked for that, so the first three seconds say or show it. No greeting, no channel name, no "in this video", no logo sting.
- It opens a question the viewer has to stay to get answered, and the answer is held back until the body. State the stakes: why this matters to them.
- Front-load the most surprising sourced fact. Score each fact from `data.json` by how many viewers would not know it; the highest goes in the hook or is teased there.
- Three steps in under 30 seconds: a situation the viewer recognises (2 to 5 s); the unexpected fact or turn (3 to 8 s); why this video settles it (5 to 15 s).
- Voice, picture and on-screen text say the same thing. Write the hook as a table: what is said, what is drawn, the 3 to 5 words on screen. Text appears within 5 seconds.
- Concrete over vague: a number or a named thing, never "this changes everything".
- It must be true. The hook may not promise what the figures do not show; an older or worried audience is easy to mislead.

**The body keeps earning the next section.**

- Pick one structure and name it in `script.json` (`"structure"`): problem then answer; a list; a comparison; a single case followed through.
- A re-hook at least every 60 to 90 seconds: a new question, a "but", a tease of what the next section shows. Never more than 3 minutes without one.
- Set up, hold, pay off: raise a question a section before answering it.
- Order points second-best first, best second, the rest after.
- Written for the ear: short sentences, plain words, active voice. Say a hard idea twice, the second time simpler.
- The ending sums up in one line, then opens the next question the channel will answer. No "like and subscribe" before the end.

**Then check the draft:** cut any line that is a tangent; read the hook aloud against a clock; confirm every figure said is in `data.json`.
- Show the three storylines step from `/hyperframes` (`references/story.md`) to the person for a new film unless they asked for no stops.

## 3. Voice: `narration.json`

```bash
node pipeline/voice.mjs videos/<name>                      # provider from script.json
node pipeline/voice.mjs videos/<name> --only l3,l4         # redo some lines
node pipeline/voice.mjs videos/<name> --provider elevenlabs --voice <id>
```

Providers are files in `pipeline/voices/`: `kokoro` (free, local), `elevenlabs` (needs `ELEVENLABS_API_KEY`; not yet run here), `heygen` (needs a HyperFrames plan or `HEYGEN_API_KEY`), `files` (recordings in `videos/<name>/recordings/<line id>.wav`). A new provider is one file exporting `synth({ id, text, out, voice, dir, run })` that writes a wav; word timings are measured from the audio when the provider returns none.

Read the transcribed words printed for each line: a misread number shows up there. Fix the spoken half of the `{shown|spoken}` pair and redo that line.

## 4. Scenes: `scenes.mjs`

This is the creative step and is written fresh for each film. It exports:

```js
export const pauses = { l1: 0.7 };            // silence after a line, seconds
export default function scenes({ data, L, cue, TOTAL }) {
  // L("l2") = when a line starts; cue("l2", "£273") = when that shown word is spoken
  return [{ id: "s1", start: 0, dur: 7.3, html: sceneFile("s1", style, body, js) }, ...];
}
```

`pipeline/lib/kit.mjs` gives the shared look: the palette, `css(prefix)`, `ring()` for outlined text, and `sceneFile()` which wraps a scene and provides `tl`, `cam(cx, cy, scale)` and `wordsIn(selector, at)`.

House style (from the reference the channel follows): flat cartoon drawn in SVG, thick black outlines at a constant width (`vector-effect: non-scaling-stroke`), pastel fills, one yellow accent; a camera that pushes in and pulls back on one world; every reveal timed to the word that names it with `cue()`; one figure per frame.

Things that were learned the hard way:

- Styles from a class do not reach the copies made by `<use>`: put stroke attributes inline on a symbol's shapes.
- Put the camera on an SVG `<g>` with `svgOrigin: "0 0"` and `force3D: false`, so drawings stay sharp when zoomed.
- `paint-order` is not honoured on HTML text: outline it with `ring()`.
- Keep the bottom 170 px clear for captions.
- A scene's last frame should match the next scene's first (same object, place and size) so the cut reads as one move.

## 5. Build

```bash
node pipeline/build.mjs videos/<name>
```

Run it after any change to the script, figures, narration or scenes. Do not edit `index.html` or `compositions/*.html` by hand: they are regenerated.

## 5b. One command for the mechanical steps

```bash
node pipeline/make.mjs videos/<name>              # voice if the script changed, build, check, render, measure sound
node pipeline/make.mjs videos/<name> --no-render  # stop after the check
node pipeline/make.mjs videos/<name> --paid-voice # allow a paid voice to run: only with the owner's go-ahead`
```

It stops at the first failure and refuses to run a paid voice without the flag. It does not look at frames: still snapshot and look, as below.

## 6. Review, then render

From `videos/<name>/`:

```bash
npx hyperframes check                       # errors must be zero; weigh the warnings
npx hyperframes snapshot --at 2,9,24        # look at real frames before rendering
npx hyperframes preview                     # live preview in the browser
npx hyperframes render --output renders/<name>.mp4 --quality standard
```

Look at frames from every scene and at each cut before rendering; a passing check does not show how it looks. After rendering, measure the sound (`ffmpeg -i <file> -af loudnorm=print_format=summary -f null -`, aim for about -16 to -14 LUFS) and say that it was measured, not heard. VS Code's video preview plays no sound: open the MP4 in a normal player.

The person reviews the MP4 before anything is uploaded.
