---
name: start-channel
description: Set up a new YouTube channel for the video pipeline, once per channel - choose the topic area, design the channel's character, choose the narration voice and record the look. Use when asked to start, set up or plan a new channel, or when channel/niche.md is missing or has no character or voice yet.
---

# Start a channel

There are two ways into this project:

1. **Start a channel** (this skill, once per channel): topic area, character, voice, look.
2. **Make the next video** (`/video-ideas`, then `/make-video`, repeated): reads what this skill recorded and never asks about the character or voice again.

Everything this skill decides is recorded in `channel/`. A step that is already recorded is skipped: read `channel/niche.md` first and say what is settled.

| Step | Recorded in |
|---|---|
| 1. Topic area | `channel/niche.md` |
| 2. Character | `pipeline/lib/character.mjs`, `channel/character/sheet.png`, "The character" in `channel/niche.md` |
| 3. Voice | "Voice" in `channel/niche.md` |
| 4. Look | "House style" in `channel/niche.md` |

## 1. Topic area

Follow `/find-niche` in full. It ends by writing `channel/niche.md`.

## 2. Character

The channel has one recurring character, drawn in code, identical in every scene of every video.

1. Ask who the character should be (age, the kind of person, anything to avoid) and whether there is a look they like. A reference is inspiration for the style only: never copy another channel's character.
2. Draw four rough candidates on one picture (`channel/character/options.html`, rendered with headless Chrome) and open the picture for them. Recommend one; they choose or mix features.
3. Build the master drawing in `pipeline/lib/character.mjs`: `character({ id, view, face, pose, x, y, scale })` with views (bust, front, side, back), faces and poses. Build arms from shoulder, elbow and wrist points so they are joined in every pose. A second character is a recoloured variant of the master (see `neighbourHer`), not a new drawing.
4. Render the sheet (`node channel/character/make-sheet.mjs`, then a headless Chrome screenshot of `sheet.html`), look at every cell yourself for detached or misplaced parts, then open `sheet.png` for them. Revise until they are happy.
5. Record a short description under "The character" in `channel/niche.md`.

## 3. Voice

1. Say what each choice costs before anything is generated. The local voice (`kokoro`) is free but slow (about half a minute a line) and flatter. ElevenLabs needs `ELEVENLABS_API_KEY` in `.env`; library voices need a paid plan; the price depends on the model, not the voice (Turbo and Flash models are half rate). Check the account's plan and allowance through the API and tell them how many videos a month it covers at about 13,000 characters per 15 minutes.
2. Make the same 20-second passage in each candidate (voice and model), save the samples in `channel/voice/` and open the folder. They choose by ear: you cannot hear.
3. Record under "Voice" in `channel/niche.md`: the provider, the voice id, the model, and whether test videos use the free voice. Decide this once here so a video is voiced once.
4. Never spend the paid allowance on a full script without their go-ahead.

## 4. Look

Record the house style in one paragraph in `channel/niche.md`: palette, outline weight, caption style, how the camera moves. The shared look lives in `pipeline/lib/kit.mjs`.

## When it is done

Say in two sentences what the channel is, show the character sheet, and offer the next step: finding the first video ideas.
