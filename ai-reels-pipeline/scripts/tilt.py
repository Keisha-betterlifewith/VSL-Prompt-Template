#!/usr/bin/env python3
"""Free camera tilt inside a tall clip, so a face and a low prop both get seen in the half-height panel.
Usage: tilt.py CLIP.mp4 FROM TO START END   (FROM/TO 0-100 like objectPosition; START/END seconds) -> CLIP-tilt.mp4"""
import subprocess, sys
src, a, b, t0, t1 = sys.argv[1], *map(float, sys.argv[2:6])
u = f"clip((t-{t0})/{t1 - t0},0,1)"; p = f"({a}+({b - a})*{u}*{u}*(3-2*{u}))/100"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"scale=1080:1920:flags=lanczos,crop=1080:960:0:'(ih-960)*{p}'",
                "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", src[:-4] + "-tilt.mp4"], check=True)
