"""Speaks every line of the script with Kokoro-82M (Apache-2.0) and lays them on a timeline.
usage: python audio/voice.py <kokoro.onnx> <voices dir>   ->  build/voice.wav + timeline.json"""
import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
model, vdir = sys.argv[1:3]
SR = 24000
names = [f[:-4] for f in os.listdir(vdir) if f.endswith('.bin')]
os.makedirs('build', exist_ok=True)
np.savez('build/voices.npz', **{n: np.fromfile(f'{vdir}/{n}.bin', np.float32).reshape(-1, 1, 256) for n in names})
K = Kokoro(model, 'build/voices.npz')

N, B, ALL = 'narrator', 'blueberry', 'crowd'
# id, who, text, silence after (s)
LINES = [
 ('uhoh',   N, "Uh oh!", .25),
 ('lost',   N, "The rainbow lost all its colors!", .35),
 ('who',    N, "Who can help? The fruits can!", .45),
 ('red',    N, "Red!", .3),
 ('straw',  N, "Here comes Strawberry!", .3),
 ('straw2', N, "She wears her tiny seeds on the outside.", 1.45),
 ('orange', N, "Orange!", .3),
 ('orng',   N, "Here comes... Orange!", .3),
 ('orng2',  N, "Round and round and round he rolls.", 1.45),
 ('yellow', N, "Yellow!", .3),
 ('ban',    N, "Here comes Banana!", .3),
 ('ban2',   N, "He's curved, just like a big smile.", 1.45),
 ('green',  N, "Green!", .3),
 ('pear',   N, "Here comes Pear!", .3),
 ('pear2',  N, "Small on top, big on the bottom. Wiggle, wiggle!", 1.45),
 ('purple', N, "Purple!", .3),
 ('grape',  N, "Here come the Grapes!", .3),
 ('grape2', N, "They do everything together.", 1.45),
 ('wait',   N, "But wait! One color is missing.", .3),
 ('where',  N, "Where is blue?", .7),
 ('down',   B, "Um... down here!", .35),
 ('blueb',  N, "It's little Blueberry!", .3),
 ('small',  B, "But I'm too small.", .4),
 ('no',     ALL, "No, you're not!", .3),
 ('one',    N, "One!", .3),
 ('two',    N, "Two!", .3),
 ('three',  N, "Three!", .2),
 ('jump',   ALL, "Jump!", 1.35),
 ('blue',   N, "Blue!", .3),
 ('back',   N, "The rainbow is back!", .2),
 ('yay',    ALL, "Yay!", .55),
 ('c1',     N, "Red,", .1), ('c2', N, "orange,", .1), ('c3', N, "yellow,", .1),
 ('c4',     N, "green,", .1), ('c5', N, "blue,", .1), ('c6', N, "and purple!", .45),
 ('moral',  N, "Even the smallest fruit can finish a rainbow.", .5),
 ('fav',    N, "Which fruit is your favorite?", 1.7),
]
def trim(x, th=.012):
    i = np.where(np.abs(x) > th)[0]
    return x[max(0, i[0]-240):i[-1]+960]
def say(t, v, sp, up=1.0):
    x, _ = K.create(t, voice=v, speed=sp/up, lang='en-us')
    x = trim(x)
    if up != 1: x = resample_poly(x, 100, int(round(100*up)))
    return x / np.sqrt(np.mean(x**2) + 1e-9) * .1
t, out, tl = .35, np.zeros(SR*90), []
for id, who, text, gap in LINES:
    if who == N: x = say(text, 'af_heart', .9)
    elif who == B: x = say(text, 'af_sky', .95, 1.3) * .95
    else:
        parts = [say(text, v, .95, u) for v, u in (('af_sky',1.32),('af_bella',1.18),('am_puck',1.35),('am_michael',1.25),('af_heart',1.4))]
        x = np.zeros(max(map(len, parts)) + 1500)
        for k, p in enumerate(parts): x[k*300:k*300+len(p)] += p*(.95 if k == 0 else .22)   # one clear lead, friends behind
    i = int(t*SR); out[i:i+len(x)] += x
    d = len(x)/SR
    env = [round(float(np.sqrt(np.mean(x[int(j*SR/30):int((j+1)*SR/30)]**2)))*6, 2) for j in range(int(d*30))]
    tl.append(dict(id=id, who=who, text=text, t=round(t,3), d=round(d,3), env=env if who != N else None))
    t += d + gap
sf.write('build/voice.wav', out[:int(t*SR)] / np.abs(out).max() * .9, SR)
json.dump(dict(duration=round(t,2), lines=tl), open('timeline.json','w'), indent=0)
for l in tl: print(f"{l['t']:6.2f} {l['d']:5.2f} {l['id']:7s} {l['text']}")
print('total', t)
