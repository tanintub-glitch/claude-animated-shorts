# Original synthesized score + SFX for "Happy Shark" (120 bpm; cues match story.js).
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(HERE, '../../templates/audio'))
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
from dsp import SR, ns, rng, lp, hp, bp
from instruments import m2f, brass, glock, pluck, cymbal, timpani, brush, snare, whistle, pad, triangle, musicbox
DUR, B, LEAP = 32.0, .5, 27.2
mix = np.zeros((2, ns(DUR + 5))); R = rng(11)
def put(t, y, g=1.0, pan=0.0):
    i = ns(max(t, 0)); y = np.asarray(y); y = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)]) if y.ndim == 1 else y
    n = min(y.shape[1], mix.shape[1] - i); mix[:, i:i + n] += g * y[:, :n]
def T(d): return np.arange(ns(d)) / SR
def sweep(d, f0, f1): x = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * x / d) / SR) * np.sin(np.pi * x / d)
def kick(): x = T(.3); return np.sin(2 * np.pi * (52 * x + 5 * (1 - np.exp(-x / .025)))) * np.exp(-x / .09)
def clap(): x = T(.2); return bp(R.standard_normal(len(x)), 900, 5000) * (np.exp(-x / .05) + np.exp(-np.abs(x - .012) / .004)) * .5
def bub(t, n=1, g=.10):
    for i in range(n): f = R.uniform(350, 900); put(t + i * R.uniform(.04, .1), sweep(R.uniform(.05, .11), f, f * 2.1), g, R.uniform(-.6, .6))
def strum(t, ch, v): [put(t + i * .011, pluck(m2f(m), v, R, .5, .75), .20, .25) for i, m in enumerate(ch)]
C, F, G, Am = [60, 64, 67, 72], [60, 65, 69, 72], [59, 62, 67, 74], [60, 64, 69, 76]
HOOK = [(0, .5, 67), (.5, .5, 72), (1, .5, 76), (1.5, .5, 72), (2, .75, 79), (2.75, .25, 77), (3, 1, 76), (4, .5, 69), (4.5, .5, 72), (5, .5, 77), (5.5, .5, 72), (6, .75, 74), (6.75, .25, 76), (7, 1, 74)]
HOOK2 = HOOK[:7] + [(4, .5, 77), (4.5, .5, 76), (5, .5, 74), (5.5, .5, 71), (6, 1.5, 72)]
def groove(t0, beats, full):
    for k in range(beats):
        t = t0 + k * B; ch = [C, C, Am, Am, F, F, G, G][k % 8]; strum(t + .25, ch, .8); full and strum(t + .375, ch, .45)
        put(t, pluck(m2f(ch[0] - 24 if k % 2 == 0 else ch[0] - 17), .9, R, .5, .3), .55); put(t, kick(), .7 if full else .4); put(t + .25, brush(.5, R, .1), .28, -.4)
        if k % 2: put(t, clap(), .3 if full else .18)
        if full: put(t + .125, brush(.3, R, .08), .2, .4); put(t + .375, brush(.3, R, .08), .2, .4)
def tune(t0, notes, kind):
    for b, d, m in notes:
        t = t0 + b * B
        if kind == 'light': put(t, glock(m2f(m + 12), .6, R, 1.0), .22, .2); put(t, pluck(m2f(m), .8, R, .6, .7), .28)
        else: put(t, brass(m2f(m), d * B * .85, .85, R, 'horn'), .26, -.2); put(t, brass(m2f(m - 12), d * B * .85, .7, R, 'horn'), .13, .2); put(t, glock(m2f(m + 12), .7, R, 1.0), .18, .3)
# 0-5.4 happy swim, 4 hello, 5.4 big grin, 5.9 flee
groove(0, 8, False); tune(0, HOOK, 'light'); groove(4, 3, False); tune(4, HOOK2[:5], 'light')
x = T(.9); put(2.3, lp(R.standard_normal(len(x)), 1400) * np.sin(np.pi * x / .9) ** 2, .30); bub(2.5, 6)
for i in range(6): put(4.1 + i * .06, sweep(.09, 700 + i * 90, 1100 + i * 90), .10, i / 5 - .5)
put(5.4, glock(m2f(96), .7, R), .2)
x = T(.35); put(5.6, sum(np.sin(2 * np.pi * f * x) for f in (740, 784, 1047)) * np.exp(-x / .15) / 3, .22)  # tiny shock sting
for i in range(6): put(5.9 + i * .035, sweep(.32, 500 + 60 * i, 2100), .11, .2 + i * .1); x = T(.4); put(5.9 + i * .05, bp(R.standard_normal(len(x)), 600, 3500) * np.exp(-x / .1), .10, .6)
bub(6.1, 10)
for i, m in enumerate([67, 66, 65, 64]): put(7.0 + i * .24, brass(m2f(m - 12), .22 if i < 3 else .7, .6, R, 'horn', fall=-1.5 if i == 3 else 0), .26)
# 8-13 lonely: the same tune, slow and minor
put(8, pad([m2f(m) for m in (45, 52, 60, 64)], 2.4, .5, R, .5, .8), .24); put(10.5, pad([m2f(m) for m in (41, 48, 57, 60)], 2.3, .5, R, .5, .9), .24)
for t, m in [(8.3, 64), (8.9, 69), (9.5, 72), (10.1, 69), (10.7, 76), (11.5, 74), (11.8, 72), (12.2, 69)]: put(t, musicbox(m2f(m + 12), .6, R, 1.8), .24, -.15)
put(10.4, sweep(.9, 420, 210), .07); bub(10.5, 4, .07); put(10.5, glock(m2f(100), .3, R, .5), .08)
# 13-17 friend
bub(12.2, 3); put(12.6, sweep(.12, 900, 1400), .10, .5)
for i, m in enumerate([72, 76, 79]): put(13.1 + i * .3, musicbox(m2f(m + 12), .6, R), .22, .4)
for i, m in enumerate([84, 88, 91, 96]): put(14 + i * .055, glock(m2f(m), .7, R), .17, .4)
put(14.05, triangle(.6, R), .25); put(14.05, sweep(.16, 900, 1700), .10, .5)
for i in range(8): put(14.45 + i * .05, glock(m2f([72, 74, 76, 77, 79, 81, 83, 84][i] + 12), .3 + i * .05, R, .6), .13)
for m in (60, 64, 67, 72): put(15, brass(m2f(m), .3, .8, R, 'stab'), .18)
groove(15, 4, False); tune(15, HOOK[:4], 'light')
for i in range(6): put(15.1 + i * .3, sweep(.08, 800, 1500), .06, R.uniform(-.5, .5))
# 17-21 everyone joins
groove(17, 8, False); tune(17, HOOK, 'light')
for i in range(6): put(17.3 + i * .22, sweep(.09, 500 + i * 80, 1000 + i * 100), .13, .6 if i % 2 else -.6)
bub(19, 8)
for i in range(16): put(20 + i / 16, snare(.2 + i * .035, R, .15), .22)
# 21-27.2 party
put(21, cymbal(.8, R), .3); groove(21, 12, True); tune(21, HOOK, 'big'); tune(25, HOOK[:5], 'big')
for k in range(12): put(21 + k * B, brass(m2f([48, 48, 45, 45, 41, 41, 43, 43][k % 8] - 12), .2, .8, R, 'tuba'), .28)
x = T(1); put(25, bp(R.standard_normal(len(x)), 500, 1800) * np.sin(np.pi * x) ** 2, .22)
x = T(1.1); put(26.15, hp(R.standard_normal(len(x)), 1200) * (x / 1.1) ** 3 * np.clip((1.1 - x) / .04, 0, 1), .22)
for i in range(10): put(26.95 - .8 + i * .1, timpani(65, .3 + i * .06, R, .5), .22)
# 27.2 leap + rainbow + title; tune resolves on 31
put(LEAP, cymbal(1, R, 3), .33); put(LEAP, timpani(65, 1, R), .5); x = T(1.6); put(LEAP + .05, lp(R.standard_normal((2, len(x))), 6000) * (np.exp(-x / .35) * (1 - np.exp(-x / .02)))[None], .34)
for i in range(22): put(LEAP + .3 + i * .055, glock(m2f(72 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5)), .4, R, .9) if i < 15 else np.zeros(9), .11, i / 7 - 1)
groove(LEAP + .3, 6, True); tune(LEAP + .3, HOOK2, 'big')
for i in range(5): put(LEAP + .8 + i * .05, kick(), .3); put(LEAP + 1.05 + i * .05, kick(), .3)
H = LEAP + .3 + 6 * B
for m in (48, 60, 64, 67, 72, 76): put(H, brass(m2f(m), .7, .9, R, 'stab'), .19)
put(H, cymbal(.8, R), .3); put(H, timpani(65, 1, R), .5); put(H + .25, glock(m2f(96), .8, R), .22)
# underwater bed + ambient bubbles, room, master
n = mix.shape[1]; tt = np.arange(n) / SR
mix += lp(np.random.default_rng(1).standard_normal((2, n)), 350) * .035 * (.7 + .3 * np.sin(2 * np.pi * tt / 4.1)) * np.where(tt < LEAP, 1, .3)
for t in np.arange(.4, 26, .9): bub(t + R.uniform(0, .5), R.integers(1, 4), .035)
ir = lp(np.random.default_rng(2).standard_normal((2, ns(1.0))), 6000) * np.exp(-T(1.0) / .24); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
mix = mix[:, :ns(DUR)]; mix = mix + .18 * fftconvolve(mix, ir, axes=1)[:, :mix.shape[1]]
mix = hp(mix, 32); mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * .85); mix[:, -ns(.4):] *= np.linspace(1, 0, ns(.4))
wavfile.write(os.path.join(HERE, 'out/mix.wav'), SR, (mix.T * .85 * 32767).astype(np.int16))
