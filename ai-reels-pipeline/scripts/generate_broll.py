#!/usr/bin/env python3
"""Generate B-roll with Gemini Omni (Google's replacement for the retired Veo models).
Usage: GOOGLE_API_KEY=... generate_broll.py shots.json OUT_DIR [clip names...]
Existing clips are never regenerated, so a re-run costs nothing for finished shots."""
import base64, json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
from google import genai
MODEL = "gemini-omni-1.2-flash"
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; only = sys.argv[3:]
os.makedirs(out, exist_ok=True)
client = genai.Client(api_key=os.environ["GOOGLE_API_KEY"], http_options={"api_version": "v1beta"})
def run(s):
    p = os.path.join(out, s["name"] + ".mp4")
    if os.path.exists(p): return True
    t = time.time()
    try:
        r = client.interactions.create(model=MODEL, input=spec["style_prefix"] + " " + s["prompt"],
            response_format={"type": "video", "aspect_ratio": "9:16", "resolution": "720p", "duration": s["duration"]})
        v = r.output_video
        if v is None or not v.data: print(s["name"], "no video returned", getattr(r, "status", "")); return False
        open(p, "wb").write(base64.b64decode(v.data) if isinstance(v.data, str) else v.data)
        print(s["name"], "ok", round(time.time() - t), "s", flush=True); return True
    except Exception as e:
        print(s["name"], "ERROR", str(e)[:500], flush=True); return False
shots = [s for s in spec["shots"] if not only or s["name"] in only]
if run(shots[0]):                       # first shot proves key + billing before the rest
    with ThreadPoolExecutor(3) as ex: list(ex.map(run, shots[1:]))
