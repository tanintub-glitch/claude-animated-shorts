# Original synthesized soundtrack: island groove -> shark tension -> "Happy Birthday" (public-domain melody) + SFX.
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../templates/audio'))
import numpy as np
from scipy.io import wavfile
from dsp import SR, ns, rng, lp, hp, bp
from instruments import m2f, brass, glock, pluck, cymbal, timpani, brush, snare, whistle, pad, triangle
DUR, T0, BT = 30.6, 16.6, .44
BOOM = T0 + 13 * BT; BLOW = BOOM - .62
mix = np.zeros((2, ns(DUR + 4))); R = rng(7)
def put(t, y, g=1.0, pan=0.0):
    i = ns(max(t, 0)); y = np.asarray(y); y = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)]) if y.ndim == 1 else y
    n = min(y.shape[1], mix.shape[1] - i); mix[:, i:i + n] += g * y[:, :n]
def T(d): return np.arange(ns(d)) / SR
def kick(): t = T(.3); return np.sin(2 * np.pi * (52 * t + 5 * (1 - np.exp(-t / .025)))) * np.exp(-t / .09)
def clap():
    t = T(.2); n = bp(R.standard_normal(len(t)), 900, 5000); return n * (np.exp(-t / .05) + np.exp(-np.abs(t - .012) / .004) + np.exp(-np.abs(t - .024) / .004)) * .5
def whoosh(d, f=1200): t = T(d); return bp(R.standard_normal(len(t)), f * .5, f * 2) * np.sin(np.pi * t / d) ** 2
def strum(t, ch, v): [put(t + i * .011, pluck(m2f(m), v, R, .5, .75), .20, .25) for i, m in enumerate(ch)]
C, F, G, Am, D7, G7 = [60, 64, 67, 72], [60, 65, 69, 72], [59, 62, 67, 74], [60, 64, 69, 76], [62, 66, 69, 72], [59, 65, 67, 74]
# --- groove 0-9 s, 120 bpm
for k in range(18):
    t = k * .5; ch = [C, C, F, F, C, C, G, G, C, C, F, F, G, G, C, C, C, C][k]
    if t < 8.0:
        strum(t + .25, ch, .8); strum(t + .375, ch, .45)
        put(t, pluck(m2f(ch[0] - 24 if k % 2 == 0 else ch[0] - 17), .9, R, .6, .3), .55)
        for q in (0, .25): put(t + q, brush(.5 if q else .3, R, .12), .28, -.4)
        if t >= 4: put(t, kick(), .5); (k % 2) and put(t, clap(), .22)
mel = [(0, .5, 76, .8), (.5, .25, 79, .7), (.75, .5, 81, .8), (1.25, .7, 79, .8), (2, .5, 76, .7), (2.5, .25, 74, .7), (2.75, 1.0, 72, .8)]
t0, y = whistle(mel, R); put(.15 + t0, y[ns(max(0, -t0 - .15)):], .22)
for i, m in enumerate([72, 76, 79, 76, 77, 81, 84, 81, 79, 83, 86, 83]): put(4 + i * .25, glock(m2f(m + 12), .5, R, .8), .13, .3)
for t in (4.5, 5.25, 6.0): put(t - .1, whoosh(.25), .18)
put(7, brass(m2f(60), .5, .9, R, 'stab'), .3); put(7, brass(m2f(64), .5, .9, R, 'stab'), .25); put(7, brass(m2f(67), .5, .9, R, 'stab'), .25); put(7, cymbal(.5, R), .22); put(7, kick(), .8)
for i, m in enumerate([96, 100, 103, 108]): put(7.4 + i * .06, glock(m2f(m), .6, R, 1.2), .12)
for t, f in ((1.0, 1), (1.35, 1.1), (3.1, .95)): # gulls
    x = T(.28); fr = f * (1500 + 900 * np.sin(np.pi * x / .28)); ph = 2 * np.pi * np.cumsum(fr) / SR; put(t, (np.sin(ph) + .4 * np.sin(2 * ph)) * np.sin(np.pi * x / .28), .035, .5)
# --- tension 9-12.9: accelerating low pulses with a tritone answer
t, gap, i = 9.05, .62, 0
while t < 12.8:
    m = [36, 42, 36, 43][i % 4]; v = .55 + .4 * (t - 9) / 3.8
    put(t, brass(m2f(m), min(.3, gap * .7), v, R, 'tuba'), .42); put(t, timpani(m2f(m + 12), v, R, .8), .28); t += gap; gap = max(.13, gap * .88); i += 1
p = pad([m2f(48), m2f(54), m2f(61)], 3.2, .5, R, 2.4, .2); put(9.3, p, .22)
x = T(.35); put(11.55, np.sin(2 * np.pi * np.cumsum(700 - 1200 * x) / SR) * np.exp(-x / .15), .18) # glasses slip
x = T(.18); put(12.3, np.sin(2 * np.pi * np.cumsum(170 + 900 * x) / SR) * np.sin(np.pi * x / .18), .4) # gulp
# --- burst
put(13.05, timpani(65, 1, R), .5); put(13.05, cymbal(.9, R), .3)
x = T(1.7); sp = lp(R.standard_normal((2, len(x))), 5500) * (np.exp(-x / .35) * (1 - np.exp(-x / .02)))[None]; put(13.1, sp, .42)
x = T(.55); put(13.2, np.sin(2 * np.pi * np.cumsum(300 + 1100 * x) / SR) * np.sin(np.pi * x / .55), .10) # slide up
for m in (60, 64, 67, 72): put(15.0, brass(m2f(m), .9, .85, R, 'stab'), .21)
for t in (14.75, 14.88): put(t, brass(m2f(67), .09, .7, R, 'stab'), .25)
put(15, cymbal(.5, R), .2); put(15, kick(), .8)
for i, m in enumerate([84, 88, 91, 96, 100]): put(15.1 + i * .07, glock(m2f(m), .6, R), .14, i * .2 - .4)
put(15.75, triangle(.6, R), .3)
# --- Happy Birthday in C (3/4)
tune = [(0, .75, 67), (.75, .25, 67), (1, 1, 69), (2, 1, 67), (3, 1, 72), (4, 2, 71), (6, .75, 67), (6.75, .25, 67), (7, 1, 69), (8, 1, 67), (9, 1, 74), (10, 2, 72),
        (12, .75, 67), (12.75, .25, 67), (13, 1, 79), (14, 1, 76), (15, 1, 72), (16, 1, 71), (17, 1, 69), (18, .75, 77), (18.75, .25, 77), (19, 1, 76), (20, 1, 72), (21, 1, 74), (22, 3, 72)]
bars = {1: C, 4: G7, 7: G7, 10: C, 13: C, 16: F, 19: C, 21: G7, 22: C}
for b, d, m in tune:
    t = T0 + b * BT
    if b < 13:
        put(t, glock(m2f(m + 12), .7, R, 1.4), .24); put(t, pluck(m2f(m), .8, R, .8, .7), .32)
    else:
        put(t, brass(m2f(m), d * BT * .92, .85, R, 'horn'), .30, -.2); put(t, brass(m2f(m - 12), d * BT * .92, .8, R, 'horn'), .18, .2); put(t, glock(m2f(m + 12), .8, R, 1.4), .20, .3)
for b in range(1, 22):
    ch = [bars[k] for k in bars if k <= b][-1]; t = T0 + b * BT; down = (b - 1) % 3 == 0; big = b >= 13
    if down or b == 21: put(t, pluck(m2f(ch[0] - 24), .9, R, .7, .3), .55); big and put(t, brass(m2f(ch[0] - 24), .3, .8, R, 'tuba'), .3)
    if not down: strum(t, ch, .7)
    if big: put(t, kick() if down else snare(.5, R), .7 if down else .2)
    put(t + BT / 2, brush(.4, R, .1), .22, -.4)
# tag: cha-cha-cha, final chord on the pose hit (BOOM + 15 beats)
E = BOOM + 9 * BT
for k in range(6):
    t = E + k * BT; ch = [C, C, F, F, G7, G7][k]; put(t, kick(), .7); strum(t + BT / 2, ch, .8); put(t, pluck(m2f(ch[0] - 24), .9, R, .6, .3), .5); put(t + BT / 2, clap(), .22)
    if k >= 1: [put(t + q * BT / 2, glock(m2f([84, 88, 89, 93, 91, 95][k] + 4 * q), .6, R), .17, .3) for q in (0, 1)]
H = BOOM + 15 * BT
for m in (48, 60, 64, 67, 72, 76): put(H, brass(m2f(m), .75, .9, R, 'stab'), .2)
put(H, cymbal(.9, R), .34); put(H, timpani(65, 1, R), .5); put(H, glock(m2f(96), .8, R), .25)
# --- blow, pop, fireworks, cheer
x = T(.6); put(BLOW - .75, hp(R.standard_normal(len(x)), 1800) * (x / .6) ** 2 * .3, .10)
put(BLOW, bp(R.standard_normal(ns(.6)), 400, 2600) * np.exp(-T(.6) / .28), .30)
put(BOOM, cymbal(1, R, 3), .34); put(BOOM, timpani(65, 1, R), .55)
for i, d in enumerate([.35, .9, 1.5, 1.95, 2.6, 3.05, 3.7, 4.1, 4.8, 5.4, 5.8, 6.4]):
    x = T(1.1); pn = R.uniform(-.7, .7); put(BOOM + d, lp(R.standard_normal(len(x)), 900) * np.exp(-x / .16), .26, pn)
    cr = hp(R.standard_normal(len(x)), 3000) * (R.random(len(x)) > .996) ; put(BOOM + d + .12, lp(np.convolve(cr, np.exp(-np.arange(200) / 40), 'same'), 9000) * np.exp(-x / .35), .16, -pn)
x = T(3.2); cheer = np.zeros((2, len(x)))
for v in range(26):
    f0 = R.uniform(190, 420); vib = 1 + .03 * np.sin(2 * np.pi * R.uniform(4, 7) * x + R.uniform(0, 6)) + .12 * np.exp(-((x - R.uniform(.2, .8)) / .4) ** 2)
    ph = 2 * np.pi * np.cumsum(f0 * vib) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 9)); s = bp(s, 600, 2600) * np.clip((x - R.uniform(0, .25)) / .15, 0, 1) * np.exp(-x / R.uniform(.8, 1.4)); pn = R.uniform(0, 1); cheer[0] += s * pn; cheer[1] += s * (1 - pn)
put(BOOM + .05, cheer, .035)
put(BOOM + .72, whoosh(.3, 900), .3); put(BOOM + 1.0, kick(), .5)
# --- sea bed, room, master
n = mix.shape[1]; tt = np.arange(n) / SR; bed = bp(np.random.default_rng(1).standard_normal((2, n)), 250, 1800) * (.6 + .4 * np.sin(2 * np.pi * tt / 3.7)); mix += bed * .012 * np.where(tt < BOOM, 1, .3)
from scipy.signal import fftconvolve
ir = lp(np.random.default_rng(2).standard_normal((2, ns(1.0))), 6000) * np.exp(-T(1.0) / .22); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
mix = mix[:, :ns(DUR)]; mix = mix + .16 * fftconvolve(mix, ir, axes=1)[:, :mix.shape[1]]
mix = hp(mix, 32); mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * .85); mix[:, -ns(.4):] *= np.linspace(1, 0, ns(.4))
wavfile.write(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out/mix.wav'), SR, (mix.T * .85 * 32767).astype(np.int16))
