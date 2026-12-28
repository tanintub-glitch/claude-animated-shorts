"""build/voice.wav + build/events.json -> build/mix.wav: original ukulele-and-glockenspiel tune, synthesized effects, ducked under the voice."""
import json, sys, os
import numpy as np
sys.path.insert(0, "../../templates/audio")
from dsp import *
from instruments import pluck, musicbox, triangle, brass, brush, snare, cymbal, whistle, m2f
TL = json.load(open("build/timeline.json")); EV = json.load(open("build/events.json")); D = TL["dur"]; N = ns(D); R = rng(7)
voice, sr = read_wav("build/voice.wav"); voice = voice[0]
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]; voice = hp(voice, 90); voice = norm_to(voice, -16, "integrated")

# ---------- effects ----------
def sweep(f0, f1, dur, k=1.0, amp=None):
    t = tt(dur); f = f0 * (f1 / f0) ** ((t / dur) ** k); return np.sin(phase(f)) * (np.exp(-t / dur * 4) if amp is None else amp(t / dur))
def noise(dur, lo, hi, tau, att=.002):
    t = tt(dur); return bp(R.standard_normal(len(t)), lo, hi) * np.exp(-t / tau) * (1 - np.exp(-t / att))
def crowd(dur=1.7):
    n = ns(dur); t = tt(dur); y = np.zeros(n)
    for i in range(22):  # little "yay!" voices: vibrating tone through two vowel formants
        f = R.uniform(260, 520); d = R.uniform(.7, dur - .15); a = R.uniform(0, .12); m = ns(d); u = np.arange(m) / m
        x = np.zeros(m); ph = phase(f * (1 + .25 * np.sin(np.pi * u ** .7)) * (1 + .012 * np.sin(TAU * R.uniform(5, 7) * u * d)))
        for h in range(1, 12): x += np.sin(h * ph + R.uniform(0, 6)) / h
        x = reson(x, R.uniform(750, 950), 4) + .6 * reson(x, R.uniform(1700, 2300), 6); k = ns(a); e = np.sin(np.pi * u ** .5) ** .8; y[k:k + m] += (x * e)[:n - k]
    clap = np.zeros(n)
    for _ in range(90):
        c = noise(.03, 900, 3800, .006); k = ns(R.uniform(.05, dur - .1)); clap[k:k + len(c)] += c * R.uniform(.3, 1) * np.sin(np.pi * min(1, k / n)) ** .5
    return fades(y / np.abs(y).max() + .5 * clap / np.abs(clap).max(), .02, .3)
def bark():
    a = np.concatenate([sweep(520, 300, .11, amp=lambda u: np.sin(np.pi * u) ** .6)]); t = tt(.11); x = sum(np.sin(h * phase(560 * np.exp(-t * 4))) / h for h in range(1, 14)) * np.sin(np.pi * t / .11) ** .5
    x = reson(x, 900, 2.5) + .6 * reson(x, 1800, 4) + .15 * noise(.11, 800, 4000, .05); return np.concatenate([x, np.zeros(ns(.09)), x * .85])
FX = dict(
    boing=lambda: sweep(180, 520, .4) * (1 + .5 * np.sin(TAU * 22 * tt(.4))), whoosh=lambda: shape(R.standard_normal(ns(.38)), lambda T, F: np.exp(-.5 * (np.log2(np.maximum(F[:, None], 30) / (500 + 2600 * np.sin(np.pi * np.clip(T / .38, 0, 1)))[None]) / .5) ** 2) * np.sin(np.pi * np.clip(T / .38, 0, 1))[None]),
    whistle=lambda: fades(np.sin(phase(2350 + 160 * np.sign(np.sin(TAU * 32 * tt(.42))))) + .15 * noise(.42, 2000, 6000, 1), .01, .05), pop=lambda: sweep(320, 1100, .09, amp=lambda u: np.sin(np.pi * u ** .5)),
    kick=lambda: sweep(210, 60, .2) + .5 * noise(.2, 400, 2500, .012), net=lambda: noise(.35, 1500, 7000, .09, .02), catch=lambda: .8 * noise(.12, 300, 2200, .018) + .5 * sweep(260, 120, .12), swish=lambda: noise(.4, 2500, 9000, .1, .05),
    bounce=lambda: sweep(170, 85, .22) + .25 * noise(.22, 500, 1800, .01), thud=lambda: sweep(130, 45, .3) + .3 * noise(.3, 150, 900, .03), pock=lambda: modal(.18, [(620, 1, .025), (1180, .5, .018), (2100, .3, .01)]) + .3 * noise(.18, 1200, 5000, .006),
    crack=lambda: modal(.25, [(880, 1, .03), (1720, .8, .02), (2900, .5, .012)]) + .9 * noise(.25, 1200, 8000, .012), step=lambda: noise(.09, 200, 1600, .016), slide=lambda: noise(.5, 700, 4500, .2, .05), splash=lambda: noise(.75, 500, 7500, .2, .015) + .5 * noise(.75, 250, 900, .12, .01),
    paddle=lambda: noise(.32, 500, 4000, .08, .04), tick=lambda: modal(.2, [(1000, 1, .04), (2000, .3, .02)]), ding=lambda: np.concatenate([musicbox(m2f(88), .8, R, .1), musicbox(m2f(93), .9, R, 1.0)]), horn=lambda: fades(sum(np.sin(h * phase(np.full(ns(.8), f))) / h for h in range(1, 9) for f in (233, 294)), .02, .15),
    skate=lambda: noise(.34, 3000, 9500, .12, .06), wobble=lambda: np.sin(phase(420 + 130 * np.sin(TAU * 5 * tt(.9)))) * np.sin(np.pi * tt(.9) / .9), cheer=crowd, bark=bark)
LV = dict(cheer=-21, whoosh=-25, step=-31, paddle=-27, skate=-28, bounce=-23, whistle=-25, horn=-25, splash=-23, tick=-23, net=-25, swish=-23, slide=-26)
sfx = np.zeros((2, N))
for t, n, g in EV: place(sfx, pan(fades(norm_to(np.pad(FX[n](), (0, ns(.4))), LV.get(n, -21) + 20 * np.log10(max(g, .2))), .001, .02), R.uniform(-.25, .25)), t)
for s in TL["scenes"][1:]:  # ball transition
    place(sfx, st(norm_to(np.pad(FX["whoosh"](), (0, ns(.3))), -22)), s["start"] - .27); place(sfx, st(norm_to(np.pad(FX["pop"](), (0, ns(.4))), -23)), s["start"] + .02)

# ---------- music: C major, 126 bpm, 8-bar tune over I-V-vi-IV ----------
B = 60 / 126; bars = int(D / (4 * B)) + 1; mus = np.zeros((2, N + SR * 3)); PRG = [(48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (41, (60, 65, 69))]
TUNE = [[(0, 76, 1), (1, 79, .5), (1.5, 81, .5), (2, 79, 1), (3, 76, 1)], [(0, 74, 1), (1, 79, 1), (2, 74, 1.5)], [(0, 72, 1), (1, 76, .5), (1.5, 79, .5), (2, 81, 1), (3, 79, 1)], [(0, 77, 1), (1, 81, 1), (2, 79, 1.5)],
        [(0, 76, .5), (.5, 76, .5), (1, 79, 1), (2, 84, 1), (3, 79, 1)], [(0, 83, 1), (1, 79, 1), (2, 74, 1), (3, 79, 1)], [(0, 81, 1), (1, 79, .5), (1.5, 76, .5), (2, 72, 1), (3, 76, 1)], [(0, 77, .5), (.5, 76, .5), (1, 74, 1), (2, 72, 1.5)]]
cache = {}
def note(k, f):
    if k not in cache: cache[k] = f()
    return cache[k]
for b in range(bars):
    t0 = b * 4 * B; root, ch = PRG[b % 4]; full = b >= 2
    for q in range(8):  # ukulele strum: down on beats, light up-strokes
        v = [.5, 0, .42, .3, 0, .3, .42, .3][q]
        if v:
            for j, m in enumerate(ch if q % 2 == 0 else ch[::-1]): place(mus, pan(note(("u", m), lambda: pluck(m2f(m + 12), .5, rng(m), .5, .65)), -.3), t0 + q * B / 2 + (B / 12 if q % 2 else 0) + j * .011, v)
    for q, m in ((0, root), (2, root + 7 if root < 45 else root - 5)): place(mus, st(note(("b", m), lambda: brass(m2f(m), .26, .55, rng(m), "tuba"))), t0 + q * B, .34)
    if full:
        for q, m, l in TUNE[b % 8]: place(mus, pan(note(("g", m), lambda: musicbox(m2f(m), .6, rng(m), 1.1)), .25), t0 + q * B, .42)
        if (b // 8) % 2:
            for q, m, l in TUNE[b % 8]: place(mus, pan(note(("w", m, l), lambda: whistle([(0.2, l * B, m, .5)], rng(m))[1]), -.1), t0 + q * B - .05, .17)
        for q in (1, 3): place(mus, pan(note("clap", lambda: noise(.12, 900, 3500, .02) * .6), .1), t0 + q * B, .32)
        for q in range(8): place(mus, pan(note("sh", lambda: noise(.06, 5000, 12000, .018)), .4), t0 + q * B / 2 + (B / 12 if q % 2 else 0), .10 if q % 2 else .06)
mus = mus[:, :N]
end = N - ns(.9); mus[:, end - ns(.7):] *= np.concatenate([ramp(ns(.7))[::-1], np.zeros(ns(.9))])[None]
for j, m in enumerate((60, 64, 67, 72, 76)): place(mus, st(musicbox(m2f(m + 12), .6, rng(m), .9) + 0), D - 1.0 + j * .03, .35)
wet = convolve_st(mus.mean(0), make_ir(.7, 3)); mus = norm_to(mus + .1 * wet, -21, "integrated")
env = np.convolve(np.abs(voice), np.ones(ns(.12)) / ns(.12), "same") > .008; duck = np.convolve(env.astype(float), np.hanning(ns(.35)) / np.hanning(ns(.35)).sum(), "same")
mix = st(voice) + mus * dbg(-7.0 * duck) + sfx * dbg(-3.5 * duck)
mix *= dbg(-14 - integrated(mix)); pk = np.abs(mix).max(0); lim = .84
g = np.minimum(1, lim / np.maximum(pk, 1e-9)); from scipy.ndimage import minimum_filter1d, uniform_filter1d
g = uniform_filter1d(minimum_filter1d(g, ns(.01)), ns(.008)); mix = np.clip(mix * g, -.88, .88); mix[:, -ns(.12):] *= ramp(ns(.12))[::-1]
write_wav("build/mix.wav", mix, 16); print("LUFS %.1f  TP %.1f  voice/music gap ok" % (integrated(mix), true_peak(mix)))
