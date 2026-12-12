---
name: publish-video
description: Prepare a finished video for YouTube - research how winning videos on the topic are listed, then write title options, the description with chapters, tags and hashtags, and draw thumbnail options. Use when asked to publish, upload, list, title, tag, describe or make a thumbnail for a video, or to optimise a video for views.
---

# Publish a video

Input: a rendered video in `videos/<name>/renders/` with its `script.json`, `data.json` and `narration.json`.
Output: `videos/<name>/publish.md` (titles, description, tags, settings) and `videos/<name>/thumbnails/*.jpg`.
Nothing is uploaded by you. The person chooses the title and thumbnail and uploads it.

What earns the view, in order: the thumbnail and title (the click), then the first 30 seconds (the stay). Tags and description formulas barely matter; say so rather than pretend otherwise.

## 1. Evidence: how winners on this topic are listed

```bash
python pipeline/research/yt_listing.py research/<topic files>.json --match "<words the titles share>" \
  --suggest "<phrase a viewer types>" "<another>" --out research/<date>-listing-<topic>.md
```

- It reuses the `.json` files from `yt_research.py`, so it costs almost no quota (1 unit per 50 videos). If none cover the topic, run `yt_research.py` first with `--days 90`.
- It compares small-channel winners with the rest on titles (length, numbers, brackets, years), tags, descriptions and hashtags, lists the top winners' titles and description openings, and asks YouTube's search box what it autocompletes.
- Read it for what separates winners from the rest. Where nothing separates them (often tags and descriptions), say that. A shared pattern is not proof of cause.
- Nobody outside YouTube has search volumes; autocomplete shows phrasing only.

## 2. Titles

Follow `/title-craft` for the craft. Rules for this channel:

- 50 to 70 characters, the hook inside the first 50 (the phone cut-off). Show each option's phone preview.
- A real number from `data.json` where possible.
- True to the video: the title's figure and claim must be exactly what the film says. If the film corrects a common term (average against middle), the title must not promise the corrected one.
- Offer three: the one the evidence favours, the one only this video can use, and the search version. Recommend one, with the thumbnail it pairs with.
- Take patterns from winners; never copy a title.

## 3. Thumbnails

Drawn in code with the channel's character, so they match the videos.

```bash
node pipeline/thumbnail.mjs videos/<name>     # reads videos/<name>/thumbnail.mjs
```

`thumbnail.mjs` exports a function returning SVG content for a 1280x720 canvas per option (see `videos/pension-neighbours/thumbnail.mjs`). The tool writes each as a JPEG at YouTube's size (1280x720, under 2 MB) and `sheet.jpg`, which shows every option at full size and at phone-feed size (168x94) on light and dark.

Follow `/thumbnail-design`. Rules:

- Three elements at most, five words at most, one big face with a clear emotion.
- The thumbnail adds to the title; it does not repeat it. Pair them deliberately.
- Saturated, high-contrast backgrounds: the videos' pale background disappears in the feed.
- Keep the bottom-right corner clear (the video's length is printed there).
- Every number and claim on it is from `data.json` and worded as accurately as in the film ("no private pension", not "no pension").
- Look at `sheet.jpg` yourself at feed size before showing it: clipped text and unreadable words show up there. Then open it for the person and let them choose.

## 4. Description, chapters, tags

Follow `/description-seo`. Rules:

- The first two sentences (about 150 characters) carry the main figure and the phrase people search; they show under the title in search.
- Chapters from the scene start times printed by `pipeline/build.mjs`: first at 0:00, at least three, each at least 10 seconds, named for what the viewer gets.
- Sources with dates, taken from `data.json`, and the same caveats the film states (for money, health or legal topics: general information, not advice).
- Three hashtags at most. Tags: one line of the typed phrases and variants, under 500 characters; do not spend time here.
- Never copy another video's description.

## 5. Write `publish.md`

Sections: what the evidence says; title options with the recommendation; thumbnails; the description ready to paste; tags; settings to choose in YouTube Studio (category, made for kids, the altered-content question, end screen, a pinned comment); checks before publishing. See `videos/pension-neighbours/publish.md`.

Show the thumbnail sheet and the three titles to the person with your recommendation first. They choose; they upload.

## 6. Write `publish.json` and the upload sheet

Put the final fields in `videos/<name>/publish.json` (format at the top of `pipeline/upload-sheet.mjs`; example in `videos/pension-neighbours/`): title, alternatives, `titleConfirmed` (true only once the person has chosen), thumbnail path, description with `{chapters}` where the chapter list goes, chapters as script line ids with a name each, tags, category, pinned comment.

```bash
node pipeline/upload-sheet.mjs videos/<name>
```

It writes `renders/<name>-youtube-upload.txt` beside the MP4: every field of YouTube's upload form in the form's order, ready to copy. Chapter times are computed from the narration, so never type them by hand. It checks YouTube's limits (title 100 characters, description 5,000, tags 500, chapter rules, thumbnail 2 MB) and lists anything to fix at the top. `pipeline/make.mjs` rewrites the sheet after every render, so prepare `publish.json` before the final render where possible. Open the sheet for the person when the video is ready.

## After it is published

A title and thumbnail can be changed later. If the click-through rate in YouTube Studio is weak after a few days, swap in the second-choice pair; YouTube Studio also has a built-in test that compares up to three thumbnails or titles.
