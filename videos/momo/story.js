// "Momo's Tooth" - a talking baby shark loses a tooth. Everything is timed to timeline.json (see voice.py).
let DUR=1,TL={},LN=[];const B=.6,beat=(t,b)=>Math.abs(Math.sin(t/b*Math.PI));
const at0=id=>TL[id].t,end=id=>TL[id].t+TL[id].d;
const CUTE={a:'#a8f0ee',b:'#45b4e0',c:'#2b78bd',sand:'#ffe6b0',far:'#5cc3e6',mid:'#45a5d4'};
const PINK={a:'#ffd3ea',b:'#b58af0',c:'#6a58cc',sand:'#ffe0d0',far:'#c79bf2',mid:'#a07de4'};
function talk(who,t){for(const l of LN)if(l.who===who&&t>=l.t&&t<l.t+l.open.length/30){const f=(t-l.t)*30,i=Math.floor(f),g=a=>lerp(a[i]||0,a[i+1]||0,f-i);return{open:g(l.open),wide:g(l.wide),on:1}}return{open:0,wide:.5,on:0}}
function tooth(x,y,s,r=0,face){at(x,y,r,s,()=>{const f=k=>{k.moveTo(-40,-34);k.quadraticCurveTo(0,-52,40,-34);k.bezierCurveTo(44,0,16,44,0,50);k.bezierCurveTo(-16,44,-44,0,-40,-34);k.closePath()};shape(f,'#fff',7);clipTo(f,()=>{c.fillStyle='rgba(120,150,220,.28)';c.beginPath();c.moveTo(14,-60);c.quadraticCurveTo(20,0,-6,60);c.lineTo(60,60);c.lineTo(60,-60);c.fill()});shape(f,null,7);if(face){for(const d of [-1,1])shape(ell(d*13,-14,4.5,6),INK,0);shape(k=>{k.moveTo(-8,2);k.quadraticCurveTo(0,10,8,2)},null,4)}})}

// Momo. origin = body centre. eye: open|happy|wide|sad  tooth: 1 = all there, 0 = gap, 0..1 = growing
function momo(x,y,s,t,o={}){o={eye:'open',look:[0,0],tooth:1,fl:.3,fr:.3,rot:0,sq:1,talk:true,smile:1,...o};const T=o.talk?talk('momo',t):{open:0,wide:.5,on:0};
  let op=Math.max(o.open||0,T.open),wd=T.wide;const bob=T.on?T.open*.025:0,A='#6fcaf4',AD='#45a3dc',W='#f6fbff',WD='#d3e2f4';
  at(x,y,o.rot,[s*(1/Math.sqrt(o.sq)-bob*.5),s*(o.sq+bob)],()=>{c.lineJoin=c.lineCap='round';
    const sw=Math.sin(t*5);
    // tail + back fin
    at(150,210,.5+sw*.22,1,()=>shape(k=>{k.moveTo(-50,-30);k.quadraticCurveTo(60,-24,96,-110);k.quadraticCurveTo(136,-30,92,10);k.quadraticCurveTo(140,60,100,120);k.quadraticCurveTo(40,60,-50,40);k.closePath()},AD,9));
    at(0,-262,sw*.04,1,()=>shape(k=>{k.moveTo(-66,30);k.quadraticCurveTo(-34,-50,44,-104);k.quadraticCurveTo(34,-30,70,30);k.closePath()},AD,9));
    // side fins: 0 = down, 1 = straight up
    const fin=(d,v)=>at(d*216,70,d*lerp(.95,-1.0,v),1,()=>shape(k=>{k.moveTo(-d*34,-50);k.bezierCurveTo(d*50,-74,d*150,-40,d*160,6);k.bezierCurveTo(d*130,46,d*30,54,-d*34,44);k.closePath()},AD,9));
    if(!o.finsFront){fin(-1,o.fl);fin(1,o.fr)}
    const bd=k=>{k.moveTo(0,-282);k.bezierCurveTo(150,-282,262,-170,262,-8);k.bezierCurveTo(262,160,160,276,0,276);k.bezierCurveTo(-160,276,-262,160,-262,-8);k.bezierCurveTo(-262,-170,-150,-282,0,-282);k.closePath()};
    shape(bd,A,10);
    clipTo(bd,()=>{c.fillStyle=AD;c.beginPath();c.moveTo(120,-300);c.bezierCurveTo(230,-120,220,140,60,290);c.lineTo(300,300);c.lineTo(300,-300);c.fill();
      const f=k=>{k.moveTo(-226,40);k.bezierCurveTo(-170,-34,-70,-10,0,8);k.bezierCurveTo(70,-10,170,-34,226,40);k.bezierCurveTo(230,210,110,300,0,300);k.bezierCurveTo(-110,300,-230,210,-226,40);k.closePath()};shape(f,W,0);clipTo(f,()=>{c.fillStyle=WD;c.beginPath();c.moveTo(210,-20);c.quadraticCurveTo(170,190,-20,290);c.lineTo(260,300);c.lineTo(260,-20);c.fill()});
      c.globalAlpha=.55;shape(ell(-120,-200,52,24,-.6),'#d5f4ff',0);c.globalAlpha=1;
      for(const d of [-1,1])for(let i=0;i<3;i++)shape(k=>{k.moveTo(d*(236-i*20),104);k.quadraticCurveTo(d*(222-i*20),124,d*(230-i*20),146)},null,6,'#45a3dc')});
    shape(bd,null,10);
    // cheeks
    c.globalAlpha=.75;for(const d of [-1,1])shape(ell(d*168,58,38,24),'#ff9fb8',0);c.globalAlpha=1;
    // eyes
    const bl=((t*.31+.2)%1)<.035||((t*.31+.27)%1)<.02,E=bl&&o.eye!=='happy'?'shut':o.eye;
    for(const d of [-1,1]){const ex=d*108,ey=-46;
      if(E==='happy')shape(k=>{k.moveTo(ex-44,ey+14);k.quadraticCurveTo(ex,ey-52,ex+44,ey+14)},null,14);
      else if(E==='shut')shape(k=>{k.moveTo(ex-42,ey);k.quadraticCurveTo(ex,ey+24,ex+42,ey)},null,13);
      else{const R=E==='wide'?1.14:1;shape(ell(ex,ey,60*R,70*R),'#fff',9);const px=ex+o.look[0]*17-d*4,py=ey+o.look[1]*18+4,q=E==='wide'?.82:1;shape(ell(px,py,42*q,52*q),'#2a2140',0);c.save();c.beginPath();ell(px,py,42*q,52*q)(c);c.clip();shape(ell(px,py+34*q,34*q,26*q),'#5a63d8',0);c.restore();shape(ell(px-14*q,py-20*q,16*q,18*q),'#fff',0);shape(ell(px+15*q,py+16*q,7*q,8*q),'#fff',0)}
      const by=ey-98-(E==='wide'?18:0)-T.open*7,sd=o.eye==='sad'?1:0;shape(k=>{k.moveTo(ex-d*26,by-sd*16);k.quadraticCurveTo(ex,by-12+sd*4,ex+d*28,by+4+sd*18)},null,10)}
    shape(ell(-13,18,5,7),INK,0);shape(ell(13,18,5,7),INK,0);
    // mouth (lip-synced)
    const mw=lerp(62,98,wd)*(o.smile<0?.8:1)+(o.open||0)*8,my=66;
    const teeth=()=>{const n=5,w=mw*1.7/n;for(let i=0;i<n;i++){const a=-mw*.85+w*(i+.5),z=i===1?o.tooth:1;if(z<=.02)continue;const y0=my-8+Math.abs(i-2)*-4,h=30*z;shape(k=>{k.moveTo(a-w*.46*Math.min(1,z+.2),y0);k.lineTo(a+w*.46*Math.min(1,z+.2),y0);k.quadraticCurveTo(a+w*.3,y0+h,a,y0+h+5);k.quadraticCurveTo(a-w*.3,y0+h,a-w*.46*Math.min(1,z+.2),y0);k.closePath()},'#fff',4)}};
    const h=op*104;
    if(h>9||o.grin){const H=Math.max(h+14,o.grin?66:44),g=k=>{k.moveTo(-mw,my-4);k.quadraticCurveTo(0,my+(o.smile<0?-22:14),mw,my-4);k.bezierCurveTo(mw*.95,my+H*1.05,mw*.45,my+H*1.25,0,my+H*1.25);k.bezierCurveTo(-mw*.45,my+H*1.25,-mw*.95,my+H*1.05,-mw,my-4);k.closePath()};
      shape(g,'#a92745',9);clipTo(g,()=>{shape(ell(0,my+H*1.25,mw*.62,H*.5),'#ff8198',0);teeth()});shape(g,null,9)}
    else if(o.smile<0)shape(k=>{k.moveTo(-44,my+26);k.quadraticCurveTo(0,my-8,44,my+26)},null,10);
    else shape(k=>{k.moveTo(-58,my+2);k.quadraticCurveTo(0,my+46,58,my+2)},null,10);
    if(o.front)o.front();
    if(o.finsFront){fin(-1,o.fl);fin(1,o.fr)}
  })}
function cookie(x,y,s,bites){at(x,y,0,s,()=>{const cut=[[78,-40,46],[60,30,50],[10,-10,64]].slice(0,bites);c.save();c.beginPath();c.rect(-300,-300,600,600);for(const [a,b,r] of cut){c.moveTo(a+r,b);c.arc(a,b,r,0,TAU,true)}c.clip('evenodd');shape(ell(0,0,92,88),'#e8b06a',8);for(const [a,b] of [[-44,-30],[-8,-54],[-52,24],[-14,2],[36,-20],[10,48],[50,34]])shape(ell(a,b,13,12),'#6d3f2c',4);c.restore();c.save();c.beginPath();ell(0,0,92,88)(c);c.clip();for(const [a,b,r] of cut)shape(ell(a,b,r,r),null,8);c.restore()})}
function snail(x,y,s,t){at(x,y,0,s,()=>{shape(k=>{k.moveTo(-120,40);k.quadraticCurveTo(-140,-10,-104,-44);k.quadraticCurveTo(-60,-40,-56,0);k.lineTo(110,14);k.quadraticCurveTo(130,40,90,42);k.closePath()},'#ffd0a0',8);const b=1+.04*Math.sin(t*3);at(20,0,0,b,()=>{shape(ell(0,-34,72,66),'#ff9ac0',8);shape(k=>{for(let i=0;i<40;i++){const a=i*.32,r=54-i*1.3;k[i?'lineTo':'moveTo'](Math.cos(a)*r,-34+Math.sin(a)*r)}},null,7,'#d85f92')});
  for(const d of [0,1]){shape(k=>{k.moveTo(-112+d*30,-36);k.lineTo(-122+d*36,-80)},null,8);shape(ell(-122+d*36,-84,8,8),'#ffd0a0',5)}shape(k=>{k.moveTo(-116,-10);k.quadraticCurveTo(-106,0,-96,-10)},null,6);shape(k=>{k.moveTo(-88,-12);k.quadraticCurveTo(-78,-2,-68,-12)},null,6);
  c.font='70px Luckiest';c.textAlign='center';for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;c.globalAlpha=Math.sin(q*Math.PI);at(-150-q*60+Math.sin(q*6)*14,-110-q*170,-.2,.5+q*.7,()=>{c.lineWidth=14;c.strokeStyle=INK;c.strokeText('Z',0,0);c.fillStyle='#fff';c.fillText('Z',0,0)})}c.globalAlpha=1})}
const sparkle=(x,y,r,t,t0,n=8)=>{const q=prog(t,t0,t0+.8);if(q<=0||q>=1)return;for(let i=0;i<n;i++){const a=i/n*TAU+.3;star4(x+Math.cos(a)*r*(.5+.5*ss(q)),y+Math.sin(a)*r*(.5+.5*ss(q)),54*Math.sin(q*Math.PI),i%2?'#fff':'#ffe27a',4)}};
const float=(t,a=14)=>Math.sin(t*2.6)*a;
const nod=t=>talk('momo',t).on?Math.sin(t*7)*.03:0;

function A(t){const C={x:540,y:960,z:1.02+.008*t,roll:0},sw=at0('swim')+.75;water(CUTE,t,C,t>sw?(t-sw)*900:0);
  cam(C,1,()=>{const e=back((t-.25)/.6),q=prog(t,sw,sw+1.5),a=ss(q)*TAU,wave=t>.8&&t<at0('swim');
    if(q>0)for(let i=0;i<10;i++){const u=(t*1.2+i/10)%1;c.globalAlpha=(1-u)*(1-q);bubble(540-Math.cos(a)*60-u*300,980+(rnd(i)-.5)*360,14+rnd(i)*26)}c.globalAlpha=1;
    momo(540+Math.sin(a)*210,lerp(2400,1000,e)+float(t)-(1-Math.cos(a))*150,1.32,t,{rot:(t>1&&t<at0('swim')?Math.sin(t*4)*.05:0)+a,eye:q>0||(t>end('hi')&&t<end('hi')+.4)?'happy':'open',fr:wave?.85+.2*Math.sin(t*15):q>0?.9:.35,fl:q>0?.9:.3})});bubbles(t,14)}
function Bk(t){const y=at0('yum'),pop=end('yum')+1.25,C={x:540,y:980,z:1.1+.02*(t-at0('cookie')),roll:t>pop&&t<pop+.3?Math.sin(t*80)*.012:0};water(CUTE,t,C);
  const ch=t>end('yum')&&t<pop,n=t<end('yum')+.1?0:t<end('yum')+.45?1:t<end('yum')+.8?2:3,ex=t>pop;
  cam(C,1,()=>{const ho=back((t-at0('cookie')-.3)/.4),bring=ss(prog(t,end('yum')-.15,end('yum')+.1));
    momo(540,1000+float(t,8),1.42,t,{eye:ex?'wide':ch?'happy':'open',look:[ex?.7:.3,ex?-.6:.7],tooth:ex?0:1,open:ch?beat(t,.35)*.75:ex?.4:0,fl:.35,fr:ex?.8:.35,sq:ch?1+.04*Math.sin(t*18):1,rot:nod(t),front:()=>{if(ho>0&&!ex)cookie(lerp(120,40,bring),lerp(220,150,bring),ho*.95,n)}});
    if(ch)for(let i=0;i<14;i++){const u=(t*2.4+rnd(i))%1;shape(ell(590+(rnd(i+3)-.5)*330*u,1180+u*u*420-u*90,9+rnd(i)*8,8+rnd(i)*6),i%3?'#e8b06a':'#6d3f2c',4)}
    if(ex){const u=(t-pop);sparkle(470,1110,260,t,pop,7);tooth(470+u*330,1110-u*760+u*u*560,1.15,u*9)}});bubbles(t,9);return}
function Cc(t){const C={x:540,y:960,z:1.24+.012*(t-at0('uhoh')),roll:0};water(CUTE,t,C);const h=t>at0('help')-.15,o=t>at0('tooth')-.1;
  cam(C,1,()=>momo(540,1010+float(t,8),1.42,t,{tooth:0,eye:h?'open':o?'sad':'wide',look:[0,o&&!h?.35:0],smile:h?1:-1,grin:o&&!talk('momo',t).on&&!h,fl:h?.55:.75,fr:h?.55:.75,rot:h?.05*Math.sin(t*3):nod(t)}));bubbles(t,9)}
function Dd(t){const C={x:lerp(520,580,ss(prog(t,at0('rock'),end('rock')))),y:1010,z:1.08,roll:0};water(CUTE,t,C);
  const l=back((t-end('rock')-.1)/.5)*(t>end('rock')+.1?1:0),dn=ss(prog(t,end('no1')+.05,end('no1')+.4));
  cam(C,1,()=>{const L=l*(1-dn);if(t>end('rock'))snail(790,1590,1.05,t);rock(790,1650-L*330,1.25,'#a3a8d4','#7f84b4');
    momo(350,1130+float(t,8),1.08,t,{tooth:0,look:[.9,.5-l*.1],eye:'open',fr:lerp(.12,.75,L),rot:.06+nod(t),smile:1});c.globalAlpha=1});bubbles(t,9)}
function Ee(t){const C={x:560,y:990,z:1.08,roll:0};water(CUTE,t,C);const p=back((t-end('weed')-.15)/.5)*(t>end('weed')+.15?1:0);
  cam(C,1,()=>{momo(330,1130+float(t,8),1.08,t,{tooth:0,look:[.9,-.1],eye:t>at0('no2')+.7?'happy':'open',fr:t>at0('no2')+.6?.8+.2*Math.sin(t*15):.4,rot:.05+nod(t)});
    if(p>0)octo(810,lerp(1640,1430,p),1.05,t);
    for(let i=0;i<5;i++){const d=i-2;kelp(800+d*(62+p*78),1740,p>0?lerp(860,520,p):860+(i%2)*70,t+i,i%2?'#3fb56c':'#58c97e',36)}});bubbles(t,9)}
function crabHat(x,y,s,t,o={}){crab(x,y,s,t,{...o,top:()=>{if(o.hat!==0)tooth(0,-166-(o.lift||0),1.35,Math.PI+Math.sin(t*5)*.06)}})}
function Ff(t){const a=at0('where'),e=at0('behind'),C={x:540,y:1000,z:1.05+.01*(t-a),roll:0};water(CUTE,t,C);const q=prog(t,a+.9,e+.1);
  cam(C,1,()=>{const x=lerp(-160,900,q);if(t<e+.2||1){crabHat(t<e+.1?x:900,1575-Math.abs(Math.sin(t*9))*(q<1?22:0),1.0,t);}
    const back2=t>e,ln=t>at0('there')-.12;momo(ln?400:lerp(480,400,ss(prog(t,e-.2,e+.2))),1100+float(t,8),1.12,t,{tooth:0,eye:ln?'wide':'open',look:back2?[1.1,.55]:[Math.sin((t-a)*1.7)*-1,-.45],rot:back2?.1:Math.sin(t*2)*.05,fl:.3,fr:ln?.75:back2?.4:.95,smile:1});
    if(ln)sparkle(900,1410,210,t,at0('there'),8)});bubbles(t,9)}
function Gg(t){const K=talk('crab',t),kp=t>at0('keep')-.15,C={x:kp?540:660,y:kp?1040:1290,z:kp?1.08:1.32,roll:0};water(CUTE,t,C);
  cam(C,1,()=>{momo(330,1090+float(t,8),1.1,t,{tooth:0,look:[.9,.5],eye:kp&&t<at0('keep')+.8?'happy':'open',fl:.4,fr:kp?.6:.4,rot:kp?Math.sin(t*9)*.05:0});
    crabHat(810,1570,1.35,t,{open:K.open,lift:t<at0('crab')+.7?back((t-at0('crab'))/.25)*46*(1-ss(prog(t,at0('crab')+.4,at0('crab')+.7))):0});if(kp)for(let i=0;i<5;i++){const u=prog(t,at0('keep')+i*.15,at0('keep')+1.6+i*.15);if(u>0&&u<1){c.globalAlpha=1-u;heart(810+(rnd(i)-.5)*260,1320-u*420,1.1*Math.min(1,u*6),Math.sin(t*3+i)*.2)}}c.globalAlpha=1});bubbles(t,9)}
function Hh(t){const f=at0('fact'),b=back((t-f+.1)/.4)*(t>f-.1?1:0),C={x:540,y:960,z:1.06+.006*(t-at0('secret')),roll:0};water(pal(CUTE,PINK,ss(prog(t,f-.3,f+.3))),t,C);
  cam(C,1,()=>{momo(540,lerp(1050,1310,ss(prog(t,f-.3,f+.2)))+float(t,8),lerp(1.42,1.08,ss(prog(t,f-.3,f+.2))),t,{tooth:0,look:[0,b?-.9:0],fl:b?.8:.4,fr:b?.8:.62,rot:t<f?.07:nod(t),eye:t<f&&t>end('secret')?'happy':'open'});
    if(b>0)at(540,560,0,b,()=>{for(const [a,d,r] of [[60,372,30],[30,430,18]])shape(ell(a,d,r,r),'#fff',8);shape(rr(-440,-270,880,560,110),'#fff',10);clipTo(rr(-440,-270,880,560,110),()=>{c.fillStyle='#ffe9f1';c.fillRect(-500,-300,1000,620);
        const fall=prog(t,f+.7,f+1.5),gr=back((t-f-1.9)/.6)*(t>f+1.9?1:0);for(let i=0;i<4;i++){const X=-279+i*186;if(i!==2)tooth(X,30,2.0,0,1)}if(fall<1)tooth(93+fall*60,30+fall*fall*420,2.0,fall*1.6,1);if(gr>0)tooth(93,lerp(-90,30,gr),2.0*Math.max(.05,gr),0,1);
        shape(k=>{k.moveTo(-500,-300);k.lineTo(500,-300);k.lineTo(500,-60);for(let i=0;i<6;i++){const a=465-i*186+0;k.quadraticCurveTo(a-93+0,-4,a-186,-60)}k.closePath()},'#ff8fab',9);sparkle(93,60,190,t,f+2.0,8)});shape(rr(-440,-270,880,560,110),null,10)})});bubbles(t,9)}
function Ii(t){const th=at0('three'),C={x:540,y:960,z:1.06+.05*(t>at0('two'))+.05*(t>th),roll:0},n=[['one','1','#ffd84a'],['two','2','#ff7aa6'],['three','3','#7be08d']],up=end('three')+.1;water(PINK,t,C);const g=back((t-up)/.45)*(t>up?1:0);
  cam(C,1,()=>{const sc=prog(t,th,up);momo(540,1210+float(t,6),1.3,t,{tooth:g,eye:t>up+.35?'happy':sc>0?'shut':'open',grin:t>th+.6,sq:1-(sc>0&&sc<1?.1*ss(sc):0)+(t>up?.12*Math.exp(-(t-up)*6)*Math.cos((t-up)*22):0),fl:t>up?1:.5,fr:t>up?1:.62+.2*Math.sin(t*6)});if(t>up)sparkle(495,1285,330,t,up,10)});
  for(const [id,d,col] of n){const T=at0(id),nx=id==='one'?at0('two'):id==='two'?th:up+.9;if(t>T-.05&&t<nx-.03){c.save();word(d,430,470,T-.05,t,[col],B);c.restore();}}
  bubbles(t,9)}
function Jj(t){const s=at0('sad'),y=t<s-.2,C={x:540,y:960,z:y?1.0+.03*beat(t,B):1.16+.012*(t-s),roll:y?.02*Math.sin(t/B*Math.PI):0};water(y?PINK:CUTE,t,C);
  cam(C,1,()=>{const g=t>at0('grow')-.1;if(y){octo(170,1500,.95,t);crabHat(905,1590,1.05,t);for(let i=0;i<6;i++){const a=i/6*TAU+t*1.2;fish(540+Math.cos(a)*420,440+Math.sin(a)*130,.72,...COL[i],Math.sin(a)>0?-1:1,t)}momo(540,1040-beat(t,B)*70,1.25,t,{eye:t<at0('yay')+.7?'happy':'open',grin:true,fl:.9+.15*Math.sin(t*14),fr:.9-.15*Math.sin(t*14),rot:.09*Math.sin(t/B*Math.PI)})}
    else{momo(540,1040+float(t,8),1.36,t,{eye:g&&t>end('grow')-.3?'happy':'open',grin:t>end('grow'),fl:.4,fr:g?.75:.45,rot:nod(t)});if(g)for(let i=0;i<7;i++){const u=prog(t,at0('grow')+i*.22,at0('grow')+2+i*.22);if(u>0&&u<1){c.globalAlpha=1-u;heart(140+rnd(i+2)*800,900-u*560,1.2*Math.min(1,u*6),Math.sin(t*3+i)*.2)}}c.globalAlpha=1}});bubbles(t,y?20:9)}
function Kk(t){const C={x:540,y:960,z:1,roll:0};water(CUTE,t,C);cam(C,1,()=>{octo(160,1500,.9,t);crabHat(915,1590,1.0,t);for(let i=0;i<6;i++)fish([130,950,230,850,110,980][i],[480,520,700,300,900,840][i]+Math.sin(t*4+i)*16,.75,...COL[i],i%2?-1:1,t);
    momo(540,1080+float(t),1.24,t,{fr:.85+.2*Math.sin(t*15),fl:.85-.2*Math.sin(t*15),eye:t>end('bye')?'happy':'open',grin:t>end('bye'),rot:Math.sin(t*4)*.05})});bubbles(t,16);
  const q=prog(t,DUR-1.3,DUR-.35);if(q>0){const r=lerp(1250,q>.75?0:330,q>.75?1:ss(q/.75)),R=q>.75?330*(1-ss((q-.75)/.25)):r;c.beginPath();c.rect(0,0,1080,1920);c.arc(540,1060,Math.max(0,R),0,TAU,true);c.fillStyle='#1d2b66';c.fill('evenodd');if(R>2){c.beginPath();c.arc(540,1060,R,0,TAU);c.lineWidth=16;c.strokeStyle='#ffd84a';c.stroke()}}}
function draw(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.lineJoin=c.lineCap='round';const S=[[at0('bye')-.3,Kk],[at0('yay')-.15,Jj],[at0('count')-.2,Ii],[at0('secret')-.2,Hh],[at0('crab')-.12,Gg],[at0('where')-.25,Ff],[at0('weed')-.25,Ee],[at0('rock')-.3,Dd],[at0('uhoh')-.12,Cc],[at0('cookie')-.2,Bk],[-1,A]];S.find(s=>t>=s[0])[1](t);
  const g=c.createRadialGradient(540,930,750,540,960,1300);g.addColorStop(0,'rgba(20,40,120,0)');g.addColorStop(1,'rgba(20,40,120,.22)');if(t<DUR-1.3){c.fillStyle=g;c.fillRect(0,0,1080,1920)}}
async function boot(){const f=new FontFace('Luckiest','url(../birthday/font.woff2)');document.fonts.add(await f.load());const j=await(await fetch('timeline.json')).json();DUR=j.dur;LN=j.lines;for(const l of LN)TL[l.id]=l;setCtx(document.querySelector('canvas').getContext('2d'))}
