"""Original music + synthesized sound effects, timed to cues.json, ducked under the voice -> build/mix.wav"""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
SR = 48000; rs = np.random.default_rng(3)
C = json.load(open('cues.json')); TL = json.load(open('timeline.json')); D = C['duration']; N = int(D*SR)
L = {l['id']: l for l in TL['lines']}; I = C['intro']; J = C['J']; T = C['T']
hz = lambda m: 440*2**((m-69)/12)
mus, sfx = np.zeros((N+SR*3, 2)), np.zeros((N+SR*3, 2))
def add(b, t, x, g=1, pan=0):
    i = int(t*SR)
    if i < 0 or i >= len(b): return
    x = x[:len(b)-i]; b[i:i+len(x), 0] += x*g*np.sqrt((1-pan)/2)*1.41; b[i:i+len(x), 1] += x*g*np.sqrt((1+pan)/2)*1.41
ax = lambda d: np.arange(int(d*SR))/SR
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def fade(x, a=.003, r=.02):
    n, m = int(a*SR), int(r*SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def bell(m, d=1.4): t = ax(d); f = hz(m); return fade(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r, a, k in ((1, 1, 3.2), (2.76, .35, 7), (5.4, .16, 13), (2, .2, 4))))
def marimba(m, d=.5): t = ax(d); f = hz(m); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*9) + .3*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*28))
def bass(m, d=.4): t = ax(d); f = hz(m); return fade((np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t))*np.exp(-t*5), .005, .05)
_uk = {}
def uke(m, d=.8):
    if m in _uk: return _uk[m]
    p = int(SR/hz(m)); n = int(d*SR); y = np.zeros(n+p+1); b = filt(rs.uniform(-1, 1, p), 5200); y[1:p+1] = b - b.mean()
    for s in range(p+1, n+p, p):                       # Karplus-Strong, one period at a time
        e = min(p, n+p+1-s); y[s:s+e] = .991*.5*(y[s-p:s-p+e] + y[s-p-1:s-p-1+e])
    _uk[m] = fade(y[p:n]*1.0, .001, .1); return _uk[m]
def noise(d, lo, hi, k): t = ax(d); return fade(sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rs.normal(size=len(t)))*np.exp(-t*k), .001)
def kick(): t = ax(.22); return fade(np.sin(2*np.pi*(52*t + 9*(1-np.exp(-t*28))/2.2))*np.exp(-t*15))
shaker, clap, snare = noise(.07, 5000, 14000, 55)*.5, sum(np.pad(noise(.13, 900, 5000, 32), (int(o*SR), 1440-int(o*SR))) for o in (0, .011, .023))*.6, noise(.15, 1200, 8000, 26)*.6
def sweep(f0, f1, d, curve=1, vib=0): t = ax(d); f = f0*(f1/f0)**((t/d)**curve) + vib*np.sin(2*np.pi*22*t); return np.sin(2*np.pi*np.cumsum(f)/SR)

# ---- music: C major, 120 bpm; every returned colour adds an instrument
B = .5; CH = [(48, (60, 64, 67, 72)), (43, (59, 62, 67, 71)), (45, (60, 64, 69, 72)), (41, (60, 65, 69, 72))]
MEL = [[76, 79, None, 76, 74, None, 72, None], [74, 79, None, 74, 71, None, 74, None], [76, 81, None, 76, 72, None, 76, None], [77, 81, 79, 77, 76, 74, 72, 74]]
def band(t0, t1, level):
    bar = 0
    while t0 + bar*4*B < t1 - .05:
        root, ch = CH[bar % 4]
        for e in range(8):
            t = t0 + bar*4*B + e*B/2 + (.035 if e % 2 else 0)
            if t >= t1 - .05: return
            lv = level(t)
            if e in (0, 3, 4, 6, 7) or lv > 3:
                for k, m in enumerate(ch if e % 4 != 3 else ch[::-1]): add(mus, t+k*.011, uke(m), .13 if e % 2 == 0 else .085, -.25)
            if e in (0, 4) or (e == 7 and lv > 2): add(mus, t, bass(root if e != 4 else root+7), .30)
            if lv >= 1: add(mus, t, shaker, .16 if e % 2 else .09, .4)
            if lv >= 2 and e in (0, 4): add(mus, t, kick(), .40)
            if lv >= 2 and e in (2, 6): add(mus, t, clap, .20, .1)
            if lv >= 3:
                m = MEL[bar % 4][e]
                if m: add(mus, t, marimba(m), .20, .3)
            if lv >= 5 and MEL[bar % 4][e]: add(mus, t, bell(MEL[bar % 4][e]+12, .7), .055, -.4)
        bar += 1
fruits = [i for i in I if not i.get('blue')]
# hook: a little falling "uh oh", then the band
for k, m in enumerate((81, 79, 77, 76, 74, 72)): add(sfx, .5+.13*k, marimba(m-12, .5), .30)
for t, m in ((.36, 67), (.66, 63)): add(mus, t, marimba(m-12, .6), .4)
W0 = L['who']['t']
for t, m in ((1.6, 57), (1.6, 60), (1.6, 64), (2.5, 56), (2.5, 60), (2.5, 63)): add(mus, t, uke(m), .22)
band(W0, T['wait'], lambda t: sum(t > i['hit'] for i in fruits))
# one colour missing: plucks only; Blueberry's sad bit; then the build-up
t = T['wait']+.1; seq = [(57, 60, 64), (53, 57, 60), (50, 53, 57), (55, 59, 62)]; k = 0
while t < T['no'] - .4:
    for j, m in enumerate(seq[k % 4]): add(mus, t+j*.25, marimba(m+12, .7), .15, .2*(j-1))
    add(mus, t, bass(seq[k % 4][0]-12, .8), .2); t += 1.0; k += 1
cnt = [L[w]['t'] for w in ('one', 'two', 'three')]
for q, t in enumerate(cnt):
    add(mus, t, kick(), .55); add(mus, t, clap, .3)
    for m in ((55, 59, 62), (57, 60, 65), (59, 62, 67))[q]: add(mus, t, uke(m), .26)
r0, r1 = L['no']['t']+L['no']['d'], J['leap']; t = r0
while t < r1: k = (t-r0)/(r1-r0); add(mus, t, snare, .04+.16*k*k, 0); t += .0625
for m in (72, 76, 79, 84): add(mus, J['hit'], bell(m, 2.2), .12)
END = L['fav']['t'] + 1.55
band(J['hit'], END, lambda t: 5)
for k, m in enumerate((48, 60, 64, 67, 72, 76, 84)): add(mus, END+k*.02, uke(m), .28); add(mus, END+k*.03, bell(m+12 if m > 50 else 60, 2), .06)
for t in (END,): add(mus, t, kick(), .5); add(mus, t, bass(36, .9), .35)

# ---- effects
def boing(up=1): t = ax(.42); return fade(sweep(190*up, 520*up, .42, .6, 26)*np.exp(-t*6))
def whoosh(d=.5): t = ax(d); return filt(rs.normal(size=len(t)), 1800)*np.sin(np.pi*t/d)**2
def thud(): t = ax(.16); return fade(sweep(170, 60, .16)*np.exp(-t*22))
def twinkle(b=84): 
    x = np.zeros(int(1.6*SR))
    for k, m in enumerate((0, 4, 7, 12, 16, 19)): y = bell(b+m, .9); i = int(k*.06*SR); x[i:i+len(y)] += y[:len(x)-i]*.5
    return x
def pop(f=500): t = ax(.09); return fade(sweep(f, f*2.4, .09)*np.exp(-t*20))
def rustle(): return noise(.5, 2200, 9000, 5)*np.repeat(rs.uniform(.2, 1, 25), 960)
SCALE = [72, 74, 76, 77, 79, 81]
for k in range(5): add(sfx, W0+.95+k*.06, pop(420+k*70), .22, (-1)**k*.4)
add(sfx, W0+.75, rustle(), .18)
for i in I:
    s = i['stripe']; add(sfx, i['leap'], boing(1+.08*s), .26); add(sfx, i['leap']+.05, whoosh(.55), .30)
    add(sfx, i['hit'], bell(SCALE[s], 2), .34); add(sfx, i['hit'], bell(SCALE[s]-12, 2), .18); add(sfx, i['hit']+.08, twinkle(SCALE[s]+12), .11); add(sfx, i['land'], thud(), .5)
    if i.get('blue'): continue
    p = i['side']*.45; add(sfx, i['word']-.12, rustle(), .26, p); add(sfx, i['word'], pop(), .28, p); add(sfx, i['enter'], boing(.9), .18, p*.5)
    f, e = i['fact'], i['factEnd']
    if i['name'] == 'orange':
        add(sfx, i['enter']+.45, whoosh(1.0), .16); t = ax(2.0); add(sfx, f, fade(sweep(300, 420, 2.0, 1, 60)*(.6+.4*np.sin(2*np.pi*1.4*t)), .1, .3), .07)
        for q in range(4): add(sfx, e-.25+q*.12, bell(88+(q % 2)*3, .3), .06)
    else: add(sfx, i['enter']+.62, thud(), .55)
    if i['name'] == 'strawberry': add(sfx, f+.3, whoosh(.9), .22); [add(sfx, f+.4+q*.09, bell(84+q*2, .3), .05) for q in range(8)]
    if i['name'] == 'banana': add(sfx, f+.3, sweep(300, 760, .5)*np.sin(np.pi*ax(.5)/.5), .12)
    if i['name'] == 'pear': add(sfx, f+.05, sweep(500, 900, .22)*np.hanning(len(ax(.22))), .14); add(sfx, f+.95, sweep(420, 170, .28)*np.hanning(len(ax(.28))), .2); [add(sfx, f+1.85+q*.21, sweep(330, 480, .16)*np.hanning(len(ax(.16))), .16, (-1)**q*.3) for q in range(6)]
    if i['name'] == 'grapes':
        for q in range(3): add(sfx, f+.1+q*.45, pop(380+90*q), .22); add(sfx, f+.45+q*.45, thud(), .45)
add(sfx, T['wait'], marimba(60, .5), .25); add(sfx, T['wait']+.22, marimba(54, .7), .25)
add(sfx, T['down']-.05, pop(900), .2, .3)
sm = L['small']['t']; add(sfx, sm+.9, sweep(520, 330, .5)*np.hanning(len(ax(.5))), .08)
t = ax(1.3); add(sfx, J['hit']-1.0, np.sin(np.cumsum(hz(60+24*(t/1.3)**2))/SR*2*np.pi)*(t/1.3)**2*(t < 1.0), .10)
add(sfx, J['hit'], noise(1.6, 3000, 12000, 2.6), .22); add(sfx, J['hit']+.1, twinkle(91), .16)
for q, w in enumerate(('c1', 'c2', 'c3', 'c4', 'c5', 'c6')): add(sfx, L[w]['t'], bell(SCALE[q], 1), .24); add(sfx, L[w]['t'], pop(400+60*q), .12)
add(sfx, L['moral']['t']+L['moral']['d'], bell(84, 1.6), .16); add(sfx, L['moral']['t']+L['moral']['d']+.05, twinkle(96), .07)

# ---- mix: small room, ducking, limiter, -14 LUFS
v, vsr = sf.read('build/voice.wav'); v = filt(resample_poly(v, SR//vsr, 1), 80, 'high'); v = np.pad(v, (0, max(0, N-len(v))))[:N]
v = np.tanh(v/np.abs(v).max()*1.6)*.62
def room(x, w):
    ir = rs.normal(size=(int(.7*SR), 2))*np.exp(-ax(.7)*8)[:, None]; ir /= np.sqrt((ir**2).sum(0)); n = len(x)+len(ir)
    return x + w*np.stack([np.fft.irfft(np.fft.rfft(x[:, c], n)*np.fft.rfft(filt(ir[:, c], 5000), n), n)[:len(x)] for c in (0, 1)], 1)
mus, sfx = room(mus, .18)[:N], room(sfx, .25)[:N]
env = np.sqrt(np.maximum(filt(v**2, 6, 'low', 1), 0)); duck = 1 - .58*np.clip(env/.09, 0, 1)
mix = mus*duck[:, None]*.62 + sfx*(1 - .3*np.clip(env/.09, 0, 1))[:, None]*.62 + v[:, None]*1.0
f = int(.5*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write('build/premix.wav', np.tanh(mix*.8), SR)
rms = lambda x: 20*np.log10(np.sqrt(np.mean(x**2))+1e-9); on = env > .05
print('voice', rms(v[on]), 'music under voice', rms((mus*duck[:, None]*.62)[on]), 'sfx under voice', rms((sfx*.62)[on]))
