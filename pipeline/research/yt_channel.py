"""Profile one YouTube channel that the person likes, as inspiration.

Reads the channel's most recent videos (no API key; uses yt-dlp) and reports its
size, how often it uploads, typical length and views, and which of its videos
did far better than its own median: those show which topics and titles work for it.

Accepts a channel URL (https://www.youtube.com/@name) or any video URL from the channel.

Usage:
  python yt_channel.py https://www.youtube.com/@SomeChannel --videos 30 --out research/channel-somechannel.md
"""
import argparse
import datetime as dt
import json
import os
import subprocess
import sys


def ytdlp(args):
    cmd = [sys.executable, "-m", "yt_dlp", "--no-warnings", "--ignore-errors", "--skip-download", *args]
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout


def median(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("--videos", type=int, default=30, help="how many recent videos to read")
    ap.add_argument("--out", default="channel.md")
    args = ap.parse_args()

    url = args.url
    if "watch?v=" in url or "youtu.be/" in url or "/shorts/" in url:
        found = ytdlp(["--print", "channel_url", url]).strip().splitlines()
        if not found:
            sys.exit("could not find the channel for that video")
        url = found[0]
    url = url.rstrip("/")
    for tab in ("/videos", "/shorts", "/streams", "/featured"):
        if url.endswith(tab):
            url = url[: -len(tab)]

    out = ytdlp(["--dump-json", "--playlist-end", str(args.videos), url + "/videos"])
    today = dt.date.today()
    rows, name, subs = [], "", 0
    for line in out.splitlines():
        try:
            v = json.loads(line)
        except json.JSONDecodeError:
            continue
        if not v.get("upload_date") or v.get("view_count") is None:
            continue
        name = v.get("channel") or v.get("uploader") or name
        subs = v.get("channel_follower_count") or subs
        up = dt.datetime.strptime(v["upload_date"], "%Y%m%d").date()
        age = max((today - up).days, 1)
        rows.append({
            "title": v.get("title", ""),
            "uploaded": up.isoformat(),
            "age_days": age,
            "views": v["view_count"],
            "views_per_day": round(v["view_count"] / age),
            "minutes": round((v.get("duration") or 0) / 60, 1),
            "description_first_line": (v.get("description") or "").strip().split("\n")[0][:200],
            "tags": (v.get("tags") or [])[:12],
            "url": f"https://www.youtube.com/watch?v={v.get('id')}",
        })
    if not rows:
        sys.exit("no videos read: check the URL")

    # Views settle after a couple of weeks, so the channel's norm is taken from videos older than 14 days when there are enough.
    settled = [r for r in rows if r["age_days"] > 14]
    base = median([r["views"] for r in (settled if len(settled) >= 5 else rows)]) or 1
    for r in rows:
        r["x_median"] = round(r["views"] / base, 2)
    dates = sorted(dt.date.fromisoformat(r["uploaded"]) for r in rows)
    gaps = [(b - a).days for a, b in zip(dates, dates[1:])]

    def table(rs):
        lines = ["| x median | Views | Views/day | Age (d) | Min | Title |", "|---|---|---|---|---|---|"]
        for r in rs:
            lines.append(f"| {r['x_median']} | {r['views']:,} | {r['views_per_day']:,} | {r['age_days']} | {r['minutes']} | [{r['title'].replace('|', '/')}]({r['url']}) |")
        return "\n".join(lines)

    best = sorted(rows, key=lambda r: r["x_median"], reverse=True)
    md = [
        f"# Channel profile: {name}",
        f"\n{url} · read {today.isoformat()} · last {len(rows)} videos",
        "\n## At a glance\n",
        f"- Subscribers: {subs:,}",
        f"- Median views per video: {base:,}",
        f"- Median length: {median([r['minutes'] for r in rows])} minutes",
        f"- Uploads: about every {median(gaps)} days" if gaps else "- Uploads: not enough videos to tell",
        f"- Oldest video read: {dates[0].isoformat()}",
        "\n## Its hits (views against its own median)\n", table(best[:10]),
        "\n## Its misses\n", table(best[-5:]),
        "\n## All videos read, newest first\n", table(sorted(rows, key=lambda r: r["age_days"])),
    ]
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("\n".join(md) + "\n")
    with open(args.out.rsplit(".", 1)[0] + ".json", "w", encoding="utf-8") as f:
        json.dump({"channel": name, "url": url, "subscribers": subs, "median_views": base, "videos": rows}, f, indent=2)
    print(f"{name}: {len(rows)} videos, {subs:,} subscribers, median {base:,} views -> {args.out}")


if __name__ == "__main__":
    main()
