const DAY={s0:'#2f7fdc',s1:'#a9dcf7',w0:'#3fa9cf',w1:'#0f5f86',g:'#ffffff',isl:'#3f7a4d',isl2:'#2c5a48',sun:'#fffbe0',cloud:'#ffffff',tint:null};
const GOLD={s0:'#6a5bb0',s1:'#ffc27a',w0:'#e79a78',w1:'#4a4a8e',g:'#ffeeb0',isl:'#5b4f7c',isl2:'#463c68',sun:'#fff0b8',cloud:'#ffd9c0',tint:'rgba(255,140,80,.16)'};
const DUSK={s0:'#1a1650',s1:'#a4508f',w0:'#74438f',w1:'#1b1a52',g:'#ffc9e0',isl:'#33285f',isl2:'#281f4e',sun:null,cloud:'#8a5aa8',tint:'rgba(70,40,150,.20)'};
let photo;
const lg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
function cam(C,p,fn){c.save();c.translate(540,960);c.rotate((C.roll||0)*(p>0?1:.6));const z=1+(C.z-1)*p;c.scale(z,z);c.translate(-540-(C.x-540)*p,-960-(C.y-960)*p);fn();c.restore()}
function star4(x,y,r,col='#fff',lw=0){shape(k=>{for(let i=0;i<8;i++){const q=i/8*TAU-TAU/4,R=i%2?r*.22:r;k[i?'lineTo':'moveTo'](x+Math.cos(q)*R,y+Math.sin(q)*R)}k.closePath()},col,lw)}
function cloud(x,y,s,col){at(x,y,0,s,()=>{const f=k=>{k.moveTo(-130,30);k.bezierCurveTo(-190,30,-180,-40,-120,-34);k.bezierCurveTo(-110,-90,-30,-100,-10,-60);k.bezierCurveTo(30,-110,110,-80,104,-30);k.bezierCurveTo(170,-40,180,30,120,30);k.closePath()};c.globalAlpha=.92;shape(f,col,0);clipTo(f,()=>{c.fillStyle='rgba(110,130,200,.22)';c.fillRect(-200,2,400,60)});c.globalAlpha=1})}
function sky(P,t,H=900,sx=250,sy=560){
  c.fillStyle=lg(-300,H,P.s0,P.s1);c.fillRect(-900,-900,2900,H+900);
  if(P.sun){const g=c.createRadialGradient(sx,sy,30,sx,sy,620);g.addColorStop(0,'rgba(255,246,200,.85)');g.addColorStop(.25,'rgba(255,240,190,.35)');g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.fillRect(-900,-900,2900,H+900);
    c.save();c.translate(sx,sy);c.rotate(t*.12);c.globalAlpha=.16;for(let i=0;i<12;i++){c.rotate(TAU/12);shape(poly([[80,-12],[520,-62],[520,62],[80,12]]),'#fff',0)}c.restore();shape(ell(sx,sy,78,78),P.sun,0)}
  else for(let i=0;i<70;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(t*2+i));star4(rnd(i)*1300-110,rnd(i+200)*700,5+rnd(i+7)*7)}c.globalAlpha=1;
  cloud(760-t*7,300,1.1,P.cloud);cloud(330-t*5,190,.7,P.cloud);cloud(1050-t*9,650,.8,P.cloud);cloud(60-t*5,740,.55,P.cloud)}
function island(P,x,y,s){at(x,y,0,s,()=>{const f=k=>{k.moveTo(-420,10);k.lineTo(-420,-120);k.bezierCurveTo(-300,-190,-190,-170,-110,-140);k.bezierCurveTo(20,-130,110,-70,190,10);k.closePath()};shape(f,P.isl,6);
  clipTo(f,()=>{for(let i=0;i<50;i++){const a=-420+rnd(i)*600,b=-150+rnd(i+70)*160;shape(k=>{k.arc(a,b,18+rnd(i+3)*14,Math.PI*1.05,Math.PI*1.95)},null,5,P.isl2)}c.fillStyle='#ead9a6';c.fillRect(-420,-6,620,14)});shape(f,null,6)})}
function sea(P,t,H=900,sx=250,sp=1){
  c.fillStyle=lg(H,H+900,P.w0,P.w1);c.fillRect(-900,H,2900,2200);c.fillStyle='rgba(255,255,255,.45)';c.fillRect(-900,H,2900,4);
  c.lineCap='round';
  for(let r=0;r<24;r++){const d=(r+1)/24,y=H+8+d*d*1050,n=Math.round(17-d*9),w=18+d*95;for(let i=0;i<n;i++){let x=(rnd(r*31+i)*2400+t*sp*(30+d*210)*(r%2?1:.8))%2400-660;const b=Math.sin(t*2.4+r+i*1.7)*5*d;c.globalAlpha=.22+.25*rnd(i+r*7);shape(k=>{k.moveTo(x-w,y+b);k.quadraticCurveTo(x-w*.4,y+b-13*d-3,x,y+b);k.quadraticCurveTo(x+w*.4,y+b+10*d+2,x+w,y+b)},null,2.5+d*5,i%3?P.w1:'#dff6ff')}}
  c.globalAlpha=1;
  for(let i=0;i<120;i++){const d=rnd(i+400),y=H+8+d*d*620,x=sx+(rnd(i)-.5)*(170+d*620),a=Math.sin(t*(4+rnd(i+1)*5)+i*3);if(a>.1){c.globalAlpha=a;shape(ell(x,y,7+d*19,2+d*4),P.g,0)}}c.globalAlpha=1}
function gull(x,y,s,t){const f=Math.sin(t*7)*16;at(x,y,0,s,()=>{shape(k=>{k.moveTo(-60,-f);k.quadraticCurveTo(-26,-30-f*.3,0,0);k.quadraticCurveTo(26,-30-f*.3,60,-f);k.quadraticCurveTo(24,-10,0,16);k.quadraticCurveTo(-24,-10,-60,-f)},'#fff',5)})}

const POLE=900;
function steel(x,y0,y1,w){const g=c.createLinearGradient(x-w/2,0,x+w/2,0);[['0','#74808f'],['.2','#f4f8fb'],['.42','#8796a6'],['.6','#dfe7ee'],['.78','#4f5b6c'],['1','#aab5c0']].forEach(a=>g.addColorStop(+a[0],a[1]));shape(rr(x-w/2,y0,w,y1-y0,w/3),g,w>30?7:5)}
function deck(P,t){
  // rail
  for(const y of [1190,1330])shape(k=>{k.moveTo(-400,y+40);k.quadraticCurveTo(300,y+12,690,y);k.lineTo(1500,y-6)},null,9),shape(k=>{k.moveTo(-400,y+40);k.quadraticCurveTo(300,y+12,690,y);k.lineTo(1500,y-6)},null,4,'#e8edf2');
  for(const x of [-60,300,690,1060,1360])steel(x,1165,1520,22);
  // grill on the rail
  at(1085,1130,0,1,()=>{shape(rr(-105,-20,210,60,8),'#8d99a8',7);shape(k=>{k.moveTo(-105,-20);k.quadraticCurveTo(-100,-96,0,-98);k.quadraticCurveTo(100,-96,105,-20);k.closePath()},'#d5dde4',7);shape(ell(-48,10,14,14),'#f3f5f7',5);shape(ell(10,10,14,14),'#f3f5f7',5)});
  // dinghy
  shape(k=>{k.moveTo(-420,1330);k.bezierCurveTo(-120,1290,110,1330,130,1440);k.bezierCurveTo(140,1540,-60,1600,-420,1620);k.closePath()},'#f07a2c',7);shape(k=>{k.moveTo(-420,1520);k.bezierCurveTo(-100,1520,90,1500,130,1440);k.bezierCurveTo(140,1540,-60,1600,-420,1620);k.closePath()},'#e9e6e4',6);shape(k=>{k.moveTo(-420,1400);k.quadraticCurveTo(-80,1370,70,1400)},null,5,'#b9501a');
  // deck
  shape(poly([[-500,1520],[1600,1500],[1600,2500],[-500,2500]]),lg(1500,2000,'#f7f4ef','#d5d2de'),7);
  c.globalAlpha=.5;for(let i=0;i<9;i++){const a=-700+i*300;shape(k=>{k.moveTo(540+(a-0)*.55-0,1516);k.lineTo(540+(a)*1.5,2500)},null,4,'#aaa5b8')}c.globalAlpha=1;
  shape(k=>{k.moveTo(-500,1562);k.lineTo(1600,1542)},null,5,'#b9b3c4');
  // cleat + gas bottle
  at(210,1640,-.1,1,()=>{shape(rr(-34,-22,14,24,3),'#aab3bf',5);shape(rr(20,-22,14,24,3),'#aab3bf',5);shape(rr(-80,-38,160,20,10),'#e6ebf0',6)});
  at(1020,1600,0,1,()=>{shape(rr(-24,-150,48,40,8),'#1f7a63',6);shape(rr(-62,-118,124,130,30),'#2e9c80',7);shape(k=>{k.moveTo(-60,-60);k.lineTo(60,-60)},null,5,'#1f7a63')});
}
function canopy(){
  steel(POLE,-300,1690,58);shape(ell(POLE,1692,78,20),'#c5ced6',7);
  shape(k=>{k.roundRect(POLE-78,850,34,250,17)},null,0);shape(k=>{k.moveTo(POLE-26,870);k.quadraticCurveTo(POLE-78,870,POLE-78,910);k.lineTo(POLE-78,1060);k.quadraticCurveTo(POLE-78,1100,POLE-26,1100)},null,28);shape(k=>{k.moveTo(POLE-26,870);k.quadraticCurveTo(POLE-78,870,POLE-78,910);k.lineTo(POLE-78,1060);k.quadraticCurveTo(POLE-78,1100,POLE-26,1100)},null,14,'#dfe7ee');
  shape(k=>{k.moveTo(430,-400);k.lineTo(760,250);k.quadraticCurveTo(790,305,860,300);k.lineTo(1700,250);k.lineTo(1700,-400);k.closePath()},'#efe9dc',8);shape(k=>{k.moveTo(500,-400);k.lineTo(800,205);k.quadraticCurveTo(820,250,880,246);k.lineTo(1700,200)},null,5,'#a79f98');for(const a of [860,1000])shape(ell(a,272,7,7),'#6c6570',0)}

const beat=(t,b)=>Math.abs(Math.sin(t/b*Math.PI));
function tint(P){if(P.tint){c.fillStyle=P.tint;c.fillRect(0,0,1080,1920)}const g=c.createRadialGradient(540,900,700,540,960,1300);g.addColorStop(0,'rgba(20,10,50,0)');g.addColorStop(1,'rgba(20,10,50,.34)');c.fillStyle=g;c.fillRect(0,0,1080,1920)}
function deckShot(P,t,C,front,mid){const bob=Math.sin(t*1.7)*12;
  cam(C,.12,()=>sky(P,t));cam(C,.3,()=>{island(P,130,903+0,.95)});cam(C,.3,()=>sea(P,t));
  if(mid)cam(C,.75,mid);const D={...C,y:C.y-bob,roll:(C.roll||0)+Math.sin(t*1.25)*.008};
  cam(D,1,()=>{deck(P,t);canopy();front()});tint(P)}

// ---- poses
const THE={hip:[-10,-286],lean:14,fl:[-150,0],fr:[140,0],hl:[-262,-345],hr:[272,-705],al:2.75,ar:.1,el:1,er:1,head:-.07,hx:-4,mouth:'pout'};
const FLEX={hip:[0,-290],lean:-10,fl:[-120,0],fr:[120,0],hl:[-170,-690],hr:[170,-690],al:-1.0,ar:-2.1,el:-1,er:1,head:.08,hx:0,mouth:'smile'};
const DISCO={hip:[30,-276],lean:-26,fl:[-150,0],fr:[120,0],hl:[-200,-300],hr:[190,-760],al:2.0,ar:-1.1,el:1,er:1,head:-.12,hx:-10,mouth:'laugh'};
const SWIM={hip:[-20,-280],lean:20,fl:[-120,0],fr:[150,0],hl:[-250,-560],hr:[250,-430],al:-2.6,ar:.5,el:-1,er:-1,head:.1,hx:8,mouth:'smile'};
const FREEZE={...THE,hr:[262,-600],hl:[-180,-420],al:-2.2,mouth:'oh',head:0,lean:0};
function seq(t,keys){let p={...STAND,...keys[0][1]};for(let i=1;i<keys.length;i++){const u=back((t-keys[i][0])/.3);if(t>keys[i][0])p=mixPose(p,{...STAND,...keys[i][1]},u)}return p}

function s1(t){const C={x:lerp(500,590,t/4),y:960,z:1+.16*ss(t/4),roll:lerp(.03,-.01,t/4)},P=DAY;
  cam(C,.15,()=>sky(P,t));cam(C,.3,()=>island(P,150,903,1.05));cam(C,.4,()=>sea(P,t,900,250,1.6));
  gull(lerp(1150,300,t/4.4),560,1,t);gull(lerp(1300,520,t/4.4),470,.7,t+.4);
  const b=Math.sin(t*2.1)*14;cam(C,1,()=>at(lerp(400,620,ss(t/4)*.6+t/4*.4),1290+b,Math.sin(t*2.1+.8)*.022,.88,()=>{
    // mast, sails
    steel(20,-1010,-150,18);
    const sl=Math.sin(t*2)*10;shape(k=>{k.moveTo(2,-985);k.quadraticCurveTo(-190+sl,-560,-300,-250);k.lineTo(2,-250);k.closePath()},'#fffaf0',7);
    for(let i=0;i<4;i++)shape(k=>{const y=-810+i*140,w=62+i*62;k.moveTo(2,y);k.quadraticCurveTo(-w*.5,y+12,-w-14,y+8)},null,4,'#c9bfb4');
    shape(k=>{k.moveTo(40,-930);k.quadraticCurveTo(170+sl,-560,400,-170);k.quadraticCurveTo(200,-230,40,-240);k.closePath()},'#ff8c3b',7);shape(k=>{k.moveTo(40,-600);k.quadraticCurveTo(120+sl,-560,215,-430)},null,16,'#ffe0b0');
    // cabin
    shape(k=>{k.moveTo(-90,-130);k.lineTo(-60,-215);k.quadraticCurveTo(80,-235,190,-130);k.closePath()},'#f5f2ec',7);shape(k=>{k.moveTo(-40,-152);k.lineTo(-28,-194);k.quadraticCurveTo(70,-206,134,-152);k.closePath()},'#2d4a68',6);
    // crew
    dude(-230,-122,.26,seq(t,[[0,THE],[1,FLEX],[2,THE],[3,DISCO]]));
    for(const x of [-370,-310,-150])steel(x,-215,-125,9);shape(k=>{k.moveTo(-372,-208);k.lineTo(-150,-208)},null,6);
    // hull
    const h=k=>{k.moveTo(-410,-130);k.lineTo(440,-140);k.quadraticCurveTo(410,-20,330,20);k.lineTo(-360,20);k.quadraticCurveTo(-400,-40,-410,-130);k.closePath()};shape(h,lg(-130,30,'#ffffff','#bcc6da'),8);shape(k=>{k.moveTo(-404,-92);k.lineTo(424,-100)},null,16,'#2f76b5');for(let i=0;i<4;i++)shape(ell(-200+i*130,-52,18,14),'#2d4a68',6);
    // foam
    for(let i=0;i<26;i++){const u=(rnd(i)+t*.9)%1,x=360-u*860,r=16+20*rnd(i+4);shape(ell(x,24+Math.sin(i*3+t*6)*7,r*1.7,r*.8),'#f4fcff',0)}
    shape(k=>{k.moveTo(330,12);k.quadraticCurveTo(410,-50,452,-20);k.quadraticCurveTo(430,20,470,34);k.lineTo(300,40)},'#f4fcff',5)}));tint(P)}

function s2(t){const u=t-4,punch=t>7?back((t-7)/.35):0;
  const C={x:lerp(540,585,punch),y:lerp(1110,1130,punch),z:1.0+.02*u+.17*punch,roll:lerp(.02*Math.sin(Math.floor(u)*2),-.05,punch)};
  const p=seq(t,[[3,SWIM],[4.5,FLEX],[5.25,SWIM],[6,DISCO],[7,THE]]);if(t<7)p.hip=[p.hip[0],p.hip[1]+beat(t,.5)*14];else p.hip=[p.hip[0],p.hip[1]+Math.sin(t*12.5)*3];
  deckShot(DAY,t,C,()=>{dude(565,1770,1.13,p,{swing:Math.sin(t*6)*5});
    if(t>7.35){const q=prog(t,7.35,8.1),r=Math.sin(q*Math.PI);at(650,880,q*1.2,1,()=>star4(0,0,120*r,'#fff',0))}});
  if(t>7&&t<7.5){c.globalAlpha=1-prog(t,7,7.5);c.save();c.translate(560,900);for(let i=0;i<22;i++){c.rotate(TAU/22);shape(poly([[560,-7],[1300,-34],[1300,34],[560,7]]),'#fff',0)}c.restore();c.globalAlpha=1}}

function finShape(){shape(k=>{k.moveTo(-105,30);k.quadraticCurveTo(-40,-60,50,-215);k.quadraticCurveTo(44,-90,100,30);k.closePath()},'#3b86c6',8);clipTo(k=>{k.moveTo(-105,30);k.quadraticCurveTo(-40,-60,50,-215);k.quadraticCurveTo(44,-90,100,30);k.closePath()},()=>{shape(k=>{k.moveTo(60,-230);k.quadraticCurveTo(10,-90,40,40);k.lineTo(120,40);k.lineTo(120,-230)},'#2867a3',0)});for(let i=0;i<2;i++)shape(k=>{k.moveTo(-35+i*24,-40-i*46);k.lineTo(4+i*18,-52-i*46)},null,8,'#eaf4fb')}
function s3(t){const u=prog(t,9,11.2),C={x:540,y:1010-30*u,z:1.02+.1*u,roll:.05*Math.sin(t*1.3)},P=DAY;
  cam(C,.12,()=>sky(P,t,760));cam(C,.3,()=>island(P,60,763,.8));cam(C,.4,()=>sea(P,t,760,250,.6));
  // boat far away
  cam(C,.5,()=>at(780,800+Math.sin(t*2)*4,.01,.34,()=>{steel(20,-900,-120,18);shape(poly([[2,-880],[-280,-220],[2,-220]]),'#fffaf0',9);shape(poly([[40,-840],[380,-160],[40,-210]]),'#ff8c3b',9);dude(-230,-122,.42,{...THE});shape(k=>{k.moveTo(-410,-130);k.lineTo(440,-140);k.quadraticCurveTo(410,-20,330,20);k.lineTo(-360,20);k.closePath()},'#fff',11);shape(k=>{k.moveTo(-395,-90);k.lineTo(420,-98)},null,18,'#2f76b5')}));
  const e=ss(u),s=lerp(.42,2.0,e),x=540+Math.cos(u*7.5)*300*(1-e*.55),y=lerp(960,1560,e),d=-Math.sin(u*7.5);
  cam(C,1,()=>{at(x,y,0,[s*(d>0?1:-1)*Math.max(.8,Math.abs(d)),s],()=>finShape());
    at(x,y,0,s,()=>{for(let i=0;i<13;i++)shape(ell(-130+i*21,28+Math.sin(i*2+t*11)*8,24,15),'#f4fcff',0);for(let i=0;i<3;i++){c.globalAlpha=.8-i*.25;shape(k=>k.ellipse(0,40+i*8,170+i*75+Math.sin(t*5)*10,30+i*15,0,.1,Math.PI-.1),null,7,'#e8faff')}c.globalAlpha=1})});
  c.fillStyle=`rgba(20,20,80,${.30*u})`;c.fillRect(0,0,1080,1920);tint(P)}

function s4(t){const u=t-11.2,sl=back((t-11.55)/.25)*(t>11.55?1:0),sh=t>12.4?Math.sin(t*70)*5:0;
  const p={...THE,...mixPose({...STAND,...THE},{...STAND,...FREEZE},back((t-11.55)/.25)*(t>11.55?1:0)),slide:sl,brow:sl};if(t<11.55)p.mouth='pout';
  deckShot(DAY,t,{x:560+sh,y:1000,z:1.6+.09*u,roll:.03},()=>dude(565,1770,1.13,p,{sweat:t>11.8?(t*1.3)%1+.01:0,look:t>11.9?-1:0}))}

function splash(x,y,q,n,sc){if(q<=0||q>=1)return;for(let i=0;i<n;i++){const a=-Math.PI/2+(rnd(i+5)-.5)*2.1,v=(500+rnd(i+31)*900)*sc,T=q*1.5,px=x+Math.cos(a)*v*T,py=y+Math.sin(a)*v*T*1.25+900*sc*T*T,r=(12+rnd(i+77)*30)*sc*(1-q*.6);shape(ell(px,py,r*.8,r,a),i%3?'#f2fcff':'#a5e0f4',4,'#4fa9cf')}}
function s5(t){ // burst: 12.9-15.0 wide, 15.0-16.6 shark close-up
  if(t<15){const u=t-12.9,q=prog(t,13.1,14.9);const kick=(t>13.1&&t<13.4)?(Math.floor(t*30)%2?16:-16)*(1-prog(t,13.1,13.4)):0;
    const y=1560-Math.sin(Math.min(1,q*1.12)*Math.PI*.60)*430; const p={...STAND,...FREEZE,slide:1,brow:1.4,mouth:'oh',hip:[30,-290],lean:34,hl:[-150,-650],al:-1.8};
    deckShot(DAY,t,{x:500+kick,y:1040+kick,z:.98+.05*u,roll:-.03},()=>{dude(690,1770,.98,p,{sweat:(t*1.4)%1+.01,look:-1});},()=>{
      if(t>13.1){shark(235,y,.92,{rot:lerp(-.2,.06,ss(q)),sq:lerp(1.18,1,ss(prog(t,13.1,13.7))),mouth:1,hat:true,cake:1,time:t,tail:false,finsFront:true,fl:[-132,-160],fr:[132,-160]});}
      if(t>13.1){const h=1500-Math.max(60,(1500-y)*1.0+70)*(1-prog(t,14.5,15)*.4);shape(m=>{m.moveTo(20,1520);m.quadraticCurveTo(150,1440,165,h);for(let i=0;i<5;i++)m.quadraticCurveTo(179+i*28,h-34-(i%2)*22-Math.sin(t*16+i)*10,193+i*28,h+(i%2)*14);m.quadraticCurveTo(320,1440,450,1520);m.closePath()},'#d8f4fd',5,'#4fa9cf');for(let i=0;i<4;i++)shape(m=>{m.moveTo(190+i*30,1500);m.lineTo(196+i*26,h+50+i%2*30)},null,6,'#8fd0ea')}
      for(let i=0;i<15;i++)if(t>13)shape(ell(-20+i*37,1470+Math.sin(i*2+t*9)*10,42,30),'#f4fcff',0);
      splash(235,1420,prog(t,13.1,14.4),46,.95)});return}
  const u=t-15;const P=DAY,C={x:540,y:960,z:1.03+.05*u,roll:-.04+.02*u};
  cam(C,.12,()=>sky(P,t));cam(C,.3,()=>island(P,130,903,1));cam(C,.4,()=>sea(P,t));
  cam(C,1,()=>{const by=Math.sin(t*6)*10,pop=back(u/.35);
    c.save();c.translate(540,1060);c.rotate(t*.3);c.globalAlpha=.35;for(let i=0;i<14;i++){c.rotate(TAU/14);shape(poly([[200,-20],[1300,-110],[1300,110],[200,20]]),'#fff6c0',0)}c.restore();
    shark(540,1960+by+(1-pop)*300,1.75,{mouth:.9+.1*Math.sin(t*12),hat:true,happy:t>15.75,cake:1,time:t,finsFront:true,fl:[-132,-150],fr:[132,-150]});
    for(let i=0;i<5;i++){const q=(t*.9+i*.2)%1;star4(150+i*195,560+rnd(i)*800,46*Math.sin(q*Math.PI),'#fff')}});tint(P)}

const T0=16.6,BT=.44,BOOM=T0+13*BT; // Happy Birthday starts T0, candle-out on the high note's downbeat
function s6(t){const blow=BOOM-.62,u=t-T0,inh=prog(t,blow-.8,blow-.05),bl=t>blow;const g=ss(prog(t,T0,T0+2.6)),P={};for(const k in DAY){P[k]=(typeof DAY[k]==='string'&&DAY[k][0]=='#'&&GOLD[k])?hexmix(DAY[k],GOLD[k],lerp(.35,1,g)):GOLD[k]}
  const bo=beat(t,BT*1.5)*12,z=ss(prog(t,blow-1.3,blow));
  const base={...STAND,hip:[0,-306+bo],lean:0,hl:[-150,-560],hr:[150,-560],al:-.7,ar:-2.5,el:1,er:-1,mouth:'laugh',head:Math.sin(t/BT*Math.PI/1.5)*.09};
  const lean={...base,hip:[-10,-300],lean:lerp(-16,34,bl?1:0),hl:[-205,-395],hr:[150,-440],al:2.5,ar:.3,head:bl?.16:-.13,hx:bl?26:-12,mouth:bl?'blow':'pout',puff:bl?.35*(1-prog(t,blow,BOOM)):inh};
  const p=mixPose(base,lean,ss(prog(t,blow-1.4,blow-.9)));if(t>blow-1.2)p.mouth=lean.mouth;if(bl)p.lean=lerp(-16,34,back((t-blow)/.18));
  deckShot(P,t,{x:lerp(530,505,z),y:lerp(1130,1110,z),z:1.0+.02*u+.34*z,roll:lerp(-.02,.02,z)},()=>{
    shark(735,1765,.97,{rot:Math.sin(t/BT*Math.PI/1.5)*.03*(1-z),mouth:.75+.25*Math.sin(t*9),hat:true,look:-1,happy:u>1&&u<2.4,tail:true,finsFront:false,fl:[-215,-300],fr:[190,-430+Math.sin(t*9)*24]});
    dude(325,1790,1.0,p,{hat:true,swing:Math.sin(t*5)*5});
    const lit=bl?clamp(1-prog(t,blow+.12,blow+.5)):1;cake(545,1460+bo*.4,.92,t,lit);
    shape(k=>{k.moveTo(620,1500);k.quadraticCurveTo(560,1520,470,1482);k.quadraticCurveTo(560,1470,630,1440)},'#2867a3',7);
    if(bl)for(let i=0;i<12;i++){const q=((t-blow)*2.6+i/12)%1;c.globalAlpha=(1-q)*.85;shape(k=>{const X=405+q*230,Y=1195+(i%4-1.5)*22*(.5+q)+q*75;k.moveTo(X,Y);k.quadraticCurveTo(X+30,Y-10,X+62,Y+8)},null,7,'#fff')}c.globalAlpha=1;
    if(t>blow+.3)for(let i=0;i<5;i++){const q=prog(t,blow+.3+i*.02,BOOM+.5);c.globalAlpha=.7*(1-q);shape(ell(468+i*39+Math.sin(q*6+i)*12,1300-q*120,8+q*24,8+q*24),'#f2ecf6',0)}c.globalAlpha=1})}
function hexmix(a,b,u){const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),p=h(a),q=h(b);return '#'+p.map((v,i)=>Math.round(lerp(v,q[i],u)).toString(16).padStart(2,'0')).join('')}

const FW=[[0,230,430,0],[.35,850,350,1],[.9,540,250,2],[1.5,160,700,3],[1.95,930,720,4],[2.6,330,280,1],[3.05,790,240,0],[3.7,120,480,2],[4.1,960,480,3],[4.8,540,200,4],[5.4,220,320,0],[5.8,880,300,1],[6.4,540,230,3]];
const FC=['#ffd84a','#ff6d9c','#6fe0ff','#9df07a','#ff9b4a'];
function word(w,y,size,t0,t,cols){c.save();c.font=size+'px Luckiest';c.textAlign='center';c.textBaseline='middle';const W=[...w].map(x=>c.measureText(x).width+size*.02),S=W.reduce((a,b)=>a+b);let x=540-S/2;[...w].forEach((ch,i)=>{const a=t-t0-i*.05;if(a>0){const s=Math.max(.01,back(a/.32)),by=Math.sin((t-i*.09)/BT*Math.PI)*9;at(x+W[i]/2,y+by+(1-s)*70,Math.sin(i*2.3)*.05,s,()=>{c.lineJoin='round';c.lineWidth=size*.2;c.strokeStyle=INK;c.strokeText(ch,0,size*.045);c.strokeText(ch,0,0);c.fillStyle=cols[i%cols.length];c.fillText(ch,0,0)})}x+=W[i]});c.restore()}
function s7(t){const u=t-BOOM,P=DUSK,C={x:540,y:960,z:1+.006*u,roll:0};
  cam(C,.2,()=>sky(P,t,1215));
  FW.forEach(([d,x,y,k],n)=>{const a=(u-d)/1.5;if(a<0||a>1)return;const R=300*(1-(1-a)**3);c.globalAlpha=1-a*a;c.lineCap='round';for(let i=0;i<26;i++){const q=i/26*TAU+n,r=R*(i%2?1:.62),X=x+Math.cos(q)*r,Y=y+Math.sin(q)*r+90*a*a;shape(m=>{m.moveTo(x+Math.cos(q)*r*.74,y+Math.sin(q)*r*.74+70*a*a);m.lineTo(X,Y)},null,7,FC[k]);shape(ell(X,Y,8,8),'#fff',0)}c.globalAlpha=1});
  cam(C,.3,()=>island(P,130,1203,.95));cam(C,.4,()=>sea(P,t,1200,540));
  shape(k=>{k.moveTo(-50,1650);k.quadraticCurveTo(540,1600,1130,1650);k.lineTo(1130,2000);k.lineTo(-50,2000);k.closePath()},lg(1620,1920,'#cfc2e2','#8d7fb8'),8);
  // string lights
  for(let i=0;i<13;i++){const q=i/12,x=q*1080,y=30+4*q*(1-q)*75;if(i<12){const q2=(i+1)/12;shape(k=>{k.moveTo(x,y);k.lineTo(q2*1080,30+4*q2*(1-q2)*75)},null,5)}}
  for(let i=0;i<13;i++){const q=i/12,x=q*1080,y=30+4*q*(1-q)*75;c.globalAlpha=(Math.floor(t/BT)+i)%2?.5:.15;shape(ell(x,y+22,38,38),FC[i%5],0);c.globalAlpha=1;shape(ell(x,y+22,15,19),FC[i%5],5)}
  // confetti
  for(let i=0;i<130;i++){const v=230+rnd(i)*260,st=rnd(i+9)*1.2;if(u<st*.4)continue;const y=((u*v+rnd(i+3)*2100)%2150)-120,y2=u<4?y:y,x=rnd(i+40)*1160-40+Math.sin(t*2+i)*34;c.globalAlpha=clamp(u/.5);at(x,y2,t*3*(rnd(i+2)-.5)+i,[1,Math.cos(t*6+i)],()=>shape(rr(-12,-8,24,16,3),FC[i%5],0))}c.globalAlpha=1;
  // the real photo, unretouched
  if(u>.75){const a=u-.75,s=lerp(1.9,1,back(a/.4)),r=lerp(.4,-.035,back(a/.45))+Math.sin(t*1.4)*.008;c.globalAlpha=clamp(a/.1);at(540,965,r,s,()=>{c.save();c.shadowColor='rgba(10,0,40,.5)';c.shadowBlur=40;c.shadowOffsetY=22;shape(rr(-315,-425,630,850,10),'#fffdf7',0);c.restore();shape(rr(-315,-425,630,850,10),null,7);const w=570,h=745;const sw=1230,sh=sw*h/w;c.drawImage(photo,235,2048-sh,sw,sh,-w/2,-398,w,h);shape(rr(-w/2,-398,w,h,3),null,5);
      shape(k=>{k.roundRect(-85,-450,170,52,4)},'rgba(255,216,74,.88)',5)});c.globalAlpha=1}
  word('HAPPY',215,205,BOOM,t,['#ffd84a','#ff7aa6','#6fe0ff','#a5f07f','#ffa45c']);word('BIRTHDAY!',415,178,BOOM+.3,t,['#ff7aa6','#6fe0ff','#ffd84a','#ffa45c','#a5f07f']);
  // dancers
  const n=Math.floor(u/(BT*3)),K=[DISCO,FLEX,SWIM,DISCO,FLEX],ks=[[BOOM-1,FLEX]];for(let i=1;i<5;i++)ks.push([BOOM+i*BT*3,K[i%5]]);ks.push([BOOM+15*BT,THE]);
  const p=seq(t,ks),e=back(u/.4);p.hip=[p.hip[0],p.hip[1]+beat(t,BT)*14];if(t<BOOM+15*BT)p.mouth='laugh';
  const pd=t>BOOM+15*BT;dude(235,1840+(1-e)*600,.62,p,{hat:true,wink:t>28.6&&t<29.4,swing:Math.sin(t*7)*6});
  const sg=Math.sin(t/BT*Math.PI/1.0);shark(835,1835+(1-e)*600-(pd?0:beat(t,BT)*34),.68,pd?{rot:-.1,hat:true,mouth:.8,happy:true,fl:[-270,-250],fr:[215,-560]}:{rot:sg*.11,hat:true,mouth:.7+.3*Math.abs(sg),happy:n%2==1,fl:[-250,-330-sg*130],fr:[250,-330+sg*130]});
  tint({tint:'rgba(70,40,150,.0)'});if(u<.35){c.fillStyle=`rgba(255,250,225,${1-u/.35})`;c.fillRect(0,0,1080,1920)}}

const DUR=30.6;
function draw(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.lineJoin=c.lineCap='round';c.fillStyle='#000';c.fillRect(0,0,1080,1920);
  (t<4?s1:t<9?s2:t<11.2?s3:t<12.9?s4:t<T0?s5:t<BOOM?s6:s7)(t);
  if(t>DUR-.4){c.fillStyle=`rgba(10,5,30,${prog(t,DUR-.4,DUR-.03)})`;c.fillRect(0,0,1080,1920)}}
async function boot(){const f=new FontFace('Luckiest','url(font.woff2)');document.fonts.add(await f.load());photo=new Image();photo.src='private/photo.jpg';await photo.decode();setCtx(document.querySelector('canvas').getContext('2d'));}
