"""How winning videos on a topic are listed: titles, tags, descriptions, hashtags, and what viewers type.

Reads the .json files written by yt_research.py (so it spends no search quota), keeps the videos whose
title matches --match, fetches each one's listing through the YouTube Data API (1 unit per 50 videos)
and compares small-channel winners with the rest.

    python pipeline/research/yt_listing.py research/<a>.json research/<b>.json \
        --match "pension|retire" --suggest "average pension pot uk" "how much pension" \
        --out research/<date>-listing-<topic>.md

--suggest asks YouTube's search box what it would autocomplete (an unofficial endpoint, no key): it shows
the phrases people type, not how many people type them. Nobody outside YouTube has search volumes.
For study only: take patterns, never copy a title, description or tag list.
"""
import argparse
import collections
import json
import re
import statistics as st
import sys
import urllib.parse
import urllib.request

sys.path.insert(0, __import__("os").path.dirname(__file__))
from yt_research import api_key, call, used  # noqa: E402


def suggestions(phrase):
    url = "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&gl=GB&q=" + urllib.parse.quote(phrase)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=15) as r:
            return json.loads(r.read().decode("utf-8", "replace"))[1]
    except Exception as e:  # the endpoint is unofficial: report, do not fail
        return [f"(no suggestions: {e})"]


def med(xs):
    return round(st.median(xs), 1) if xs else 0


def pct(n, d):
    return f"{round(100 * n / d)}%" if d else "n/a"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--match", required=True, help="regex a title must contain (case ignored)")
    ap.add_argument("--small", type=int, default=20000, help="a small channel has fewer subscribers than this")
    ap.add_argument("--win", type=int, default=5000, help="a winner has at least this many views")
    ap.add_argument("--suggest", nargs="*", default=[])
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    rx, rows = re.compile(a.match, re.I), {}
    for f in a.files:
        for r in json.load(open(f, encoding="utf-8")):
            vid = r["url"].split("v=")[-1]
            if rx.search(r["title"]):
                rows[vid] = r
    if not rows:
        sys.exit("no titles matched --match")

    key, ids = api_key(), list(rows)
    if not key:
        sys.exit("YOUTUBE_API_KEY is needed (in .env)")
    for i in range(0, len(ids), 50):
        for it in call(key, "videos", part="snippet", id=",".join(ids[i:i + 50])).get("items", []):
            rows[it["id"]]["sn"] = it["snippet"]
    vids = [r for r in rows.values() if "sn" in r]
    for r in vids:
        r["views"], r["subs"] = int(float(r["views"])), int(float(r["subs"]))
    win = sorted([r for r in vids if r["subs"] < a.small and r["views"] >= a.win], key=lambda r: -r["views"])
    rest = [r for r in vids if r not in win]

    def titles(group):
        t = [r["sn"]["title"] for r in group]
        return {
            "n": len(t), "len": med([len(x) for x in t]),
            "number": pct(sum(bool(re.search(r"\d", x)) for x in t), len(t)),
            "money": pct(sum(bool(re.search(r"[£$]", x)) for x in t), len(t)),
            "question": pct(sum("?" in x for x in t), len(t)),
            "brackets": pct(sum(bool(re.search(r"[(\[]", x)) for x in t), len(t)),
            "year": pct(sum(bool(re.search(r"20\d\d", x)) for x in t), len(t)),
            "caps": pct(sum(bool(re.search(r"\b[A-Z]{4,}\b", x)) for x in t), len(t)),
        }

    def listing(group):
        tags = [r["sn"].get("tags", []) for r in group]
        desc = [r["sn"].get("description", "") for r in group]
        return {
            "no_tags": pct(sum(not t for t in tags), len(group)),
            "tag_count": med([len(t) for t in tags if t]), "tag_chars": med([sum(len(x) for x in t) for t in tags if t]),
            "desc_len": med([len(d) for d in desc]),
            "chapters": pct(sum(len(re.findall(r"(?m)^\W*\d{1,2}:\d\d", d)) >= 3 for d in desc), len(group)),
            "links": pct(sum("http" in d for d in desc), len(group)),
            "hashtags": pct(sum(bool(re.search(r"#\w", d)) for d in desc), len(group)),
            "disclaimer": pct(sum(bool(re.search(r"not (financial )?advice|educational purposes", d, re.I)) for d in desc), len(group)),
        }

    tw, tr, lw, lr = titles(win), titles(rest), listing(win), listing(rest)
    tagc, tagv, hashc, first = collections.Counter(), collections.defaultdict(list), collections.Counter(), collections.Counter()
    for r in win:
        for t in {x.lower().strip() for x in r["sn"].get("tags", [])}:
            tagc[t] += 1
            tagv[t].append(r["views"])
        for h in set(re.findall(r"#\w+", r["sn"].get("description", "").lower())):
            hashc[h] += 1
        first[" ".join(r["sn"]["title"].split()[:2]).lower()] += 1

    o = [f"# How winning videos are listed: titles matching `{a.match}`", "",
         f"{len(vids)} videos from {len(a.files)} research files. Winners: {len(win)} videos from channels under {a.small:,} subscribers with {a.win:,}+ views. The rest: {len(rest)}.",
         "A pattern here is something winners share; it is not proof that it caused the views. Take patterns, never copy.", "",
         "## Titles", "", "| | Winners | The rest |", "|---|---|---|",
         f"| Videos | {tw['n']} | {tr['n']} |", f"| Median length (characters) | {tw['len']} | {tr['len']} |",
         f"| Contain a number | {tw['number']} | {tr['number']} |", f"| Contain £ or $ | {tw['money']} | {tr['money']} |",
         f"| Contain a question mark | {tw['question']} | {tr['question']} |", f"| Contain brackets | {tw['brackets']} | {tr['brackets']} |",
         f"| Contain a year | {tw['year']} | {tr['year']} |", f"| Contain a word in capitals | {tw['caps']} | {tr['caps']} |", "",
         "Most common first two words among winners: " + ", ".join(f"{k} ({v})" for k, v in first.most_common(10)), "",
         "### Top winners", "", "| Views | Subs | Days | Title |", "|---|---|---|---|"]
    o += [f"| {r['views']:,} | {r['subs']:,} | {r['age_days']} | [{r['sn']['title'].replace('|', '/')}]({r['url']}) |" for r in win[:30]]
    o += ["", "## Tags", "", "| | Winners | The rest |", "|---|---|---|",
          f"| Videos with no tags at all | {lw['no_tags']} | {lr['no_tags']} |",
          f"| Median number of tags (when used) | {lw['tag_count']} | {lr['tag_count']} |",
          f"| Median total characters (limit 500) | {lw['tag_chars']} | {lr['tag_chars']} |", "",
          "| Tag | Winners using it | Their median views |", "|---|---|---|"]
    o += [f"| {t} | {c} | {int(st.median(tagv[t])):,} |" for t, c in tagc.most_common(40) if c >= 2]
    o += ["", "## Descriptions", "", "| | Winners | The rest |", "|---|---|---|",
          f"| Median length (characters) | {lw['desc_len']} | {lr['desc_len']} |", f"| Have chapters (3+ timestamps) | {lw['chapters']} | {lr['chapters']} |",
          f"| Contain a link | {lw['links']} | {lr['links']} |", f"| Contain hashtags | {lw['hashtags']} | {lr['hashtags']} |",
          f"| Say it is not advice | {lw['disclaimer']} | {lr['disclaimer']} |", "",
          "Hashtags among winners: " + (", ".join(f"{k} ({v})" for k, v in hashc.most_common(15)) or "none"), "",
          "### How the top winners' descriptions open", ""]
    o += [f"- **{r['views']:,} views:** {' '.join(r['sn'].get('description', '').split())[:220]}" for r in win[:12]]
    if a.suggest:
        o += ["", "## What YouTube's search box suggests", "", "Phrases people type (no volumes available)."]
        for p in a.suggest:
            o += ["", f"**{p}**", ""] + [f"- {s}" for s in suggestions(p)]
    open(a.out, "w", encoding="utf-8").write("\n".join(o) + "\n")
    print(f"{len(vids)} videos, {len(win)} winners -> {a.out} · API units used: {used['units']}")


if __name__ == "__main__":
    main()
