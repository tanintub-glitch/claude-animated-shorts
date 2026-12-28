"""Original score + synthesized effects + mix, using the repo's templates/audio instruments.
usage: python sound.py <out dir with voice.wav and timeline.json>  -> <out>/mix.wav"""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../templates/audio"))
import numpy as np
from dsp import *
from instruments import *
O = sys.argv[1]; TLN = json.load(open(f"{O}/timeline.json")); C = TLN["cues"]; SC = {s["id"]: s for s in TLN["scenes"]}
DUR = TLN["frames"] / 30; N = ns(DUR); r = rng(11); TAU = 2 * np.pi
at = lambda k, d=0: C[k]["t"] + d
end = lambda k, d=0: C[k]["t"] + C[k]["d"] + d
voice = st(read_wav(f"{O}/voice.wav")[0][0])[:, :N]

# ---------------------------------------------------------------- music: ukulele, pizz bass, glockenspiel, whistle in C, 112 bpm
B = 60 / 112; mus = np.zeros((2, N)); bars = int(DUR / (4 * B)) + 1
CH = {"C": [60, 64, 67, 72], "G": [59, 62, 67, 71], "Am": [60, 64, 69, 72], "F": [60, 65, 69, 72], "Dm": [62, 65, 69, 74], "E": [59, 64, 68, 71]}
ROOT = {"C": 36, "G": 43, "Am": 45, "F": 41, "Dm": 38, "E": 40}
PRG = ["C", "Am", "F", "G", "C", "Am", "Dm", "G", "F", "G", "C", "Am", "Dm", "G", "C", "C"]
MEL = [[(0, 76), (1, 79), (2, 76), (3, 72)], [(0, 76), (1.5, 74), (2, 72)], [(0, 77), (1, 81), (2, 79), (3, 77)], [(0, 79), (2, 74)],
       [(0, 76), (.5, 77), (1, 79), (2, 84), (3, 79)], [(0, 81), (1.5, 79), (2, 76)], [(0, 77), (1, 76), (2, 74), (3, 77)], [(0, 74), (1, 71), (2, 74)],
       [(0, 81), (1, 77), (2, 84), (3, 81)], [(0, 83), (1.5, 81), (2, 79)], [(0, 79), (.5, 76), (1, 79), (2, 84)], [(0, 81), (2, 76)],
       [(0, 77), (1, 74), (2, 77), (3, 81)], [(0, 79), (1, 77), (2, 74), (3, 71)], [(0, 72), (1, 76), (2, 79), (3, 84)], [(0, 84)]]
def sect(t): return next((s["id"] for s in TLN["scenes"] if t < s["b"]), "earth")
last = int((DUR - 2.6) / (4 * B))
for b in range(bars):
    t0 = b * 4 * B; ch = PRG[b % 16] if b < last - 1 else ("G" if b == last - 1 else "C"); sec = sect(t0)
    if b > last: break
    if b == last:
        for i, m in enumerate([48, 60, 64, 67, 72, 76]): place(mus, pan(pluck(m2f(m), .7, r, 2.2), 0), t0 + i * .03, .5)
        place(mus, st(glock(m2f(96), .5, r)), t0 + .2, .3); break
    for q, up, v in [(0, 0, .7), (1, 0, .5), (1.5, 1, .42), (2.5, 1, .45), (3, 0, .55), (3.5, 1, .4)]:      # strum
        for i, m in enumerate(CH[ch][::-1] if up else CH[ch]):
            place(mus, pan(pluck(m2f(m), v, r, .55, .55), -.3), t0 + q * B + i * .011, .26)
    for q, m in [(0, 0), (2, 7 if ch != "G" else -5)]: place(mus, st(pluck(m2f(ROOT[ch] + 12 + m), .8, r, .7, .25)), t0 + q * B, .55)
    for q in range(8): place(mus, pan(brush(.3 if q % 2 else .5, r), .25), t0 + q * B / 2, .10)
    for q in (1, 3): place(mus, st(lp(r.standard_normal(ns(.09)), 3500) * np.exp(-tt(.09) / .02)), t0 + q * B, .10)
    for q, m in MEL[b % 16]:                                          # tune: colour changes with the place
        t = t0 + q * B
        if sec in ("ocean", "earth"): place(mus, pan(vibes(m2f(m), .6, r, 1.4), .3), t, .30)
        elif sec == "ice": place(mus, pan(musicbox(m2f(m + 12), .6, r), .3), t, .22)
        elif sec in ("desert", "pond"): place(mus, pan(pluck(m2f(m), .8, r, .8, .8), .3), t, .42)
        else: place(mus, pan(glock(m2f(m + 12), .5, r, 1.2), .3), t, .16)
        if sec in ("hello", "garden", "earth") and q == int(q): place(mus, pan(pluck(m2f(m), .6, r, .8, .7), -.1), t, .25)
    if sec in ("ocean", "ice", "earth"): place(mus, pad([m2f(m) for m in CH[ch][:3]], 4 * B, .4, r, .3, .5), t0, .12)
mus += .16 * convolve_st(mus, make_ir(1.3, 4))

# ---------------------------------------------------------------- effects
fx = np.zeros((2, N)); L = []
def put(x, t, lufs, p=0.0):
    x = pan(x, p) if x.ndim == 1 else x
    x = np.pad(x, ((0, 0), (0, max(0, ns(.42) - x.shape[1])))); place(fx, norm_to(x, lufs), t); L.append((round(t, 2), lufs))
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
def amb(kind, a, b):
    d = b - a + .6; n = ns(d); x = noise(d)
    y = {"water": lambda: lp(x, 420, 2) * (1 + .4 * smooth_noise(n, r, .6)), "wind": lambda: bp(x, 250, 900) * (1 + .6 * smooth_noise(n, r, .5)), "air": lambda: bp(x, 800, 3000)}[kind]()
    y = norm_to(widen(fades(y, .4, .5), r), {"water": -36, "wind": -37, "air": -46}[kind]); place(fx, y, a - .2)

for s, k in [("hello", "air"), ("savanna", "wind"), ("ocean", "water"), ("desert", "wind"), ("pond", "air"), ("ice", "wind"), ("garden", "air")]: amb(k, SC[s]["a"], SC[s]["b"])
for s in TLN["scenes"][1:]: put(splash(1.2) if s["id"] == "ocean" else whoosh(), s["a"] - .42, -23 if s["id"] == "ocean" else -26)
put(tweet(3), .06, -25, -.2); put(tweet(2), end("where", .05), -27, .3)
put(roar(), end("lion"), -19); put(trumpet(), end("ele", -.05), -21, .1); put(trumpet(.6, 1.5), end("ele", .5), -25, .3)
put(ding(84), at("fur", 1.75), -30); put(ding(88), at("fur", 2.05), -30)
for i in range(46): put(bubble(r.uniform(420, 1300)), r.uniform(SC["ocean"]["a"] + .5, SC["ocean"]["b"] - .3), -36, r.uniform(-.7, .7))
put(boing(300, 700, .25), at("fish", 1.1), -28, -.4)
for d in (1.5, 1.95): put(whoosh(.35, 500, 1800), at("fin", d), -29)
put(hiss(), end("snake", 0), -28, -.1); put(boing(380, 760), at("liz", -.1), -29); [put(ding(m), at("rep", 2.1 + i * .3), -31, .2) for i, m in enumerate([91, 88, 93, 96])]
put(ribbit(), end("frog", .02), -20); put(ribbit(), end("frog", .46), -21)
J = at("hop") + 1.3; put(boing(500, 1000), at("hop", .5), -30); put(splash(), J, -22); put(boing(280, 900, .4), J, -27); put(boing(500, 260, .14), J + .8, -26); put(ribbit(), J + 1.0, -23, .3)
for i in range(9): put(bubble(r.uniform(420, 1000)), r.uniform(at("tad"), J), -35, r.uniform(-.6, .6))
for i in range(5): put(bp(noise(.06), 900, 3500) * env(ns(.06), .004, .02), at("pen", -1.6 + i * .42), -36, -.4 + i * .1)
put(honk(), end("pen", .02), -26); put(honk(360), end("pen", .28), -27, .3); put(tweet(2), end("bird", .0), -28, .3)
K = at("egg") + 1.45; [put(crack(), at("egg", d), -31) for d in (.55, .95, 1.2)]; put(crack(), K, -25); put(boing(500, 1300, .2), K + .02, -26); put(tweet(3), K + .95, -24)
put(buzz(SC["garden"]["b"] - at("bee") + .4), at("bee", -.6), -36, -.2)
[put(ding(m), at("bee", d), -30) for d, m in ((.6, 88), (.75, 91), (1.5, 84))]
for i, m in enumerate([72, 74, 76, 77, 79, 84]): put(ding(m + 12, .9), end("six", .06 + i * .17), -24, -.3 + (i % 2) * .6)
[put(ding(m, 1.5), end("six", 1.08), -27) for m in (84, 88, 91, 96)]
for i, d in enumerate([0, .7, 1.2, 1.9, 2.57, 3.0]): put(boing(420 + 60 * i, 900 + 120 * i, .14), at("types", d - .1), -28)
[put(ding(m, 1.6), end("one", i * .07 - .1), -28) for i, m in enumerate([84, 88, 91, 96, 100])]; put(tweet(3), end("bye", .1), -25)

# ---------------------------------------------------------------- mix: music ducks gently under the voice
v = norm_to(voice, -16, "i"); e = np.abs(v).max(0); w = ns(.12); e = np.convolve(np.pad(e, (w, w)), np.ones(2 * w + 1) / (2 * w + 1), "valid")[:N]; duck = 1 - .42 * np.clip(e / .05, 0, 1)
m = norm_to(mus, -27, "i") * duck * 1.35
f = np.ones(N); k = ns(.5); f[-k:] = ramp(k)[::-1]
x = (v + m + fx * dbg(1.5)) * f; x *= dbg(-15 - integrated(x)); lim = dbg(-1.5)
pk = np.abs(x).max(0); from numpy.lib.stride_tricks import sliding_window_view as sw
h = 240; g = np.minimum(1, lim / np.maximum(sw(np.pad(pk, h), 2 * h + 1).max(1), 1e-9)); g = np.convolve(np.pad(g, h, mode="edge"), np.ones(2 * h + 1) / (2 * h + 1), "valid"); x *= g
write_wav(f"{O}/mix.wav", x); print("LUFS %.1f  peak %.1f dB  dur %.2f  effects %d" % (integrated(x), true_peak(x), DUR, len(L)))
print("voice over bed (dB): %.1f" % (integrated(v) - integrated(m + fx * dbg(1.5))))
