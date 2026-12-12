---
name: video-ideas
description: Phase 2 of the video pipeline. Within the channel's chosen niche, research what is getting views on YouTube right now and turn it into ranked, sourced ideas for specific videos. Use when asked for video ideas, topics, what to make next, or to research YouTube trends in the niche.
---

# Video ideas

Input: `channel/niche.md` (from `/find-niche`; if it is missing, ask for the niche or run that skill first).
Output: `channel/ideas/<date>.md`, five ideas, best first. Phase 3 (`/make-video`) builds one.

## 0. Interview first

Before pulling data, ask the person with the question dialog (AskUserQuestion; in a client without it, ask in plain text and wait). One round, skipping anything already answered in the conversation:

1. **Do you already have a topic or angle you want checked, or should the research lead?** A topic they bring becomes one of the five and is judged on the same evidence.
2. **Timely or evergreen?** A video tied to this week's news, one that stays relevant for a year, or a mix.
3. **How long should the video be?** Around 1 to 2 minutes (a test), 8 to 12 minutes (standard), or longer.
4. **Anything to avoid this time?** A subject just covered, a sensitive angle, a competitor they do not want to echo.

After the ideas are written, ask one more question: which of the five to make, with your recommendation as the first option.

## 1. Pull the data

Needs `yt-dlp` (`python -m pip install -U yt-dlp`). No API key.

```bash
python pipeline/research/yt_research.py "<query 1>" "<query 2>" "<query 3>" --days 30 --per-query 15 --out research/<date>-ideas.md
```

- Use 3 to 6 queries: the niche's seed queries, the questions viewers type, and one or two news hooks from a web search of the niche's last two weeks.
- It takes one to two seconds a video. `--days 14` for fast-moving news, `--days 90` for evergreen topics.

## 2. Read it

- **Views per day** shows demand now. Large channels dominate it.
- **Outlier** (views divided by the channel's subscribers) above 1 means the idea outran the channel. A small channel with an outlier of 5 or more is the strongest sign that the topic and title carry the video. Prefer these.

Open the top five outliers and note for each: the title's pattern, the promise in the description's first line, the length, the thumbnail's one idea. Take the pattern; never copy a title or a video.

Check `channel/ideas/` and `videos/` so an idea is not repeated.

## 3. Write the ideas

For each of five:

- a working title in a pattern that is winning, with a real number where possible;
- the one question it answers and the one concrete example it works through;
- the evidence: which videos support it, with views per day and outlier;
- the facts it needs and where they come from (official statistics first). Drop an idea whose core numbers cannot be sourced;
- how it would be drawn: the two or three objects or diagrams that carry it;
- a risk line: will it be stale in a week; is it advice (finance, health, legal) that needs careful wording.

Say which one to make and why, in one line. The person chooses.

## Limits to state

Search results are a sample, not all of YouTube. Views per day favours very new videos: treat anything under two days old as unproven.
