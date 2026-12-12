---
name: find-niche
description: Phase 1 of the video pipeline. Compare candidate YouTube niches on demand, competition, ad value and how well they suit animated fact-based explainers, and record the chosen niche. Use when asked to find, choose, compare or validate a YouTube niche or channel direction.
---

# Find a niche

Output: `channel/niche.md`, the one niche the channel commits to, with the evidence. Phase 2 (`/video-ideas`) reads it.

## 0. Interview first

Before any research, ask the person with the question dialog (AskUserQuestion; in a client without it, ask in plain text and wait). Ask everything in one go, and skip any question the conversation or `channel/niche.md` already answers:

1. **Do you have a niche in mind, or do you want suggestions?** If they have one, treat it as the first candidate and still compare it against two or three alternatives.
2. **Is there a YouTube channel you like and want to take as inspiration?** Options: "Yes, I'll paste a link" (they put the link to the channel, or to any one of its videos, in the Other box) and "No". Say in the question where to paste it. More than one link is fine.
3. **Which subjects do you know well enough to tell when a script is wrong?** Offer broad areas as options (money and property, business and careers, technology, science and history, health); they can type their own.
4. **Is anything off limits?** For example topics that read as financial, health or legal advice, politics, or news that needs daily turnaround.
5. **How often do you want to publish, and how much time can you give to reviewing each video?** This rules out fast news niches for someone publishing weekly.

Ask again once there is data, when the answer would change the recommendation: for example "these two niches both look open to small channels; which would you rather make thirty videos about?" Do not ask what the data can answer.

## 0b. The inspiration channel, when they gave one

```bash
python pipeline/research/yt_channel.py "<channel or video link>" --videos 30 --out research/channel-<name>.md
```

It takes about a minute. It reports the channel's size, how often it uploads, typical length and views, and its hits and misses measured against its own median. From that, write down:

- what the channel is about, in one line, and who it is for;
- the format: length, narrated or presented, animated or filmed (watch or snapshot one video if the description does not say);
- which topics and title patterns are its hits (2x its median or more) and which fell flat;
- whether it is still growing: recent videos against older ones.

Its niche becomes the first candidate, and its hits become seed queries for step 2. It is inspiration for the niche, the format and the kind of title that works; never copy its titles, scripts, artwork, name or branding, and say so to the person if they ask for a copy.

## 1. Candidates

Start from what the person said in the interview and from the inspiration channel; add candidates until there are 4 to 6. A good candidate for this pipeline is:

- **explainable with numbers or steps**: the scenes are drawn in code (charts, counters, maps, simple cartoon objects), so topics that need real footage or faces are a poor fit;
- **backed by public data**: official statistics, filings, published research;
- **repeatable**: at least 30 distinct video questions, not one viral topic;
- **worth advertising against**: finance, business, tech, careers, property and health pay more per view than entertainment. Get current ad-rate (RPM) ranges from a web search and cite them; do not quote them from memory.

## 2. Measure each one

For each candidate, pick 3 queries a viewer would type and run:

```bash
python pipeline/research/yt_research.py "<q1>" "<q2>" "<q3>" --days 30 --per-query 12 --out research/<date>-niche-<name>.md
```

Read the "By query" table:

- **Median views/day**: demand.
- **Small channels (<20k subs) with 5,000+ views** and **best outlier**: whether a new channel can break in. A niche where only large channels get views is closed to a new entrant, however big it is.

Then open the top outliers and note the format (length, animated or presenter, title pattern). If the winners are all personalities on camera, an animated channel is unproven there: say so.

## 2b. Earning potential: what new channels there have achieved

The recommendation is ranked on earning potential, so measure it. With `YOUTUBE_API_KEY` in `.env` (step 2 then returns hundreds of videos per niche; use `--days 90 --per-query 50`, and `--region US` for US niches):

```bash
python pipeline/research/yt_new_channels.py research/<date>-niche-*.json --months 18 --out research/<date>-new-channels.md
```

For each niche it lists the channels created in the last 18 months that passed 1,000 subscribers, with their age, number of videos and views a month. From it, state per niche: how many new channels made it and how young they are (speed to monetisation), their median views a month, how many videos they had published (the upload pace it takes), and an estimated monthly ad income = views a month x ad rate per 1,000 views. Get the ad rate from a web search, cite it, give it as a range, and say it is an estimate: published rates conflict and YouTube publishes none. Check the channels' countries and languages: a niche whose winners serve a low-ad-rate audience earns less than its views suggest.

## 3. Compare and recommend

Rank the candidates by estimated earnings and speed to monetisation. Fit, accuracy risk and off-limits topics are stated as costs against that ranking, not as the ranking.

One table, a row per candidate: demand, openness to small channels, ad value (with source), data availability, fit for coded animation, risks (advice that needs care such as finance, health or legal; news that goes stale; topics YouTube restricts). Recommend one niche and one runner-up, with the reason in a sentence each. The person chooses.

## 4. Record it

Write `channel/niche.md`:

- the niche in one line, and who watches;
- the channel's promise (what every video does for the viewer);
- 5 to 8 seed queries for phase 2;
- title patterns that are working, with example links;
- the inspiration channel, if there is one: its link, what is being taken from it (format, pacing, kind of title) and its profile file;
- trusted data sources for this niche;
- the house style in one paragraph (see `videos/hundred-households` for the current look);
- the research files this was based on, and the date.

## Limits to state

Search results are a sample; subscriber counts are rounded; a 30-day window can be skewed by one news event, so re-run with `--days 90` before committing. YouTube limits monetisation of mass-produced, repetitive content: the niche must allow each video its own research and visuals.
