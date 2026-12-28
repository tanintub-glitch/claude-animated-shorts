"""Synthesised score + SFX, timed from timeline.json. usage: python3 audio.py timeline.json out.wav"""
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;tl=json.load(open(sys.argv[1]));DUR=tl['total']/tl['fps'];N=int(DUR*SR);rng=np.random.default_rng(7)
SH={s['n']:s for s in tl['shots']}
def filt(x,f,kind,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),kind,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
noise=lambda d:rng.standard_normal(int(d*SR))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR);n=min(len(x),N-i)
    if n<=0 or i<0:return
    b[0,i:i+n]+=x[:n]*g*np.sqrt((1-pan)/2)*1.414;b[1,i:i+n]+=x[:n]*g*np.sqrt((1+pan)/2)*1.414
def norm(x):return x/(np.abs(x).max()+1e-9)
hz=lambda m:440*2**((m-69)/12)
# ---- instruments
_c={}
def memo(f):
    def w(*a):
        k=(f.__name__,)+tuple(round(x,3) if isinstance(x,float) else x for x in a)
        if k not in _c:_c[k]=f(*a)
        return _c[k]
    return w
def fade(x,a=.003,r=.03):
    n=int(a*SR);m=min(int(r*SR),len(x));x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def saw(f,t,det=0):return 2*((f*(1+det)*t+rng.random())%1)-1
@memo
def guitar(m,d,mute=0): # power chord, waveshaped + cabinet filter
    t=T(d);x=sum(saw(hz(m+k),t,e)*g for k,g in((0,1),(7,.8),(12,.6)) for e in(-.003,.003));x=x*(np.exp(-t*16) if mute else np.exp(-t*.9))
    x=np.tanh(filt(x,140,'high')*2.4);x=filt(filt(x,3600,'low',4),110,'high');return fade(norm(x),.002,.03)
@memo
def bass(m,d):t=T(d);x=saw(hz(m),t)+np.sin(TAU*hz(m)*t)*1.4;return fade(norm(np.tanh(filt(x,850,'low')*1.3)*np.exp(-t*2.2)),.003,.03)
TAU=2*np.pi
@memo
def lead(m,d):
    t=T(d);ph=TAU*np.cumsum(hz(m)*(1+.006*np.sin(TAU*5.8*t)*np.clip(t*5-.6,0,1)))/SR;x=sum(np.sin(ph*k)/k**.9 for k in range(1,12));x=np.tanh(x*1.6);return fade(norm(filt(x,4800,'low'))*np.exp(-t*.7),.008,.05)
@memo
def piano(m,d):
    t=T(d);f=hz(m);x=sum(np.sin(TAU*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.6+k*.9))/k**1.35 for k in range(1,9));return fade(norm(x),.002,.08)
@memo
def pluck(m,d):
    f=hz(m);p=int(SR/f);n=int(d*SR);b=filt(rng.uniform(-1,1,p),6000,'low');o=np.empty(n)
    for i in range(0,n,p):
        k=min(p,n-i);o[i:i+k]=b[:k];b=.497*(b+np.roll(b,1))
    return fade(norm(o),.001,.05)
@memo
def strings(m,d):t=T(d);x=sum(saw(hz(m),t,e) for e in(-.006,-.002,.003,.007));return fade(norm(filt(x,2400,'low')),min(.18,d*.3),min(.3,d*.4))
@memo
def kick():t=T(.32);return norm(np.sin(TAU*(48*t+34*(1-np.exp(-t*34))/8))*np.exp(-t*11)+.35*filt(noise(.32),3000,'high')*np.exp(-t*260))
@memo
def snare():t=T(.26);return norm(np.sin(TAU*195*t)*np.exp(-t*26)*.8+filt(noise(.26),[900,9000],'band')*np.exp(-t*17))
@memo
def hat():t=T(.07);return norm(filt(noise(.07),7500,'high')*np.exp(-t*70))
@memo
def crash():t=T(1.7);return norm(filt(noise(1.7),3800,'high')*np.exp(-t*2.7))
@memo
def tom(m):t=T(.35);return norm(np.sin(TAU*(hz(m)*t+3*(1-np.exp(-t*20))/2))*np.exp(-t*9))
mus=np.zeros((2,N));sfx=np.zeros((2,N))
def sect(a,b,bpm,chords,style,mel=None,root=40,minor=True,bars=None):
    """chords: semitone offsets, one per bar; mel: [(beat,len,semitone)] over 4 bars"""
    global mus;save=mus;mus=np.zeros((2,N));B=60/bpm;n=int(np.ceil((b-a)/(4*B)))
    for q in range(n):
        c=chords[q%len(chords)];t0=a+q*4*B;R=root+c;R=R-12 if R>48 else R;third=lambda:3 if (c%12 in(0,5,7) and minor) or (not minor and c%12 in(2,4,9)) else 4
        if style in('rock','fast','hero'):
            put(mus,crash(),t0,.16) if q%4==0 else None
            for s in range(16):
                t=t0+s*B/4
                if style=='fast':
                    if s%2==0:put(mus,kick(),t,.5)
                    if s%4==2 or s==4 or s==12:put(mus,snare(),t,.42)
                    put(mus,guitar(R,B/4,1),t,.2,-.55);put(mus,guitar(R,B/4,1),t+.008,.2,.55)
                else:
                    if s in(0,3,6,8,10):put(mus,kick(),t,.58)
                    if s in(4,12):put(mus,snare(),t,.55)
                    if q%4==3 and s>=12:put(mus,tom([50,47,43,40][s-12]),t,.5)
                    if s%2==0:put(mus,hat(),t,.13,.3)
                    if style=='rock':
                        if s in(0,6,12):[put(mus,guitar(R,B*(1.4 if s<12 else .95)),t+.009*(p>0),.2,p) for p in(-.6,.6)]
                        elif s%2==0:[put(mus,guitar(R,B/3,1),t,.16,p) for p in(-.6,.6)]
                if s%2==0:put(mus,bass(R-12 if R>45 else R,B*.5),t,.36)
            if style=='hero':[put(mus,guitar(R,B*2),t0+h*2*B+.009*(p>0),.2,p) for p in(-.6,.6) for h in(0,1)]
            if style!='rock':[put(mus,strings(R+24+k,B*4),t0,.09,p) for k,p in((0,-.4),(third(),0),(7,.4))]
        if style=='bright':
            for s,k in enumerate((0,7,12,12+third(),19,12+third(),12,7)):put(mus,pluck(R+12+k,B*1.6),t0+s*B/2,.3,(-.4 if s%2 else .4))
            put(mus,bass(R,B*1.6),t0,.3);put(mus,bass(R,B*1.6),t0+2*B,.26);put(mus,kick(),t0,.4);put(mus,kick(),t0+2.5*B,.3);[put(mus,hat(),t0+s*B/2,.1,.3) for s in range(8)];[put(mus,snare(),t0+k*B,.2) for k in(1,3)]
        if style in('sad','pad'):
            for k,p in((0,-.4),(third(),.0),(7,.4)):put(mus,strings(R+12+k,B*4.2),t0,.1,p)
            if style=='sad':
                for s,k in enumerate((0,7,12,12+third())):put(mus,piano(R+12+k,B*3),t0+s*B,.3,-.15)
    if mel:
        voice={'bright':lead,'sad':piano}.get(style,lead);L=max(m[0]+m[1] for m in mel);L=np.ceil(L/4)*4
        for r in range(int(np.ceil((b-a)/(L*B)))):
            for be,ln,s in mel:put(mus,voice(root+24+s+(0 if style!='sad' else 0),ln*B*1.05),a+(r*L+be)*B,.19 if voice is lead else .34,.05)
    i,j=int(a*SR),min(N,int(b*SR));w=np.zeros(N);w[i:j]=1;r=int(.05*SR);w[max(i,j-r):j]=np.linspace(1,0,j-max(i,j-r));mus=save+mus*w
s=lambda n:SH[n]['a'];e=lambda n:SH[n]['b']
theme=[(0,1,7),(1,.5,10),(1.5,1.5,12),(3,1,15),(4,1.5,14),(5.5,.5,12),(6,2,10),(8,1,12),(9,.5,15),(9.5,1.5,17),(11,1,19),(12,3,19),(15,1,17)] # original hero theme
major=[(0,1,7),(1,.5,9),(1.5,1.5,12),(3,1,16),(4,1.5,14),(5.5,.5,12),(6,2,9),(8,1,12),(9,.5,16),(9.5,1.5,17),(11,1,19),(12,4,24)]
sect(s('gate'),s('title'),132,[0,7,9,5],'bright',[(16,1,16),(17,1,19),(18,2,24),(20,1.5,23),(21.5,.5,21),(22,2,19),(24,1,21),(25,1,19),(26,2,16),(28,4,19)],root=43,minor=False)
sect(s('title'),s('arena'),150,[0],'rock',root=40)
sect(s('arena'),s('despair'),156,[0,0,8,10],'rock',theme,root=40)
sect(s('despair'),s('blaze')+.5,84,[0,8,3,10],'sad',[(0,2,19),(2,1,15),(3,1,14),(4,3,12),(7,1,14),(8,2,15),(10,2,22),(12,4,19)],root=40)
sect(s('blaze')+.5,s('rally'),168,[0,8,3,10],'hero',theme,root=40)
sect(s('rally'),s('sky'),190,[0,0,1,3],'fast',root=40)
sect(s('sky'),s('runUp'),100,[8],'pad',root=40)
sect(s('runUp'),s('orbit'),190,[10],'fast',root=40)
sect(s('orbit'),s('smashMax'),60,[0,8],'pad',root=40)
sect(s('smashMax')+.42,s('land')+.2,176,[0,8,10],'hero',theme,root=40)
sect(s('win'),s('end'),160,[0,7,9,5],'hero',major,root=43,minor=False)
sect(s('end'),e('end'),100,[5,0],'bright',[(0,1,21),(1,1,19),(2,2,16),(4,4,12)],root=43,minor=False)
# ---- sound effects
def sweep(d,f0,f1,q=.5,rev=False):
    x=noise(d);n=len(x);o=np.zeros(n);H=24;ed=np.linspace(0,n,H+1).astype(int)
    for i in range(H):
        f=f0*(f1/f0)**(i/H);a=max(0,ed[i]-900);y=filt(x[a:ed[i+1]],[f*(1-q*.6),min(f*(1+q),SR*.45)],'band');w=np.ones(len(y));w[:900]=np.minimum(1,np.arange(min(900,len(y)))/900) if i else 1;y=y*w;tail=min(900,ed[i+1]-ed[i]);y[-tail:]*=np.linspace(1,.0,tail) if i==H-1 else np.linspace(1,.5,tail);o[a:ed[i+1]]+=y
    return norm(o)
def boom(d=1.5):t=T(d);return norm(np.tanh(2.2*np.sin(TAU*(34*t+9*(1-np.exp(-t*13))))*np.exp(-t*3.2))+.5*filt(noise(d),420,'low')*np.exp(-t*5))
def hit(k=1.):t=T(.16);return norm(np.sin(TAU*1050*k*t)*np.exp(-t*75)+.6*np.sin(TAU*430*k*t)*np.exp(-t*50)+.8*filt(noise(.16),[1500,8000],'band')*np.exp(-t*110))
def crowd(d,b=900):
    x=sum(filt(noise(d),[f*.8,f*1.25],'band')*(1+.6*np.sin(TAU*rng.uniform(.6,3)*T(d)+i)) for i,f in enumerate((500,b,1300,1900,2600)));return norm(x)
def smash():
    t=T(1.3);x=np.zeros(len(t));h=hit(.75);x[:len(h)]+=h*1.1;x+=.75*boom(1.3)+filt(noise(1.3),[600,7000],'band')*np.exp(-t*13)*.4;return norm(np.tanh(x*1.7))
def shimmer():
    x=np.zeros(int(1.6*SR));
    for i in range(12):p=piano(84+[0,4,7,11,12,16,19,23][i%8],1.0);a=int(i*.05*SR);x[a:a+len(p)]+=p[:len(x)-a]*.5
    return norm(x)
def thunder():t=T(1.9);return norm(filt(noise(1.9),[60,900],'band')*np.exp(-t*2.4)*(1+.9*np.sin(TAU*7*t+3*np.sin(TAU*2*t)))+.7*filt(noise(1.9),2500,'high')*np.exp(-t*18))
def birds():
    x=np.zeros(int(3.6*SR))
    for i in range(13):
        d=.09+.07*rng.random();t=T(d);f=2600+1700*rng.random();y=np.sin(TAU*(f*t+rng.uniform(-3000,3500)*t*t))*np.sin(np.pi*t/d);a=int((.1+i*.25+.1*rng.random())*SR);x[a:a+len(y)]+=y*rng.uniform(.3,1)
    return norm(x)
def shout():
    d=.55;t=T(d);src=saw(170,t+.012*np.sin(TAU*2.2*t))+saw(255,t)+.6*noise(d);x=sum(filt(src,[f*.85,f*1.15],'band')*g for f,g in((760,1),(1250,.8),(2700,.4)));return norm(np.tanh(x*2)*np.sin(np.pi*np.clip(t/d,0,1))**.5)
def glass():
    x=filt(noise(1.2),4500,'high')*np.exp(-T(1.2)*6)
    for i in range(26):
        d=.35;t=T(d);y=np.sin(TAU*rng.uniform(2500,9000)*t)*np.exp(-t*15);a=int(rng.random()**2*.7*SR);x[a:a+len(y)]+=y*.7
    return norm(x)
def whistle():t=T(.6);return norm(np.sin(TAU*(2300*t)+2.4*np.sin(TAU*32*t))*np.minimum(1,np.minimum(t*40,(.6-t)*20)))
def heart():
    x=np.zeros(int(.7*SR));
    for a,g_ in((0,1),(.23,.7)):t=T(.2);y=np.sin(TAU*52*t)*np.sin(np.pi*t/.2);i=int(a*SR);x[i:i+len(y)]+=y*g_
    return norm(x)
def rise(d=.9):t=T(d);return norm((sweep(d,300,7000)+.5*np.sin(TAU*(180*t+320*t*t)))*(t/d)**2)
F={'hit':(lambda:hit(rng.uniform(.9,1.12)),.55),'hitfar':(lambda:filt(hit(.9),2200,'low'),.4),'hitsoft':(lambda:hit(1.25),.4),'smash':(smash,.85),'boom':(boom,.75),'slam':(lambda:norm(boom(.8)+.5*np.pad(snare(),(0,int(.8*SR)-len(snare())))),.6),
 'whoosh':(lambda:sweep(.5,500,4500)*np.sin(np.pi*T(.5)/.5)**1.5,.5),'rise':(rise,.4),'cheer':(lambda:crowd(3.0)*np.minimum(1,T(3.)*7)*np.exp(-T(3.)*.9),.42),'gasp':(lambda:crowd(1.1,700)*np.sin(np.pi*T(1.1)/1.1)**.7,.32),
 'heart':(heart,.95),'chime':(shimmer,.3),'shimmer':(shimmer,.35),'thunder':(thunder,.6),'birds':(birds,.16),'shout':(shout,.3),'glass':(glass,.55),'whistle':(whistle,.22),'clap':(lambda:norm(filt(noise(.3),[700,5000],'band')*np.exp(-T(.3)*28)),.7),
 'squeak':(lambda:norm(np.sin(TAU*(1500*T(.13)+3200*T(.13)**2)+1.5*np.sin(TAU*90*T(.13)))*np.sin(np.pi*T(.13)/.13)),.1),'flip':(lambda:norm(filt(noise(.12),[900,6000],'band')*np.exp(-T(.12)*45)+np.sin(TAU*180*T(.12))*np.exp(-T(.12)*40)),.5),
 'block':(lambda:norm(sum(np.sin(TAU*f*T(1.1))*np.exp(-T(1.1)*k) for f,k in((196,4),(523,5),(811,7),(1277,9)))+boom(1.1)),.6),'slide':(lambda:sweep(.6,2500,700)*np.exp(-T(.6)*4),.35),'step':(lambda:norm(np.sin(TAU*75*T(.1))*np.exp(-T(.1)*40)+.4*filt(noise(.1),2500,'low')*np.exp(-T(.1)*60)),.55),
 'jump':(lambda:norm(sweep(.7,300,3000)*np.exp(-T(.7)*3)+.8*boom(.7)),.6),'ignite':(lambda:norm(filt(noise(1.4),[120,2600],'band')*np.minimum(1,T(1.4)*18)*np.exp(-T(1.4)*2.4)+.6*boom(1.4)),.6),'timestop':(lambda:norm(sweep(1.1,6000,120)*np.exp(-T(1.1)*2)+.7*boom(1.1)),.55),
 'crackle':(lambda:norm(filt(noise(.5)*(rng.random(int(.5*SR))>.985),1500,'high')),.4)}
for t,n,v in tl['events']:f,g_=F[n];put(sfx,f(),t,g_*v,rng.uniform(-.15,.15))
# arena crowd bed (silent in despair, time-stop and landing)
bed=np.zeros((2,N))
for a,b,g_ in((s('arena'),s('despair'),.07),(s('blaze'),s('orbit'),.085),(s('win'),s('end'),.13)):
    x=crowd(b-a);put(bed,x*np.minimum(1,np.minimum(T(b-a)[:len(x)]*4,(b-a-T(b-a)[:len(x)])*6)),a,g_)
# hall reverb on effects + sad/pad parts, music ducked by impacts
ir=noise(1.4)*np.exp(-T(1.4)*4.2);ir=filt(ir,[250,5000],'band');ir/=np.sqrt((ir**2).sum())
wet=lambda b,g_:b+np.stack([fftconvolve(b[c],np.roll(ir,c*311))[:N] for c in(0,1)])*g_
env=np.ones(N)
for t,n,v in tl['events']:
    if n in('smash','boom','glass'):i=int(t*SR);d=np.minimum(1,.35+T(.45)*1.45);j=min(N,i+len(d));env[i:j]=np.minimum(env[i:j],d[:j-i])
mix=wet(mus*env*.8,.1)+wet(sfx,.2)+bed;mix=np.tanh(mix/np.percentile(np.abs(mix),99.7)*.85);mix*=.9/np.abs(mix).max()
i=int(.9*SR);mix[:,-i:]*=np.linspace(1,0,i)
wavfile.write(sys.argv[2],SR,(mix.T*32767).astype(np.int16));print(DUR,'s')
