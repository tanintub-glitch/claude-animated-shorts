# Music + sound effects + narration -> out/mix.wav. Everything is synthesized with the template's instruments (templates/audio).
# The tune is original: C major, bouncy pizzicato + glockenspiel. The tempo is set so the final "ta-da" lands on Pip's jump.
import json, os, sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); sys.path.insert(0, os.path.join(root, "../../templates/audio"))
from dsp import SR, ns, rng, pan, st, place, fades, lp, hp, bp, colored, modal, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, dbg, tt, phase
import instruments as I, sfx_gen as G
T = json.load(open(root + "/src/timing.json")); S = {s["id"]: s for s in T["scenes"]}; ids = [s["id"] for s in T["scenes"]]
DUR = T["dur"]; N = ns(DUR); R = rng(7); rr = lambda: rng(int(R.integers(1 << 30))); F = I.m2f
at = lambda sid, t: S[sid]["t0"] + t
start = lambda i: 0.0 if i == 0 else (T["scenes"][i - 1]["t1"] + T["scenes"][i]["t0"]) / 2 - 0.19
FIN = at("end", 3.45); BARS = 25; BAR = FIN / BARS; Q = BAR / 4
mus, wet, fx, fxw = (np.zeros((2, N + SR)) for _ in range(4))
def m(x, t, p=0.0, g=1.0, send=0.2): y = pan(x, p) if np.ndim(x) == 1 else x; place(mus, y, t, g); place(wet, y, t, g * send)
def s(x, t, g=0.3, p=0.0, send=0.12):
    """effect, peak-normalised to g"""
    y = np.asarray(x, float); y = pan(y, p) if y.ndim == 1 else y; y = y / (np.abs(y).max() + 1e-9) * g; place(fx, y, t); place(fxw, y, t, send)

# ---------------- music ----------------
CH = {"C": (48, [60, 64, 67]), "G": (43, [59, 62, 67]), "Am": (45, [60, 64, 69]), "F": (41, [60, 65, 69]), "Dm": (50, [62, 65, 69]), "E7": (40, [59, 62, 68]), "G7": (43, [59, 65, 67])}
PROG = ["C", "G", "Am", "F", "C", "F", "G7", "C", "Am", "F", "C", "G", "F", "C", "Dm", "G7", "C", "G", "Am", "F", "C", "Am", "F", "G7", "G7"]
A = [[(0, 79), (1, 76), (1.5, 79), (2, 84), (3, 79)], [(0, 74), (1, 71), (1.5, 74), (2, 79)], [(0, 76), (.5, 77), (1, 76), (2, 72), (3, 76)], [(0, 77), (1, 81), (2, 79), (3, 77)]]
B = [[(0, 76), (.5, 79), (1, 84), (2, 83), (2.5, 84), (3, 79)], [(0, 81), (1, 77), (2, 84), (3, 81)], [(0, 83), (1, 79), (1.5, 77), (2, 74), (3, 77)], [(0, 76), (1, 72), (1.5, 76), (2, 79)]]
def scene_at(t): return ids[max(i for i in range(len(ids)) if t >= start(i) - 0.05)]
for b in range(BARS):
    t0 = b * BAR; sc = scene_at(t0 + 0.3 * BAR); root_, ch = CH[PROG[b]]; soft = sc in ("baker", "astro"); lead_in = b >= 23
    if soft:
        m(I.pad([F(x) for x in ch], BAR * 0.92, 0.10, rr(), att=0.3, rel=0.5), t0, send=0.5)
        for k in range(8): m(I.musicbox(F(ch[[0, 1, 2, 1][k % 4]] + 12 + (12 if k in (2, 6) else 0)), 0.42, rr()), t0 + k * Q / 2, 0.3 * (-1) ** k, send=0.45)
        m(I.pluck(F(root_), 0.55, rr(), 1.4, 0.2), t0); continue
    for k, (bt, n) in enumerate([(0, root_), (2, root_ + (7 if root_ < 46 else -5))]): m(I.brass(F(n), 0.24, 0.42, rr(), "tuba"), t0 + bt * Q, -0.05, 0.75); m(I.pluck(F(n), 0.6, rr(), 0.8, 0.25), t0 + bt * Q)
    for bt in (1, 3): # strum on the off-beats, ukulele style
        for k, n in enumerate(ch): m(I.pluck(F(n + 12), 0.4, rr(), 0.35, 0.6), t0 + bt * Q + k * 0.011, 0.35)
        for k, n in enumerate(reversed(ch)): m(I.pluck(F(n + 12), 0.24, rr(), 0.25, 0.6), t0 + (bt + 0.5) * Q + k * 0.009, 0.35)
    for k in range(8): m(I.brush(0.32 if k % 2 else 0.2, rr(), 0.12), t0 + k * Q / 2, -0.35, send=0.1)
    if not lead_in:
        for bt, n in (A if (b // 4) % 2 == 0 else B)[b % 4]:
            tone = min((x for x in range(n - 3, n + 4) if x % 12 in {c % 12 for c in ch}), key=lambda x: abs(x - n)) if bt % 1 == 0 else n
            m(I.glock(F(tone), 0.36, rr()), t0 + bt * Q, 0.15, send=0.35); m(I.pluck(F(tone), 0.36, rr(), 0.5, 0.7), t0 + bt * Q, -0.2)
for k in range(8): m(I.snare(0.10 + 0.05 * k, rr()), FIN - (8 - k) * Q / 4, 0.1, 0.8)
for k, n in enumerate([72, 76, 79, 84, 79, 84, 88]): m(I.glock(F(n), 0.6, rr()), FIN + k * Q / 2, 0.1, send=0.4)
for tt_, n3 in [(0, [60, 64, 67, 72]), (2 * Q, [60, 65, 69, 72]), (3 * Q, [59, 62, 67, 74]), (4 * Q, [60, 64, 67, 76])]:
    L = 0.9 if tt_ == 4 * Q else 0.3
    for n in n3: m(I.brass(F(n), L, 0.42, rr(), "stab"), FIN + tt_, 0.25 * (n % 3 - 1), 0.5, 0.35)
    m(I.brass(F({0: 36, 2 * Q: 41, 3 * Q: 43, 4 * Q: 36}[tt_]), L, 0.6, rr(), "tuba"), FIN + tt_)
m(I.cymbal(0.4, rr()), FIN); m(I.cymbal(0.45, rr()), FIN + 4 * Q); m(I.timpani(F(36), 0.7, rr()), FIN + 4 * Q); m(I.glock(F(96), 0.6, rr()), FIN + 6 * Q, send=0.5)

# ---------------- sound effects ----------------
def popx(f=420, d=0.09): t = tt(d); return fades(np.sin(phase(f * (1 + 2.2 * t / d))) * np.exp(-t / (d * 0.45)), 0.001, 0.01)
def ding(n=88, v=0.6): return I.glock(F(n), v, rr(), 1.2)
def sparkle(t, g=0.12, base=84):
    for k, n in enumerate([0, 4, 7, 12, 16]): s(ding(base + n), t + k * 0.055, g, 0.3 * (k - 2) / 2, 0.4)
def meow(d=0.75, f=520):
    n = ns(d); t = np.arange(n) / SR; f0 = f * np.interp(t, [0, 0.12, 0.35, d], [0.85, 1.25, 1.1, 0.7]); return G.vox(f0, G.vowel_track(n, [(0, "i"), (0.12, "ae"), (0.4, "a"), (d, "u")]), np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.2, 0, 1), rr(), 1.5, tilt=0.8, breath=0.05)
def thunk(f=170, d=0.25): r = rr(); t = tt(d); return modal(d, [(f, 1, 0.05), (f * 2.3, 0.5, 0.03), (f * 4.1, 0.3, 0.015)], r) + lp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.012) * 0.6
def noise(d, lo, hi, env): n = ns(d); t = np.arange(n) / SR; return fades(bp(rr().standard_normal(n), lo, hi) * np.interp(t, *zip(*env)), 0.01, 0.05)
def buzz(d): n = ns(d); t = np.arange(n) / SR; f = 210 + 40 * np.sin(t * 9) + 18 * np.sin(t * 31); x = np.sin(phase(f)) + 0.6 * np.sin(phase(2 * f)) + 0.4 * np.sin(phase(3 * f)); return fades(x * (0.6 + 0.4 * np.sin(t * 5)), 0.1, 0.2)
def slide(f0, f1, d): t = tt(d); return fades(np.sin(phase(f0 * (f1 / f0) ** (t / d) * (1 + 0.012 * np.sin(t * 40)))), 0.02, 0.06)
for i in range(1, len(ids)): s(G.whoosh(0.55, rr(), 0.2, 500, 3200), start(i), 0.16); s(ding(79 + (i % 3) * 4), start(i) + 0.3, 0.09, 0, 0.4)
s(popx(), at("town", 0.35), 0.25); s(popx(600), at("town", 1.85), 0.2); s(G.bird_chirps(3.0, rr(), 0.8), 0.1, 0.05)
s(slide(330, 190, 0.8), at("baker", 0.5), 0.07); s(G.whoosh(0.5, rr(), 0.2, 400, 1600), at("baker", 2.0), 0.12); s(ding(91), at("baker", 2.5), 0.2); s(popx(), at("baker", 3.15), 0.22); s(noise(0.18, 1500, 7000, [(0, 1), (0.05, 0.2), (0.09, 0.8), (0.18, 0)]), at("baker", 3.72), 0.14)
fw = at("fire", 0); s(noise(2.0, 500, 6500, [(0, 0), (0.15, 1), (1.6, 0.8), (2.0, 0)]), fw + 0.35, 0.13); s(noise(1.6, 80, 700, [(0, 1), (0.6, 0.8), (1.6, 0)]), fw - 0.1, 0.12); s(noise(1.0, 3500, 11000, [(0, 0), (0.2, 1), (1.0, 0)]), fw + 1.1, 0.08); sparkle(fw + 2.35)
for k in range(5): s(thunk(300 + 30 * (k % 2)), fw + 3.2 + k * 0.23, 0.12)
s(meow(), fw + 4.0, 0.13); s(popx(500), fw + 4.75, 0.18); s(meow(0.9, 330), fw + 6.0, 0.17)
for k in range(5): s(thunk(75, 0.3), at("doctor", 0.95 + 0.4833 * k / 2), 0.2 if k % 2 == 0 else 0.13)
s(popx(), at("doctor", 2.2), 0.2); sparkle(at("doctor", 2.6))
for k in range(3): s(popx(420 + 90 * k), at("teacher", 2.1 + k * 0.16), 0.2); s(popx(520 + 90 * k), at("teacher", 2.9 + k * 0.16), 0.2)
for x in (3.65, 4.45): s(G.whoosh(0.4, rr(), 0.15, 500, 1800), at("teacher", x), 0.12)
for x in (4.05, 4.85): s(thunk(230, 0.2), at("teacher", x), 0.16)
s(noise(0.35, 1500, 8000, [(0, 0.3), (0.1, 1), (0.2, 0.3), (0.35, 0)]), at("builder", 0.0), 0.1)
for k in range(17): s(thunk(260 + 160 * R.random(), 0.14), at("builder", 2.0 + k * 0.088), 0.13, R.uniform(-0.5, 0.5))
s(thunk(95, 0.5), at("builder", 3.48), 0.4); sparkle(at("builder", 3.6))
s(noise(1.5, 1800, 8000, [(0, 0), (0.1, 1), (1.3, 1), (1.5, 0)]), at("farmer", 0.1), 0.05)
for k in range(8): s(popx(300 + 45 * k, 0.07), at("farmer", 0.4 + k * 0.085), 0.12, R.uniform(-0.5, 0.5))
s(popx(700, 0.12), at("farmer", 2.12), 0.32); s(slide(420, 180, 0.7), at("farmer", 2.85), 0.09)
for x in (0.3, 1.25): s(G.whoosh(0.5, rr(), 0.18, 350, 1500), at("trash", x), 0.17); s(thunk(120, 0.35), at("trash", x + 0.55), 0.26)
for k in range(9): s(thunk(110 + 60 * R.random(), 0.2), at("trash", 2.14 + k * 0.06), 0.16, R.uniform(-0.6, 0.6))
s(buzz(1.7), at("trash", 2.45), 0.035, 0.3)
s(lp(noise(4.6, 90, 1500, [(0, 0.4), (1, 0.8), (2.6, 1), (4.6, 0)]), 1200), at("pilot", -0.3), 0.13); s(I.vibes(F(76), 0.6, rr()), at("pilot", 0.1), 0.1); s(I.vibes(F(72), 0.6, rr()), at("pilot", 0.35), 0.1)
for k in range(8): s(popx(500 + 500 * R.random(), 0.05), at("astro", 2.0 + k * 0.2), 0.06, -0.4)
s(slide(300, 620, 0.5), at("astro", 2.3), 0.06); s(slide(420, 900, 1.6), at("astro", 3.7), 0.05, 0.3, 0.5)
for k in range(6): s(popx(400 + 60 * k), at("end", 1.95 + 0.29 * k), 0.2)
cheer = np.zeros((2, ns(2.6)))
for k in range(16): kid = k % 2 == 0; place(cheer, pan(G.hurrah(rr(), R.uniform(230, 330) if kid else R.uniform(120, 210), 1.25 if kid else 1.05, kid), R.uniform(-0.8, 0.8)), R.uniform(0, 0.9), 0.1)
s(cheer, FIN + 0.05, 0.22, send=0.3); n = ns(3.2); s(G.applause(3.2, rr(), 24, np.interp(np.arange(n) / SR, [0, 0.4, 2.2, 3.2], [0, 1, 0.8, 0])), FIN + 0.1, 0.16); s(G.whoosh(0.6, rr(), 0.15, 600, 5000), FIN, 0.2)

# ---------------- mix ----------------
ir = make_ir(1.1, 3); mus += convolve_st(wet, ir)[:, : mus.shape[1]]; fx += convolve_st(fxw, ir)[:, : fx.shape[1]]
mus, fx = mus[:, :N], fx[:, :N]
v = read_wav(root + "/voice/voice.wav"); v = v[0] if isinstance(v, tuple) else v; v = st(np.asarray(v, float)); v = np.pad(v, ((0, 0), (0, max(0, N - v.shape[1]))))[:, :N]
v = hp(v, 80); v *= dbg(-16 - integrated(v)); mus *= dbg(-24.5 - integrated(mus))
env = np.zeros(N)
for sc in T["scenes"]: env[ns(max(0, sc["t0"] - 0.12)): ns(sc["t1"] + 0.1)] = 1
k = np.hanning(ns(0.35)); from_ = np.convolve(env, k / k.sum(), "same") if N < 1 else __import__("scipy.signal", fromlist=["x"]).fftconvolve(env, k / k.sum(), "same")
mus *= dbg(4.0) * 10 ** (-(8.0 * from_) / 20)     # music dips 8 dB under the voice, opens up in the pauses and the ending
out = v + mus + fx * dbg(-6); out *= dbg(-16 - integrated(out))
lim = 0.84; pk = np.abs(out).max(0); w = ns(0.004); from scipy.ndimage import maximum_filter1d, uniform_filter1d
g = uniform_filter1d(np.minimum(1, lim / np.maximum(maximum_filter1d(pk, 2 * w + 1), 1e-9)), w); out *= g
out[:, -ns(0.25):] *= np.linspace(1, 0, ns(0.25))
os.makedirs(root + "/out", exist_ok=True); write_wav(root + "/out/mix.wav", out)
sp = np.concatenate([np.arange(ns(x["t0"]), ns(x["t1"])) for x in T["scenes"]]); rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[:, sp] ** 2)) + 1e-9)
print(f"loudness {integrated(out):.1f} LUFS, peak {np.abs(out).max():.2f}, voice over music {rms(v)-rms(mus):.1f} dB, voice over fx {rms(v)-rms(fx*dbg(-6)):.1f} dB, max limiter {20*np.log10(g.min()):.1f} dB, final hit {FIN:.2f}s, bar {BAR:.3f}s")
