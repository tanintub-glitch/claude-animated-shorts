"""Original music + synthesized effects, ducked under the voice. usage: python sound.py <cues.json> <voice.wav> <out.wav>"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; meta = json.load(open(sys.argv[1])); C = meta['CUE']; voice, _ = sf.read(sys.argv[2]); N = round(round(meta['TOTAL'] * 30) / 30 * SR)
rng = np.random.default_rng(3); T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.normal(size=int(d * SR))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(d, a, r): t = T(d); return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
def pan(b, t, x, g=1., p=0.):
    i = int(t * SR); x = x[:max(0, min(len(x), N - i))]
    if i >= 0 and len(x): b[i:i + len(x), 0] += x * g * np.cos((p + 1) * np.pi / 4) * 1.41; b[i:i + len(x), 1] += x * g * np.sin((p + 1) * np.pi / 4) * 1.41
sfx = np.zeros((N, 2)); mus = np.zeros((N, 2))
sweep = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)
def horn(d=.17, f=(523, 659)): t = T(d); return sum(np.tanh(2.2 * np.sin(2 * np.pi * q * t)) for q in f) * env(d, .008, .05) * .3
def pop(f0=400, f1=1100, d=.12): t = T(d); return sweep(np.linspace(f0, f1, len(t))) * env(d, .004, .08)
def bell(m, d=.9): t = T(d); return (np.sin(2 * np.pi * hz(m) * t) + .35 * np.sin(2 * np.pi * hz(m) * 4 * t) * np.exp(-t * 18)) * np.exp(-t * 5)
def thud(f=70, d=.35): t = T(d); return sweep(f * (1 + 1.5 * np.exp(-t * 30))) * np.exp(-t * 11)
def whoosh(d, lo=400, hi=2200, peak=.5): x = filt(noise(d), [lo, hi], 'bandpass'); t = np.linspace(0, 1, len(x)); return x * np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.5)
def motor(d, f0, f1, cyl=1.): t = T(d); f = np.linspace(f0, f1, len(t)); ph = np.cumsum(f) / SR; return filt(np.tanh(1.5 * (np.sin(2 * np.pi * ph) + .6 * np.sin(4 * np.pi * ph + 1) + .4 * np.sin(6 * np.pi * ph))) * (.8 + .2 * np.sin(np.pi * ph)), 900, 'lowpass') * env(d, .12, .3)
def siren(d, lo, hi, per): t = T(d); f = np.where((t / per) % 1 < .5, lo, hi); f = np.convolve(f, np.ones(900) / 900, 'same'); f[:900] = lo; f[-900:] = f[-901]; return filt(np.tanh(1.4 * sweep(f)), 2600, 'lowpass') * env(d, .25, .5)
P = lambda *a, **k: pan(sfx, *a, **k)
# --- effects on the picture's cues
for h in C['horn'] + C['horn2']: P(h, horn(), .5)
P(0, motor(1.3, 150, 60), .22); P(1.0, filt(noise(.25), [1800, 4200], 'bandpass') * env(.25, .01, .2), .05); P(1.05, pop(220, 420, .16), .25)
P(C['ask'] - 1.9, horn(.12, (440, 554)), .1, -.6); P(C['ask'] - 1.0, horn(.12, (392, 494)), .1, .6)
for i in range(3): P(C['ask'] + .7 + i * .16, pop(500 + 150 * i, 1000 + 200 * i), .22, (-.4, 0, .4)[i])
P(C['bus'], motor(2.6, 95, 48), .17); P(C['bus'] + 2.3, whoosh(.5, 1500, 6000, .15), .07); P(C['hi'] - .02, horn(.2, (392, 494)), .16, .3); P(C['hi'] + .8, horn(.11), .25, -.3)
fire = filt(noise(C['truck'] - C['bbq']), [200, 1400], 'bandpass'); fire *= (.5 + .5 * np.abs(filt(noise(C['truck'] - C['bbq']), 9, 'lowpass')) * 25).clip(0, 1.5) * env(len(fire) / SR, .3, .2); P(C['bbq'], fire, .1); P(C['bbq'] + .15, whoosh(.5, 200, 1200, .3), .22)
P(C['truck'], siren(C['spray'] - C['truck'] + .4, 440, 587, 1.0), .075); P(C['truck'], motor(2.8, 70, 95), .11)
d = C['out'] - C['spray'] + .15; P(C['spray'] + .1, filt(noise(d), [700, 5200], 'bandpass') * env(d, .12, .25), .11); P(C['out'] - .3, whoosh(1.4, 2500, 9000, .1), .07)
for i, m in enumerate((72, 76, 79, 84)): P(C['out'] + .1 + i * .08, bell(m), .13)
P(C['amb'], siren(C['dump'] - C['amb'] - .2, 660, 880, .62), .06); P(C['amb'], motor(3, 90, 120), .1); P(C['aside'] + 1.3, whoosh(1.1, 300, 1800), .2)
P(C['dump'], motor(C['tip'] - C['dump'] + .1, 52, 60), .15); L = C['slide'] - C['tip']; P(C['tip'], filt(np.tanh(sweep(np.linspace(170, 330, int(L * SR)))), 1200, 'lowpass') * env(L, .06, .1), .09)
for i in range(14): P(C['slide'] + .25 + i * .062 + rng.random() * .03, filt(noise(.16), [180, 1100], 'bandpass') * env(.16, .004, .14) + thud(60 + 60 * rng.random(), .16) * .5, .3 - i * .012, rng.random() - .6)
P(C['slide'] + .36, thud(48, .7), .6)
rv = lambda a, b, d: motor(d, a, b); [P(C['race'] + i * .42, rv(110, 230, .4), .22) for i in range(1)]; P(C['race'] + .05, bell(76, .3), .15); P(C['go'], bell(88, .8), .22)
P(C['go'], motor(C['whoa'] - C['go'], 120, 340), .12); P(C['go'], filt(noise(.6), [1500, 3500], 'bandpass') * env(.6, .01, .5), .05)
P(C['pass'] - .45, motor(1.1, 330, 170) * np.concatenate([np.linspace(.1, 1, int(.45 * SR)), np.linspace(1, .05, int(1.1 * SR) - int(.45 * SR))]), .34, .2); P(C['pass'] - .3, whoosh(.9, 300, 3000, .35), .42)
t = T(.95); P(C['pass'], sweep(500 + 350 * np.sin(2 * np.pi * 5 * t) * (1 - t)) * env(.95, .05, .3), .09)
for i in range(5): P(C['pass'] + .95 + i * .13, bell(90 + (i * 3) % 7, .3), .07, (i % 3 - 1) * .5)
P(C['eng'] - .25, pop(300, 1200, .2), .25); P(C['eng'], motor(C['stop'] - C['eng'] + .1, 48, 62), .15)
t = T(C['whl'] - C['eng']); P(C['eng'], filt(noise(len(t) / SR), [900, 2600], 'bandpass') * (np.sin(2 * np.pi * 5.4 * t) > .6), .035)
P(C['whl'], whoosh(.7, 300, 1500), .15); P(C['str'], pop(350, 700, .15), .15); sq = T(.42); P(C['stop'] - .1, (sweep(1500 - 500 * sq / .42) * .5 + sweep(2130 - 600 * sq / .42) * .3) * env(.42, .03, .15) , .09); P(C['stop'] + .1, thud(80, .25), .3); P(C['stop'], bell(79, .5), .16)
P(C['fam'] + .5, horn(.1), .2); 
for k in ('in1', 'in2'): P(C[k] - .5, pop(300, 900, .3), .2); P(C[k], thud(95, .22), .35); P(C[k], pop(260, 160, .15), .2)
for i, k in enumerate(C['click']): P(k, filt(noise(.03), 2500, 'highpass') * env(.03, .001, .025), .28); P(k + .035, filt(noise(.03), 1600, 'highpass') * env(.03, .001, .025), .3); P(k + .03, bell(84 + 4 * i, .5), .12)
P(C['ride'], motor(C['home'] - C['ride'], 75, 100), .15)
for i in range(6): s = C['ride'] + .3 + i * .62; [P(s + j * .09, sweep(np.linspace(3200 + 300 * (i % 3), 4100, int(.06 * SR))) * env(.06, .01, .03), .03, (i % 3 - 1) * .7) for j in range(3)]
for i, m in enumerate((76, 79, 84, 88)): P(C['home'] + 3 + i * .09, bell(m), .1)
for i, b in enumerate((.02, .55, 1.05, 1.6)): P(C['all'] + .4 + b, horn(.14, [(196, 247), (523, 659), (330, 415), (262, 330)][i]), .16)
P(C['big'], whoosh(.8, 300, 2500), .15); cr = sum(filt(noise(3.4), [f, f * 1.9], 'bandpass') for f in (500, 900, 1500)) * env(3.4, .5, 1.6); P(C['big'] + .1, cr, .022); [P(C['big'] + .2 + rng.random() * 2.6, filt(noise(.03), [900, 3500], 'bandpass') * env(.03, .001, .025), .06, rng.random() * 2 - 1) for _ in range(90)]
for k in ('bbq', 'amb', 'dump', 'race', 'how', 'fam', 'ride', 'all'): P(C[k] - .27, whoosh(.5, 500, 4000), .13)
# --- song: C major, 116 bpm, ukulele + glockenspiel + bass + shaker/clap
B = 60 / 116; prog = [(60, 64, 67), (55, 59, 62, 67), (57, 60, 64), (53, 57, 60, 65)]; tune = [[76, 0, 79, 76, 72, 0, 74, 76], [74, 0, 71, 74, 79, 0, 0, 0], [72, 0, 76, 72, 81, 0, 79, 76], [77, 76, 74, 72, 74, 0, 0, 0], [76, 0, 79, 76, 84, 0, 83, 81], [79, 0, 74, 79, 83, 0, 0, 0], [81, 0, 79, 76, 72, 74, 76, 0], [74, 74, 77, 74, 72, 0, 0, 0]]
def pluck(m, d=.8):
    n = int(SR / hz(m)); x = np.zeros(int(d * SR)); b = filt(rng.normal(size=n), 5200, 'lowpass'); x[:n] = b / np.abs(b).max()
    for i in range(n, len(x), n): k = min(n, len(x) - i); prev = x[i - n:i]; x[i:i + k] = (.5 * prev + .5 * np.roll(prev, 1))[:k] * .992
    return x * np.exp(-T(d) * 3)
pl = {m: pluck(m) for m in range(50, 80)}; shk = filt(noise(.06), 6000, 'highpass') * env(.06, .012, .04); clap = filt(noise(.12), [900, 3200], 'bandpass') * np.exp(-T(.12) * 35)
bars = int(N / SR / (4 * B)) + 1
for b in range(bars):
    t0 = b * 4 * B; ch = prog[b % 4]; soft = C['how'] < t0 < C['fam'] or C['ride'] - 1 < t0 < C['all'] - 1; last = t0 + 4 * B > N / SR - .6
    for e in range(8):
        tt = t0 + e * B / 2 + (.03 if e % 2 else 0)
        if e in (0, 3, 4, 6, 7) if not soft else e % 2 == 0:
            for j, m in enumerate(ch): pan(mus, tt + j * .011, pl[m], .13 if e % 4 == 0 else .09, -.3)
        n = tune[b % 8][e]
        if n and b >= 1: pan(mus, tt, bell(n + (0 if soft else 12), .8), .055 if soft else .06, .3)
        pan(mus, tt, shk, .035 if e % 2 else .02, .5)
    for q, m in ((0, ch[0] - 24), (1.5, ch[0] - 24), (2, ch[0] - 17)):
        t = T(.42); pan(mus, t0 + q * B, np.tanh(1.6 * np.sin(2 * np.pi * hz(m + 12) * t)) * np.exp(-t * 6) * env(.42, .006, .05), .15)
    if not soft: [pan(mus, t0 + q * B, clap, .11, .1) for q in (1, 3)]; [pan(mus, t0 + q * B, thud(62, .2), .2) for q in (0, 2)]
fo = np.ones(N); k = int(.5 * SR); fo[-k:] = np.linspace(1, 0, k)
v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]; duck = np.sqrt(np.convolve(v ** 2, np.ones(9600) / 9600, 'same')); g = 1 - .55 * np.clip(duck / .05, 0, 1); g2 = 1 - .55 * np.clip(duck / .05, 0, 1)
ir = noise(.35) * np.exp(-T(.35) * 14); ir /= np.sqrt((ir ** 2).sum()); wet = np.stack([fftconvolve(mus[:, c], ir)[:N] for c in (0, 1)], 1)
mix = v[:, None] * 1.25 + (mus * .85 + wet * .12) * g[:, None] + sfx * .7 * g2[:, None]; mix = np.tanh(mix * fo[:, None] * 1.1)
bed = (mus * .85 + wet * .12) * g[:, None] + sfx * .7 * g2[:, None]
import os
for l in json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'timeline.json')))['lines']:
    a, b = int(l['a'] * SR), int(l['b'] * SR); q = 20 * np.log10(np.sqrt((v[a:b] ** 2).mean()) * 1.25 / np.sqrt((bed[a:b] ** 2).mean())); print(l['id'], 'voice over bed %.1f dB' % q)
print('peak', np.abs(mix).max(), 'rms v/m/s', *[round(float(np.sqrt((x ** 2).mean())), 4) for x in (v, mus, sfx)]); sf.write(sys.argv[3], mix * .8, SR)
