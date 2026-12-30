// Shared underwater world and sea creatures. The story defines B (beat length) and beat(t,b).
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
function crab(x,y,s,t,o={}){const d=beat(t,B)*24;at(x,y-d,Math.sin(t/B*Math.PI)*.1,s,()=>{for(const q of [-1,1]){for(let i=0;i<3;i++)shape(k=>{k.moveTo(q*70,0);k.quadraticCurveTo(q*(125+i*16),-26+i*18,q*(120+i*18),46+d-i*4)},null,13),shape(k=>{k.moveTo(q*70,0);k.quadraticCurveTo(q*(125+i*16),-26+i*18,q*(120+i*18),42+d-i*4)},null,5,'#ff6b57');
    const h=-130-(q>0?beat(t,B*2):1-beat(t,B*2))*50;shape(k=>{k.moveTo(q*80,-30);k.quadraticCurveTo(q*150,-40,q*142,h+30)},null,26);shape(k=>{k.moveTo(q*80,-30);k.quadraticCurveTo(q*150,-40,q*142,h+30)},null,13,'#ff6b57');at(q*142,h,q*.2,1,()=>shape(k=>{k.moveTo(-10,36);k.bezierCurveTo(-66,10,-40,-50,-12,-48);k.lineTo(2,-10);k.lineTo(18,-50);k.bezierCurveTo(56,-40,50,20,-10,36)},'#ff6b57',7));
    shape(k=>{k.moveTo(q*28,-50);k.lineTo(q*32,-92)},null,12);shape(ell(q*32,-100,19,21),'#fff',6);shape(ell(q*32+3,-98,8,9),INK,0)}
  shape(ell(0,-10,104,64),'#ff6b57',8);if(o.open>.08)shape(ell(0,4,26,8+26*o.open),'#7a2233',7);else shape(k=>{k.moveTo(-36,-10);k.quadraticCurveTo(0,30,36,-10)},null,8);if(o.top)o.top()})}
function octo(x,y,s,t){at(x,y-beat(t,B)*22,Math.sin(t/B*Math.PI/2)*.09,s,()=>{for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=(i-2.5),e=Math.sin(t*6+i)*28;const f=k=>{k.moveTo(a*30,40);k.bezierCurveTo(a*52,140,a*70+e,120,a*78+e,(i==0||i==5)?-10-beat(t,B*2)*70:200)};shape(f,null,j?30:46,j?'#a873ee':INK)}
  const h=k=>{k.moveTo(-104,60);k.bezierCurveTo(-170,-90,-110,-210,0,-210);k.bezierCurveTo(110,-210,170,-90,104,60);k.quadraticCurveTo(0,100,-104,60)};shape(h,'#a873ee',8);clipTo(h,()=>{c.fillStyle='rgba(60,20,120,.22)';c.beginPath();c.moveTo(60,-220);c.quadraticCurveTo(90,-60,40,100);c.lineTo(200,100);c.lineTo(200,-220);c.fill();for(const [a,b] of [[-60,-140],[-20,-170],[-84,-96]])shape(ell(a,b,13,10),'#c9a4ff',0)});shape(h,null,8);
  for(const q of [-1,1])shape(k=>{k.moveTo(q*48-22,-34);k.quadraticCurveTo(q*48,-68,q*48+22,-34)},null,9);shape(k=>{k.moveTo(-36,-4);k.quadraticCurveTo(0,64,36,-4);k.closePath()},'#7a2233',7)})}
function jelly(x,y,s,col,t){at(x,y+Math.sin(t*2+x)*24,0,s,()=>{const p=1+.1*Math.sin(t*TAU);const g=c.createRadialGradient(0,-20,20,0,-20,190);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=.45;c.fillStyle=g;c.fillRect(-200,-220,400,400);c.globalAlpha=.9;for(let i=0;i<5;i++)shape(k=>{const a=-52+i*26;k.moveTo(a,0);k.bezierCurveTo(a+20*Math.sin(t*4+i),50,a-20*Math.sin(t*4+i),90,a+12*Math.sin(t*3+i),140)},null,7,col);shape(k=>{k.moveTo(-84*p,4);k.bezierCurveTo(-90*p,-110,90*p,-110,84*p,4);for(let i=0;i<4;i++)k.quadraticCurveTo((63-i*42)*p,24,(42-i*42)*p,4);k.closePath()},col,6);shape(ell(-30,-50,20,11,-.5),'rgba(255,255,255,.6)',0);c.globalAlpha=1})}
function heart(x,y,s,r=0){if(s<=0)return;at(x,y,r,s,()=>shape(k=>{k.moveTo(0,34);k.bezierCurveTo(-70,-10,-40,-58,0,-22);k.bezierCurveTo(40,-58,70,-10,0,34)},'#ff5d7e',7))}
