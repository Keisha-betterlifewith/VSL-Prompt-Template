#!/usr/bin/env python3
"""Stage 4: storyboard.json + words.json + fixes.json -> reel-config.json, with validation.
Usage: assemble.py reels/<reel-id>"""
import json, os, subprocess, sys
d = sys.argv[1]; J = lambda n: json.load(open(os.path.join(d, n)))
W, sb = J("words.json"), J("storyboard.json")
for i, t in (J("fixes.json") if os.path.exists(os.path.join(d, "fixes.json")) else {}).items(): W[int(i)]["word"] = t
probe = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
dur = probe("public/" + sb["avatarSrc"])
def split(ph):
    """Split a phrase into the fewest, most even chunks that fit the pill (no stranded words)."""
    text = lambda ws: " ".join(w["word"] for w in ws)
    best = {len(ph): (0, [])}
    for i in range(len(ph) - 1, -1, -1):
        opts = []
        for j in range(i + 1, min(i + 4, len(ph)) + 1):
            n = len(text(ph[i:j]))
            if n > 21 and j > i + 1: break
            opts.append(((n - 16) ** 2 + 40 + best[j][0], [ph[i:j]] + best[j][1]))
        best[i] = min(opts, key=lambda o: o[0])
    return best[0][1]
for a, b in zip(W, W[1:]):
    if not b["word"]: a["end"] = b["end"]
W = [w for w in W if w["word"]]      # a word fixed to "" is dropped
caps, ph = [], []
for k, w in enumerate(W):
    ph.append(w)
    if w["word"].rstrip('"”')[-1:] in ".?!," or k == len(W) - 1:
        if w["word"].endswith(",") and len(" ".join(x["word"] for x in ph)) < 9 and k < len(W) - 1: continue
        caps += [{"text": " ".join(x["word"] for x in c), "startSec": c[0]["start"], "endSec": c[-1]["end"]} for c in split(ph)]; ph = []
for a, b in zip(caps, caps[1:]):
    if b["startSec"] - a["endSec"] < 0.4: a["endSec"] = b["startSec"]
segs = sb["segments"]; segs[-1]["endSec"] = round(dur, 3)
err = []
vis = [s.get("video") or s.get("image") for s in segs]
if None in vis: err.append("every scene needs its own B-roll visual")
rep = {v for v in vis if v and vis.count(v) > 1}
if rep: err.append(f"repeated visuals: {sorted(rep)}")
if dur > 45: err.append(f"over 45s: {dur}")
for a, b in zip(segs, segs[1:]):
    if abs(a["endSec"] - b["startSec"]) > 0.1: err.append(f"gap at {a['endSec']}")
if any("\u2014" in json.dumps(x, ensure_ascii=False) for x in (segs, caps)): err.append("em dash in on-screen text")
for s in segs:
    if s.get("video"):
        p = "public/broll/clips/" + s["video"]
        if not os.path.exists(p): err.append("missing " + p)
        elif s.get("videoStartSec", 0) + s["endSec"] - s["startSec"] + 0.2 > probe(p): err.append(f"{s['video']} too short at {s['startSec']}")
cfg = {"id": os.path.basename(d.rstrip("/")), "duration": int(dur * 25), "avatarSrc": sb["avatarSrc"], "avatarMarginTop": sb.get("avatarMarginTop", -280),
       "crossfadeFrames": 5, "brollSegments": segs, "captionChunks": caps}
json.dump({"config": cfg}, open(os.path.join(d, "reel-config.json"), "w"), indent=1)
vid = sum(s["endSec"] - s["startSec"] for s in segs if s.get("video"))
print(len(segs), "segments,", len(caps), "captions,", round(100 * vid / dur), "% video;", "ERRORS: " + "; ".join(err) if err else "valid")
print(" | ".join(c["text"] for c in caps)); sys.exit(bool(err))
