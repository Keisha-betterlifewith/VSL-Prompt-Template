#!/usr/bin/env python3
"""Word-timed transcript plus a Whisper cross-check. Models come from GitHub releases (no Hugging Face needed).
Usage: transcribe.py VIDEO OUT_words.json [--models DIR]     Needs: pip install sherpa-onnx soundfile numpy; ffmpeg
Prints word timings (Parakeet) and phrase text (Whisper). Where they disagree, trust neither: listen or ask."""
import json, os, re, subprocess, sys, tarfile, tempfile, urllib.request
import soundfile as sf
args = [a for a in sys.argv[1:] if not a.startswith("--")]
models = sys.argv[sys.argv.index("--models") + 1] if "--models" in sys.argv else os.path.expanduser("~/.cache/reel-models")
if "--models" in sys.argv: args.remove(models)
src, out = args[:2]
BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/"
def model(name):
    d = os.path.join(models, name)
    if not os.path.isdir(d):
        os.makedirs(models, exist_ok=True); print("downloading", name, flush=True)
        t = os.path.join(models, name + ".tar.bz2"); urllib.request.urlretrieve(BASE + name + ".tar.bz2", t)
        with tarfile.open(t) as z: z.extractall(models, filter="data")
        os.remove(t)
    return d + "/"
import sherpa_onnx
P = model("sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8"); W = model("sherpa-onnx-whisper-small.en")
wav = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "16000", wav], check=True)
a, sr = sf.read(wav, dtype="float32"); D = len(a) / sr
log = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=n=-32dB:d=0.3", "-f", "null", "-"], capture_output=True, text=True).stderr
mids = [(float(s) + float(e)) / 2 for s, e in zip(re.findall(r"silence_start: (-?[\d.]+)", log), re.findall(r"silence_end: ([\d.]+)", log))]
cuts = [0.0]                                   # chunks of at most ~24 s, split at pauses where possible
while D - cuts[-1] > 24:
    ok = [m for m in mids if cuts[-1] + 4 < m <= cuts[-1] + 24]; cuts.append(ok[-1] if ok else cuts[-1] + 24)
cuts.append(D); chunks = list(zip(cuts, cuts[1:]))
pk = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=P + "encoder.int8.onnx", decoder=P + "decoder.int8.onnx", joiner=P + "joiner.int8.onnx",
    tokens=P + "tokens.txt", model_type="nemo_transducer", num_threads=4)
wh = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W + "small.en-encoder.int8.onnx", decoder=W + "small.en-decoder.int8.onnx",
    tokens=W + "small.en-tokens.txt", num_threads=4)
def rec(r, s, e):
    x = r.create_stream(); x.accept_waveform(sr, a[int(s * sr):int(e * sr)]); r.decode_stream(x); return x.result
words = []
for s, e in chunks:
    r = rec(pk, s, e); ts = list(r.timestamps); du = list(getattr(r, "durations", []) or []); first = True
    for i, (tok, t) in enumerate(zip(r.tokens, ts)):
        end = s + t + (du[i] if i < len(du) else 0.16)
        if first or tok.startswith((" ", "\u2581")): words.append({"word": tok.strip(" \u2581"), "start": round(s + t, 3), "end": round(end, 3)}); first = False
        else: words[-1]["word"] += tok; words[-1]["end"] = round(end, 3)
json.dump(words, open(out, "w"))
print(" ".join(f"{i}:{w['word']}[{w['start']:.2f}-{w['end']:.2f}]" for i, w in enumerate(words)))
print("\nWHISPER CHECK"); [print(f"{s:6.1f}-{e:6.1f} {rec(wh, s, e).text.strip()}") for s, e in chunks]
