# Voices (Kokoro TTS, Apache-2.0) -> out/voice.wav + timeline.json (line times and 30 fps lip-sync).
# Needs models/kokoro-v1.0.onnx and models/voices-v1.0.bin (kokoro-onnx GitHub releases).
import os, json, numpy as np
from scipy.signal import resample_poly
from scipy.io import wavfile
from kokoro_onnx import Kokoro
H = os.path.dirname(os.path.abspath(__file__)); K = Kokoro(H + '/models/kokoro-v1.0.onnx', H + '/models/voices-v1.0.bin')
VO = {'momo': ('af_heart', .66, 1.18), 'crab': ('am_puck', .86, .93)}  # voice, speed, pitch factor
# id, who, text, silence after (s)
LINES = [('hi', 'momo', "Hi, friends! I'm Momo!", .25), ('hi2', 'momo', "I'm a little shark!", .45), ('swim', 'momo', "I love to swim! Woo hoo!", .9),
 ('cookie', 'momo', "And I love crunchy cookies!", .3), ('yum', 'momo', "Yummy!", 2.1),
 ('uhoh', 'momo', "Uh oh!", .4), ('tooth', 'momo', "My tooth fell out!", .4), ('help', 'momo', "Can you help me find it?", .7),
 ('rock', 'momo', "Is it under the rock?", 1.1), ('no1', 'momo', "No! Just a sleepy snail.", .6),
 ('weed', 'momo', "Is it behind the seaweed?", 1.0), ('no2', 'momo', "No! Hello, octopus!", .7),
 ('where', 'momo', "Hmm. Where is my tooth?", 2.2), ('behind', 'momo', "Behind me?", .7), ('there', 'momo', "There it is!", .4),
 ('crab', 'crab', "Oh! I thought it was a hat!", .5), ('keep', 'momo', "Ha ha! You can keep it!", .7),
 ('secret', 'momo', "Do you want to know a secret?", .5), ('fact', 'momo', "When a shark loses a tooth, a new one grows!", .6),
 ('count', 'momo', "Count with me!", .5), ('one', 'momo', "One!", .55), ('two', 'momo', "Two!", .55), ('three', 'momo', "Three!", 1.1),
 ('yay', 'momo', "Yay! I have a new tooth!", .6), ('sad', 'momo', "So if you lose a tooth, don't be sad.", .3), ('grow', 'momo', "A new one will grow for you, too!", .7),
 ('bye', 'momo', "Bye bye, friends! Keep smiling!", 2.2)]
SR = 48000; t = 1.1; tl = []; clips = []
for id, who, text, gap in LINES:
    v, sp, p = VO[who]; a, sr = K.create(text, voice=v, speed=sp)
    a = resample_poly(a, 200, int(round(100 * p)))  # 24k -> 48k, raised pitch
    e = np.where(np.abs(a) > .015)[0]; a = a[max(0, e[0] - 1200):e[-1] + 2400]; a = a / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * .16
    n = 1600; k = int(np.ceil(len(a) / n)); b = np.pad(a, (0, k * n - len(a))).reshape(k, n); rms = np.sqrt((b ** 2).mean(1)); op = np.clip((rms - .02) / .2, 0, 1) ** .7
    F = np.abs(np.fft.rfft(b * np.hanning(n), axis=1)); f = np.fft.rfftfreq(n, 1 / SR); m = (f > 300) & (f < 4500); cen = (F[:, m] * f[m]).sum(1) / (F[:, m].sum(1) + 1e-6); wide = np.clip((cen - 900) / 1300, 0, 1)
    op = np.convolve(np.pad(op, 1, 'edge'), [.2, .6, .2], 'valid'); wide = np.convolve(np.pad(wide, 1, 'edge'), [.25, .5, .25], 'valid')
    tl.append(dict(id=id, who=who, text=text, t=round(t, 3), d=round(len(a) / SR, 3), open=[round(float(x), 2) for x in op], wide=[round(float(x), 2) for x in wide])); clips.append((t, a)); t += len(a) / SR + gap
out = np.zeros(int((t + .1) * SR))
for s, a in clips: i = int(s * SR); out[i:i + len(a)] += a
wavfile.write(H + '/out/voice.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
json.dump(dict(dur=round(t, 2), lines=tl), open(H + '/timeline.json', 'w'))
for l in tl: print(f"{l['t']:6.2f} {l['d']:.2f} {l['id']:7s} {l['text']}")
print('dur', t)
