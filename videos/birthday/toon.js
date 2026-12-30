// Drawing kit + the two characters (Canvas2D, 1080x1920 design space).
const INK='#241726', TAU=Math.PI*2;
let c; const setCtx=x=>{c=x};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,u)=>a+(b-a)*u;
const prog=(t,a,b)=>clamp((t-a)/(b-a)), ss=u=>u*u*u*(u*(u*6-15)+10);
const back=u=>{u=clamp(u);const k=1.9;return 1+(k+1)*(u-1)**3+k*(u-1)**2};
const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const mix=(p,q,u)=>{if(typeof p==='number')return lerp(p,q,u);if(Array.isArray(p))return p.map((v,i)=>lerp(v,q[i],u));return u<.5?p:q};
const mixPose=(p,q,u)=>{const o={};for(const k in p)o[k]=mix(p[k],q[k]??p[k],u);return o};
function shape(f,fill,lw=7,stroke=INK){c.beginPath();f(c);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
const poly=(pts,close=true)=>k=>{pts.forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));if(close)k.closePath()};
const ell=(x,y,a,b,r=0)=>k=>{k.moveTo(x+a*Math.cos(r),y+a*Math.sin(r));k.ellipse(x,y,a,b,r,0,TAU)};
const rr=(x,y,w,h,r)=>k=>k.roundRect(x,y,w,h,r);
function clipTo(f,fn){c.save();c.beginPath();f(c);c.clip();fn();c.restore()}
function at(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r||0);if(Array.isArray(s))c.scale(s[0],s[1]);else c.scale(s,s);fn();c.restore()}
function tube(pts,w,col,shade,lw=7){ // inked limb
  const go=(W,C,dx=0)=>{c.beginPath();c.moveTo(pts[0][0]+dx,pts[0][1]);if(pts.length==3){c.lineTo(pts[1][0]+dx,pts[1][1]);c.lineTo(pts[2][0]+dx,pts[2][1])}else c.lineTo(pts[1][0]+dx,pts[1][1]);c.lineWidth=W;c.strokeStyle=C;c.stroke()};
  go(w+lw*2,INK);go(w,shade||col);if(shade)go(w*.6,col,-w*.17);
}
function ik(a,b,l1,l2,dir){ // elbow / knee
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),m=l1+l2-1;let e=b;
  if(d>m){e=[a[0]+dx/d*m,a[1]+dy/d*m];d=m}
  const A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),th=Math.atan2(dy,dx)+dir*A;
  return [a,[a[0]+l1*Math.cos(th),a[1]+l1*Math.sin(th)],e];
}
const SK='#d99a6c',SKD='#b87650',TEE='#ece5d8',TEED='#c9bfb4';

function hand(p,ang,s=1){at(p[0],p[1],ang,s,()=>{
  shape(k=>{k.moveTo(-14,-22);k.quadraticCurveTo(20,-30,52,-17);k.quadraticCurveTo(66,-8,54,2);k.quadraticCurveTo(64,14,48,19);k.quadraticCurveTo(16,30,-14,22);k.closePath()},SK,6.5);
  shape(k=>{k.moveTo(6,-22);k.quadraticCurveTo(14,-46,30,-40);k.quadraticCurveTo(36,-30,24,-20)},SK,6);
  shape(k=>{k.moveTo(54,2);k.lineTo(32,1)},null,4);
  c.fillStyle=SK;c.fillRect(-20,-18,14,36);
})}
function foot(p,dir){at(p[0],p[1],0,[dir,1],()=>{
  shape(k=>{k.moveTo(-26,-30);k.quadraticCurveTo(-38,2,-18,4);k.lineTo(74,4);k.quadraticCurveTo(92,-4,78,-18);k.quadraticCurveTo(44,-24,24,-40)},SK,7);
  for(let i=0;i<3;i++)shape(k=>{k.moveTo(60+i*9,-2);k.lineTo(58+i*9,-11)},null,3.5);
})}

// origin = ground between the feet
const STAND={hip:[0,-318],lean:0,fl:[-85,0],fr:[85,0],hl:[-190,-370],hr:[190,-370],al:1.8,ar:1.3,el:1,er:-1,head:0,hx:0,slide:0,mouth:'smile',puff:0,brow:0};
function dude(x,y,s,P,o={}){P={...STAND,...P};at(x,y,o.rot||0,s*1,()=>{
  c.lineJoin=c.lineCap='round';
  const [hx,hy]=P.hip,L=P.lean, T=(u,v)=>[hx+u+L*(-v)/265,hy+v];
  const jl=[hx-46,hy],jr=[hx+46,hy];
  const legL=ik(jl,[P.fl[0],P.fl[1]-28],168,162,1),legR=ik(jr,[P.fr[0],P.fr[1]-28],168,162,-1);
  // ground shadow
  c.save();c.globalAlpha=.22;c.fillStyle='#2b2350';c.beginPath();c.ellipse((P.fl[0]+P.fr[0])/2+30,4,(P.fr[0]-P.fl[0])/2+120,24,0,0,TAU);c.fill();c.restore();
  // legs
  for(const [l,f,d] of [[legL,P.fl,-1],[legR,P.fr,1]]){tube(l,48,SK,SKD);foot(f,d);
    c.globalAlpha=.4;for(let i=0;i<6;i++){const u=.25+i*.1,px=lerp(l[1][0],l[2][0],u)+(i%2?9:-8),py=lerp(l[1][1],l[2][1],u);shape(k=>{k.moveTo(px,py);k.lineTo(px+4,py+9)},null,3)}c.globalAlpha=1}
  // shorts
  const hem=(j,kn,W)=>{let dx=kn[0]-j[0],dy=kn[1]-j[1],d=Math.hypot(dx,dy);dx/=d;dy/=d;const m=[j[0]+dx*142,j[1]+dy*142+26];return[[m[0]-dy*W,m[1]+dx*W],[m[0]+dy*W,m[1]-dx*W]]};
  const a=hem(jl,legL[1],74),b=hem(jr,legR[1],74);
  const lo=a[0][0]<a[1][0]?a:[a[1],a[0]],ro=b[0][0]>b[1][0]?b:[b[1],b[0]];
  const cr=[hx,hy+112];
  const sh=k=>{k.moveTo(hx-100,hy-30);k.lineTo(hx+100,hy-30);k.quadraticCurveTo(hx+122,hy+20,ro[0][0],ro[0][1]);k.lineTo(ro[1][0],ro[1][1]);k.lineTo(cr[0],cr[1]);k.lineTo(lo[1][0],lo[1][1]);k.lineTo(lo[0][0],lo[0][1]);k.quadraticCurveTo(hx-122,hy+20,hx-100,hy-30);k.closePath()};
  shape(sh,'#2f76b5',7);
  clipTo(sh,()=>{
    c.lineCap='round';
    for(let i=0;i<7;i++)for(const [p,d] of [[lo[0],-1],[ro[0],1]]){const u=i/7,px=lerp(hx+d*106,p[0],u),py=lerp(hy-10,p[1],u);shape(k=>{k.moveTo(px+d*14,py+8);k.lineTo(px-d*34,py-3)},null,5,'#eaf4fb')}
    // shark face
    const face=k=>{k.moveTo(lerp(lo[0][0],lo[1][0],.3),lo[0][1]+20);k.quadraticCurveTo(hx-88,hy-4,hx,hy-12);k.quadraticCurveTo(hx+88,hy-4,lerp(ro[0][0],ro[1][0],.3),ro[0][1]+20);k.lineTo(hx,hy+240);k.closePath()};
    shape(face,'#eef0f2',5);
    const ml=[lerp(lo[0][0],lo[1][0],.42)+4,lerp(hy,lo[0][1],.86)],mr=[lerp(ro[0][0],ro[1][0],.42)-4,lerp(hy,ro[0][1],.86)];
    const up=u=>[lerp(ml[0],mr[0],u),lerp(ml[1],mr[1],u)-4*u*(1-u)*(ml[1]-hy-38)],dn=u=>{const p=up(u);return[p[0],p[1]+4*u*(1-u)*40]};
    const U=[...Array(21)].map((_,i)=>i/20);
    shape(poly([...U.map(up),...U.slice().reverse().map(dn)]),'#d5283b',5);
    for(let i=1;i<10;i++){const u=i/10,v=.036;let p=up(u-v),q=up(u+v),m=up(u),h=4*u*(1-u)*17+3;shape(poly([p,q,[m[0],m[1]+h]]),'#fff',2.5);p=dn(u-v);q=dn(u+v);m=dn(u);shape(poly([p,q,[m[0],m[1]-h]]),'#fff',2.5)}
    for(const d of [-1,1]){const e=[hx+d*62,hy+22];if(o.wink&&d>0)shape(k=>{k.moveTo(e[0]-11,e[1]);k.quadraticCurveTo(e[0],e[1]-10,e[0]+11,e[1])},null,5);else shape(ell(e[0],e[1],8,8),INK,0)}
  });
  shape(sh,null,7);
  // arms behind torso start, forearm over
  const sl=T(-92,-238),sr=T(92,-238),armL=ik(sl,P.hl,148,142,P.el),armR=ik(sr,P.hr,148,142,P.er);
  const arm=(A,ang,w)=>{tube(A,42,SK,SKD);const q=[lerp(A[1][0],A[2][0],.84),lerp(A[1][1],A[2][1],.84)],r=Math.atan2(A[2][1]-A[1][1],A[2][0]-A[1][0]);
    hand(A[2],ang);at(q[0],q[1],r,1,()=>{if(w)shape(rr(-11,-26,22,52,6),'#2a2733',5);else{shape(rr(-5,-25,9,50,4),'#c8323c',4)}});
    const e=[lerp(A[0][0],A[1][0],.55),lerp(A[0][1],A[1][1],.55)];c.lineCap='butt';tube([A[0],e],80,TEE,TEED);
    const nx=-(A[1][1]-A[0][1])/148,ny=(A[1][0]-A[0][0])/148;c.lineCap='round';shape(k=>{k.moveTo(e[0]+nx*42,e[1]+ny*42);k.lineTo(e[0]-nx*42,e[1]-ny*42)},null,7)};
  arm(armL,P.al,false);arm(armR,P.ar,true);
  // neck
  const nk=T(0,-262);tube([nk,[nk[0]+P.hx*.4,nk[1]-46]],62,SKD,null);
  // tee
  const tee=k=>{const p=(u,v)=>T(u,v);k.moveTo(...p(-52,-272));k.quadraticCurveTo(...p(-104,-268),...p(-122,-226));k.quadraticCurveTo(...p(-100,-120),...p(-110,-14));k.quadraticCurveTo(...p(0,8),...p(110,-14));k.quadraticCurveTo(...p(102,-120),...p(122,-226));k.quadraticCurveTo(...p(104,-268),...p(52,-272));k.quadraticCurveTo(...p(0,-226),...p(-52,-272));k.closePath()};
  shape(tee,TEE,7);
  clipTo(tee,()=>{c.fillStyle=TEED;c.beginPath();c.moveTo(...T(60,-290));c.quadraticCurveTo(...T(40,-120),...T(74,40));c.lineTo(...T(200,40));c.lineTo(...T(200,-290));c.fill();
    c.globalAlpha=.35;for(let i=0;i<46;i++){const p=T(-115+rnd(i)*230,-260+rnd(i+90)*260);shape(k=>{k.moveTo(...p);k.lineTo(p[0]+9,p[1])},null,2.5,'#a2968c')}c.globalAlpha=1;
    // cover sleeve seams
  });
  for(const d of [-1,1]){const p=T(d*96,-206),q=T(d*103,-150);shape(k=>{k.moveTo(...p);k.lineTo(...q)},null,5)}
  shape(k=>{k.moveTo(...T(-60,-30));k.quadraticCurveTo(...T(-20,-50),...T(10,-90))},null,4,'#a2968c');
  {const p=T(58,-150);at(p[0],p[1],.05,1,()=>{shape(poly([[-20,-6],[4,-22],[22,-10],[12,16],[-14,18]]),'#7d8b3c',4);shape(k=>{k.moveTo(-14,2);k.quadraticCurveTo(0,-10,16,-1)},null,3,'#efe6b0')})}
  // pendant
  {const p=T(0,-128),q=o.swing||0;shape(k=>{k.moveTo(...T(-40,-262));k.quadraticCurveTo(...T(-30,-190),p[0]+q,p[1]-20);k.quadraticCurveTo(...T(30,-190),...T(40,-262))},null,5,'#6d5c50');
   shape(k=>{k.moveTo(p[0]+q,p[1]-24);k.quadraticCurveTo(p[0]+q+26,p[1]+6,p[0]+q,p[1]+20);k.quadraticCurveTo(p[0]+q-26,p[1]+6,p[0]+q,p[1]-24)},'#a9a3a0',5);shape(ell(p[0]+q,p[1]+2,6,7),'#6d655f',0)}
  // head
  const h=T(0,-262);at(h[0]+P.hx,h[1]-30,P.head,1,()=>head(P,o));
})}
function head(P,o){ // origin = chin base
  const pf=P.puff;
  // hair back + ears
  shape(ell(0,-120,121,88),'#1f1a22',6);
  for(const d of [-1,1]){shape(ell(d*117,-92,21,29),'#d98468',6);shape(ell(d*122,-58,7,8),null,4,'#d9d9e0')}
  const hd=k=>{k.moveTo(0,16);k.bezierCurveTo(-70-pf*30,16,-116-pf*26,-40,-114,-110);k.bezierCurveTo(-112,-200,-60,-232,0,-232);k.bezierCurveTo(60,-232,112,-200,114,-110);k.bezierCurveTo(116+pf*26,-40,70+pf*30,16,0,16);k.closePath()};
  shape(hd,SK,7);
  clipTo(hd,()=>{c.fillStyle='rgba(150,80,60,.30)';c.beginPath();c.moveTo(70,-240);c.quadraticCurveTo(58,-80,20,30);c.lineTo(180,30);c.lineTo(180,-240);c.fill()});
  shape(hd,null,7);
  // goatee
  c.lineCap='round';for(let i=0;i<30;i++){const a=(rnd(i)-.5)*66,b=-13+rnd(i+50)*18;shape(k=>{k.moveTo(a,b-7);k.lineTo(a*.95,b+6)},null,4,'#4a2f2a')}
  for(const d of [-1,1])for(let i=0;i<6;i++)shape(k=>{k.moveTo(d*(9+i*6),-61+i*1.3);k.lineTo(d*(12+i*6),-55+i*1.6)},null,3.5,'#4a2f2a');
  // mouth
  const m=P.mouth;
  if(m==='pout'||m==='blow'){const q=m==='blow'?1:0;shape(k=>{k.moveTo(-21,-37);k.quadraticCurveTo(-13,-52,0,-45);k.quadraticCurveTo(13,-52,21,-37);k.quadraticCurveTo(13,-22,0,-22);k.quadraticCurveTo(-13,-22,-21,-37)},'#cf6a66',5);shape(ell(0,-37,q?8:9,q?8:1.5),INK,q?0:3)}
  else if(m==='oh')shape(ell(0,-36,17,22),'#7a2233',6);
  else if(m==='laugh'){const g=k=>{k.moveTo(-46,-50);k.quadraticCurveTo(0,-38,46,-50);k.quadraticCurveTo(38,-4,0,-3);k.quadraticCurveTo(-38,-4,-46,-50)};shape(g,'#7a2233',6);clipTo(g,()=>{shape(rr(-50,-56,100,20,4),'#fff',0);shape(ell(0,2,24,15),'#e2606c',0)});shape(g,null,6)}
  else shape(k=>{k.moveTo(-34,-44);k.quadraticCurveTo(0,-18,36,-46)},null,6);
  // nose
  shape(k=>{k.moveTo(-15,-72);k.quadraticCurveTo(-20,-62,-6,-62);k.quadraticCurveTo(0,-57,7,-62);k.quadraticCurveTo(20,-62,15,-72)},null,5);
  // eyes (seen when the glasses slide)
  if(P.slide>.05){for(const d of [-1,1]){shape(ell(d*46,-126,25,30),'#fff',6);shape(ell(d*46+(o.look||0)*9,-124,7,8),INK,0);shape(k=>{k.moveTo(d*24,-168-P.brow*8);k.quadraticCurveTo(d*48,-180-P.brow*14,d*74,-166)},null,8)}}
  // glasses
  const gy=-112+P.slide*44;
  for(const d of [-1,1]){shape(k=>{k.moveTo(d*88,gy-4);k.lineTo(d*116,-104)},null,17);shape(k=>{k.moveTo(d*88,gy-4);k.lineTo(d*114,-104)},null,7,'#f5f3f5');
    shape(ell(d*50,gy,48,33,d*.06),'#f7f5f7',6);shape(ell(d*50,gy,34,21,d*.06),'#2a2a3c',5);clipTo(ell(d*50,gy,34,21,d*.06),()=>{c.fillStyle='rgba(130,170,225,.6)';c.beginPath();c.moveTo(d*50-26,gy+24);c.lineTo(d*50-4,gy-24);c.lineTo(d*50+12,gy-24);c.lineTo(d*50-10,gy+24);c.fill()})}
  shape(k=>{k.moveTo(-9,gy-3);k.quadraticCurveTo(0,gy-12,9,gy-3)},null,18);shape(k=>{k.moveTo(-9,gy-3);k.quadraticCurveTo(0,gy-12,9,gy-3)},null,8,'#f7f5f7');
  // cap
  const cap=k=>{k.moveTo(-119,-166);k.bezierCurveTo(-122,-262,-60,-290,0,-290);k.bezierCurveTo(60,-290,122,-262,119,-166);k.quadraticCurveTo(0,-206,-119,-166);k.closePath()};
  shape(cap,'#b39a78',7);clipTo(cap,()=>{c.fillStyle='rgba(80,50,50,.25)';c.beginPath();c.moveTo(40,-300);c.quadraticCurveTo(80,-230,60,-150);c.lineTo(140,-150);c.lineTo(140,-300);c.fill()});
  shape(k=>{k.moveTo(-42,-190);k.quadraticCurveTo(-42,-262,0,-289);k.quadraticCurveTo(42,-262,42,-190)},null,4,'#7d684f');shape(ell(0,-291,11,7),'#b39a78',5);
  shape(k=>{k.moveTo(-124,-160);k.quadraticCurveTo(0,-226,124,-160);k.quadraticCurveTo(112,-138,96,-146);k.quadraticCurveTo(0,-184,-96,-146);k.quadraticCurveTo(-112,-138,-124,-160)},'#9c825f',7);
  if(o.hat)at(0,-284,0,1,()=>partyHat('#ff5d8f','#ffd84a'));
  if(o.sweat){for(const [a,b,q] of [[142,-190,0],[-146,-150,.4]]){const u=(o.sweat+q)%1;at(a,b+u*50,0,1-u*.4,()=>shape(k=>{k.moveTo(0,-24);k.quadraticCurveTo(20,8,0,14);k.quadraticCurveTo(-20,8,0,-24)},'#a7e0ff',5))}}
}
function partyHat(a,b){const f=poly([[-46,0],[0,-120],[46,0]]);shape(f,a,7);clipTo(f,()=>{for(let i=0;i<5;i++)shape(k=>{k.moveTo(-60,-14-i*30);k.lineTo(60,-40-i*30)},null,10,b)});shape(f,null,7);
  shape(k=>{for(let i=0;i<16;i++){const r=i%2?12:25,q=i/16*TAU;k[i?'lineTo':'moveTo'](Math.cos(q)*r,-122+Math.sin(q)*r)}k.closePath()},b,5)}

// origin = tail base on the ground / waterline
function shark(x,y,s,o={}){o={fl:[-215,-250],fr:[215,-250],mouth:1,rot:0,sq:1,look:0,tail:true,...o};at(x,y,o.rot,[s/Math.sqrt(o.sq),s*o.sq],()=>{
  c.lineJoin=c.lineCap='round';const B='#3b86c6',BD='#2867a3';
  if(o.tail){if(!o.swim){c.save();c.globalAlpha=.22;shape(ell(30,2,230,24),'#2b2350',0);c.restore()}
    shape(k=>{k.moveTo(-50,-70);k.quadraticCurveTo(-90,-24,-190,-22);k.quadraticCurveTo(-160,14,-40,6);k.lineTo(40,6);k.quadraticCurveTo(160,14,190,-22);k.quadraticCurveTo(90,-24,50,-70);k.closePath()},BD,7)}
  const fin=(d,p)=>{const r=[d*128,-318];const dx=p[0]-r[0],dy=p[1]-r[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
    shape(k=>{k.moveTo(r[0]+nx*50,r[1]+ny*50);k.quadraticCurveTo(r[0]+dx*.6+nx*52,r[1]+dy*.6+ny*52,p[0],p[1]);k.quadraticCurveTo(r[0]+dx*.6-nx*28,r[1]+dy*.6-ny*28,r[0]-nx*50,r[1]-ny*50);k.bezierCurveTo(r[0]-nx*50-dx/l*50,r[1]-ny*50-dy/l*50,r[0]+nx*50-dx/l*50,r[1]+ny*50-dy/l*50,r[0]+nx*50,r[1]+ny*50);k.closePath()},BD,7)};
  if(!o.finsFront){fin(-1,o.fl);fin(1,o.fr)}
  const bd=k=>{k.moveTo(0,-690);k.bezierCurveTo(80,-680,168,-560,168,-400);k.bezierCurveTo(168,-240,120,-90,62,-20);k.quadraticCurveTo(0,8,-62,-20);k.bezierCurveTo(-120,-90,-168,-240,-168,-400);k.bezierCurveTo(-168,-560,-80,-680,0,-690);k.closePath()};
  shape(bd,B,8);
  clipTo(bd,()=>{c.fillStyle=BD;c.beginPath();c.moveTo(60,-700);c.quadraticCurveTo(150,-350,40,10);c.lineTo(220,10);c.lineTo(220,-700);c.fill();
    for(let i=0;i<8;i++)for(const d of [-1,1])shape(k=>{k.moveTo(d*180,-300+i*32);k.lineTo(d*(128-i*5),-312+i*32)},null,8,'#eaf4fb');
    const by=k=>{k.moveTo(-118,-420);k.bezierCurveTo(-60,-490,60,-490,118,-420);k.bezierCurveTo(128,-260,80,-90,30,0);k.lineTo(-30,0);k.bezierCurveTo(-80,-90,-128,-260,-118,-420);k.closePath()};shape(by,'#f1f2f4',5);
    clipTo(by,()=>{c.fillStyle='rgba(110,120,170,.25)';c.beginPath();c.moveTo(60,-500);c.quadraticCurveTo(90,-220,10,10);c.lineTo(200,0);c.lineTo(200,-500);c.fill()})});
  shape(bd,null,8);
  const H=lerp(20,96,o.mouth),g=k=>{k.moveTo(-104,-418);k.quadraticCurveTo(0,-446,104,-418);k.quadraticCurveTo(78,-418+H*1.5,0,-418+H*1.5);k.quadraticCurveTo(-78,-418+H*1.5,-104,-418);k.closePath()};
  if(o.sad){shape(k=>{k.moveTo(-62,-352);k.quadraticCurveTo(0,-412,62,-352)},null,10);for(const d of [-1,1])shape(poly([[d*34-11,-377],[d*34+11,-371],[d*34,-352]]),'#fff',4)}else{shape(g,'#c9253a',7);clipTo(g,()=>{shape(ell(0,-410+H*1.45,52,34),'#f07a86',0);for(let i=0;i<8;i++){const q=-98+i*28,r=-432+Math.abs(i-3.5)*3;shape(poly([[q-14,r-16],[q+14,r-16],[q,r+25]]),'#fff',4)}for(let i=0;i<5;i++){const q=-50+i*25,r=-418+H*1.5+4;shape(poly([[q-12,r],[q+12,r],[q,r-22+Math.abs(i-2)*-3]]),'#fff',4)}});shape(g,null,7)}
  for(const d of [-1,1]){if(o.sad)shape(k=>{k.moveTo(d*38,-572);k.lineTo(d*98,-548)},null,10);if(o.happy)shape(k=>{k.moveTo(d*70-26,-500);k.quadraticCurveTo(d*70,-538,d*70+26,-500)},null,9);else{shape(ell(d*70,-512,29,33),'#fff',7);shape(ell(d*70+o.look*10,-508+(o.lookY||0)*14,10,12),INK,0)}
    shape(k=>{k.moveTo(d*12,-610);k.lineTo(d*18,-602)},null,7)}
  for(let i=0;i<3;i++)for(const d of [-1,1])shape(k=>{k.moveTo(d*(142-i*16),-372);k.quadraticCurveTo(d*(130-i*16),-345,d*(138-i*16),-318)},null,5);
  if(o.hat)at(8,-676,.12,1.05,()=>partyHat('#ffcf3f','#ff5d8f'));
  if(o.cake!=null)cake(0,-196,1,o.time,o.cake);
  if(o.finsFront){fin(-1,o.fl);fin(1,o.fr)}
})}
// lit 1..0; origin = plate centre
function cake(x,y,s,t,lit){at(x,y,0,s,()=>{
  shape(ell(0,8,160,24),'#dfe3ee',7);
  const l1=k=>{k.moveTo(-128,-86);k.lineTo(-128,0);k.quadraticCurveTo(0,30,128,0);k.lineTo(128,-86);k.quadraticCurveTo(0,-60,-128,-86)};
  shape(l1,'#ff9dbd',7);clipTo(l1,()=>{shape(rr(-140,-40,280,20,0),'#fff3dc',0);c.fillStyle='rgba(120,40,110,.2)';c.fillRect(60,-100,80,140)});shape(l1,null,7);
  const top=k=>{k.moveTo(-134,-92);k.quadraticCurveTo(0,-128,134,-92);k.lineTo(132,-62);for(let i=0;i<7;i++){const a=132-i*38;k.quadraticCurveTo(a-6,-24-(i%2)*12,a-19,-44);k.quadraticCurveTo(a-28,-58,a-36,-50)}k.closePath()};
  shape(top,'#fffaf0',7);
  for(let i=0;i<14;i++){const a=-110+i*17,b=-84+rnd(i)*18;shape(k=>{k.moveTo(a,b);k.lineTo(a+(rnd(i+9)-.5)*14,b+8)},null,6,['#36b6e8','#ff5d8f','#ffc53a','#63c76a'][i%4])}
  for(let i=0;i<5;i++){const a=-84+i*42,b=-104+Math.abs(i-2)*5;shape(rr(a-8,b-52,16,56,4),['#5ec4f0','#ffd84a','#ff6d9c','#8ddb7a','#b48cf2'][i],5);
    shape(k=>{k.moveTo(a,b-52);k.lineTo(a,b-62)},null,4);
    if(lit>0){const w=Math.sin(t*23+i*2)*4+(1-lit)*-26,f=.75+.25*lit;c.save();c.globalAlpha=.35*lit;const g=c.createRadialGradient(a,b-82,4,a,b-82,60);g.addColorStop(0,'#ffe37a');g.addColorStop(1,'rgba(255,200,80,0)');c.fillStyle=g;c.fillRect(a-60,b-142,120,120);c.restore();
      const fl=(z,col,lw)=>shape(k=>{k.moveTo(a+w*z,b-60-50*z*f);k.quadraticCurveTo(a+17*z,b-70,a,b-58);k.quadraticCurveTo(a-17*z,b-70,a+w*z,b-60-50*z*f)},col,lw);fl(1,'#ff9b2f',4);fl(.55,'#fff0a0',0)}}
})}
