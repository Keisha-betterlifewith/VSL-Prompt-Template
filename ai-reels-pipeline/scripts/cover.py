#!/usr/bin/env python3
"""Reel cover from a real frame of the video. Two steps, run from the project root:
  cover.py frames VIDEO reels/ID          -> reels/ID/cover-frames.jpg (numbered by second; pick one by eye)
  cover.py make VIDEO reels/ID SECOND [OPT] (OPT=B2 reads cover-B2.json) -> cuts out the subject, renders reels/ID/cover.json to out/ID-cover.png
Needs: pip install "rembg[cpu]" opencv-python-headless. The subject's face and body are never altered."""
import glob, json, os, shutil, subprocess, sys, tempfile, urllib.request
import cv2, numpy as np
cmd, video, reel = sys.argv[1:4]; rid = os.path.basename(reel.rstrip("/"))
run = lambda *a: subprocess.run(a, check=True)
if cmd == "frames":
    t = tempfile.mkdtemp(); run("ffmpeg", "-v", "error", "-i", video, "-vf", "fps=2,scale=360:-1", "-q:v", "3", t + "/%04d.jpg")
    fs = []
    for f in glob.glob(t + "/*.jpg"):
        g = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2GRAY); h = g.shape[0]
        fs.append((cv2.Laplacian(g[int(.2 * h):int(.55 * h)], cv2.CV_64F).var(), int(os.path.basename(f)[:-4]), f))
    pick = []
    for _, n, f in sorted(fs, reverse=True):          # sharpest frames, spread across the video
        if all(abs(n - p[0]) > 4 for p in pick): pick.append((n, f))
        if len(pick) == 21: break
    ims = []
    for n, f in sorted(pick):
        i = cv2.imread(f); cv2.putText(i, str((n - 1) / 2), (8, 40), 0, 1.2, (255, 255, 255), 3); ims.append(i)
    while len(ims) % 7: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(reel + "/cover-frames.jpg", np.vstack([np.hstack(ims[k:k + 7]) for k in range(0, len(ims), 7)]))
    print("look at", reel + "/cover-frames.jpg"); sys.exit()
sec = sys.argv[4]; d = f"public/covers/{rid}"; os.makedirs(d, exist_ok=True); os.makedirs("out", exist_ok=True)
tagf = d + "/second.txt"; cached = os.path.exists(tagf) and open(tagf).read() == sec   # text tweaks skip the slow cut-out
if not cached: run("ffmpeg", "-v", "error", "-y", "-ss", sec, "-i", video, "-frames:v", "1", "-vf", "scale=1080:-1:flags=lanczos", d + "/frame.png")
def render(c, name):
    p = tempfile.mktemp(suffix=".json"); json.dump({"cover": c}, open(p, "w"))
    b = sorted(glob.glob("/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell"))
    run("npx", "remotion", "still", "src/index.ts", "Cover", f"out/{name}-cover.png", "--props=" + p, "--log=error", *([f"--browser-executable={b[-1]}"] if b else []))
    i = cv2.imread(f"out/{name}-cover.png")            # phone-size check: full cover beside the 3:4 profile-grid crop
    a, g = cv2.resize(i, (360, 640), interpolation=cv2.INTER_AREA), cv2.resize(i[240:1680], (300, 400), interpolation=cv2.INTER_AREA)
    s = np.full((640, 700, 3), 255, np.uint8); s[:, :360] = a; s[120:520, 385:685] = g; cv2.imwrite(f"out/{name}-cover-check.jpg", s)
    print(f"out/{name}-cover.png")
opt = sys.argv[5] if len(sys.argv) > 5 else ""        # e.g. B2 reads cover-B2.json
conf = json.load(open(f"{reel}/cover{'-' + opt if opt else ''}.json"))
if conf.get("layout") == "chest":
    fr = f"{d}/chest-{sec}.png"; run("ffmpeg", "-v", "error", "-y", "-ss", sec, "-i", video, "-frames:v", "1", "-vf", "scale=1080:-1:flags=lanczos", fr)
    conf.update(frame=fr[len("public/"):], subject=""); render(conf, rid + ("-" + opt if opt else "")); sys.exit()
m = os.path.expanduser("~/.u2net/birefnet-general-lite.onnx")
if not os.path.exists(m):
    os.makedirs(os.path.dirname(m), exist_ok=True)
    urllib.request.urlretrieve("https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx", m)
if not cached:
    from rembg import new_session, remove
    open(d + "/subject.png", "wb").write(remove(open(d + "/frame.png", "rb").read(), session=new_session("birefnet-general-lite"), post_process_mask=False))
    open(tagf, "w").write(sec)
if conf.get("clothes"):
    # "clothes": [[x, y], ...] points (1080x1920 frame) on clothing the cut-out missed; same-colored cloth there is put back.
    im = cv2.imread(d + "/frame.png"); sub = cv2.imread(d + "/subject.png", cv2.IMREAD_UNCHANGED)
    lab = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 3), cv2.COLOR_BGR2LAB).astype(np.float32); add = np.zeros(im.shape[:2], np.uint8)
    for x, y in conf["clothes"]:
        q = lab - lab[y, x]; near = ((np.hypot(q[..., 1], q[..., 2]) < 26) & (abs(q[..., 0]) < 75)).astype(np.uint8)
        near[: int(im.shape[0] * .4)] = 0
        n, lb = cv2.connectedComponents(cv2.morphologyEx(near, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)))
        for k in range(1, n):
            if k == lb[y, x] or (lb == k).sum() > 1500: add[lb == k] = 255
    add = cv2.GaussianBlur(add, (0, 0), 1.6); al = np.maximum(sub[:, :, 3], add)
    sub[:, :, :3] = np.where((add > sub[:, :, 3])[:, :, None], im, sub[:, :, :3]); sub[:, :, 3] = al
    cv2.imwrite(d + "/subject-full.png", sub); subject = "subject-full.png"
else: subject = "subject.png"
# Clean room behind the subject: remove them, fill from the surroundings, then soften so it sits out of focus.
f = cv2.imread(d + "/frame.png"); al = cv2.imread(f"{d}/{subject}", cv2.IMREAD_UNCHANGED)[:, :, 3]
sm, ma = cv2.resize(f, (270, 480), interpolation=cv2.INTER_AREA), cv2.resize(al, (270, 480))
ma = cv2.dilate((ma > 12).astype(np.uint8) * 255, np.ones((13, 13), np.uint8))
fill = cv2.resize(cv2.GaussianBlur(cv2.inpaint(sm, ma, 5, cv2.INPAINT_TELEA), (0, 0), 7), (f.shape[1], f.shape[0]), interpolation=cv2.INTER_CUBIC)
w = cv2.GaussianBlur(cv2.resize(ma, (f.shape[1], f.shape[0])), (0, 0), 14)[:, :, None] / 255.0
cv2.imwrite(d + "/room.png", cv2.GaussianBlur((f * (1 - w) + fill * w).astype(np.uint8), (0, 0), 11))
c = conf; c.update(frame=f"covers/{rid}/frame.png", subject=f"covers/{rid}/{subject}", room=f"covers/{rid}/room.png")
render(c, rid + ("-" + opt if opt else ""))
