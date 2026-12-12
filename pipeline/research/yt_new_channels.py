"""Who has started recently in a niche and got somewhere: the evidence for earning potential.

Takes the .json files written by yt_research.py (run with a YouTube API key), looks up
every channel behind those videos, and reports the channels created in the last N months:
how many passed 1,000 subscribers, and how many views a month they collect.

Usage:
  python yt_new_channels.py research/a.json research/b.json --months 18 --out research/new-channels.md
"""
import argparse
import datetime as dt
import json
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yt_research import api_key, call, used  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--months", type=int, default=18)
    ap.add_argument("--out", default="new-channels.md")
    args = ap.parse_args()
    key = api_key()
    if not key:
        sys.exit("Needs YOUTUBE_API_KEY in .env")

    now = dt.datetime.now(dt.timezone.utc)
    md, data = [f"# New channels by niche\n\nRun {now.date().isoformat()} · channels created in the last {args.months} months, "
                "found through the videos in each research file. Views are each channel's lifetime total across all its videos.\n"], {}
    summary = ["| Niche | Channels in sample | New channels | New with 1,000+ subs | Median views/month (those) | Top quarter views/month | Sample views won by channels under 20k subs |",
               "|---|---|---|---|---|---|---|"]
    for f in args.files:
        name = os.path.basename(f).rsplit(".", 1)[0].split("niche-")[-1]
        videos = json.load(open(f, encoding="utf-8"))
        ids = [v["url"].split("v=")[1] for v in videos]
        chan_of = {}
        for i in range(0, len(ids), 50):
            for it in call(key, "videos", part="snippet", id=",".join(ids[i:i + 50])).get("items", []):
                chan_of[it["id"]] = it["snippet"]["channelId"]
        cids, chans = list(set(chan_of.values())), []
        for i in range(0, len(cids), 50):
            for c in call(key, "channels", part="snippet,statistics", id=",".join(cids[i:i + 50])).get("items", []):
                s = c["statistics"]
                born = dt.datetime.fromisoformat(c["snippet"]["publishedAt"].replace("Z", "+00:00"))
                months = max((now - born).days / 30.4, 0.5)
                chans.append({
                    "channel": c["snippet"]["title"], "url": f"https://www.youtube.com/channel/{c['id']}",
                    "country": c["snippet"].get("country", ""), "months_old": round(months, 1),
                    "subs": 0 if s.get("hiddenSubscriberCount") else int(s.get("subscriberCount", 0)),
                    "views": int(s.get("viewCount", 0)), "videos": int(s.get("videoCount", 0)),
                    "views_per_month": round(int(s.get("viewCount", 0)) / months),
                })
        new = [c for c in chans if c["months_old"] <= args.months]
        made = sorted([c for c in new if c["subs"] >= 1000], key=lambda c: -c["views_per_month"])
        vpm = [c["views_per_month"] for c in made]
        total = sum(v["views"] for v in videos) or 1
        small = sum(v["views"] for v in videos if 0 < v["subs"] < 20000)
        q3 = round(st.quantiles(vpm, n=4)[2]) if len(vpm) >= 4 else (max(vpm) if vpm else 0)
        summary.append(f"| {name} | {len(chans)} | {len(new)} | {len(made)} | {round(st.median(vpm)) if vpm else 0:,} | {q3:,} | {round(100 * small / total)}% |")
        data[name] = made
        md.append(f"\n## {name}: new channels with 1,000+ subscribers\n\n| Views/month | Total views | Subs | Videos | Months old | Country | Channel |\n|---|---|---|---|---|---|---|")
        for c in made[:20]:
            md.append(f"| {c['views_per_month']:,} | {c['views']:,} | {c['subs']:,} | {c['videos']} | {c['months_old']} | {c['country']} | [{c['channel'].replace('|', '/')}]({c['url']}) |")
    md.insert(1, "\n".join(summary))
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    open(args.out, "w", encoding="utf-8").write("\n".join(md) + "\n")
    json.dump(data, open(args.out.rsplit(".", 1)[0] + ".json", "w", encoding="utf-8"), indent=2)
    print("\n".join(summary))
    print(f"-> {args.out} (API quota used: {used['units']})")


if __name__ == "__main__":
    main()
