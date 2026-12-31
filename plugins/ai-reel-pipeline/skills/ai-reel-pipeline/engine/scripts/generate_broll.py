#!/usr/bin/env python3
"""Generate B-roll with Gemini Omni (Google's replacement for the retired Veo models).
Usage: GOOGLE_API_KEY=... generate_broll.py shots.json OUT_DIR [clip names...]
Runs as tracked background jobs: ids are saved in OUT_DIR/jobs.json, so a re-run resumes a
job instead of paying for it twice. Existing clips are never regenerated."""
import base64, json, os, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from google import genai
MODEL = "gemini-omni-1.2-flash"
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; only = sys.argv[3:]
os.makedirs(out, exist_ok=True)
jp = os.path.join(out, "jobs.json"); jobs = json.load(open(jp)) if os.path.exists(jp) else {}
lock = threading.Lock()
# Fail fast on a project without billing: the SDK would otherwise retry the 429 silently for minutes.
import urllib.request, urllib.error
def preflight():
    """An invalid duration is rejected before anything is generated; a Free Tier project answers 429 instead."""
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", method="POST",
        headers={"x-goog-api-key": os.environ["GOOGLE_API_KEY"], "content-type": "application/json"},
        data=json.dumps({"model": MODEL, "background": True, "input": "x", "response_format": {"type": "video", "duration": "999s"}}).encode())
    try: urllib.request.urlopen(req, timeout=30)
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        if e.code in (401, 403, 429): sys.exit(f"Cannot generate ({e.code}): {body[:400]}")
preflight()
client = genai.Client(api_key=os.environ["GOOGLE_API_KEY"], http_options={"api_version": "v1beta", "timeout": 60000})
full = threading.Event()
def submit(body):
    """Plain request instead of the SDK, which retries a used-up daily limit silently for many minutes."""
    if full.is_set(): raise RuntimeError("skipped: Google's daily limit is used up")
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", method="POST",
        headers={"x-goog-api-key": os.environ["GOOGLE_API_KEY"], "content-type": "application/json"}, data=json.dumps(body).encode())
    try: return json.load(urllib.request.urlopen(req, timeout=90))
    except urllib.error.HTTPError as e:
        if e.code == 429: full.set()
        raise RuntimeError(f"{e.code} {e.read().decode()[:400]}")
def run(s, tries=4):
    """Failed jobs are dropped so they can be sent again; "high demand" failures wait and retry by themselves."""
    for k in range(tries):
        why = attempt(s)
        if not why: return
        if "UNAVAILABLE" not in why and "high demand" not in why: break
        if k < tries - 1: print(s["name"], "Google is busy, retrying", flush=True); time.sleep(30 * (k + 1))
    print(s["name"], "NOT MADE:", why, flush=True)
def attempt(s):
    n = s["name"]; p = os.path.join(out, n + ".mp4")
    if os.path.exists(p): return
    t = time.time()
    try:
        if n not in jobs:
            text = spec["style_prefix"] + " " + s["prompt"]; inp = text
            if s.get("ref"):
                inp = [{"type": "image", "mime_type": "image/jpeg", "data": base64.b64encode(open(s["ref"], "rb").read()).decode()},
                       {"type": "text", "text": text}]
            r = submit({"model": MODEL, "input": inp, "background": True,
                "response_format": {"type": "video", "aspect_ratio": "9:16", "resolution": "720p", "duration": s["duration"]}})
            with lock: jobs[n] = r["id"]; json.dump(jobs, open(jp, "w"))
            print(n, "submitted", r.get("status"), flush=True)
        while time.time() - t < 600:
            r = client.interactions.get(jobs[n])
            if r.status not in ("in_progress", "queued"): break
            time.sleep(8)
        v = getattr(r, "output_video", None)
        if v is None:
            if r.status in ("in_progress", "queued"): return "still running at Google; run again later to collect it"
            with lock: jobs.pop(n, None); json.dump(jobs, open(jp, "w"))
            return f"{r.status} " + str(getattr(r, "errors", None) or getattr(r, "error", "") or r)[-400:]
        data = v.data
        if not data and v.uri:
            data = client.files.download(file=v.uri)
        open(p, "wb").write(base64.b64decode(data) if isinstance(data, str) else data)
        print(n, "ok", round(time.time() - t), "s", flush=True)
    except Exception as e: return f"{type(e).__name__} {str(e)[:500]}"
shots = [s for s in spec["shots"] if not only or s["name"] in only]
with ThreadPoolExecutor(3) as ex: list(ex.map(run, shots))
