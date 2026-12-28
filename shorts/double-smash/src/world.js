// Montfort school exterior (painted 2D parallax) and the national arena (projected 3D).
function cloud(x,y,s,seed,top='#fff',sh='#b9d2f3'){for(const[c,dy]of[[sh,.13],[top,0]]){g.fillStyle=c;g.beginPath();for(let i=0;i<9;i++){const u=i/8-.5,r=s*(.13+.15*hash(seed+i)*(1-Math.abs(u)*1.2)+.05);g.moveTo(x+u*s*1.7+r,y);g.arc(x+u*s*1.7,y-r*.55+dy*s*.5-(1-4*u*u)*s*.16,r,0,TAU)}g.rect(x-s*.8,y-s*.2+dy*s*.5,s*1.6,s*.2);g.fill()}}
function palm(x,y,h,t,dark){g.save();g.translate(x,y);g.lineCap='round';const tx=Math.sin(t*1.2+x)*8+h*.06;for(const[c,w]of[[INK,h*.05+7],[dark?'#5a3b4a':'#a67c52',h*.05]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-h*.04,-h*.5,tx,-h);g.stroke()}
  g.translate(tx,-h);for(let i=0;i<9;i++){const a=-Math.PI*.98+i/8*Math.PI*.96+Math.sin(t*1.7+i)*.05,L=h*.42;const ex=Math.cos(a)*L,ey=Math.sin(a)*L*.55+h*.13;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(ex*.55,Math.sin(a)*L*.85-h*.05,ex,ey);g.quadraticCurveTo(ex*.45,Math.sin(a)*L*.3+h*.03,0,0);g.strokeStyle=INK;g.lineWidth=5;g.stroke();g.fillStyle=i%2?(dark?'#26514f':'#2f9a4b'):(dark?'#336b5c':'#57bf52');g.fill()}g.restore()}
function tree(x,y,s,c1,c2){for(const[c,d,k]of[[INK,0,1.05],[c2,0,1],[c1,-.12,.82]]){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=s*.36*k;const px=x+Math.cos(a)*s*.42*k+d*s*.6,py=y-s*.55+Math.sin(a)*s*.32*k+d*s;g.moveTo(px+r,py);g.arc(px,py,r,0,TAU)}g.fill()}}
function sky(gold,t){fillAll('#000');g.fillStyle=gold?lg(0,0,0,1300,[0,'#39408f'],[.45,'#c9608d'],[.8,'#ff9d5c'],[1,'#ffe39a']):lg(0,0,0,1250,[0,'#1467cf'],[.55,'#4aa7f0'],[1,'#c6ecff']);g.fillRect(0,0,W,H);
  if(gold){g.fillStyle=rg(760,1010,560,[0,'rgba(255,250,200,1)'],[.13,'rgba(255,240,170,1)'],[.16,'rgba(255,200,110,.6)'],[1,'rgba(255,150,80,0)']);g.fillRect(0,300,W,1300)}}
// doi suthep style mountain ridge
function ridge(y,a,c,seed,sn=0){g.fillStyle=c;g.beginPath();g.moveTo(-50,H);for(let x=-50;x<=W+50;x+=18){const n=Math.sin(x*.0031+seed)*.5+Math.sin(x*.0083+seed*2)*.25+Math.sin(x*.021+seed*3)*.09+Math.sin(x*.06+seed)*.03;g.lineTo(x,y-a*(n+.5))}g.lineTo(W+50,H);g.fill()}
function school(t,gold,ox=0,oy=0,zoom=1,gate=true){ // full establishing painting; ox/oy camera pan
  sky(gold,t);g.save();g.translate(W/2,900);g.scale(zoom,zoom);g.translate(-W/2-ox*.15,-900-oy*.25);
  const ct=gold?'#ffd9b0':'#fff',cs=gold?'#b9688f':'#a9c9f2';cloud(150+t*9,560,300,3,ct,cs);cloud(900+t*6,640,360,8,ct,cs);cloud(600+t*12,330,210,14,ct,cs);cloud(960+t*8,190,170,21,ct,cs);
  ridge(930,230,gold?'#7a5488':'#5c93c7',1.2);
  // golden chedi on the mountain
  g.save();g.translate(300,742);g.fillStyle=gold?'#fff0a0':'#ffd44d';g.beginPath();g.moveTo(-22,34);g.quadraticCurveTo(-9,8,0,-46);g.quadraticCurveTo(9,8,22,34);g.fill();g.restore();
  ridge(1010,170,gold?'#573f70':'#3f8a72',3.9);g.restore();
  g.save();g.translate(W/2,1200);g.scale(zoom,zoom);g.translate(-W/2-ox*.6,-1200-oy*.7);
  const wall=gold?'#ffcf9a':'#fdf6e6',wsh=gold?'#b8708a':'#c5cbe4',roof=gold?'#a8424a':'#d2543c',win=gold?'#ffe28a':'#4f86c4';
  tree(20,1190,240,gold?'#4f6a4d':'#4fb554',gold?'#2f4148':'#2d8049');tree(1070,1200,260,gold?'#4f6a4d':'#4fb554',gold?'#2f4148':'#2d8049');
  const box=(x,y,w,h,c,l=6)=>{g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=l;g.beginPath();g.rect(x,y,w,h);g.fill();g.stroke()};
  // main building: 3 floors of arcades + central pediment
  box(90,850,900,370,wall);g.fillStyle=wsh;g.fillRect(700,853,287,364);g.fillStyle=roof;g.strokeStyle=INK;g.beginPath();g.moveTo(60,852);g.lineTo(120,775);g.lineTo(960,775);g.lineTo(1020,852);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(60,10,20,.3)';g.lineWidth=3;for(let x=130;x<960;x+=26){g.beginPath();g.moveTo(x,780);g.lineTo(540+(x-540)*1.07,848);g.stroke()}
  for(let f=0;f<3;f++){for(let i=0;i<13;i++){if(i>4&&i<8)continue;const x=112+i*67.5,y=872+f*116;g.beginPath();g.moveTo(x,y+90);g.lineTo(x,y+26);g.arc(x+23,y+26,23,Math.PI,0);g.lineTo(x+46,y+90);g.closePath();g.fillStyle=win;g.fill();g.strokeStyle=INK;g.lineWidth=4;g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+7,y+18,9,60)}g.fillStyle=gold?'#e59a80':'#e8d9b8';g.fillRect(93,966+f*116,894,10)}
  box(418,800,244,420,wall);g.fillStyle=wsh;g.fillRect(600,803,59,414);g.fillStyle=roof;g.beginPath();g.moveTo(392,802);g.lineTo(540,690);g.lineTo(688,802);g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=6;g.stroke();
  // simple cross on pediment, clock
  g.strokeStyle=INK;g.lineWidth=20;const cr=()=>{g.beginPath();g.moveTo(540,692);g.lineTo(540,612);g.moveTo(512,640);g.lineTo(568,640);g.stroke()};g.lineCap='butt';cr();g.strokeStyle='#fff';g.lineWidth=10;cr();
  g.beginPath();g.arc(540,850,34,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.beginPath();g.moveTo(540,850);g.lineTo(540,828);g.moveTo(540,850);g.lineTo(555,858);g.stroke();
  for(let i=0;i<3;i++){const x=436+i*74;g.beginPath();g.moveTo(x,1218);g.lineTo(x,950);g.arc(x+30,950,30,Math.PI,0);g.lineTo(x+60,1218);g.closePath();g.fillStyle=gold?'#7a4a70':'#5a6fa8';g.fill();g.lineWidth=5;g.stroke()}
  // thai flag on pole
  g.lineWidth=9;g.beginPath();g.moveTo(860,1220);g.lineTo(860,560);g.stroke();{const cs_=['#e0243a','#fff','#2a2f6e','#fff','#e0243a'],hs=[1,1,2,1,1];let y=0;hs.forEach((h,k)=>{const wv=u=>Math.sin(t*5-u*4)*9*u;g.fillStyle=cs_[k];g.beginPath();for(let i=0;i<=10;i++)g.lineTo(864+i*17,568+y*18+wv(i/10));for(let i=10;i>=0;i--)g.lineTo(864+i*17,568+(y+h)*18+wv(i/10));g.fill();y+=h})}
  palm(170,1240,430,t,gold);palm(930,1240,390,t+2,gold);g.restore();
  // ground + gate (nearest layer)
  g.save();g.translate(W/2,1300);g.scale(zoom,zoom);g.translate(-W/2-ox,-1300-oy);
  g.fillStyle=gold?lg(0,1200,0,1900,[0,'#d98a64'],[1,'#6b4468']):lg(0,1200,0,1900,[0,'#f0e2bf'],[1,'#b9a98d']);g.fillRect(-300,1216,W+600,1200);
  g.fillStyle=gold?'#66593f':'#58b04e';g.fillRect(-300,1212,W+600,40);
  g.fillStyle='rgba(60,30,80,.13)';for(let i=-9;i<10;i++){g.beginPath();g.moveTo(540+i*60,1250);g.lineTo(540+i*230,2200);g.lineTo(552+i*230+16,2200);g.lineTo(542+i*60,1250);g.fill()}
  if(gate){for(const x of[-40,900]){box(x,1080,220,330,gold?'#f0a988':'#fff6df',8);g.fillStyle=gold?'#a8627e':'#cfd2e6';g.fillRect(x+150,1084,66,322);box(x-18,1048,256,38,gold?'#8f3c52':'#1f4fb5',7)}
  box(170,1085,740,215,gold?'#23397f':'#1c48ad',9);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(180,1092);g.lineTo(520,1092);g.lineTo(400,1294);g.lineTo(180,1294);g.fill();
  text('มงฟอร์ตวิทยาลัย',540,1142,66,{fill:'#ffd84a',lw:.12,it:false,wt:700});text('MONTFORT COLLEGE',540,1215,60,{fill:'#fff',lw:.12});text('CHIANG MAI · THAILAND',540,1268,30,{fill:'#bfe0ff',lw:.1,it:false,wt:700})}
  g.restore()}
// courtyard behind characters: blurred-simple version of the school
function yard(t,gold,ox=0){school(t,gold,ox,40,1.18,false);g.fillStyle=gold?lg(0,1080,0,1920,[0,'#c97a68'],[1,'#58395f']):lg(0,1080,0,1920,[0,'#7dc9a0'],[1,'#3f9a80']);g.fillRect(0,1190,W,900);g.fillStyle=gold?'#7d6a4e':'#3f9e4c';g.fillRect(0,1168,W,34);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=10;g.beginPath();g.moveTo(-10,1300);g.lineTo(W+10,1300);g.moveTo(540-ox,1300);g.lineTo(540-ox*2.2,1920);g.stroke()}
// ---- arena ----
const CX=3.05,CZ=6.7,CC=['#e8505b','#f9b233','#f5f0e8','#3f7fe0','#57c785','#8f63d9','#f47fb0','#2c3f73'];
function arena(t,o={}){const hype=o.hype??.35,tint=o.tint||0;
  g.fillStyle=lg(0,0,0,H,[0,'#0d0a2b'],[.5,'#251a5a'],[1,'#0f0b2e']);g.fillRect(0,0,W,H);
  // roof trusses + lights
  for(let z=-16;z<=16;z+=4)line3([-16,11.5,z],[16,11.5,z],'#3b3080',4);for(let x=-12;x<=12;x+=6)line3([x,11.8,-20],[x,11.8,20],'#30266b',4);
  g.save();g.globalCompositeOperation='lighter';for(let z=-12;z<=12;z+=6)for(let x=-9;x<=9;x+=6){const v=view([x,11,z]);if(v[2]<.5)continue;const p=pv(v),r=p.s*1.5;g.fillStyle=rg(p.x,p.y,r,[0,'rgba(255,250,235,1)'],[.18,'rgba(200,210,255,.75)'],[1,'rgba(90,80,255,0)']);g.fillRect(p.x-r,p.y-r,2*r,2*r)}g.restore();
  const B=13,Bz=15;
  const crowd=(ax,sg)=>{const n=ax?46:38,len_=ax?Bz*2+4:B*2+4;const pt=(r,u,y)=>{const d=(ax?B:Bz)+1+r*.95,a=(u-.5)*(len_+r*1.2);return ax?[sg*d,y,a]:[a,y,sg*d]};
    poly3([pt(-1,-.05,0),pt(-1,1.05,0),pt(9,1.05,8.2),pt(9,-.05,8.2)],'#1a1244');
    for(let r=8;r>=0;r--){const y=1.35+r*.72;poly3([pt(r-.35,-.02,y-.55),pt(r-.35,1.02,y-.55),pt(r-.35,1.02,y-.95),pt(r-.35,-.02,y-.95)],r%2?'#2a1f62':'#231a55');
      for(let i=0;i<n;i++){const h=hash(i*3.3+r*71+sg*9+ax*31);if(h<.08)continue;const j=Math.max(0,Math.sin(t*(7+h*5)+h*40))*hype*.35,v=view(pt(r,(i+.5+(h-.5)*.4)/n,y+j));if(v[2]<1)continue;const p=pv(v);if(p.x<-60||p.x>W+60||p.y<-60||p.y>H+60)continue;const s=p.s;
        g.fillStyle=CC[Math.floor(h*77)%8];g.beginPath();g.ellipse(p.x,p.y+s*.22,s*.25,s*.36,0,Math.PI,0);g.fill();if(hype>.5&&h>.45){g.strokeStyle='#d99a72';g.lineWidth=s*.08;g.beginPath();g.moveTo(p.x-s*.2,p.y+s*.1);g.lineTo(p.x-s*.27,p.y-s*.42);g.moveTo(p.x+s*.2,p.y+s*.1);g.lineTo(p.x+s*.27,p.y-s*.42);g.stroke()}
        g.fillStyle=h>.5?'#d9a07a':'#eec39c';g.beginPath();g.arc(p.x,p.y-s*.16,s*.15,0,TAU);g.fill();g.fillStyle='#1b1430';g.beginPath();g.arc(p.x,p.y-s*.2,s*.155,Math.PI,0);g.fill()}}
    poly3([pt(-1.6,-.1,0),pt(-1.6,1.1,0),pt(9.5,1.1,8.6),pt(9.5,-.1,8.6)],`rgba(26,12,86,${.42-hype*.15})`)};
  // floor
  poly3([[-B,0,-Bz],[B,0,-Bz],[B,0,Bz],[-B,0,Bz]],'#4a3a9a');
  crowd(0,-1);crowd(0,1);crowd(1,-1);crowd(1,1);
  // LED boards
  const ad=['NATIONAL CUP','ชิงแชมป์ประเทศไทย','DOUBLE SMASH','BADMINTON'];
  const bd=(a,b,k)=>{poly3([a,b,[b[0],1,b[2]],[a[0],1,a[2]]],k%2?'#1746c9':'#c81e4c',INK,4);const m=mix(a,b,.5),p=P([m[0],.5,m[2]]),q=P(add([m[0],.5,m[2]],mul(norm(sub(b,a)),1)));const za=view(a)[2],zb=view(b)[2];if(Math.min(za,zb)>1.5&&Math.max(za,zb)/Math.min(za,zb)<2.6){const sx=(q.x-p.x)/100,sy=(q.y-p.y)/100;g.save();g.transform(sx*Math.sign(sx||1),sy*Math.sign(sx||1),0,p.s/100,p.x,p.y);g.font='italic 900 62px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(ad[k%4],0,4);g.restore()}};
  for(let i=0;i<5;i++){const x=-B+i*B*.4,X=x+B*.4,z=-Bz+i*Bz*.4,Z=z+Bz*.4;bd([x,0,-Bz+.5],[X,0,-Bz+.5],i);bd([x,0,Bz-.5],[X,0,Bz-.5],i+1);bd([-B+.5,0,z],[-B+.5,0,Z],i+2);bd([B-.5,0,z],[B-.5,0,Z],i+3)}
  poly3([[-5,0,-9],[5,0,-9],[5,0,9],[-5,0,9]],'#0f8f6e');poly3([[-5,0,-9],[5,0,-9],[5,0,-7.4],[-5,0,-7.4]],'rgba(255,255,255,.05)');
  // glossy light pools
  g.save();g.globalAlpha=.16;for(const[x,z]of[[-2,-3.5],[2,-3.5],[-2,3.5],[2,3.5]]){const q=[];for(let i=0;i<20;i++)q.push([x+Math.cos(i/20*TAU)*1.7,0,z+Math.sin(i/20*TAU)*2.4]);poly3(q,'#c9fff0')}g.restore();
  const w=.045,ln=(x0,z0,x1,z1)=>poly3(x0===x1?[[x0-w,0,z0],[x0+w,0,z0],[x1+w,0,z1],[x1-w,0,z1]]:[[x0,0,z0-w],[x1,0,z0-w],[x1,0,z1+w],[x0,0,z1+w]],'#fff');
  for(const s of[-1,1]){ln(-CX,s*CZ,CX,s*CZ);ln(-CX,s*5.94,CX,s*5.94);ln(-CX,s*1.98,CX,s*1.98);ln(0,s*1.98,0,s*CZ);ln(s*CX,-CZ,s*CX,CZ);ln(s*2.59,-CZ,s*2.59,CZ)}
  if(tint)fillAll(o.tc||'#120028',tint)}
function net(sh=0){const top=x=>[x,1.55-.03*(1-Math.pow(x/CX,2)),sh*Math.cos(x)];poly3([[-CX,.79,0],[CX,.79,0],top(CX),top(-CX)],'rgba(20,10,40,.28)');
  for(let i=0;i<=60;i++){const x=-CX+i/60*2*CX;line3([x,.79,0],top(x),'rgba(235,235,255,.38)',1.3)}for(let k=1;k<9;k++)line3([-CX,.79+k*.084,0],[CX,.79+k*.084,0],'rgba(235,235,255,.38)',1.3);
  const a=[],b=[];for(let i=0;i<=14;i++){const x=-CX+i/14*2*CX,p=top(x);a.push(p);b.push([p[0],p[1]-.075,p[2]])}poly3([...a,...b.reverse()],'#fff',INK,2.5);
  for(const x of[-CX,CX]){const p=P([x,1,0]);if(view([x,1,0])[2]>.1){line3([x,0,0],[x,1.57,0],INK,p.s*.05+5);line3([x,0,0],[x,1.57,0],'#e9b52c',p.s*.05)}}}
// shuttle at p moving along direction d (world), with a comet trail of past points
function shuttle(p,d,o={}){const v=view(p);if(v[2]<.1)return;const q=pv(v),s=q.s*.1*(o.size||1.5);const e=P(add(p,mul(norm(d),.1)));let a=Math.atan2(e.y-q.y,e.x-q.x);const f=clamp(Math.hypot(e.x-q.x,e.y-q.y)/(q.s*.1),.35,1);shuttle2(q.x,q.y,a,s,f)}
function shuttle2(x,y,a,s,f=1){g.save();g.translate(x,y);g.rotate(a);g.scale(f,1);g.lineJoin='round';g.lineWidth=Math.max(2,s*.09);g.strokeStyle=INK;g.fillStyle='#fff';g.beginPath();g.moveTo(0,-s*.26);g.lineTo(-s*1.25,-s*.68);for(let i=0;i<=6;i++)g.lineTo(-s*(1.25+(i%2?0:.16)),-s*.68+i/6*s*1.36);g.lineTo(0,s*.26);g.closePath();g.stroke();g.fill();
  g.lineWidth=Math.max(1,s*.045);g.strokeStyle='#8c98c4';g.beginPath();for(let i=-2;i<=2;i++){g.moveTo(0,i*s*.1);g.lineTo(-s*1.25,i*s*.26)}g.moveTo(-s*.6,-s*.46);g.lineTo(-s*.6,s*.46);g.stroke();
  g.beginPath();g.ellipse(s*.06,0,s*.3,s*.28,0,0,TAU);g.fillStyle='#fff3d6';g.strokeStyle=INK;g.lineWidth=Math.max(2,s*.09);g.stroke();g.fill();g.fillStyle='#e8262e';g.fillRect(-s*.16,-s*.27,s*.12,s*.54);g.restore()}
function trail(pf,t,dt,col,w,n=16){const ps=[];for(let i=0;i<=n;i++){const p=pf(t-dt*i/n);if(!p)break;const v=view(p);if(v[2]<.15)break;ps.push(pv(v))}if(ps.length<2)return;for(const[c,k,a]of[[col,1,.55],['#fff',.45,.9]]){g.globalAlpha=a;g.fillStyle=c;const L=[],R=[];ps.forEach((p,i)=>{const q=ps[Math.min(i+1,ps.length-1)],o=ps[Math.max(0,i-1)],an=Math.atan2(q.y-o.y,q.x-o.x)+Math.PI/2,r=p.s*w*k*(1-i/(ps.length-1));L.push({x:p.x+Math.cos(an)*r,y:p.y+Math.sin(an)*r});R.push({x:p.x-Math.cos(an)*r,y:p.y-Math.sin(an)*r})});path([...L,...R.reverse()]);g.fill()}g.globalAlpha=1}
// racket smear: fn(t) -> joints
function swoosh(fn,t,dt,col='#fff',a=.75){const A=[],B=[];for(let i=0;i<=14;i++){const j=fn(t-dt*i/14);const p=view(j.r2),q=view(j.rH);if(p[2]<.1||q[2]<.1)return;const e=pv(p),h=pv(q),k=lerp(.45,.98,i/14);A.push(e);B.push({x:lerp(h.x,e.x,k),y:lerp(h.y,e.y,k)})}g.save();g.globalAlpha=a;path([...A,...B.reverse()]);g.fillStyle=col;g.fill();g.restore()}
