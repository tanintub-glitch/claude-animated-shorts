"""Score, effects and mix for "Count with Pip!". usage: python sound.py <out dir with voice.wav + timeline.json>"""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + "/../../../templates/audio", H + "/../../animal-homes/audio"]
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as sw
from dsp import *
from instruments import *
from fxkit import *
O = sys.argv[1]; TLN = json.load(open(f"{O}/timeline.json")); C = TLN["cues"]; SC = {s["id"]: s for s in TLN["scenes"]}
DUR = TLN["frames"] / 30; N = ns(DUR); at = lambda k, d=0: C[k]["t"] + d; end = lambda k, d=0: C[k]["t"] + C[k]["d"] + d
# ---- music: a marching tune in C; it steps back while Pip counts, and the full band answers with the number
B = .5; mus = np.zeros((2, N)); last = int((DUR - 2.4) / (4 * B))
CH = {"C": [60, 64, 67, 72], "F": [57, 60, 65, 69], "G": [59, 62, 67, 71], "Am": [57, 60, 64, 69], "Dm": [57, 62, 65, 69]}; ROOT = {"C": 48, "F": 41, "G": 43, "Am": 45, "Dm": 50}
PRG = ["C", "F", "C", "G", "Am", "F", "G", "C", "F", "C", "Dm", "G", "C", "Am", "G", "C"]
MEL = [[(0, 72), (.5, 72), (1, 76), (2, 79)], [(0, 81), (1, 77), (2, 81)], [(0, 79), (.5, 79), (1, 76), (2, 72)], [(0, 74), (1, 79), (2, 74)], [(0, 76), (.5, 76), (1, 81), (2, 84)], [(0, 81), (1, 77), (2, 72)], [(0, 74), (.5, 76), (1, 77), (2, 79), (3, 71)], [(0, 72)],
       [(0, 77), (.5, 81), (1, 84), (2, 81)], [(0, 79), (1, 76), (2, 79)], [(0, 77), (1, 74), (2, 77), (3, 81)], [(0, 79), (1.5, 83)], [(0, 84), (.5, 84), (1, 79), (2, 76)], [(0, 81), (1, 76), (2, 72)], [(0, 74), (1, 77), (2, 71)], [(0, 72), (1, 76), (2, 72)]]
def counting(t): return any(at(f"q{n}") - .1 <= t < at(f"a{n}") - .1 for n in range(1, 11)) or at("down") <= t < at("blast") + .1
for b in range(last + 1):
    t0 = b * 4 * B; ch = PRG[b % 16] if b < last - 1 else ("G" if b == last - 1 else "C")
    if b == last:
        for i, m in enumerate([48, 55, 60, 64, 67, 72, 84]): place(mus, st(pluck(m2f(m), .7, r, 2.2)), t0 + i * .03, .5)
        place(mus, st(glock(m2f(96), .5, r)), t0 + .22, .3); break
    for q in range(8):
        t = t0 + q * B / 2; low = counting(t + .02)
        if q in (0, 4): place(mus, st(pluck(m2f(ROOT[ch] + (7 if q else 0)), .8, r, .35 if low else .7, .25)), t, .5)
        if q in (2, 6): [place(mus, pan(pluck(m2f(m), .5, r, .22 if low else .4, .55), -.3), t + i * .01, .14 if low else .25) for i, m in enumerate(CH[ch])]
        if not low:
            if q in (3, 7): [place(mus, pan(pluck(m2f(m), .4, r, .3, .55), -.3), t + i * .01, .2) for i, m in enumerate(CH[ch][::-1])]
            place(mus, pan(brush(.3 if q % 2 else .5, r), .25), t, .1)
            if q in (2, 6): place(mus, st(lp(r.standard_normal(ns(.09)), 3500) * np.exp(-tt(.09) / .02)), t, .11)
    for q, m in MEL[b % 16]:
        t = t0 + q * B
        if not counting(t + .02): place(mus, pan(glock(m2f(m + 12), .5, r, 1.0), .3), t, .13); place(mus, pan(pluck(m2f(m), .7, r, .8, .8), .15), t, .3); place(mus, pan(vibes(m2f(m - 12), .5, r, 1.0), -.2), t, .16)
mus += .15 * convolve_st(mus, make_ir(1.2, 4))
# ---- effects
fx = np.zeros((2, N)); L = []
def put(x, t, lufs, p=0.0): x = pan(x, p); x = np.pad(x, ((0, 0), (0, max(0, ns(.42) - x.shape[1])))); place(fx, norm_to(x, lufs), t); L.append(t)
def gliss(ms, dt=.05, d=1.0):
    out = np.zeros(ns(dt * len(ms) + 1.4))
    for i, m in enumerate(ms): g = glock(m2f(m), .6, r, 1.2)[:ns(1.2)]; out[ns(i * dt):ns(i * dt) + len(g)] += g
    return out
def tone(f, d, n=10, tilt=1.0): ph = np.cumsum(np.broadcast_to(f, ns(d))) / SR; return sum(np.sin(TAU * k * ph) / k ** tilt for k in range(1, n))
def line(d, *pts): return np.interp(tt(d), [p[0] for p in pts], [p[1] for p in pts])
def woof(p=1.0): d = .19; x = tone(line(d, (0, 210 * p), (.05, 330 * p), (.19, 170 * p)), d, 14, .7); return fades(bp(x + .5 * noise(d), 300, 1700) * np.minimum(1, tt(d) / .012) * np.exp(-tt(d) / .07), .002, .03)
def woofs(): return np.concatenate([woof(), np.zeros(ns(.11)), woof(1.08)])
def munch(n=6): return np.concatenate([np.concatenate([bp(noise(.07), 1400, 5500) * np.exp(-tt(.07) / .018), np.zeros(ns(.08))]) for _ in range(n)])
def squeak(f=2100, d=.09): return sweep(f, f * 1.35, d) * env(ns(d), .01, .04)
def cheep(): d = .11; return np.concatenate([sweep(3000, 4200, d) * env(ns(d), .01, .05), np.zeros(ns(.06)), sweep(3200, 4400, d) * env(ns(d), .01, .05)])
def bubbles(): return np.concatenate([np.concatenate([bubble(f), np.zeros(ns(.05))]) for f in (420, 560, 700, 620)])
def pop_(): return np.concatenate([sweep(900, 300, .05) * env(ns(.05), .001, .015), np.zeros(ns(.02))])
UP = [84, 88, 91, 96, 100, 103]; SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91, 96]   # each number has its own note, one step higher
def note(i): return glock(m2f(SCALE[i - 1]), .8, r, 1.2) + .7 * np.pad(pluck(m2f(SCALE[i - 1] - 12), .8, r, .8, .8), (0, ns(3)))[:len(glock(m2f(SCALE[i - 1]), .8, r, 1.2))]
for s in TLN["scenes"][1:]: put(splash(1.2) if s["id"] in ("n3", "n4") else whoosh(), s["a"] - .42, -26)
put(tweet(3), .05, -25, -.2)
for i in (1, 2, 3): put(boing(380 + 90 * i, 800 + 150 * i, .16), at("learn", .25 + i * .17), -27, (i - 2) * .4); put(note(i), at("how", .15 + i * .5), -26, (i - 2) * .4)
for n in range(1, 11):
    put(gliss([91, 96], .07), at(f"q{n}", .3), -30, .3)
    for i in range(1, n + 1): put(note(i), at(f"c{n}_{i}", -.04), -25.5, .25 * ((i % 3) - 1)); put(boing(320 + 40 * i, 700 + 70 * i, .14), at(f"c{n}_{i}", -.05), -29)
    put(gliss(UP, .05), at(f"a{n}", -.08), -26)
G_ = {1: lambda: trumpet(), 2: woofs, 3: ribbit, 4: bubbles, 5: lambda: gliss([103, 100, 96, 100], .08), 6: lambda: buzz(1.0), 7: lambda: munch(4), 8: cheep, 9: lambda: np.concatenate([squeak(900, .12), squeak(1100, .12)]), 10: lambda: gliss([96, 103, 100, 108], .09)}
LEV = {1: -24, 2: -22, 3: -22, 6: -27, 7: -30, 8: -27}
for n, f in G_.items(): put(f(), end(f"a{n}", .05), LEV.get(n, -26))
# countdown and launch
for i in range(10, 0, -1): put(note(i), at(f"d{i}", -.04), -24); put(modal(.12, [(950, 1, .03), (2600, .35, .012)]), at(f"d{i}", -.05), -28)
d = at("blast", .1) - at("d3"); put(lp(noise(d), 260) * np.linspace(0, 1, ns(d)) ** 2, at("d3"), -27)
d = 2.6; put((lp(noise(d), 700) + .35 * bp(noise(d), 700, 3500)) * np.interp(tt(d), [0, .08, .8, 2.6], [0, 1, .7, 0]), at("blast", .08), -20); put(sweep(200, 1300, 1.7) * env(ns(1.7), .3, .8), at("blast", .2), -29); put(gliss(UP + [108], .06), end("blast", .1), -26)
for i in range(1, 11): put(boing(300 + 50 * i, 650 + 90 * i, .12), SC["end"]["a"] + .2 + i * .07, -29, ((i - 1) % 5 - 2) * .25)
c_ = np.zeros(ns(1.7)); [c_.__setitem__(slice(k, k + ns(.03)), c_[k:k + ns(.03)] + bp(noise(.03), 900, 4500)[:ns(.03)] * np.exp(-tt(.03) / .007) * r.uniform(.4, 1)) for k in r.integers(0, ns(1.6), 130)]; put(fades(c_, .1, .6), end("yay", -.2), -27)
put(tweet(3), end("bye", .15), -25)
# ---- mix
v = norm_to(st(read_wav(f"{O}/voice.wav")[0][0])[:, :N], -16, "i"); w = ns(.12); e = smooth(np.pad(np.abs(v).max(0), (w, w)), w)[:N]
bed = norm_to(mus, -27, "i") * (1 - .42 * np.clip(e / .05, 0, 1)) * 1.35 + fx * dbg(1.5)
f = np.ones(N); f[-ns(.5):] = ramp(ns(.5))[::-1]; x = (v + bed) * f; x *= dbg(-15 - integrated(x)); h = 240
g = np.minimum(1, dbg(-1.5) / np.maximum(sw(np.pad(np.abs(x).max(0), h), 2 * h + 1).max(1), 1e-9)); x *= smooth(np.pad(g, h, mode="edge"), h)
write_wav(f"{O}/mix.wav", x); print("LUFS %.1f peak %.1f dB dur %.2f effects %d, voice over bed %.1f dB" % (integrated(x), true_peak(x), DUR, len(L), integrated(v) - integrated(bed)))
