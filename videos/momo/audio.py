# Gentle original kids' score + SFX, ducked under the voices. Cues come from timeline.json.
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; sys.path.insert(0, H + '/../../templates/audio')
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
from dsp import SR, ns, rng, lp, hp, bp
from instruments import m2f, brass, glock, pluck, cymbal, timpani, brush, snare, triangle, musicbox
J = json.load(open(H + '/timeline.json')); D = J['dur']; L = {l['id']: l for l in J['lines']}
s = lambda i: L[i]['t']; e = lambda i: L[i]['t'] + L[i]['d']
N = ns(D + 4); mus, fx = np.zeros((2, N)), np.zeros((2, N)); R = rng(5)
def put(b, t, y, g=1., pan=0.):
    i = ns(max(t, 0)); y = np.asarray(y); y = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)]) if y.ndim == 1 else y; n = min(y.shape[1], N - i); b[:, i:i + n] += g * y[:, :n]
T = lambda d: np.arange(ns(d)) / SR
def sweep(d, a, b): x = T(d); return np.sin(2 * np.pi * np.cumsum(a + (b - a) * x / d) / SR) * np.sin(np.pi * x / d)
def kick(): x = T(.3); return np.sin(2 * np.pi * (52 * x + 5 * (1 - np.exp(-x / .025)))) * np.exp(-x / .09)
B = .6; CH = [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79]]
MEL = [(0, 76), (1, 79), (1.5, 76), (2, 72), (4, 76), (4.5, 77), (5, 76), (6, 69), (8, 81), (9, 79), (9.5, 77), (10, 76), (12, 74), (13, 76), (13.5, 74), (14, 71), (15, 74)]
def music(a, b, full=False, mel=True):
    k = 0
    while a + k * B < b - .15:
        t = a + k * B; ch = CH[(k // 4) % 4]; put(mus, t, pluck(m2f(ch[0] - 12 if k % 2 == 0 else ch[0] - 5), .8, R, .6, .3), .5)
        for i, m in enumerate(ch): put(mus, t + B / 2 + i * .012, pluck(m2f(m), .6, R, .5, .7), .17, .25)
        put(mus, t + B / 2, brush(.4, R, .1), .2, -.4)
        if full: put(mus, t, kick(), .5); k % 2 and put(mus, t, snare(.35, R), .15)
        if mel:
            for q, m in MEL:
                if int(q) == k % 16: put(mus, t + (q % 1) * B, glock(m2f(m), .5, R, 1.1), .17, .3); put(mus, t + (q % 1) * B, musicbox(m2f(m), .5, R), .12, -.2)
        k += 1
pop = e('yum') + 1.25; up = e('three') + .1
music(.1, pop); music(s('help') - .1, s('where') - .3, mel=False); music(s('keep'), s('secret') - .1)
music(s('secret') + .1, s('count') - .2, mel=False); music(s('yay') - .1, s('sad') - .3, True); music(s('sad'), D - 2.0)
# tiptoe pizzicato: crab sneaks past
t = s('where'); i = 0
while t < s('behind') - .1: put(mus, t, pluck(m2f([48, 51, 53, 54, 55, 54, 53, 51][i % 8] + 12), .8, R, .3, .3), .42); t += .3; i += 1
# SFX
def bub(t, n=3, g=.10):
    for i in range(n): f = R.uniform(350, 900); put(fx, t + i * R.uniform(.05, .1), sweep(R.uniform(.05, .11), f, f * 2.1), g, R.uniform(-.6, .6))
def ding(t, g=.16):
    for i, m in enumerate([84, 88, 91, 96]): put(fx, t + i * .055, glock(m2f(m), .6, R), g, i * .2 - .3)
put(fx, .25, sweep(.4, 300, 900), .16); bub(.4, 8)
x = T(1.3); put(fx, s('swim') + .8, lp(R.standard_normal(len(x)), 1500) * np.sin(np.pi * x / 1.3) ** 2, .24); bub(s('swim') + 1, 9)
put(fx, s('cookie') + .3, sweep(.12, 500, 1100), .16)
for k in range(4): # crunches
    for j in range(5): x = T(.05); put(fx, e('yum') + .1 + k * .3 + j * .022 + R.uniform(0, .01), bp(R.standard_normal(len(x)), 1200, 6000) * np.exp(-x / .009), .38)
put(fx, pop, sweep(.07, 500, 1900), .45); put(fx, pop + .05, sweep(.9, 1500, 500), .10); ding(pop + .75, .05)
for i, m in enumerate([64, 63, 62]): put(fx, e('uhoh') + i * .12, pluck(m2f(m), .7, R, .3, .4), .3)
x = T(.5); put(fx, e('rock') + .1, lp(R.standard_normal(len(x)), 500) * np.sin(np.pi * x / .5), .5); put(fx, e('no1') + .35, kick(), .6)
for k in range(2): x = T(.9); put(fx, e('rock') + .45 + k * 1.9, bp(R.standard_normal(len(x)), 200, 700) * np.sin(np.pi * x / .9) ** 2, .10, .5)
x = T(.45); put(fx, e('weed') + .12, bp(R.standard_normal(len(x)), 1500, 5000) * np.sin(np.pi * x / .45) ** 2, .16); put(fx, e('weed') + .3, sweep(.15, 400, 1000), .2)
ding(s('there') - .05); put(fx, s('crab') + .02, sweep(.12, 600, 1300), .12); put(fx, s('crab') + .6, sweep(.12, 1200, 500), .10)
put(fx, s('fact') - .1, sweep(.14, 400, 1100), .2); put(fx, s('fact') + .7, sweep(.7, 1400, 350), .10); put(fx, s('fact') + 1.9, sweep(.1, 500, 1500), .25); ding(s('fact') + 2.0, .10)
for i, k in enumerate(['one', 'two', 'three']): put(fx, s(k) - .03, brass(m2f(60 + [0, 4, 7][i]), .22, .8, R, 'stab'), .2); put(fx, s(k) - .03, kick(), .6)
for i in range(6): put(fx, s('three') + .3 + i * .07, snare(.2 + i * .05, R, .12), .2)
put(fx, up, sweep(.08, 500, 2000), .4); put(fx, up, cymbal(.6, R), .22); ding(up + .05, .22); put(fx, up + .1, triangle(.6, R), .25)
for m in (60, 64, 67, 72): put(fx, up + .1, brass(m2f(m), .5, .8, R, 'stab'), .13)
bub(e('bye'), 8); q = D - 1.9
for t, m in [(0, 79), (.2, 81), (.4, 83), (.6, 84)]: put(mus, q + t, glock(m2f(m), .7, R), .24)
for m in (48, 60, 64, 67, 72): put(mus, q + .6, pluck(m2f(m), .8, R, 1.0, .5), .35)
put(fx, D - .4, sweep(.1, 500, 1500), .25)
for t in np.arange(.5, D - 2, 1.3): bub(t + R.uniform(0, .6), 2, .025)
# mix: duck music under speech
v = wavfile.read(H + '/out/voice.wav')[1].astype(float) / 32768; v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = hp(v, 110)
env = np.sqrt(np.maximum(lp(v ** 2, 4, 1), 0)); duck = 1 - .62 * np.clip(env / .05, 0, 1)
ir = lp(np.random.default_rng(2).standard_normal((2, ns(.8))), 6000) * np.exp(-T(.8) / .18); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
bed = mus * duck * .55 + fx * (.6 + .4 * duck) * .7; bed += .15 * fftconvolve(bed, ir, axes=1)[:, :N]
vv = np.stack([v, v]) * 1.55; vv += .05 * fftconvolve(vv, ir, axes=1)[:, :N]
sp = env > .03; r = lambda z: 20 * np.log10(np.sqrt((z[:, sp] ** 2).mean())); print('voice minus bed during speech: %.1f dB' % (r(vv) - r(bed)))
m = (vv + bed)[:, :ns(D)]; m = np.tanh(m * 1.05); m[:, -ns(.25):] *= np.linspace(1, 0, ns(.25)); m *= .89 / np.abs(m).max()
wavfile.write(H + '/out/mix.wav', SR, (m.T * 32767).astype(np.int16))
