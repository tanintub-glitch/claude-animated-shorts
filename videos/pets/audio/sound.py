"""Score, effects and mix for "Guess the Pet!". usage: python sound.py <out dir with voice.wav + timeline.json>"""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + "/../../../templates/audio", H + "/../../animal-homes/audio"]
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as sw
from dsp import *
from instruments import *
from fxkit import *
O = sys.argv[1]; TLN = json.load(open(f"{O}/timeline.json")); C = TLN["cues"]; SC = {s["id"]: s for s in TLN["scenes"]}
DUR = TLN["frames"] / 30; N = ns(DUR); at = lambda k, d=0: C[k]["t"] + d; end = lambda k, d=0: C[k]["t"] + C[k]["d"] + d
# ---- music: skipping tune in G, 120 bpm; it thins out while a pet hides and the whole band returns when it pops out
PETS = ["dog", "cat", "rab", "gold", "ham", "par", "tur"]; Q = {"rab": "raba", "gold": "golda", "ham": "hama", "par": "para", "tur": "tura", "dog": "doga", "cat": "cata"}
B = .5; mus = np.zeros((2, N)); bars = int(DUR / (4 * B)) + 1; last = int((DUR - 2.4) / (4 * B))
CH = {"G": [59, 62, 67, 71], "C": [60, 64, 67, 72], "D": [57, 62, 66, 69], "Em": [59, 64, 67, 71], "Am": [57, 60, 64, 69]}; ROOT = {"G": 43, "C": 48, "D": 50, "Em": 40, "Am": 45}
PRG = ["G", "C", "G", "D", "Em", "C", "Am", "D", "C", "D", "G", "Em", "Am", "D", "G", "G"]
MEL = [[(0, 74), (.5, 79), (1.5, 79), (2, 83)], [(0, 84), (1, 83), (2, 79)], [(0, 74), (.5, 79), (1.5, 83), (2, 86)], [(0, 81), (1, 78), (2, 74)], [(0, 83), (.5, 83), (1, 79), (2, 76)], [(0, 76), (1, 79), (2, 84), (3, 83)], [(0, 81), (1, 76), (2, 72)], [(0, 74), (1.5, 78), (2, 81)],
       [(0, 84), (.5, 84), (1, 88), (2, 84)], [(0, 81), (.5, 81), (1, 86), (2, 81)], [(0, 83), (1, 86), (2, 79)], [(0, 76), (1, 79), (2, 83)], [(0, 84), (1, 81), (2, 76), (3, 72)], [(0, 74), (1, 78), (2, 81)], [(0, 83), (.5, 81), (1, 79), (2, 74)], [(0, 79)]]
def hiding(t): return any(SC[p]["a"] <= t < at(Q[p]) - .15 for p in PETS)
for b in range(last + 1):
    t0 = b * 4 * B; ch = PRG[b % 16] if b < last - 1 else ("D" if b == last - 1 else "G")
    if b == last:
        for i, m in enumerate([43, 55, 59, 62, 67, 71, 79]): place(mus, st(pluck(m2f(m), .7, r, 2.2)), t0 + i * .03, .5)
        place(mus, st(glock(m2f(91), .5, r)), t0 + .22, .3); break
    for q in range(8):
        t = t0 + q * B / 2; hid = hiding(t + .02)
        if hid:   # tiptoe: plucked bass and one soft note
            if q in (0, 4): place(mus, st(pluck(m2f(ROOT[ch] + (7 if q else 0)), .7, r, .3, .3)), t, .5)
            if q in (2, 6): place(mus, pan(pluck(m2f(CH[ch][q // 3]), .45, r, .25, .5), -.2), t, .3)
        else:
            if q in (0, 4): place(mus, st(pluck(m2f(ROOT[ch] + (7 if q else 0)), .8, r, .7, .25)), t, .6)
            if q in (2, 6): [place(mus, pan(pluck(m2f(m), .55, r, .4, .55), -.3), t + i * .01, .25) for i, m in enumerate(CH[ch])]
            if q in (3, 7): [place(mus, pan(pluck(m2f(m), .4, r, .3, .55), -.3), t + i * .01, .2) for i, m in enumerate(CH[ch][::-1])]
            place(mus, pan(brush(.3 if q % 2 else .5, r), .25), t, .1)
            if q in (2, 6): place(mus, st(lp(r.standard_normal(ns(.09)), 3500) * np.exp(-tt(.09) / .02)), t, .11)
    for q, m in MEL[b % 16]:
        t = t0 + q * B
        if not hiding(t + .02): place(mus, pan(glock(m2f(m + 12), .5, r, 1.0), .3), t, .13); place(mus, pan(pluck(m2f(m), .7, r, .8, .8), .15), t, .3); place(mus, pan(vibes(m2f(m - 12), .5, r, 1.0), -.2), t, .16)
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
def meow(): d = .75; t = tt(d); x = tone(line(d, (0, 480), (.2, 720), (.45, 660), (.75, 430)) * (1 + .012 * np.sin(TAU * 6 * t)), d, 12, .8); m = np.interp(t, [0, .22, .5, .75], [0, 1, .8, 0]); return fades((bp(x, 500, 1100) * (1 - m) + bp(x, 900, 2600) * m) * np.interp(t, [0, .08, .5, .75], [0, 1, .8, 0]), .01, .1)
def purr(d): t = tt(d); return fades(lp(noise(d), 420) * (.25 + .75 * np.maximum(0, np.sin(TAU * 25 * t)) ** 2) * (.7 + .3 * np.sin(TAU * .8 * t)), .2, .3)
def munch(n=6): return np.concatenate([np.concatenate([bp(noise(.07), 1400, 5500) * np.exp(-tt(.07) / .018), np.zeros(ns(.08))]) for _ in range(n)])
def squeak(f=2100, d=.09): return sweep(f, f * 1.35, d) * env(ns(d), .01, .04)
def wheel(d):
    out = np.zeros(ns(d) + ns(.1)); t = 0
    while t < d - .1: x = squeak(1500 if int(t / .16) % 2 else 1250, .06) * .5 + .4 * bp(noise(.06), 700, 2500) * np.exp(-tt(.06) / .015); out[ns(t):ns(t) + len(x)] += x; t += .16
    return out
def squawk(): d = .3; t = tt(d); return fades(bp(tone(line(d, (0, 900), (.08, 1350), (.3, 800)) * (1 + .06 * np.sin(TAU * 38 * t)), d, 8, .5) + .4 * noise(d), 900, 4500) * np.interp(t, [0, .03, .2, .3], [0, 1, .7, 0]), .005, .05)
def flutter(d=.7): return noise(d) * (.5 + .5 * np.sin(TAU * 13 * tt(d))) * env(ns(d), .05, .3)
UP = [79, 83, 86, 91, 95, 98]
for s in TLN["scenes"][1:]: put(splash(1.2) if s["id"] == "gold" else whoosh(), s["a"] - .42, -26)
put(tweet(3), .05, -25, -.2); [put(boing(420 + 130 * i, 900 + 200 * i, .16), at("guess", .1 + i * .09), -28, -.4 + .4 * i) for i in range(3)]
for p in PETS:  # tick-tock while children guess, then the pop
    if p != "par":
        t = end(p + "q", .12); i = 0
        while t < at(Q[p]) - .4: put(modal(.12, [(1250 if i % 2 else 950, 1, .03), (2600, .35, .012)]), t, -29); t += .3; i += 1
    put(boing(260, 760, .3), at(Q[p], -.14), -22); put(gliss(UP, .05), at(Q[p], -.08), -26)
f = at("dogf"); put(woofs(), end("dogq", .5), -27, .2); put(woofs(), end("doga", .03), -20); put(whoosh(.45, 500, 2000), f + 1.05, -26, .3); put(boing(300, 700, .25), f + 1.25, -26); put(gliss([91, 95, 98], .05), f + 1.55, -26); put(woof(.95), end("dogf", .3), -22)
put(bp(noise(.5), 900, 4000) * env(ns(.5), .1, .2), end("catq", .3), -30); put(meow(), end("cata", .0), -21); put(purr(2.6), at("catf", .7), -25); put(meow(), end("catf", .35), -25)
f = at("rabf"); [put(boing(330, 800, .2), f - .08 + i * .45, -25, [-.3, .3][i % 2]) for i in range(2)]; put(munch(8), f + 1.35, -26); put(munch(6), end("rabf", .1), -23)
for t in (at("goldq", .1), at("goldq", 1.3), end("goldq", .5), at("golda", .5), at("goldf", .9), at("goldf", 2.2), end("goldf", .1)): [put(bubble(fr), t + j * .11, -26, -.2) for j, fr in enumerate((420, 560, 700))]
put(gliss([98, 103], .07), at("goldf", 1.25), -28)
put(wheel(at("hama") - .15 - SC["ham"]["a"]), SC["ham"]["a"] + .1, -29); put(squeak(), end("hama", .1), -25); put(squeak(2400), end("hama", .24), -25)
for i in range(3): put(boing(500 + 120 * i, 1000 + 200 * i, .12), at("hamf", .72 + .4 * i), -24); put(munch(2), at("hamf", .8 + .4 * i), -28)
put(squeak(), end("hamf", .15), -24); put(squeak(2400), end("hamf", .3), -24)
put(bp(noise(.6), 700, 5000) * env(ns(.6), .08, .2), at("para", -.2), -25); put(flutter(), at("para", .1), -27); put(squawk(), end("para", .06), -23); put(squawk(), end("hello2", .1), -24)
put(tone(line(.35, (0, 90), (.35, 60)), .35, 5) * env(ns(.35), .01, .1), end("turq", .75), -25); put(boing(500, 240, .22), at("turf", .48), -25); put(boing(260, 700, .28), at("turf", 1.38), -24)
put(munch(4), at("n1", .15), -25, -.3); put(splash(.8), at("n2", .1), -27, .3); put(boing(240, 620, .3), at("n3", .12), -25); put(gliss(UP + [103], .07), at("n4", .25), -25)
for i, x in enumerate([woof(), meow(), squawk(), munch(2), squeak(), bubble(500), boing(260, 600, .25)]): put(x, at("best", .25 + i * .33), -27 if i < 5 else -25, -.4 + i * .13)
put(woofs(), end("bye", .15), -24, -.3); put(tweet(3), end("bye", .5), -25, .2)
# ---- mix
v = norm_to(st(read_wav(f"{O}/voice.wav")[0][0])[:, :N], -16, "i"); w = ns(.12); e = smooth(np.pad(np.abs(v).max(0), (w, w)), w)[:N]
bed = norm_to(mus, -27, "i") * (1 - .42 * np.clip(e / .05, 0, 1)) * 1.35 + fx * dbg(1.5)
f = np.ones(N); f[-ns(.5):] = ramp(ns(.5))[::-1]; x = (v + bed) * f; x *= dbg(-15 - integrated(x)); h = 240
g = np.minimum(1, dbg(-1.5) / np.maximum(sw(np.pad(np.abs(x).max(0), h), 2 * h + 1).max(1), 1e-9)); x *= smooth(np.pad(g, h, mode="edge"), h)
write_wav(f"{O}/mix.wav", x); print("LUFS %.1f peak %.1f dB dur %.2f effects %d, voice over bed %.1f dB" % (integrated(x), true_peak(x), DUR, len(L), integrated(v) - integrated(bed)))
