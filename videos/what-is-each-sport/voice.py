"""SCRIPT.md -> build/voice.wav + build/timeline.json. Every scene and action is timed from the measured lines.
Usage: python3 voice.py pico | python3 voice.py piper <voice.onnx>"""
import json, os, re, subprocess, sys, wave
import numpy as np
from scipy import signal
SR, FPS = 48000, 30
LEAD, TAIL = 0.42, 0.62                       # quiet either side of a scene (the ball transition lives here)
GAP = 0.20
os.makedirs("build", exist_ok=True)
engine = sys.argv[1] if len(sys.argv) > 1 else "pico"
if engine == "piper":
    from piper_tts import PiperVoice, SynthesisConfig
    pv = PiperVoice.load(sys.argv[2])

def take(text):
    f = "build/_l.wav"
    if engine == "piper":
        with wave.open(f, "wb") as w:
            pv.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=1.12, noise_scale=0.5, noise_w_scale=0.6))
    else:
        subprocess.run(["pico2wave", "-l", "en-US", "-w", f, f'<pitch level="112"><speed level="98">{text}</speed></pitch>'], check=True)
    with wave.open(f) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
    x = signal.resample_poly(x, SR, sr)
    e = np.convolve(np.abs(x), np.ones(480) / 480, "same"); on = np.where(e > 0.006)[0]
    return x[max(0, on[0] - 2600): on[-1] + 3600]

try:  # with faster-whisper installed, re-record a line until a listener hears every word
    from faster_whisper import WhisperModel
    ear = WhisperModel("base.en", compute_type="int8")
except ImportError:
    ear = None
words = lambda s: re.sub(r"[^a-z ]", "", s.lower().replace("-", " ")).split()
def synth(text):
    best = None
    for n in range(8 if ear and engine == "piper" else 1):
        x = take(text)
        if not ear: return x
        y = signal.resample_poly(np.pad(x, (9600, 14400)), 1, 3).astype("float32")
        heard = " ".join(s.text for s in ear.transcribe(y, language="en")[0])
        a, b = words(text), words(heard); miss = len(set(a) ^ set(b))
        if best is None or miss < best[0]: best = (miss, x, heard)
        if not miss: break
    if best[0]: print("  check:", text, "->", best[2])
    return best[1]

scenes, parts, t = [], [], 0.0
for m in re.finditer(r"- \*\*(.+?):\*\* (.+)", open("SCRIPT.md").read()):
    s0, cues = t, []
    t += 0.25 if not scenes else LEAD
    for line in m[2].split(" / "):
        x = synth(line)
        cues.append([round(t - s0, 3), round(t - s0 + len(x) / SR, 3)])
        parts.append((t, x)); t += len(x) / SR + (GAP if line[-1] != "," else 0.10)
        if line in ("Ready?", "Set?"): t += 0.35
    t += TAIL - GAP + (1.3 if m[1] == "Outro" else 0)
    t = round(t * FPS) / FPS
    scenes.append(dict(id=m[1].lower().replace(" ", ""), start=round(s0, 4), dur=round(t - s0, 4), cues=cues))
y = np.zeros(int(round(t * SR)))
for a, x in parts:
    i = int(a * SR); y[i:i + len(x)] += x
y *= 0.7 / np.abs(y).max()
with wave.open("build/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
json.dump(dict(fps=FPS, dur=round(t, 4), frames=round(t * FPS), scenes=scenes), open("build/timeline.json", "w"), indent=1)
print(round(t, 2), "s"); [print(s["id"], s["start"], s["dur"], s["cues"]) for s in scenes]
