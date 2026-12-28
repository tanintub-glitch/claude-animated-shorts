"""Voice: Kokoro-82M (Apache-2.0) -> one wav per line, plus timeline.json that the picture and the sound both read.
usage: python voice.py <kokoro.onnx> <dir with kokoro voices *.bin> <workdir>"""
import sys, json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
model, vdir, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
names = ['af_heart', 'af_bella', 'af_nova', 'bf_emma', 'af_sky', 'af_jessica']
np.savez(out + '/voices.npz', **{n: np.fromfile(f'{vdir}/{n}.bin', np.float32).reshape(-1, 1, 256) for n in names})
k = Kokoro(model, out + '/voices.npz')
# who: (voice, speed, pitch-up in semitones)
WHO = {'N': ('af_heart', .93, 0), 'B': ('af_sky', .84, 4.5), 'M': ('af_jessica', .84, 4), 'K': ('af_bella', .84, 5)}
# id, who, text, silence BEFORE the line (s)
L = [
 ('hello', 'N', "This is Beep, the little red car!", 1.0),
 ('job', 'N', "Every car in town has a special job to do.", .3),
 ('what', 'B', "Ooh! But what's my job?", .25),
 ('bus', 'N', "The school bus is big and yellow. It takes lots of children to school.", .7),
 ('hi', 'K', "Good morning, Beep!", .2),
 ('fire1', 'N', "Uh oh! The barbecue is on fire!", .7),
 ('fire2', 'N', "Here comes the fire truck, with lots of water!", .5),
 ('fire3', 'N', "All out! Good job, fire truck!", 1.3),
 ('amb1', 'N', "The ambulance rushes to help people who are hurt.", .7),
 ('amb2', 'N', "So all the other cars move out of the way.", .25),
 ('dump1', 'N', "The dump truck carries big, heavy rocks.", .7),
 ('dump2', 'N', "Up, up, up it goes!", .3),
 ('race1', 'N', "And the race car? Its job is to go really, really fast!", 1.9),
 ('whoa', 'B', "Whoa!", 1.0),
 ('how1', 'N', "But how does a car go?", 1.2),
 ('how2', 'N', "The engine goes round and round.", .4),
 ('how3', 'N', "It turns the wheels, and the wheels roll along the road.", .35),
 ('how4', 'N', "The steering wheel points the way.", .35),
 ('how5', 'N', "And the brakes make it", .35),
 ('stop', 'N', "Stop!", .22),
 ('fam1', 'N', "Look, here's Beep's family! Mia and Grandma have heavy bags, and home is far away.", 1.0),
 ('hop', 'B', "Hop in! Seat belts on!", .25),
 ('ride', 'N', "Past the trees, over the hill, and all the way home.", 1.7),
 ('thanks', 'M', "Thank you, Beep!", .8),
 ('know', 'B', "That's my job! I take my family home!", .35),
 ('all', 'N', "Big or small, fast or slow, every car has a job to do.", .9),
 ('fav', 'N', "Which one is your favorite?", .35),
]
SR = 48000; t = 0; tl = []; track = []
for id, who, text, gap in L:
    v, sp, semi = WHO[who]
    a, sr = k.create(text, voice=v, speed=sp, lang='en-us')
    a = np.asarray(a).squeeze()
    r = 2 ** (semi / 12)                       # pitch up = play faster (speed above is slowed to compensate)
    a = resample_poly(a, int(round(2000 / r)), 1000)
    on = np.where(np.abs(a) > .012)[0]; a = a[max(0, on[0] - 700): on[-1] + 2400]
    a = a / (np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) + 1e-9) * .13
    f = 300; a[:f] *= np.linspace(0, 1, f); a[-1200:] *= np.linspace(1, 0, 1200)
    t += gap; s = t; t += len(a) / SR
    env = [round(float(np.sqrt(np.mean(a[i:i + 1600] ** 2))), 3) for i in range(0, len(a), 1600)]   # per 30 fps frame: mouth
    tl.append(dict(id=id, who=who, text=text, a=round(s, 3), b=round(t, 3), env=env)); track.append((s, a))
total = t + 3.4
mix = np.zeros(int(total * SR) + 1)
for s, a in track: i = int(s * SR); mix[i:i + len(a)] += a
sf.write(out + '/voice.wav', mix, SR)
json.dump(dict(total=round(total, 3), lines=tl), open(os.path.join(os.path.dirname(__file__), '..', 'src', 'timeline.json'), 'w'))
for l in tl: print(l['id'], l['a'], l['b'], l['text'])
print(total)
