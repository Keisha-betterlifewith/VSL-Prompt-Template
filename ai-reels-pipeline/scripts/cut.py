#!/usr/bin/env python3
"""Cut a talking-head take from an edit list: keep ranges, tighten pauses, speed up.
Usage: cut.py SOURCE EDL.json OUT.mp4"""
import json, re, subprocess, sys
src, edl, out = sys.argv[1:4]
E = json.load(open(edl)); speed = E.get("speed", 1.05); gap = E.get("max_pause", 0.12)
log = subprocess.run(["ffmpeg", "-i", src, "-vn", "-af", "silencedetect=n=-34dB:d=0.2", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
sil = list(zip(map(float, re.findall(r"silence_start: (-?[\d.]+)", log)),
               map(float, re.findall(r"silence_end: ([\d.]+)", log))))
clips = []
for k in E["keep"]:
    p, e = k["start"], k["end"]
    for a, b in sil:                       # shrink pauses inside the kept range
        if a > p + 0.15 and b < e - 0.15 and b - a > gap:
            clips.append((p, a + gap / 2)); p = b - gap / 2
    clips.append((p, e))
FPS = 30
clips = [(round(a * FPS) / FPS, round(b * FPS) / FPS) for a, b in clips]
f = []
for i, (a, b) in enumerate(clips):
    d = b - a
    f.append(f"[0:v]trim={a:.4f}:{b:.4f},setpts=PTS-STARTPTS[v{i}]")
    f.append(f"[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d-0.012:.4f}:d=0.012[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(len(clips))) + f"concat=n={len(clips)}:v=1:a=1[v][a]")
f.append(f"[v]setpts=PTS/{speed},fps=25,scale=1080:1920:flags=lanczos,setsar=1[vo]")
f.append(f"[a]atempo={speed},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ao]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", ";".join(f), "-map", "[vo]", "-map", "[ao]",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart", out], check=True)
print(len(clips), "clips,", round(sum(b - a for a, b in clips) / speed, 2), "s")
