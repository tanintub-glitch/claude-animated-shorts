// Shared backgrounds, camera and lettering.
const DAY={s0:'#2f7fdc',s1:'#a9dcf7',w0:'#3fa9cf',w1:'#0f5f86',g:'#ffffff',isl:'#3f7a4d',isl2:'#2c5a48',sun:'#fffbe0',cloud:'#ffffff',tint:null};
const GOLD={s0:'#6a5bb0',s1:'#ffc27a',w0:'#e79a78',w1:'#4a4a8e',g:'#ffeeb0',isl:'#5b4f7c',isl2:'#463c68',sun:'#fff0b8',cloud:'#ffd9c0',tint:'rgba(255,140,80,.16)'};
const DUSK={s0:'#1a1650',s1:'#a4508f',w0:'#74438f',w1:'#1b1a52',g:'#ffc9e0',isl:'#33285f',isl2:'#281f4e',sun:null,cloud:'#8a5aa8',tint:'rgba(70,40,150,.20)'};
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

const FC=['#ffd84a','#ff6d9c','#6fe0ff','#9df07a','#ff9b4a'];
function hexmix(a,b,u){const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),p=h(a),q=h(b);return '#'+p.map((v,i)=>Math.round(lerp(v,q[i],u)).toString(16).padStart(2,'0')).join('')}
function word(w,y,size,t0,t,cols,BT=.44){c.save();c.font=size+'px Luckiest';c.textAlign='center';c.textBaseline='middle';const W=[...w].map(x=>c.measureText(x).width+size*.02),S=W.reduce((a,b)=>a+b);let x=540-S/2;[...w].forEach((ch,i)=>{const a=t-t0-i*.05;if(a>0){const s=Math.max(.01,back(a/.32)),by=Math.sin((t-i*.09)/BT*Math.PI)*9;at(x+W[i]/2,y+by+(1-s)*70,Math.sin(i*2.3)*.05,s,()=>{c.lineJoin='round';c.lineWidth=size*.2;c.strokeStyle=INK;c.strokeText(ch,0,size*.045);c.strokeText(ch,0,0);c.fillStyle=cols[i%cols.length];c.fillText(ch,0,0)})}x+=W[i]});c.restore()}
