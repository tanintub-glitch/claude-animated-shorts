// "Happy Shark" - a shark whose smile scares everyone, until a tiny fish smiles back.
const DUR=32,B=.5;
const beat=(t,b)=>Math.abs(Math.sin(t/b*Math.PI));

function a1(t){ // happy swim
  const C={x:540,y:960,z:1.02+.03*t,roll:.02*Math.sin(t)};water(DEEP,t,C,t*620);
  cam(C,1,()=>{const u=back(t/.8),sp=ss(prog(t,2.3,3.3));const x=lerp(-500,540,u),y=900+Math.sin(t*TAU*.5)*70-Math.sin(sp*Math.PI)*170;
    for(let i=0;i<12;i++){const q=(t*1.1+i/12)%1;c.globalAlpha=1-q;bubble(x-330-q*420,y+Math.sin(i*3)*90-q*120,10+rnd(i)*24)}c.globalAlpha=1;
    sharkSide(x+35,y,.98,t,{rot:Math.cos(t*TAU*.5)*.12-sp*TAU,happy:(t>1.2&&t<2.2)||t>3.2})});
  bubbles(t,16);vig()}

function a2(t){ // hello -> everyone flees
  const u=t-4,fl=5.9,C={x:540,y:960,z:1.03+.02*u+(t>5.4?.05*back((t-5.4)/.3):0),roll:t>fl&&t<6.4?Math.sin(t*70)*.008:0};water(DEEP,t,C);
  cam(C,1,()=>{const g=t>5.4&&t<6.7,sad=t>7.1;
    S(330,960+Math.sin(t*3)*14,1.12,sad?.0:.05*Math.sin(t*TAU),{look:1,mouth:g?1:.35,happy:g&&t<6.4,sad,fl:[-225,-250],fr:sad?[205,-180]:[250,-520+Math.sin(t*16)*60]});
    for(let i=0;i<6;i++){const hx=800+(i%2)*130-(i>3?40:0),hy=560+i*150,s=.8+rnd(i)*.25,d=fl+i*.035,q=prog(t,d,d+.55),sc=t>5.55+i*.03;
      if(q>=1)continue;const X=lerp(lerp(1400,hx,back((t-4.1-i*.06)/.7)),1500+i*40,q*q),jit=sc&&!q?Math.sin(t*90+i)*5:0;
      fish(X+jit,hy+Math.sin(t*4+i)*12-(sc?20*Math.sin(prog(t,5.55,5.8)*Math.PI):0),s,...COL[i],q>0?1:-1,t,sc?'scared':'smile');
      if(q>0)for(let j=0;j<4;j++)bubble(X-110-j*46,hy+Math.sin(j*4)*20,16-j*2)}
    if(t>6.5&&t<8)for(let j=0;j<9;j++){c.globalAlpha=1-prog(t,6.4,7.6);bubble(760+rnd(j)*260,560+j*100-(t-6.4)*130,12+rnd(j+3)*20)}c.globalAlpha=1});
  bubbles(t,12);vig()}

function a3(t){ // alone
  const u=t-8,P=pal(DEEP,SAD,u/1.6),C={x:540,y:lerp(960,1010,ss(u/5)),z:lerp(.94,1.16,ss(u/5)),roll:0};water(P,t*.5,C);
  cam(C,1,()=>{const y=lerp(960,1300,ss(clamp(u/2.4)));c.globalAlpha=.25*ss(clamp(u/2.4));shape(ell(560,1745,240,30),'#101a48',0);c.globalAlpha=1;
    const sigh=Math.sin(prog(t,10,11.3)*Math.PI);
    S(540,y+sigh*12,1.02,-.05+.02*Math.sin(t),{sad:true,look:t>12.2?1.3:Math.sin(t*.9)*.6,lookY:t>12.2?-.2:1,fl:[-190,-130],fr:[190,-130]});
    if(t>10.2)for(let i=0;i<3;i++){const q=prog(t,10.4+i*.18,12.9);if(q>0&&q<1)bubble(560+Math.sin(q*9+i)*22+i*26,y-40-q*620,14+i*9)}
    const tq=prog(t,9.4,10.5);if(tq>0&&tq<1)at(460,y-150+tq*190,0,1,()=>shape(k=>{k.moveTo(0,-28);k.quadraticCurveTo(24,10,0,18);k.quadraticCurveTo(-24,10,0,-28)},'#a7e0ff',5));
    if(t>12){const q=ss(prog(t,12,13));fish(lerp(1250,880,q),1130+Math.sin(t*6)*10,.62,...PIP,-1,t,'smile')}});
  bubbles(t*.5,7,.4);vig(.5)}

function a4(t){ // the smile comes back
  const u=t-13,P=pal(SAD,DEEP,(t-14.9)/1.2),C={x:570,y:940+20*u*.3,z:1.12+.025*u,roll:.02};water(P,t,C);
  cam(C,1,()=>{const j=t>15,hop=j?beat(t,B)*50:0;
    S(360,1010-hop,1.28,j?.07*Math.sin(t/B*Math.PI):.03,{sad:t<14.85,mouth:back((t-14.85)/.3),look:1.2,lookY:.1,happy:t>15.6,fl:j?[-230,-500+Math.sin(t*15)*50]:[-190,-140],fr:j?[230,-480-Math.sin(t*15)*50]:[195,-140]});
    const g=t>14,p=g?back((t-14)/.25):0;fish(860,960+Math.sin(t*5)*12-(j?hop*.9:0),lerp(.8,1.05,p),...PIP,-1,t,g?'grin':'smile',j?Math.sin(t/B*Math.PI)*.15:0);
    if(t>14&&t<14.7)star4(805,1000,90*Math.sin(prog(t,14,14.7)*Math.PI),'#fff');
    if(j)for(let i=0;i<9;i++){const q=((t-15)*.55+i/9)%1;if(t-15<i*.12)continue;c.globalAlpha=clamp((1-q)*2);heart(560+(rnd(i)-.5)*760,780-q*640,(.7+rnd(i+4)*.8)*Math.min(1,q*7),Math.sin(t*3+i)*.25)}c.globalAlpha=1});
  bubbles(t,14);vig(lerp(.5,.3,prog(t,14.9,16)))}

function a5(t){ // the others peek, then join
  const u=t-17,C={x:540,y:960,z:1.0+.015*u,roll:.015*Math.sin(t*2)};water(DEEP,t,C);const come=19;
  cam(C,1,()=>{const a=t*TAU*.5,R=170,h=beat(t,B)*30;
    const peek=i=>{const L=i%2,q=back((t-17.3-i*.22)/.4),k=back((t-come-i*.09)/.6),x0=L?1010:70,y0=640+i*165;const tx=[150,930,200,880,160,920][i],ty=[430,470,1380,1360,720,1420][i]-(i==4?0:0);
      fish(lerp(lerp(L?1250:-170,x0,q),tx,t>come?k:0),lerp(y0,ty,t>come?k:0)+Math.sin(t*5+i)*14,.85,...COL[i],L?-1:1,t,'smile',t>come?Math.sin(t/B*Math.PI+i)*.2:0)};
    S(540,1000-h,1.05,.13*Math.sin(t/B*Math.PI),{mouth:.8+.2*Math.sin(t*TAU),happy:Math.floor(t)%2==0,look:Math.sin(t*2),fl:[-250,-330-Math.sin(t/B*Math.PI)*150],fr:[250,-330+Math.sin(t/B*Math.PI)*150]});
    for(let i=0;i<6;i++)peek(i);
    fish(540+Math.cos(a)*420,470+Math.sin(a*2)*70,.72,...PIP,-Math.sin(a)>0?1:-1,t,'grin');
    if(t<come){for(const d of [-1,1]){coral(d<0?20:1060,1720,2.0,'#ff7a90','#d94c72');kelp(d<0?60:1010,1760,1620,t,'#3fb56c',40)}}
    else{const q=ss(prog(t,come,come+.7));for(const d of [-1,1]){coral((d<0?20:1060)+d*q*300,1720,2.0,'#ff7a90','#d94c72');kelp((d<0?60:1010)+d*q*320,1760,1620,t,'#3fb56c',40)}}});
  bubbles(t,18);vig()}

function a6(t){ // dance party 21-27.2
  const u=t-21,b=Math.floor(t/B),P=pal(DEEP,PARTY,u/.5),C={x:540,y:960,z:1+.03*beat(t,B)+(b%8>3?.05:0),roll:.035*Math.sin(t/B*Math.PI/2)};water(P,t,C);
  cam(C,.4,()=>{c.save();c.globalCompositeOperation='screen';for(let i=0;i<6;i++){const a=Math.PI/2+Math.sin(t*1.6+i*1.1)*.7,x=90+i*180;c.globalAlpha=(b+i)%2?.42:.2;c.fillStyle=FC[i%5];c.beginPath();c.moveTo(x,-150);c.lineTo(x+Math.cos(a-.09)*2100,-150+Math.sin(a-.09)*2100);c.lineTo(x+Math.cos(a+.09)*2100,-150+Math.sin(a+.09)*2100);c.fill()}c.restore()});
  cam(C,.8,()=>{jelly(150,420,1,'#ff9ad8',t);jelly(930,360,1.15,'#8fe8ff',t);jelly(560,230,.8,'#ffe08a',t)});
  cam(C,1,()=>{const e=back(u/.5);
    for(let i=0;i<6;i++){const a=i/6*TAU+t*1.25,X=540+Math.cos(a)*430,Y=575+Math.sin(a)*150;if(Math.sin(a)<0)fish(X,Y,.68,...COL[i],Math.sin(a)>0?-1:1,t,'smile',Math.sin(t*6+i)*.15)}
    octo(180-(1-e)*500,1370,1.0,t);crab(905+(1-e)*500,1540,1.1,t);
    const spin=t>25&&t<26?Math.cos((t-25)*TAU):1;c.save();c.translate(540,0);c.scale(Math.abs(spin)<.25?.25:spin,1);c.translate(-540,0);
    S(540,1080-beat(t,B)*70,1.18,.16*Math.sin(t/B*Math.PI),{mouth:.75+.25*Math.sin(t*TAU*2),happy:b%4>1,fl:[-255,b%4<2?-560:-300+Math.sin(t*14)*60],fr:[255,b%4<2?-300+Math.sin(t*14)*60:-560]});c.restore();
    for(let i=0;i<6;i++){const a=i/6*TAU+t*1.25;if(Math.sin(a)>=0)fish(540+Math.cos(a)*430,575+Math.sin(a)*90,.76,...COL[i],-1,t,'smile',Math.sin(t*6+i)*.15)}
    fish(540+Math.sin(t*3)*230,1640-beat(t,B)*60,.85,...PIP,Math.cos(t*3)>0?1:-1,t,'grin',Math.sin(t/B*Math.PI)*.25);
    for(let i=0;i<10;i++){const q=(t*.6+i*.1)%1;star4(rnd(i)*1080,250+rnd(i+8)*1300,40*Math.sin(q*Math.PI),'#fff')}});
  bubbles(t,24);vig(.32)}

const LEAP=27.2;
function a7(t){ // everyone leaps over the sunset
  const u=t-LEAP,C={x:540,y:960,z:1+.012*u,roll:0},P={...GOLD};
  cam(C,.12,()=>sky(P,t,1250,540,1010));
  cam(C,.3,()=>{const q=ss(prog(u,.2,1.5));['#ff5d6c','#ffa04a','#ffe05a','#6fdc82','#5cb8f5','#a27cf0'].forEach((col,i)=>{c.lineCap='butt';c.globalAlpha=.85;c.beginPath();c.arc(540,1300,600-i*34,Math.PI,Math.PI+Math.PI*q);c.lineWidth=35;c.strokeStyle=col;c.stroke()});c.globalAlpha=1;c.lineCap='round';island(P,40,1254,.8)});
  cam(C,.4,()=>sea(P,t,1250,540));
  cam(C,1,()=>{ // slow at the top, then float there with a tiny bob
    const rise=1-(1-prog(u,.05,.95))**3,bob=Math.sin(t*3)*12;
    for(let i=0;i<6;i++){const r=1-(1-prog(u,.15+i*.06,1.05+i*.06))**3,x=[120,960,250,840,90,990][i],top=[980,960,1240,1230,1330,1370][i];if(r>0)fish(x,lerp(1950,top,r)+Math.sin(t*3+i)*14,.78,...COL[i],i%2?-1:1,t,'smile',(i%2?.3:-.3)+Math.sin(t*4+i)*.08)}
    S(540,lerp(2300,1060,rise)+bob,1.0,lerp(-.35,.04,rise)+Math.sin(t*2.4)*.04,{happy:true,mouth:1,fl:[-255,-540+Math.sin(t*13)*30],fr:[255,-540-Math.sin(t*13)*30]});
    fish(815,lerp(2100,790,1-(1-prog(u,.25,1.15))**3)-bob,.9,...PIP,-1,t,'grin',.1*Math.sin(t*5));
    for(const x of [200,540,880]){const q=prog(u,.05,1.6);if(q>0&&q<1)for(let i=0;i<26;i++){const a=-Math.PI/2+(rnd(i+x)-.5)*1.6,v=500+rnd(i+31+x)*800,T=q*1.5,r=(10+rnd(i+77)*24)*(1-q*.6);shape(ell(x+Math.cos(a)*v*T*.7,1640+Math.sin(a)*v*T*1.2+850*T*T,r*.8,r),i%3?'#fff6ee':'#ffd9c4',4,'#c98fa0')}}
    const w=ss(prog(u,0,.4));for(let i=0;i<20;i++)shape(ell(-60+i*64,1690+Math.sin(i*2+t*5)*14-30*w*Math.sin(prog(u,0,2)*Math.PI),66,44),'#fff3ea',0);
    c.fillStyle=lg(1690,1920,'#e79a9a','#4a4a8e');c.beginPath();c.moveTo(-100,1720);for(let i=0;i<13;i++)c.quadraticCurveTo(-50+i*100,1690+Math.sin(t*3+i)*14,i*100,1720);c.lineTo(1200,2100);c.lineTo(-100,2100);c.fill()});
  if(u>1){word('HAPPY',210,215,LEAP+.8,t,['#ffd84a','#ff7aa6','#6fe0ff','#a5f07f','#ffa45c'],B);word('SHARK',425,215,LEAP+1.05,t,['#6fe0ff','#a5f07f','#ffd84a','#ffa45c','#ff7aa6'],B)}
  vig(.25);if(u<.25){c.fillStyle=`rgba(255,250,230,${1-u/.25})`;c.fillRect(0,0,1080,1920)}}
function draw(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.lineJoin=c.lineCap='round';
  (t<4?a1:t<8?a2:t<13?a3:t<17?a4:t<21?a5:t<LEAP?a6:a7)(t);
  if(t>DUR-.4){c.fillStyle=`rgba(10,5,30,${prog(t,DUR-.4,DUR-.03)})`;c.fillRect(0,0,1080,1920)}}
async function boot(){const f=new FontFace('Luckiest','url(../birthday/font.woff2)');document.fonts.add(await f.load());setCtx(document.querySelector('canvas').getContext('2d'))}
