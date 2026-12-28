"""Original score + synthesized effects + mix, using the repo's templates/audio instruments.
usage: python sound.py <out dir with voice.wav and timeline.json>  -> <out>/mix.wav"""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../templates/audio"))
import numpy as np
from dsp import *
from instruments import *
from fxkit import *
O = sys.argv[1]; TLN = json.load(open(f"{O}/timeline.json")); C = TLN["cues"]; SC = {s["id"]: s for s in TLN["scenes"]}
DUR = TLN["frames"] / 30; N = ns(DUR); # r (the random source) and TAU come from fxkit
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
v = norm_to(voice, -16, "i"); e = np.abs(v).max(0); w = ns(.12); e = smooth(np.pad(e, (w, w)), w)[:N]; duck = 1 - .42 * np.clip(e / .05, 0, 1)
m = norm_to(mus, -27, "i") * duck * 1.35
f = np.ones(N); k = ns(.5); f[-k:] = ramp(k)[::-1]
x = (v + m + fx * dbg(1.5)) * f; x *= dbg(-15 - integrated(x)); lim = dbg(-1.5)
pk = np.abs(x).max(0); from numpy.lib.stride_tricks import sliding_window_view as sw
h = 240; g = np.minimum(1, lim / np.maximum(sw(np.pad(pk, h), 2 * h + 1).max(1), 1e-9)); g = smooth(np.pad(g, h, mode="edge"), h); x *= g
write_wav(f"{O}/mix.wav", x); print("LUFS %.1f  peak %.1f dB  dur %.2f  effects %d" % (integrated(x), true_peak(x), DUR, len(L)))
print("voice over bed (dB): %.1f" % (integrated(v) - integrated(m + fx * dbg(1.5))))
