// "Happy Shark" - a shark whose smile scares everyone, until a tiny fish smiles back.
const DUR=32,B=.5;
const DEEP={a:'#5fd3e6',b:'#1668a8',c:'#0d3f7c',sand:'#f0d9a0',far:'#2a86b8',mid:'#1c6a9e'};
const SAD={a:'#5b86b0',b:'#28487f',c:'#182a58',sand:'#97a0b4',far:'#3a6190',mid:'#2b4a78'};
const PARTY={a:'#ff9ad0',b:'#6a3fc4',c:'#2a1a78',sand:'#e8b8e8',far:'#7a4fc0',mid:'#5636a4'};
const pal=(p,q,u)=>{const o={};for(const k in p)o[k]=hexmix(p[k],q[k],clamp(u));return o};
function kelp(x,y,h,t,col,w=26){const n=8,pt=[...Array(n+1)].map((_,i)=>[x+Math.sin(t*1.4+i*.6+x)*i*5,y-h*i/n]);
  const go=(W,C)=>{c.beginPath();pt.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineWidth=W;c.strokeStyle=C;c.stroke()};
  for(let i=1;i<n;i++){const d=i%2?1:-1;at(pt[i][0]+d*w*.9,pt[i][1],d*.7+Math.sin(t*1.4+i)*.15,1,()=>shape(ell(d*w*.5,0,w,w*.42),col,5))}go(w*.55+9,INK);go(w*.55,col)}
function coral(x,y,s,col,sh,seed=0){at(x,y,0,s,()=>{const br=[[0,-170,0],[-70,-120,-.4],[70,-130,.4],[-115,-60,-.8],[112,-66,.8]];
  const go=(W,C)=>br.forEach(([a,b])=>{c.beginPath();c.moveTo(a*.15,10);c.quadraticCurveTo(a*.3,b*.5,a,b);c.lineWidth=W;c.strokeStyle=C;c.stroke()});go(58,INK);go(44,sh);c.save();c.translate(-6,-3);go(28,col);c.restore();
  br.forEach(([a,b],i)=>shape(ell(a-5,b+14+(rnd(i+seed)*20),6,6),'rgba(255,255,255,.55)',0))})}
function rock(x,y,s,col,sh){at(x,y,0,s,()=>{const f=k=>{k.moveTo(-190,20);k.bezierCurveTo(-200,-90,-120,-150,-40,-140);k.bezierCurveTo(10,-190,120,-160,140,-80);k.bezierCurveTo(200,-60,200,0,190,20);k.quadraticCurveTo(0,62,-190,20)};shape(f,col,7);clipTo(f,()=>{c.fillStyle=sh;c.beginPath();c.moveTo(60,-200);c.quadraticCurveTo(50,-60,110,40);c.lineTo(240,40);c.lineTo(240,-200);c.fill()});shape(f,null,7)})}
function bubble(x,y,r){shape(ell(x,y,r,r),'rgba(225,250,255,.30)',Math.max(3,r*.13),'rgba(240,253,255,.95)');shape(k=>k.arc(x,y,r*.62,Math.PI*1.05,Math.PI*1.45),null,Math.max(3,r*.16),'#fff')}
function water(P,t,C,scroll=0){
  const g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,P.a);g.addColorStop(.45,P.b);g.addColorStop(1,P.c);c.fillStyle=g;c.fillRect(0,0,1080,1920);
  cam(C,.15,()=>{for(let i=0;i<7;i++){const x=-150+i*230+Math.sin(t*.5+i)*50,w=60+rnd(i)*90;const r=c.createLinearGradient(0,-100,0,1500);r.addColorStop(0,'rgba(255,255,235,.30)');r.addColorStop(1,'rgba(255,255,235,0)');c.globalAlpha=.55+.45*Math.sin(t*.9+i*2);c.fillStyle=r;c.beginPath();poly([[x,-200],[x+w,-200],[x+w*2.6-260,1600],[x-300,1600]])(c);c.fill()}c.globalAlpha=1});
  const wrap=(x,W)=>((x%W)+W)%W;
  cam(C,.3,()=>{for(let i=0;i<6;i++){const x=wrap(i*330-scroll*.25,1980)-420;shape(k=>{k.moveTo(x-260,1700);k.bezierCurveTo(x-200,1250+rnd(i)*160,x-60,1080+rnd(i+4)*200,x+30,1300);k.bezierCurveTo(x+130,1180,x+230,1420,x+300,1700);k.closePath()},P.far,0)}});
  cam(C,.5,()=>{for(let i=0;i<8;i++){const x=wrap(i*250-scroll*.5,2000)-450;at(x,1650,0,1,()=>{for(let j=0;j<3;j++)shape(k=>{const s=Math.sin(t*1.2+i+j)*26,q=(j-1)*44;k.moveTo(q-16,60);k.quadraticCurveTo(q+s*.4-20,-140,q+s,-260-rnd(i*3+j)*200);k.quadraticCurveTo(q+s*.4+24,-140,q+18,60)},P.mid,0)})}});
  cam(C,.85,()=>{const f=k=>{k.moveTo(-700,1640);for(let i=0;i<8;i++){const x=-700+i*350;k.quadraticCurveTo(x+175,1590+(i%2)*70,x+350,1640)}k.lineTo(2100,2600);k.lineTo(-700,2600);k.closePath()};shape(f,P.sand,7);
    clipTo(f,()=>{const g=c.createLinearGradient(0,1600,0,2050);g.addColorStop(0,'rgba(20,40,110,0)');g.addColorStop(1,'rgba(20,40,110,.42)');c.fillStyle=g;c.fillRect(-700,1500,2800,1100);for(let i=0;i<26;i++){const x=wrap(i*97-scroll*.85,2500)-700,y=1690+rnd(i)*330;shape(k=>{k.moveTo(x-40,y);k.quadraticCurveTo(x,y-14,x+40,y)},null,5,'rgba(120,90,60,.28)')}});
    for(let i=0;i<5;i++){const x=wrap(i*520-scroll*.85+60,2600)-760;[()=>coral(x,1665,1.25,'#ff7a90','#d94c72',i),()=>{kelp(x,1670,430,t,'#3fb56c');kelp(x+70,1680,310,t,'#2f9c5e')},()=>rock(x,1680,.85,'#8a90b8','#6a6f9c'),()=>coral(x,1670,1.05,'#ffb04a','#e07f2c',i),()=>{kelp(x,1670,350,t,'#55c27a');coral(x+100,1690,.8,'#b98cf5','#8b5fd0',i)}][i]()}});
}
function bubbles(t,n,a=.8){for(let i=0;i<n;i++){const v=90+rnd(i)*170,y=2000-((t*v+rnd(i+20)*2200)%2200),x=rnd(i+50)*1080+Math.sin(t*2+i)*24;c.globalAlpha=a;bubble(x,y,8+rnd(i+7)**2*34)}c.globalAlpha=1}
function vig(k=.3,tn){if(tn){c.fillStyle=tn;c.fillRect(0,0,1080,1920)}const g=c.createRadialGradient(540,930,650,540,960,1280);g.addColorStop(0,'rgba(5,10,50,0)');g.addColorStop(1,`rgba(5,10,50,${k})`);c.fillStyle=g;c.fillRect(0,0,1080,1920)}

// upright shark, turned around its middle instead of its tail
const S=(x,y,s,r,o)=>{const d=350*s;shark(x-Math.sin(r)*d,y+Math.cos(r)*d,s,{swim:true,hat:false,...o,rot:r})};
// side-view shark facing right; origin = body centre
function sharkSide(x,y,s,t,o={}){const w=Math.sin(t*9),B1='#3b86c6',B2='#2867a3';at(x,y,o.rot||0,s,()=>{c.lineJoin=c.lineCap='round';
  at(-330,-6,w*.28,1,()=>shape(k=>{k.moveTo(40,-34);k.quadraticCurveTo(-60,-60,-150,-190);k.quadraticCurveTo(-170,-70,-105,0);k.quadraticCurveTo(-150,70,-130,140);k.quadraticCurveTo(-50,60,40,36);k.closePath()},B2,8));
  shape(k=>{k.moveTo(-60,-120);k.quadraticCurveTo(-20,-240,-90,-300);k.quadraticCurveTo(70,-270,110,-120);k.closePath()},B2,8);
  const bd=k=>{k.moveTo(-345,-26);k.bezierCurveTo(-200,-130,-20,-172,130,-160);k.bezierCurveTo(270,-150,372,-80,388,-20);k.bezierCurveTo(380,110,220,168,60,158);k.bezierCurveTo(-120,150,-240,70,-345,30);k.closePath()};shape(bd,B1,8);
  clipTo(bd,()=>{for(let i=0;i<7;i++)shape(k=>{const a=-250+i*46;k.moveTo(a,-170);k.quadraticCurveTo(a+26,-90,a+6,-34-i*3)},null,9,'#eaf4fb');
    shape(k=>{k.moveTo(-350,30);k.bezierCurveTo(-100,20,60,40,170,20);k.quadraticCurveTo(300,-6,400,16);k.lineTo(400,200);k.lineTo(-350,200);k.closePath()},'#f1f2f4',5);c.fillStyle='rgba(90,105,170,.25)';c.beginPath();c.moveTo(-350,70);c.quadraticCurveTo(60,130,330,70);c.lineTo(330,200);c.lineTo(-350,200);c.fill()});shape(bd,null,8);
  const op=.75+.25*Math.sin(t*TAU),g=k=>{k.moveTo(168,14);k.quadraticCurveTo(280,14,366,-6);k.quadraticCurveTo(350,30+80*op,262,34+84*op);k.quadraticCurveTo(186,24+70*op,168,14);k.closePath()};shape(g,'#c9253a',7);clipTo(g,()=>{shape(ell(262,44+84*op,50,30),'#f07a86',0);for(let i=0;i<7;i++){const q=186+i*28,r=16-Math.max(0,i-3)*4;shape(poly([[q-13,r-12],[q+13,r-14],[q,r+22]]),'#fff',4)}});shape(g,null,7);
  if(o.happy)shape(k=>{k.moveTo(212,-58);k.quadraticCurveTo(240,-98,270,-60)},null,10);else{shape(ell(240,-70,31,35),'#fff',7);shape(ell(250,-66,11,13),INK,0)}
  for(let i=0;i<3;i++)shape(k=>{k.moveTo(96+i*20,-44);k.quadraticCurveTo(80+i*20,-14,94+i*20,14)},null,6);
  at(30,86,.35+w*.3,1,()=>shape(k=>{k.moveTo(-40,-24);k.bezierCurveTo(-40,60,-90,130,-140,150);k.quadraticCurveTo(10,140,60,-10);k.quadraticCurveTo(10,-50,-40,-24)},B2,8))})}
// little fish facing dir; mood: smile | scared | grin
function fish(x,y,s,col,sh,dir,t,mood='smile',r=0){at(x,y,r,[s*dir,s],()=>{const w=Math.sin(t*(mood==='scared'?30:12)+x)*.35;
  at(-62,0,w,1,()=>shape(k=>{k.moveTo(8,0);k.quadraticCurveTo(-40,-60,-74,-48);k.quadraticCurveTo(-50,0,-74,48);k.quadraticCurveTo(-40,60,8,0)},sh,7));
  shape(k=>{k.moveTo(-34,-48);k.quadraticCurveTo(-10,-100,40,-84);k.quadraticCurveTo(28,-60,34,-44)},sh,7);
  const f=ell(0,0,84,60);shape(f,col,7);clipTo(f,()=>{for(const a of [-44,-12])shape(k=>{k.moveTo(a,-64);k.quadraticCurveTo(a+18,0,a,64)},null,13,'rgba(255,255,255,.7)');c.fillStyle='rgba(60,20,90,.16)';c.fillRect(-90,22,190,50)});shape(f,null,7);
  if(mood==='scared'){shape(ell(40,-20,26,29),'#fff',6);shape(ell(43,-18,6,7),INK,0);shape(ell(62,24,11,14),'#7a2233',5)}
  else{shape(ell(38,-18,20,23),'#fff',6);shape(ell(43,-16,9,11),INK,0);if(mood==='grin'){const g=k=>{k.moveTo(2,10);k.quadraticCurveTo(40,24,80,6);k.quadraticCurveTo(62,56,34,50);k.quadraticCurveTo(8,42,2,10)};shape(g,'#c9253a',6);clipTo(g,()=>{for(let i=0;i<5;i++){const a=10+i*16;shape(poly([[a-8,8],[a+9,8],[a,31]]),'#fff',3)}});shape(g,null,6)}else shape(k=>{k.moveTo(34,20);k.quadraticCurveTo(54,34,72,14)},null,6)}
  at(-6,16,.4+w,1,()=>shape(k=>{k.moveTo(0,-10);k.quadraticCurveTo(-46,4,-40,32);k.quadraticCurveTo(-6,30,6,8)},sh,6))})}
const PIP=['#ffd84a','#f0a52a'],COL=[['#ff8a4c','#e0602a'],['#ff7aa6','#d84f80'],['#6fe08a','#39b062'],['#b98cf5','#8b5fd0'],['#ff6b6b','#cf3f48'],['#5fe0d8','#2fb0b0']];
function crab(x,y,s,t){const d=beat(t,B)*24;at(x,y-d,Math.sin(t/B*Math.PI)*.1,s,()=>{for(const q of [-1,1]){for(let i=0;i<3;i++)shape(k=>{k.moveTo(q*70,0);k.quadraticCurveTo(q*(125+i*16),-26+i*18,q*(120+i*18),46+d-i*4)},null,13),shape(k=>{k.moveTo(q*70,0);k.quadraticCurveTo(q*(125+i*16),-26+i*18,q*(120+i*18),42+d-i*4)},null,5,'#ff6b57');
    const h=-130-(q>0?beat(t,B*2):1-beat(t,B*2))*50;shape(k=>{k.moveTo(q*80,-30);k.quadraticCurveTo(q*150,-40,q*142,h+30)},null,26);shape(k=>{k.moveTo(q*80,-30);k.quadraticCurveTo(q*150,-40,q*142,h+30)},null,13,'#ff6b57');at(q*142,h,q*.2,1,()=>shape(k=>{k.moveTo(-10,36);k.bezierCurveTo(-66,10,-40,-50,-12,-48);k.lineTo(2,-10);k.lineTo(18,-50);k.bezierCurveTo(56,-40,50,20,-10,36)},'#ff6b57',7));
    shape(k=>{k.moveTo(q*28,-50);k.lineTo(q*32,-92)},null,12);shape(ell(q*32,-100,19,21),'#fff',6);shape(ell(q*32+3,-98,8,9),INK,0)}
  shape(ell(0,-10,104,64),'#ff6b57',8);shape(k=>{k.moveTo(-36,-10);k.quadraticCurveTo(0,30,36,-10)},null,8)})}
function octo(x,y,s,t){at(x,y-beat(t,B)*22,Math.sin(t/B*Math.PI/2)*.09,s,()=>{for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=(i-2.5),e=Math.sin(t*6+i)*28;const f=k=>{k.moveTo(a*30,40);k.bezierCurveTo(a*52,140,a*70+e,120,a*78+e,(i==0||i==5)?-10-beat(t,B*2)*70:200)};shape(f,null,j?30:46,j?'#a873ee':INK)}
  const h=k=>{k.moveTo(-104,60);k.bezierCurveTo(-170,-90,-110,-210,0,-210);k.bezierCurveTo(110,-210,170,-90,104,60);k.quadraticCurveTo(0,100,-104,60)};shape(h,'#a873ee',8);clipTo(h,()=>{c.fillStyle='rgba(60,20,120,.22)';c.beginPath();c.moveTo(60,-220);c.quadraticCurveTo(90,-60,40,100);c.lineTo(200,100);c.lineTo(200,-220);c.fill();for(const [a,b] of [[-60,-140],[-20,-170],[-84,-96]])shape(ell(a,b,13,10),'#c9a4ff',0)});shape(h,null,8);
  for(const q of [-1,1])shape(k=>{k.moveTo(q*48-22,-34);k.quadraticCurveTo(q*48,-68,q*48+22,-34)},null,9);shape(k=>{k.moveTo(-36,-4);k.quadraticCurveTo(0,64,36,-4);k.closePath()},'#7a2233',7)})}
function jelly(x,y,s,col,t){at(x,y+Math.sin(t*2+x)*24,0,s,()=>{const p=1+.1*Math.sin(t*TAU);const g=c.createRadialGradient(0,-20,20,0,-20,190);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=.45;c.fillStyle=g;c.fillRect(-200,-220,400,400);c.globalAlpha=.9;for(let i=0;i<5;i++)shape(k=>{const a=-52+i*26;k.moveTo(a,0);k.bezierCurveTo(a+20*Math.sin(t*4+i),50,a-20*Math.sin(t*4+i),90,a+12*Math.sin(t*3+i),140)},null,7,col);shape(k=>{k.moveTo(-84*p,4);k.bezierCurveTo(-90*p,-110,90*p,-110,84*p,4);for(let i=0;i<4;i++)k.quadraticCurveTo((63-i*42)*p,24,(42-i*42)*p,4);k.closePath()},col,6);shape(ell(-30,-50,20,11,-.5),'rgba(255,255,255,.6)',0);c.globalAlpha=1})}
function heart(x,y,s,r=0){if(s<=0)return;at(x,y,r,s,()=>shape(k=>{k.moveTo(0,34);k.bezierCurveTo(-70,-10,-40,-58,0,-22);k.bezierCurveTo(40,-58,70,-10,0,34)},'#ff5d7e',7))}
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
