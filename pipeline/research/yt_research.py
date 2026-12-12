"""Find what is working on YouTube right now for a niche.

Searches YouTube (no API key; uses yt-dlp) for each query, reads each video's
views, age, length and channel size, and ranks by two signals:

  views_per_day  how fast the video is collecting views
  outlier        views divided by the channel's subscribers: above 1 means the
                 topic pulled more people than the channel normally reaches,
                 so the idea is doing the work rather than the channel's size

Usage:
  python yt_research.py "uk mortgage rates" "house prices uk" --days 30 --per-query 15 --out research.md
"""
import argparse
import datetime as dt
import json
import subprocess
import sys


def search(query, n, by_date):
    prefix = "ytsearchdate" if by_date else "ytsearch"
    cmd = [
        sys.executable, "-m", "yt_dlp", f"{prefix}{n}:{query}",
        "--dump-json", "--skip-download", "--no-warnings", "--ignore-errors",
        "--match-filter", "!is_live & duration > 240",
    ]
    out = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
    rows = []
    for line in out.splitlines():
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            pass
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("queries", nargs="+")
    ap.add_argument("--days", type=int, default=30, help="only videos uploaded in the last N days")
    ap.add_argument("--per-query", type=int, default=15)
    ap.add_argument("--out", default="research.md")
    args = ap.parse_args()

    today = dt.date.today()
    seen, videos = set(), []
    for q in args.queries:
        # relevance finds the hits, date order finds what is new: take both
        for by_date in (False, True):
            for v in search(q, args.per_query, by_date):
                vid = v.get("id")
                if not vid or vid in seen or not v.get("upload_date") or v.get("view_count") is None:
                    continue
                seen.add(vid)
                up = dt.datetime.strptime(v["upload_date"], "%Y%m%d").date()
                age = max((today - up).days, 1)
                if age > args.days:
                    continue
                subs = v.get("channel_follower_count") or 0
                videos.append({
                    "query": q,
                    "title": v.get("title", ""),
                    "channel": v.get("channel") or v.get("uploader") or "",
                    "subs": subs,
                    "views": v["view_count"],
                    "age_days": age,
                    "minutes": round((v.get("duration") or 0) / 60, 1),
                    "views_per_day": round(v["view_count"] / age),
                    "outlier": round(v["view_count"] / subs, 2) if subs else None,
                    "url": f"https://www.youtube.com/watch?v={vid}",
                })

    videos.sort(key=lambda r: r["views_per_day"], reverse=True)
    outliers = sorted([r for r in videos if r["outlier"] and r["views"] >= 5000], key=lambda r: r["outlier"], reverse=True)

    def table(rows):
        lines = ["| Views/day | Views | Age (d) | Outlier | Min | Channel (subs) | Title |", "|---|---|---|---|---|---|---|"]
        for r in rows:
            title = r["title"].replace("|", "/")
            lines.append(
                f"| {r['views_per_day']:,} | {r['views']:,} | {r['age_days']} | {r['outlier'] if r['outlier'] is not None else '-'} "
                f"| {r['minutes']} | {r['channel']} ({r['subs']:,}) | [{title}]({r['url']}) |"
            )
        return "\n".join(lines)

    # Per-query summary: how much demand there is, and whether small channels are winning any of it.
    def median(xs):
        xs = sorted(xs)
        return xs[len(xs) // 2] if xs else 0

    summary = ["| Query | Videos | Median views/day | Best views/day | Small channels (<20k subs) with 5,000+ views | Best outlier |", "|---|---|---|---|---|---|"]
    for q in args.queries:
        rows = [r for r in videos if r["query"] == q]
        small = [r for r in rows if 0 < r["subs"] < 20000 and r["views"] >= 5000]
        best = max([r["outlier"] or 0 for r in rows], default=0)
        summary.append(f"| {q} | {len(rows)} | {median([r['views_per_day'] for r in rows]):,} | {max([r['views_per_day'] for r in rows], default=0):,} | {len(small)} | {best} |")

    md = [
        f"# YouTube research: {', '.join(args.queries)}",
        f"\nRun {today.isoformat()} · last {args.days} days · {len(videos)} videos over 4 minutes.",
        "\n## By query\n", "\n".join(summary),
        "\n## Fastest-growing videos\n", table(videos[:25]),
        "\n## Outliers (views far above the channel's size)\n", table(outliers[:15]),
    ]
    import os
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("\n".join(md) + "\n")
    with open(args.out.rsplit(".", 1)[0] + ".json", "w", encoding="utf-8") as f:
        json.dump(videos, f, indent=2)
    print(f"{len(videos)} videos -> {args.out}")


if __name__ == "__main__":
    main()
