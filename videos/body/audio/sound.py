"""Score, effects and mix for "My Amazing Body". usage: python sound.py <out dir with voice.wav + timeline.json>"""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + "/../../../templates/audio", H + "/../../animal-homes/audio"]
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as sw
from dsp import *
from instruments import *
from fxkit import *
O = sys.argv[1]; TLN = json.load(open(f"{O}/timeline.json")); C = TLN["cues"]; SC = {s["id"]: s for s in TLN["scenes"]}
DUR = TLN["frames"] / 30; N = ns(DUR); at = lambda k, d=0: C[k]["t"] + d; end = lambda k, d=0: C[k]["t"] + C[k]["d"] + d
# ---- music: a bouncy tune in D; it tiptoes while children think and the band comes back with the answer
PARTS = ["eyes", "ears", "nose", "mouth", "hands", "legs", "brain", "heart"]
B = .5; mus = np.zeros((2, N)); last = int((DUR - 2.4) / (4 * B))
CH = {"D": [62, 66, 69, 74], "G": [59, 62, 67, 71], "A": [61, 64, 69, 73], "Bm": [59, 62, 66, 71], "Em": [59, 64, 67, 71]}; ROOT = {"D": 50, "G": 43, "A": 45, "Bm": 47, "Em": 40}
PRG = ["D", "D", "G", "A", "Bm", "G", "Em", "A", "G", "D", "G", "A", "D", "Bm", "A", "D"]
MEL = [[(0, 78), (.5, 78), (1, 81), (2, 78)], [(0, 74), (1, 78), (2, 81), (3, 78)], [(0, 79), (.5, 79), (1, 83), (2, 79)], [(0, 76), (1, 81), (2, 76)], [(0, 78), (1, 74), (2, 71), (3, 74)], [(0, 79), (1, 78), (2, 74)], [(0, 76), (.5, 76), (1, 79), (2, 83)], [(0, 81), (1.5, 76)],
       [(0, 83), (.5, 83), (1, 86), (2, 83)], [(0, 81), (.5, 81), (1, 86), (2, 78)], [(0, 79), (1, 78), (2, 76), (3, 74)], [(0, 76), (1, 78), (2, 81)], [(0, 86), (.5, 86), (1, 81), (2, 78)], [(0, 83), (1, 78), (2, 74)], [(0, 76), (1, 73), (2, 76)], [(0, 74)]]
def low(t): return any(SC[p]["a"] <= t < at(p + "a") - .1 for p in PARTS)
for b in range(last + 1):
    t0 = b * 4 * B; ch = PRG[b % 16] if b < last - 1 else ("A" if b == last - 1 else "D")
    if b == last:
        for i, m in enumerate([38, 50, 57, 62, 66, 69, 74]): place(mus, st(pluck(m2f(m), .7, r, 2.2)), t0 + i * .03, .5)
        place(mus, st(glock(m2f(98), .5, r)), t0 + .22, .3); break
    for q in range(8):
        t = t0 + q * B / 2; hid = low(t + .02)
        if q in (0, 4): place(mus, st(pluck(m2f(ROOT[ch] + (7 if q else 0)), .8, r, .3 if hid else .7, .25)), t, .5)
        if hid:
            if q in (2, 6): place(mus, pan(pluck(m2f(CH[ch][q // 3]), .45, r, .25, .5), -.2), t, .3)
        else:
            if q in (2, 6): [place(mus, pan(pluck(m2f(m), .55, r, .4, .55), -.3), t + i * .01, .25) for i, m in enumerate(CH[ch])]
            if q in (3, 7): [place(mus, pan(pluck(m2f(m), .4, r, .3, .55), -.3), t + i * .01, .2) for i, m in enumerate(CH[ch][::-1])]
            place(mus, pan(brush(.3 if q % 2 else .5, r), .25), t, .1)
            if q in (2, 6): place(mus, st(lp(r.standard_normal(ns(.09)), 3500) * np.exp(-tt(.09) / .02)), t, .11)
    for q, m in MEL[b % 16]:
        t = t0 + q * B
        if not low(t + .02): place(mus, pan(glock(m2f(m + 12), .5, r, 1.0), .3), t, .13); place(mus, pan(pluck(m2f(m), .7, r, .8, .8), .15), t, .3); place(mus, pan(vibes(m2f(m - 12), .5, r, 1.0), -.2), t, .16)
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
def squeak(f=2100, d=.09): return sweep(f, f * 1.35, d) * env(ns(d), .01, .04)
def flutter(d=.7): return noise(d) * (.5 + .5 * np.sin(TAU * 13 * tt(d))) * env(ns(d), .05, .3)
def crunch(): d = .22; return bp(noise(d), 900, 5500) * (np.exp(-tt(d) / .03) + .6 * np.exp(-np.maximum(0, tt(d) - .07) / .03) * (tt(d) > .07))
def munch(n=4): return np.concatenate([np.concatenate([bp(noise(.07), 700, 3200) * np.exp(-tt(.07) / .02), np.zeros(ns(.09))]) for _ in range(n)])
def clap(): d = .16; return sum(np.roll(bp(noise(d), 900, 3800) * np.exp(-tt(d) / .016), ns(k)) * g for k, g in ((0, 1), (.009, .7), (.019, .8)))
def thump(f=85, d=.22): return (sweep(f * 1.7, f, d) + .3 * sweep(f * 3.2, f * 2, d)) * env(ns(d), .003, .06)
def tom(k): return sweep(230 + 60 * k, 130 + 40 * k, .26) * env(ns(.26), .002, .07) + .25 * bp(noise(.26), 400, 2200) * np.exp(-tt(.26) / .012)
def sniff(): d = .24; return fades(bp(noise(d), 1800, 6000) * np.interp(tt(d), [0, .16, d], [.1, 1, 0]), .02, .03)
def step_(): d = .1; return lp(noise(d), 900) * np.exp(-tt(d) / .02)
UP = [86, 90, 93, 98, 102, 105]
for s in TLN["scenes"][1:]: put(whoosh(), s["a"] - .42, -26)
put(tweet(3), .05, -25, -.2); put(boing(300, 760, .25), at("friends", .6), -26, -.4); put(boing(260, 680, .25), at("friends", 1.1), -26, .4)
for i in range(6): put(glock(m2f([74, 78, 81, 86, 90, 93][i]), .7, r, 1.0), at("let", .2 + i * .42), -29)
for p in PARTS:
    t = end(p + "q", .12); i = 0
    while t < at(p + "a") - .3: put(modal(.12, [(1250 if i % 2 else 950, 1, .03), (2600, .35, .012)]), t, -29); t += .3; i += 1
    put(gliss(UP, .05), at(p + "a", -.08), -27)
put(gliss([86, 90, 93, 98, 102, 105, 110], .1), at("eyesa", .15), -28); put(flutter(1.2), at("eyesf", -.3), -32); put(gliss([102, 105], .08), at("eyesf", 1.15), -26)
t = at("earsa") - .05; i = 0
while t < SC["ears"]["b"] - .35: put(tom(i % 2), t, -24 if not (at("earsa") < t < end("earsf")) else -27, .35); t += .32; i += 1
for k in range(4): put(sniff(), at("nosea", .1 + k * .35), -29)
for k in range(3): put(sniff(), at("nosef", .15 + k * .35), -29)
put(sniff(), at("achoo", -.42), -24); d = .3; put(bp(noise(d), 1200, 7000) * np.exp(-tt(d) / .07), at("achoo", .12), -24); put(flutter(.8), at("achoo", .3), -29)
for k in (.42, .82, 1.22): put(crunch(), at("moutha", k), -23, .15); put(munch(2), at("moutha", k + .14), -30)
put(boing(300, 640, .22), at("handsa", .05), -27); put(squeak(700, .12), at("handsa", .9), -29); put(boing(500, 240, .25), at("handsf", .1), -28)
t = at("handsf", .28)
while t < SC["hands"]["b"] - .3: put(clap(), t, -22); t += 1 / 2.4
t = at("legsa"); k = 0
while t < at("legsf") - .3: put(step_(), t, -25, .2 * (-1) ** k); t += np.pi / 15; k += 1
for j in (-.06, .72, 1.5): put(boing(280, 860, .32), at("legsf", j), -24); put(thump(110), at("legsf", j + .6), -24)
for k in range(4): put(glock(m2f([78, 81, 76, 83][k]), .5, r, .7), at("braina", .35 + k * .33), -29)
put(ding(98), at("idea", -.08), -24); put(gliss(UP, .04), at("idea", -.02), -27)
t = at("heartq")
while t < SC["heart"]["b"] - .4: put(thump(70), t, -22); put(thump(82), t + .21, -25); t += .8
put(gliss([98, 93, 90, 86], .12), at("hearta", .9), -30)
put(squeak(900, .14), at("p1", .5), -24); t = at("p2", .55)
while t < at("p3") - .15: put(clap(), t, -22); t += 1 / 2.4
t = at("p3", .5) + .42
while t < at("p4") - .05: put(thump(95), t, -22); t += .42
t = at("p4", .5); k = 0
while t < SC["play"]["b"] - .3: put(boing(320 + 90 * (k % 3), 700 + 160 * (k % 3), .2), t, -27, .3 * (-1) ** k); t += np.pi / 10; k += 1
put(gliss(UP + [110], .06), SC["end"]["a"] + .1, -25); put(tweet(3), end("bye", .15), -25)
# ---- mix
v = norm_to(st(read_wav(f"{O}/voice.wav")[0][0])[:, :N], -16, "i"); w = ns(.12); e = smooth(np.pad(np.abs(v).max(0), (w, w)), w)[:N]
bed = norm_to(mus, -27, "i") * (1 - .42 * np.clip(e / .05, 0, 1)) * 1.35 + fx * dbg(1.5)
f = np.ones(N); f[-ns(.5):] = ramp(ns(.5))[::-1]; x = (v + bed) * f; x *= dbg(-15 - integrated(x)); h = 240
g = np.minimum(1, dbg(-1.5) / np.maximum(sw(np.pad(np.abs(x).max(0), h), 2 * h + 1).max(1), 1e-9)); x *= smooth(np.pad(g, h, mode="edge"), h)
write_wav(f"{O}/mix.wav", x); print("LUFS %.1f peak %.1f dB dur %.2f effects %d, voice over bed %.1f dB" % (integrated(x), true_peak(x), DUR, len(L), integrated(v) - integrated(bed)))
