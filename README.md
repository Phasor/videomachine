# videomachine

A pipeline for researching and producing fact-based animated explainer videos for YouTube, driven from Claude Code. Videos are drawn in HTML, CSS and JavaScript and rendered to MP4 with [HyperFrames](https://hyperframes.heygen.com); nothing is generated as an image.

## Start here

Open this folder in Claude Code and type anything, for example "hello" or "what do I do?". Claude looks at where the project is, tells you in plain words, and asks what you want to do next. You never need to type a command; the skills below are what it runs for you.

## The three phases

| Phase | Skill | What it does | Writes |
|---|---|---|---|
| 1. Niche | `/find-niche` | Compares candidate niches on demand, openness to small channels, ad value and fit | `channel/niche.md` |
| 2. Ideas | `/video-ideas` | Finds what is getting views in the niche now and ranks five sourced video ideas | `channel/ideas/<date>.md` |
| 3. Production | `/make-video` | Facts, script, voice, coded scenes, review, render | `videos/<name>/renders/*.mp4` |

Each phase reads the previous phase's file, so they can be run and redone independently. A person reviews every video before upload.

## Layout

```
.claude/skills/     the three skills above
pipeline/
  research/yt_research.py   YouTube search stats (yt-dlp, no API key)
  research/yt_channel.py    profile of one channel taken as inspiration
  voice.mjs                 narration step; providers in pipeline/voices/
  build.mjs                 builds a video's HyperFrames files
  make.mjs                  one command: voice if needed, build, check, render, measure sound
  lib/                      timing (word-level cues) and the shared look
videos/<name>/      one folder per video: data.json, script.json, scenes.mjs, assets
research/           research reports
channel/            the chosen niche and idea lists (created by phases 1 and 2)
```

## Setup

- Node.js 22+, FFmpeg, Chrome, Python 3.
- `python -m pip install -U yt-dlp kokoro-onnx soundfile`
- Script-writing skills used by `make-video` (third-party, MIT): `npx skills add thecraighewitt/skills --skill hook-writing --skill script-structure -g` and `npx skills add cdeistopened/skill-stack --skill youtube-scriptwriting -g`
- Keys go in `.env` (never committed): `YOUTUBE_API_KEY` for larger research samples, `ELEVENLABS_API_KEY` for the ElevenLabs voice
- `npx hyperframes skills update` (HyperFrames skills for the coding agent), then `npx hyperframes doctor`.
- `npx hyperframes models install parakeet` (local transcription, used for caption timing).

## Rebuilding the example

```bash
node pipeline/voice.mjs videos/hundred-households      # narration (free local voice by default)
node pipeline/build.mjs videos/hundred-households      # generate the HTML
cd videos/hundred-households
npx hyperframes check
npx hyperframes render --output renders/hundred-households.mp4 --quality standard
```

## Voice providers

The build only reads `narration.json`, so the voice is swappable: `kokoro` (free, local), `elevenlabs`, `heygen`, or `files` for your own recordings. Set it in a video's `script.json` or pass `--provider`. Adding one is a single file in `pipeline/voices/`.

## What is and is not automated

Research, sourcing, scripting, narration, captions, timing, building and rendering run from commands. The scenes for each video (`scenes.mjs`) are written per film by the agent, because each topic needs its own drawings; the shared look and scaffolding are in `pipeline/lib`. Uploading is manual.

## Music

There are two ways in: `/start-channel` once per channel (topic area through `/find-niche`, then the character and the voice), and `/video-ideas` then `/make-video` for each video.

Narration recordings (`assets/voice/`), voice samples, rendered videos, check output and raw research data are not committed: they are regenerated (run `pipeline/voice.mjs` after cloning to recreate a video's narration).

Music tracks are not committed (`assets/bgm/` is ignored) because catalog music is licensed to the account that fetched it. Put a track at the path named in a video's `script.json` (`music.file`) and re-run `pipeline/voice.mjs`; with no file there the video builds without music.
