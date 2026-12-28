"""Record the narration (Kokoro TTS, local) and write timeline.json, which drives picture and sound.
usage: python voice.py <folder with kokoro-v1.0.onnx + voices-v1.0.bin> <out dir> [lines.py]
lines.py may define its own S (same shape as below) to narrate another short."""
import sys, json, os
import numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
M, OUT = sys.argv[1], sys.argv[2]
FPS, SR = 30, 48000
# scene, [(cue id, line, silence after)]
S = [
 ("hello", .5, [("hi", "Hi! I'm Pip!", .35), ("where", "Come fly with me, and let's find out where animals live!", .55)]),
 ("savanna", .5, [("sav", "This is the savanna. It's warm, and full of tall grass.", .3),
   ("lion", "Lions live here.", .9), ("ele", "And elephants, too!", 1.0),
   ("mam", "They are mammals.", .3), ("fur", "Mammals have fur or hair, and their babies drink milk.", .5)]),
 ("ocean", .8, [("sea", "Splash! Now we're in the ocean.", .35), ("fish", "This is where fish live.", .45),
   ("gill", "Fish breathe underwater with gills,", .1), ("fin", "and they swim with their fins. Swish, swish!", .6)]),
 ("desert", .5, [("des", "Phew! The desert is hot, and very dry.", .35), ("snake", "Snakes live here.", .8),
   ("liz", "And lizards, too!", .5), ("rep", "They are reptiles. Reptiles have dry skin, covered in scales.", .6)]),
 ("pond", .4, [("frog", "Who lives at the pond? A frog!", .9), ("amp", "Frogs are amphibians.", .35),
   ("tad", "They start out as tiny tadpoles in the water.", .3), ("hop", "Then they grow legs, and hop onto the land!", .9)]),
 ("ice", .5, [("brr", "Brrr! Antarctica is covered in ice.", .35), ("pen", "Penguins live here.", .6),
   ("bird", "Penguins are birds, just like me!", .35), ("egg", "Birds have feathers, and they hatch from eggs.", .8)]),
 ("garden", .5, [("gar", "Look closely in the garden.", .35), ("bee", "Bees, butterflies, and ladybugs live here.", .4),
   ("ins", "They are insects.", .3), ("six", "Every insect has six legs!", 1.7)]),
 ("earth", .6, [("types", "Mammals, fish, reptiles, amphibians, birds, and insects.", .4),
   ("home", "Every animal has a home.", .4), ("one", "And we all share one big home. The Earth!", .7), ("bye", "Bye bye!", 1.6)]),
]
if len(sys.argv) > 3: S = __import__("runpy").run_path(sys.argv[3])["S"]
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
t, parts, scenes, cues = 0.0, [], [], {}
def sil(d):
    global t
    n = round(d * SR); parts.append(np.zeros(n)); t += n / SR
for name, lead, lines in S:
    a = t; sil(lead)
    for cid, text, gap, *pitch in lines:   # optional 4th item: pitch factor for another character
        x, sr = k.create(text, voice="af_heart", speed=.93, lang="en-us")
        nz = np.where(np.abs(x) > .01)[0]; x = x[max(0, nz[0] - 400): nz[-1] + 1800]
        x = signal.resample_poly(x, SR, sr)
        # a touch higher, for a small bird (about +1 semitone; also shortens 6 %)
        x = signal.resample_poly(x, 17, 18)
        if pitch: x = signal.resample_poly(x, 100, round(100 * pitch[0]))
        cues[cid] = dict(t=round(t, 3), d=round(len(x) / SR, 3), text=text)
        parts.append(x); t += len(x) / SR; sil(gap)
    scenes.append(dict(id=name, a=round(a, 3), b=round(t, 3)))
v = np.concatenate(parts); v = v / np.abs(v).max() * .8
v = np.pad(v, (0, -len(v) % (SR // FPS)))
n = len(v) // (SR // FPS)
rms = np.sqrt((v.reshape(n, -1) ** 2).mean(1)); mouth = np.clip(rms / np.percentile(rms, 92), 0, 1)
sf.write(f"{OUT}/voice.wav", v, SR, subtype="PCM_24")
json.dump(dict(fps=FPS, frames=n, scenes=scenes, cues=cues, mouth=[round(float(m), 2) for m in mouth]), open(f"{OUT}/timeline.json", "w"))
print(n / FPS); print(scenes); print({k: (c["t"], c["d"]) for k, c in cues.items()})
