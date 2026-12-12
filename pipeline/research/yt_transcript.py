"""Pull the spoken transcript of YouTube videos, timed, to study how successful videos open and hold attention.

Uses yt-dlp's captions (the uploader's, else YouTube's automatic ones). No API key.
For study only: take patterns (how the hook is built, where the re-hooks fall), never the wording.

Usage:
  python yt_transcript.py <video url or id> [more...] --out research/transcripts
Writes one <id>.md per video (30-second blocks) and prints a summary line for each.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile


def fetch(vid, tmp):
    url = vid if vid.startswith("http") else f"https://www.youtube.com/watch?v={vid}"
    cmd = [sys.executable, "-m", "yt_dlp", url, "--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", "en.*,en",
           "--sub-format", "json3", "--write-info-json", "--no-warnings", "-o", os.path.join(tmp, "%(id)s.%(ext)s")]
    subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    info = next((f for f in os.listdir(tmp) if f.endswith(".info.json")), None)
    subs = sorted(f for f in os.listdir(tmp) if f.endswith(".json3"))
    if not info or not subs:
        return None, None
    meta = json.load(open(os.path.join(tmp, info), encoding="utf-8"))
    # prefer the plain "en" track, else the first English one
    pick = next((s for s in subs if s.endswith(".en.json3")), subs[0])
    words = []
    for ev in json.load(open(os.path.join(tmp, pick), encoding="utf-8")).get("events", []):
        t0 = ev.get("tStartMs", 0)
        for seg in ev.get("segs") or []:
            txt = seg.get("utf8", "").replace("\n", " ")
            if txt.strip():
                words.append(((t0 + seg.get("tOffsetMs", 0)) / 1000, txt.strip()))
    return meta, words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("videos", nargs="+")
    ap.add_argument("--out", default="research/transcripts")
    ap.add_argument("--block", type=int, default=30, help="seconds per block")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    for v in args.videos:
        with tempfile.TemporaryDirectory() as tmp:
            meta, words = fetch(v, tmp)
        if not words:
            print(f"{v}: no captions found")
            continue
        dur = meta.get("duration") or words[-1][0]
        n = sum(len(w.split()) for _, w in words)
        blocks = {}
        for t, w in words:
            blocks.setdefault(int(t // args.block), []).append(w)
        lines = [f"# {meta.get('title')}", "",
                 f"{meta.get('channel')} · {meta.get('view_count'):,} views · {dur / 60:.1f} min · {n} words · {n / (dur / 60):.0f} words a minute · https://www.youtube.com/watch?v={meta['id']}",
                 "", "Transcript for study of structure only. Do not reuse its wording.", ""]
        for b in sorted(blocks):
            text = re.sub(r"\s+", " ", " ".join(blocks[b]))
            lines.append(f"**{b * args.block // 60}:{b * args.block % 60:02d}** {text}\n")
        path = os.path.join(args.out, f"{meta['id']}.md")
        open(path, "w", encoding="utf-8").write("\n".join(lines))
        print(f"{meta['id']} | {dur / 60:.1f} min | {n} words | {n / (dur / 60):.0f} wpm | {meta.get('title')[:70]} -> {path}")


if __name__ == "__main__":
    main()
