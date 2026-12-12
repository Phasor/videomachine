"""Find what is working on YouTube right now for a niche.

Searches YouTube for each query (through the YouTube Data API when YOUTUBE_API_KEY
is set in .env, about 400 quota units per query; otherwise by scraping with yt-dlp), reads each video's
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
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request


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


# ---- YouTube Data API v3 (used when YOUTUBE_API_KEY is set in the environment or in .env) ----

API = "https://www.googleapis.com/youtube/v3/"
UNITS = {"search": 100, "videos": 1, "channels": 1}
used = {"units": 0}


def api_key():
    key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    d = os.path.abspath(os.getcwd())
    while not key:
        f = os.path.join(d, ".env")
        if os.path.exists(f):
            for line in open(f, encoding="utf-8"):
                if line.strip().startswith("YOUTUBE_API_KEY="):
                    key = line.split("=", 1)[1].strip().strip('"').strip("'")
            break
        if os.path.dirname(d) == d:
            break
        d = os.path.dirname(d)
    return key or None


def call(key, endpoint, **params):
    url = API + endpoint + "?" + urllib.parse.urlencode({**params, "key": key})
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            used["units"] += UNITS[endpoint]
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode()).get("error", {}).get("message", "")
        except Exception:
            msg = ""
        # never echo the key
        sys.exit(f"YouTube API error {e.code} on {endpoint}: {msg.replace(key, '<key>')[:300]}")


def seconds(iso):
    m = re.match(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s


def api_videos(key, query, days, n, region):
    """Up to n videos per (order, length band): most viewed and most relevant, 4-20 min and 20+ min."""
    after = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    ids = []
    for order in ("viewCount", "relevance"):
        for band in ("medium", "long"):
            r = call(key, "search", part="id", type="video", q=query, order=order, videoDuration=band,
                     publishedAfter=after, maxResults=min(n, 50), regionCode=region, relevanceLanguage="en")
            ids += [i["id"]["videoId"] for i in r.get("items", []) if i["id"].get("videoId")]
    ids = list(dict.fromkeys(ids))
    vids = []
    for i in range(0, len(ids), 50):
        r = call(key, "videos", part="snippet,statistics,contentDetails,liveStreamingDetails", id=",".join(ids[i:i + 50]))
        vids += r.get("items", [])
    chans = list({v["snippet"]["channelId"] for v in vids})
    subs = {}
    for i in range(0, len(chans), 50):
        r = call(key, "channels", part="statistics", id=",".join(chans[i:i + 50]))
        for c in r.get("items", []):
            st = c["statistics"]
            subs[c["id"]] = 0 if st.get("hiddenSubscriberCount") else int(st.get("subscriberCount", 0))
    rows = []
    for v in vids:
        if "liveStreamingDetails" in v or "viewCount" not in v["statistics"]:
            continue
        dur = seconds(v["contentDetails"].get("duration"))
        if dur <= 240:
            continue
        rows.append({
            "id": v["id"], "title": v["snippet"]["title"], "channel": v["snippet"]["channelTitle"],
            "channel_follower_count": subs.get(v["snippet"]["channelId"], 0),
            "view_count": int(v["statistics"]["viewCount"]), "duration": dur,
            "upload_date": v["snippet"]["publishedAt"][:10].replace("-", ""),
        })
    return rows

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("queries", nargs="+")
    ap.add_argument("--days", type=int, default=30, help="only videos uploaded in the last N days")
    ap.add_argument("--per-query", type=int, default=15)
    ap.add_argument("--out", default="research.md")
    ap.add_argument("--region", default="GB", help="country whose search results to sample (API only), e.g. GB or US")
    ap.add_argument("--no-api", action="store_true", help="ignore YOUTUBE_API_KEY and scrape search results")
    args = ap.parse_args()

    today = dt.date.today()
    key = None if args.no_api else api_key()
    seen, videos = set(), []
    for q in args.queries:
        # relevance finds the hits, date order finds what is new: take both
        batches = [api_videos(key, q, args.days, args.per_query, args.region)] if key else [search(q, args.per_query, d) for d in (False, True)]
        for batch in batches:
            for v in batch:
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
        f"\nRun {today.isoformat()} · last {args.days} days · {len(videos)} videos over 4 minutes · "
        + (f"YouTube Data API, region {args.region}: per query, the most viewed and the most relevant videos, so medians lean towards hits." if key else "scraped search results (small sample)."),
        "\n## By query\n", "\n".join(summary),
        "\n## Fastest-growing videos\n", table(videos[:25]),
        "\n## Outliers (views far above the channel's size)\n", table(outliers[:15]),
    ]
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("\n".join(md) + "\n")
    with open(args.out.rsplit(".", 1)[0] + ".json", "w", encoding="utf-8") as f:
        json.dump(videos, f, indent=2)
    print(f"{len(videos)} videos -> {args.out}" + (f" (API quota used: {used['units']} of 10,000 a day)" if key else ""))


if __name__ == "__main__":
    main()
