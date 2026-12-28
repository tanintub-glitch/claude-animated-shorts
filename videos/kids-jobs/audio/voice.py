# Narration: SCRIPT.md lines -> voice/voice.wav (48 kHz mono) + src/timing.json (scene starts + word times).
# Needs kokoro-onnx + sherpa-onnx; MODELS holds kokoro-v1.0.onnx, voices-v1.0.bin and a sherpa transducer with timestamps
# (all are downloads from the GitHub releases of kokoro-onnx and sherpa-onnx).
import json, os, re, sys, glob
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
import sherpa_onnx
M = os.environ["MODELS"]; here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
VOICE, SPEED = "af_heart", 0.93
LEAD, GAP, TAIL = 0.5, 0.72, 4.2   # s before the first word, between lines, after the last word
lines = re.findall(r"^- (\w+): (.+)$", open(root + "/SCRIPT.md", encoding="utf-8").read(), re.M)
k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
a = glob.glob(M + "/sherpa-onnx-nemo-parakeet*")[0]
g = lambda p: glob.glob(f"{a}/{p}*.onnx")[0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=g("encoder"), decoder=g("decoder"), joiner=g("joiner"), tokens=a + "/tokens.txt", model_type="nemo_transducer", num_threads=4)
SR = 48000; out = [np.zeros(int(LEAD * SR))]; t = LEAD; scenes = []
for i, (sid, text) in enumerate(lines):
    x, sr = k.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    x = np.asarray(x, float).ravel()
    e = np.convolve(np.abs(x), np.ones(480) / 480, "same"); on = np.where(e > 0.006)[0]
    x = x[max(0, on[0] - 480): on[-1] + 1900]
    s = rec.create_stream(); s.accept_waveform(sr, x.astype(np.float32)); rec.decode_stream(s); r = s.result
    words = []
    for tok, ts in zip(r.tokens, r.timestamps):
        if tok.startswith((" ", "\u2581")) or not words: words.append([tok.strip(" \u2581"), round(t + ts, 3)])
        else: words[-1][0] += tok
    y = resample_poly(x, SR // 1000, sr // 1000)
    y *= 0.12 / np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2))
    d = len(y) / SR
    scenes.append({"id": sid, "t0": round(t, 3), "t1": round(t + d, 3), "words": words}); print(sid, round(t, 2), round(d, 2), r.text)
    last = i == len(lines) - 1
    out += [y, np.zeros(int((TAIL if last else GAP) * SR))]; t += d + (TAIL if last else GAP)
v = np.concatenate(out)
sf.write(root + "/voice/voice.wav", v / max(1, np.abs(v).max() / 0.97), SR, subtype="PCM_16")
json.dump({"dur": round(len(v) / SR, 3), "scenes": scenes}, open(root + "/src/timing.json", "w"), indent=1)
print("total", len(v) / SR)
