# Channel niche

Chosen 2026-12-12 by the channel owner, from a five-way comparison ranked on earning potential.

## The niche

**UK housing and retirement money, explained with the maths.** For UK adults deciding about a home, a mortgage, a pension or where to retire: mostly 35 and over, with a large over-55 audience on the pension side.

## The promise

Every video takes one money question a British household is facing and shows the real numbers behind it, from published figures, drawn so the answer is visible. It explains; it does not tell the viewer what to do with their money.

## Goal and pace

- Goal: reach YouTube's earning threshold as fast as possible, then the highest ad income the niche supports.
- Pace: 3 to 4 videos a week, about 15 minutes of owner review each.
- Length: aim for 12 to 20 minutes. The winning videos in this niche have a median length of 18 to 20 minutes.
- New channels here that passed 1,000 subscribers in under six months had published about 35 to 45 videos.

## Why this niche (evidence, last 90 days, measured 2026-12-12)

| | UK housing | UK pensions and retirement |
|---|---|---|
| Videos measured | 316 | 351 |
| Videos from channels under 20k subscribers passing 5,000 views | 104 | 130 |
| ... passing 50,000 views | 28 | 50 |
| Channels started in the last 18 months, now past 1,000 subscribers | 33 | 44 |
| ... of those, under six months old | 11 | 24 |
| Their typical views a month | about 420,000 | about 320,000 |
| Estimated ad income a month at £5 to £12 per 1,000 views | £2,100 to £5,000 | £1,600 to £3,900 |

The views are measured. The income is an estimate: published ad rates conflict and YouTube publishes none. Views are lifetime channel totals and may include Shorts. US money ranked higher on estimated income (£2,700 to £6,700) because of a higher ad rate; the owner chose the UK because they know the subject and can check scripts.

## Limits the owner set

- No party politics or divisive political topics.
- No fast-moving news that goes stale in days. Many pension hits are "rule change" videos tied to budgets and announcements: only cover a rule once it is settled and sourced from GOV.UK, and never use a politician or a row as the hook.
- Explain, do not advise.
- Owner knows: money and property, business and careers.

## Seed queries for video ideas

- uk house prices
- buying a house uk
- uk mortgage
- uk pension
- retirement uk
- how much pension do I need uk
- retire abroad from uk cost
- uk cost of living

## Title patterns that are working (small channels, examples not to be copied)

- **Where it is cheap or falling, as a numbered list**: [10 UK Towns Where House Prices Are CRASHING by Up to 46%](https://www.youtube.com/watch?v=wSYcUOpsZsI) (79k views, 444 subscribers); [10 London areas where you can buy a home at a 40% discount](https://www.youtube.com/watch?v=VoFCWuoqDHY) (163k).
- **"Brits are doing X, and here is why"**: [Millions of Brits Are DITCHING Their Brand New Homes](https://www.youtube.com/watch?v=mXs6kF0RZ2I) (191k, 2,820 subscribers); [Thousands of British Expats Are Leaving Spain Right Now](https://www.youtube.com/watch?v=tFeJS4bDXbY) (495k).
- **What nobody tells you after a milestone**: [10 Things Nobody Tells You After Paying Off Your UK House](https://www.youtube.com/watch?v=qWburgKKWiU) (176k).
- **The real maths of one decision**: [Buying A Car In Retirement? The Real Maths Every UK Senior Must See](https://www.youtube.com/watch?v=On9NdZDw4To) (218k, 1,730 subscribers).
- **How you compare**: [How much pension does the average 60-year-old really have? (UK)](https://www.youtube.com/watch?v=sLUfpGhHtUs) (215k).
- **Retiring abroad on a UK pension**: [5 Countries Brits Can Move In 24 Hours And No Income Required](https://www.youtube.com/watch?v=vIAql4Flmlg) (1.2m, 7,220 subscribers); [Brits Are Wintering Abroad on the State Pension, Here's Where It's Cheapest](https://www.youtube.com/watch?v=9GVXLO60jlY) (191k).
- **Bills and entitlements by age**: [5 Bills You Don't Have to Pay After 65 in the UK](https://www.youtube.com/watch?v=Juq6tcXx8A4) (660k). Accuracy risk is high in this pattern: every claim needs a GOV.UK source.

The inspiration channel's own repeating formats: "compared to most Brits", "The Economics of Owning X in the UK", "Why X Is Backfiring on Brits (The Real Maths)".

## Inspiration channel

[UK Finance Simplified](https://www.youtube.com/watch?v=UdCcB8YUwIY): 26,200 subscribers, about 20,000 views a video, uploads about daily, median length 17 minutes. Taken from it: the format (narrated flat cartoon explainer, bold captions, slow zooms), the length, and the "real maths" kind of title. Not taken: its titles, scripts, artwork, name or branding. Profile: `research/channel-uk-finance-simplified.md`.

## Trusted data sources

ONS (house prices, earnings, wealth and household surveys), HM Land Registry price paid data, Bank of England (mortgage rates, lending), GOV.UK and DWP (State Pension rates and rules), HMRC (tax and allowances), Financial Conduct Authority and MoneyHelper guidance, Pensions and Lifetime Savings Association retirement living standards, English Housing Survey, Moneyfacts for average mortgage rates, UK Finance.

## House style

Flat cartoon infographic: thick dark outlines, pastel fills, lilac ground, one yellow accent; objects and numbers drawn in code; slow camera pushes and pans between beats; bold white capital captions with the spoken word highlighted in yellow; calm British narrator; figures on screen match the narration and carry a source line. Worked example: `videos/hundred-households`.

**The character.** The channel has one recurring character, the Neighbour: a white man of about 40 with a brown side parting, stubble and a navy zip jumper. He is drawn once, in `pipeline/lib/character.mjs`, with fixed expressions (neutral, happy, shocked, worried, thinking) poses (idle, mug, point, think, shrug, present) and views (waist up, full body from the front, side on and behind). Every scene uses that drawing and never redraws him, so he is the same in every video. His sheet is `channel/character/sheet.png`; rebuild it with `node channel/character/make-sheet.mjs`.

## Voice

- **While testing (owner's decision, 2026-12-12): the free local voice.** In each video's `script.json`: `"voice": { "provider": "kokoro", "id": "bm_george" }`. Free and unlimited. Spell numbers out with `{shown|spoken}` markup.
- **For published videos: ElevenLabs, Nathaniel**, voice id `AeRdCCKzvd23BpJoofzx`: `"voice": { "provider": "elevenlabs", "id": "AeRdCCKzvd23BpJoofzx" }`. Uses the Turbo v2.5 model (`eleven_turbo_v2_5`), which costs half the characters of the standard model; the owner chose it by ear on 2026-12-12 (samples in `channel/voice/`). Needs `ELEVENLABS_API_KEY` in `.env`. The account is on the Starter plan, about 37,000 characters a month, which is two to three 15-minute videos; publishing 3 to 4 a week needs a larger plan. Do not voice a full script with ElevenLabs without the owner's go-ahead.
- ElevenLabs' built-in voices (George, Daniel) use the same paid allowance as Nathaniel, so they save nothing.
## Risks to manage

- YouTube limits ad income for mass-produced, repetitive content. Many fast risers in this niche look mass-produced. Each video here needs its own research, figures and drawings.
- The video-making step is not yet automated enough for 3 to 4 long videos a week: scenes are still written per video, and the only finished video is 68 seconds.
- An older audience is easily misled by "you are owed money" claims. Keep titles truthful.

## Based on

`research/2026-12-12-api-niche-uk-housing.md`, `research/2026-12-12-api-niche-uk-pensions.md`, `research/2026-12-12-api-niche-uk-money.md`, `research/2026-12-12-api-niche-us-money.md`, `research/2026-12-12-api-niche-business-explainers.md`, `research/2026-12-12-new-channels.md`, `research/channel-uk-finance-simplified.md`. Ad-rate sources: vidIQ, Fluxnote, TubeAnalytics, Crunch, 1of10 (all third-party estimates).

## The channel on YouTube

- **Name:** Mind the Pounds. **Handle:** @MindThePounds (looked free on 2026-12-12; confirm when creating). Chosen by the owner: a personal-finance name, so any UK money topic fits, not only housing and pensions.
- **Tagline:** UK money, with the maths shown.
- **Profile picture and banner:** `channel/brand/profile.png` and `channel/brand/banner.jpg`, drawn by `node channel/brand/make-brand.mjs`.
- **Description (for the channel's About box):**

  > Mind the Pounds takes one money question at a time and works it out in front of you: pensions, house prices, mortgages, pay, tax and the cost of living in the UK. Every figure comes from an official or named source, shown on screen and listed under each video. No hype, no scare stories, just the maths. New videos every week. General information only, not financial advice.

- **Account:** a new channel under the owner's existing Google account. Phone verification is needed before custom thumbnails and videos over 15 minutes are allowed.
