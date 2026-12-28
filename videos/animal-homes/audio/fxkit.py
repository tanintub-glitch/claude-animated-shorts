"""Synthesized cartoon effects, shared by the shorts."""
import numpy as np
from dsp import *
from instruments import *
def smooth(x, w):
    """centred moving average over 2w+1 samples (running sum); x is already padded by w on both sides"""
    c = np.concatenate([[0.0], np.cumsum(x)]); n = 2 * w + 1; return (c[n:] - c[:-n]) / n
r = rng(11); TAU = 2 * np.pi
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def noise(d): return r.standard_normal(ns(d))
def sweep(f0, f1, d, k=1.0): u = np.linspace(0, 1, ns(d)); return np.sin(TAU * np.cumsum(f0 * (f1 / f0) ** (u ** k)) / SR)
def whoosh(d=.85, lo=300, hi=2600):
    n = ns(d); u = np.linspace(0, 1, n); x = noise(d); a = bp(x, lo, lo * 2.2); b = bp(x, hi * .5, hi); w = np.sin(np.pi * u) ** 1.6
    return fades((a * (1 - w * .6) + b * w) * w, .01, .05)
def boing(f0=520, f1=1180, d=.16): return fades(sweep(f0, f1, d) * env(ns(d), .004, .09), .002, .03)
def splash(d=1.1): x = noise(d); t = tt(d); return bp(x, 500, 5000) * env(len(x), .008, .16) + .5 * bp(x, 1500, 8000) * env(len(x), .06, .3) + .35 * np.sin(TAU * 130 * t) * env(len(x), .004, .07)
def bubble(f): d = r.uniform(.05, .09); return sweep(f, f * 1.8, d) * env(ns(d), .004, .035)
def roar(d=1.0):
    n = ns(d); t = tt(d); f = 88 + 46 * np.sin(np.pi * t / d) + 5 * smooth_noise(n, r, 25); ph = np.cumsum(f) / SR
    x = sum(np.sin(TAU * k * ph + k) / k ** .55 for k in range(1, 26)) * (1 + .45 * np.sin(TAU * 27 * t)); x = bp(x, 260, 900) * 1.6 + lp(x, 260) + .5 * bp(x, 1000, 2400) + 1.2 * bp(noise(d), 200, 1500)
    return fades(np.tanh(x * .5) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .7, .02, .15)
def trumpet(d=.95, k=1.0):
    n = ns(d); t = tt(d); u = t / d; f = k * (420 + 330 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** .8) * (1 + .02 * np.sin(TAU * 23 * t)); ph = np.cumsum(f) / SR
    x = sum(np.sin(TAU * j * ph) / j ** .5 for j in range(1, 14)) + 1.0 * bp(noise(d), 700, 3500); return fades(np.tanh(bp(x, 350, 4500) * .8) * np.sin(np.pi * u) ** .5, .02, .12)
def ribbit():
    out = np.zeros(ns(.36))
    for i, (o, d, f) in enumerate([(0, .13, 330), (.16, .18, 480)]):
        t = tt(d); pul = np.maximum(0, np.sin(TAU * 58 * t)) ** 3; x = sum(np.sin(TAU * f * j * (1 + .25 * t / d) * t) / j for j in range(1, 7)) * pul * np.sin(np.pi * t / d); a = ns(o); out[a:a + len(x)] += x
    return out
def tweet(n=3): return np.concatenate([np.concatenate([sweep(2600 + 500 * i, 3900 + 300 * i, .07) * np.sin(np.pi * np.linspace(0, 1, ns(.07))), np.zeros(ns(.045))]) for i in range(n)])
def buzz(d): n = ns(d); t = tt(d); f = 205 + 18 * np.sin(TAU * 1.7 * t) + 6 * smooth_noise(n, r, 9); ph = np.cumsum(f) / SR; return fades(lp(sum(np.sin(TAU * k * ph) / k for k in range(1, 16)), 2600) * (.6 + .4 * np.sin(TAU * .9 * t)), .25, .4)
def hiss(d=.8): x = noise(d); return hp(x, 3800) * np.sin(np.pi * np.linspace(0, 1, len(x))) ** .8 * (1 + .4 * np.sin(TAU * 21 * tt(d)))
def honk(f=300, d=.22): t = tt(d); return fades(bp(sum(np.sin(TAU * f * k * t * (1 + .08 * np.sin(np.pi * t / d))) / k ** .6 for k in range(1, 12)), 300, 2600) * np.sin(np.pi * t / d) ** .5, .01, .05)
def crack(): x = np.zeros(ns(.2)); [x.__setitem__(slice(ns(a), ns(a) + ns(.03)), x[ns(a):ns(a) + ns(.03)] + hp(noise(.03), 1500) * env(ns(.03), .0005, .006)) for a in (0, .03, .075, .12)]; return x
def ding(m, d=1.2): return glock(m2f(m), .7, r, d)
