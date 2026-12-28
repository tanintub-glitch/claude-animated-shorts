"""Score, effects and mix for "Pip Paints the World". usage: python sound.py <out dir with voice.wav + timeline.json>"""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + "/../../../templates/audio", H + "/../../animal-homes/audio"]
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as sw
from dsp import *
from instruments import *
from fxkit import *
O = sys.argv[1]; TLN = json.load(open(f"{O}/timeline.json")); C = TLN["cues"]; SC = {s["id"]: s for s in TLN["scenes"]}
DUR = TLN["frames"] / 30; N = ns(DUR); at = lambda k, d=0: C[k]["t"] + d; end = lambda k, d=0: C[k]["t"] + C[k]["d"] + d
COLS = ["red", "orange", "yellow", "green", "blue", "purple"]
# ---- music: bouncy ukulele in F, 120 bpm; each colour adds one more instrument, so the band fills up like the picture
B = .5; mus = np.zeros((2, N)); bars = int(DUR / (4 * B)) + 1; last = int((DUR - 2.4) / (4 * B))
CH = {"F": [60, 65, 69, 72], "Bb": [58, 62, 65, 70], "C": [60, 64, 67, 72], "Dm": [62, 65, 69, 74], "Gm": [58, 62, 67, 70]}; ROOT = {"F": 41, "Bb": 46, "C": 48, "Dm": 50, "Gm": 43}
PRG = ["F", "Dm", "Bb", "C", "F", "Dm", "Gm", "C", "Bb", "C", "F", "Dm", "Gm", "C", "F", "F"]
MEL = [[(0, 77), (.5, 81), (1, 84), (2, 81)], [(0, 86), (1, 84), (2, 81)], [(0, 82), (.5, 81), (1, 79), (2, 77)], [(0, 79), (1, 76), (2, 72)], [(0, 77), (.5, 81), (1, 84), (2.5, 84)], [(0, 86), (1, 89), (2, 86)], [(0, 82), (1, 79), (2, 82)], [(0, 84), (1.5, 79)],
       [(0, 86), (1, 82), (2, 86), (3, 89)], [(0, 88), (1.5, 84)], [(0, 81), (.5, 82), (1, 84), (2, 81)], [(0, 77), (2, 74)], [(0, 79), (1, 82), (2, 79), (3, 74)], [(0, 76), (1, 79), (2, 84)], [(0, 81), (1, 79), (2, 77)], [(0, 77)]]
def level(t):
    s = next((x["id"] for x in TLN["scenes"] if t < x["b"]), "rainbow"); return s, (COLS.index(s) + 1 if s in COLS else 7 if s == "rainbow" else 5 if s == "quiz" else 0)
for b in range(last + 1):
    t0 = b * 4 * B; ch = PRG[b % 16] if b < last - 1 else ("C" if b == last - 1 else "F"); s, lv = level(t0 + .3)
    if b == last:
        for i, m in enumerate([53, 60, 65, 69, 72, 77]): place(mus, st(pluck(m2f(m), .7, r, 2.2)), t0 + i * .03, .5)
        place(mus, st(glock(m2f(89), .5, r)), t0 + .2, .3); break
    for q, up, v in [(0, 0, .7), (1, 0, .5), (1.5, 1, .42), (2.5, 1, .45), (3, 0, .55), (3.5, 1, .4)]:
        for i, m in enumerate(CH[ch][::-1] if up else CH[ch]): place(mus, pan(pluck(m2f(m), v, r, .5, .55), -.3), t0 + q * B + i * .011, .24)
    if lv >= 1:
        for q, m in [(0, 0), (2, -5 if ch in ("C", "Dm", "Bb") else 7)]: place(mus, st(pluck(m2f(ROOT[ch] + m), .8, r, .7, .25)), t0 + q * B, .6)
    if lv >= 2:
        for q in range(8): place(mus, pan(brush(.3 if q % 2 else .5, r), .25), t0 + q * B / 2, .11)
    if lv >= 3:
        for q in (1, 3): place(mus, st(lp(r.standard_normal(ns(.09)), 3500) * np.exp(-tt(.09) / .02)), t0 + q * B, .12)
    for q, m in MEL[b % 16]:
        t = t0 + q * B
        if lv in (0,): place(mus, pan(musicbox(m2f(m), .5, r), .3), t, .2)
        else: place(mus, pan(glock(m2f(m + 12), .5, r, 1.1), .3), t, .15); place(mus, pan(pluck(m2f(m), .7, r, .8, .8), .15), t, .30 if lv >= 4 else .18)
        if lv >= 5 and s != "quiz": place(mus, pan(vibes(m2f(m - 12), .5, r, 1.2), -.2), t, .22)
    if lv >= 6: place(mus, pad([m2f(m) for m in CH[ch][:3]], 4 * B, .4, r, .2, .4), t0, .12)
mus += .15 * convolve_st(mus, make_ir(1.2, 4))
# ---- effects
fx = np.zeros((2, N)); L = []
def put(x, t, lufs, p=0.0): x = pan(x, p); x = np.pad(x, ((0, 0), (0, max(0, ns(.42) - x.shape[1])))); place(fx, norm_to(x, lufs), t); L.append(t)
def splat(d=.5): x = noise(d); return fades(bp(x, 250, 1900) * env(len(x), .003, .06) + .5 * sweep(260, 90, d) * env(len(x), .003, .09) + .3 * bp(noise(d), 1500, 5000) * env(len(x), .02, .1), .001, .08)
def gliss(ms, dt=.05, d=1.0): out = np.zeros(ns(d + dt * len(ms) + 1.2)); [out.__setitem__(slice(ns(i * dt), ns(i * dt) + ns(1.2)), out[ns(i * dt):ns(i * dt) + ns(1.2)] + glock(m2f(m), .6, r, 1.2)[:ns(1.2)]) for i, m in enumerate(ms)]; return out
def quack(): return np.concatenate([honk(420, .13), np.zeros(ns(.05)), honk(390, .15)])
def siren(): t = tt(1.1); f = np.where((t * 3.6).astype(int) % 2 == 0, 620, 820); ph = np.cumsum(f) / SR; return fades(lp(sum(np.sin(TAU * k * ph) / k for k in (1, 2, 3, 5)), 2400) * np.minimum(1, (1.1 - t) * 3), .02, .1)
UP = [77, 81, 84, 89, 93, 96]
for s in TLN["scenes"][1:]: put(splash(1.2) if s["id"] == "blue" else whoosh(), s["a"] - .42, -26)
put(tweet(3), .05, -25, -.2); put(gliss([96, 93, 89, 84, 81, 77, 72, 69], .1), .95, -27); put(boing(500, 200, .4), 1.2, -28)
for i in range(6): put(boing(400 + 90 * i, 900 + 150 * i, .13), at("paint", .55 + i * .06), -29, -.5 + i * .2)
for k in COLS:
    put(splat(), at(k + "0", -.08), -20); put(boing(300, 800, .2), at(k + "0", -.06), -27)
    for i in (1, 2, 3):
        t = at(k + str(i)) + .3; put(whoosh(.35, 600, 2400), t - .34, -31); put(splat(), t, -23, [-.35, .35, 0][i - 1]); put(gliss(UP[i - 1:i + 2], .06), t + .1, -29)
    put(gliss(UP, .055), end(k + "3", 0), -25)
put(siren(), end("red3", .12), -29); put(quack(), end("yellow3", .2), -25, .3); put(ribbit(), end("green3", .1), -23); put(splash(), at("blue2", .3), -25); put(tweet(3), end("blue3", .15), -24)
put(gliss([84, 88, 91], .1), at("turn", -.3), -28)
for i in "123":
    a, b = end("q" + i, .1), at("a" + i); t = a + .1
    while t < b - .45: put(modal(.12, [(900, 1, .03), (2300, .4, .015)]) if False else sweep(1100, 900, .05) * env(ns(.05), .001, .012), t, -31); t += .3
    put(whoosh(.35, 600, 2400), b - .24, -30); put(splat(), b + .1, -22); put(gliss(UP, .05), b + .25, -24)
put(ribbit(), end("a3", -.2), -26)
for i in range(6): put(sweep(300 + 70 * i, 700 + 130 * i, .45) * env(ns(.45), .15, .2), at(f"r{i}", -.05), -31, -.5 + .2 * i); put(glock(m2f([77, 79, 81, 84, 86, 89][i]), .7, r, 1.2), at(f"r{i}"), -25, -.5 + .2 * i)
put(gliss([77, 81, 84, 89, 93, 96, 101], .06), end("bow", 0), -24); put(tweet(3), end("bye", .1), -25)
# ---- mix
v = norm_to(st(read_wav(f"{O}/voice.wav")[0][0])[:, :N], -16, "i"); w = ns(.12); e = smooth(np.pad(np.abs(v).max(0), (w, w)), w)[:N]
bed = norm_to(mus, -27, "i") * (1 - .42 * np.clip(e / .05, 0, 1)) * 1.35 + fx * dbg(1.5)
f = np.ones(N); f[-ns(.5):] = ramp(ns(.5))[::-1]; x = (v + bed) * f; x *= dbg(-15 - integrated(x)); h = 240
g = np.minimum(1, dbg(-1.5) / np.maximum(sw(np.pad(np.abs(x).max(0), h), 2 * h + 1).max(1), 1e-9)); x *= smooth(np.pad(g, h, mode="edge"), h)
write_wav(f"{O}/mix.wav", x); print("LUFS %.1f peak %.1f dB dur %.2f effects %d, voice over bed %.1f dB" % (integrated(x), true_peak(x), DUR, len(L), integrated(v) - integrated(bed)))
