// 3D skeleton (IK) drawn as 2D cel-shaded, inked anime figures.
const CH={
 TAN:{skin:'#e9a877',skinS:'#b86f55',hair:'#1d1a28',hairS:'#0e0b17',hairH:'#5a5f94',top:'#1f55d6',topS:'#14318f',trim:'#ffcf33',short:'#14204f',shortS:'#0b1130',shoe:'#fff',iris:'#a8420f',num:'7',name:'TAN',style:'spiky',band:'#e8262e',scale:1,bulk:1.05,brow:1.25},
 PHET:{skin:'#f3c69a',skinS:'#c48a72',hair:'#8a4b22',hairS:'#5b2b18',hairH:'#e09a50',top:'#1f55d6',topS:'#14318f',trim:'#ffcf33',short:'#14204f',shortS:'#0b1130',shoe:'#fff',iris:'#1677a8',num:'11',name:'PHET',style:'swept',wrist:'#fff',scale:1.01,bulk:.93,brow:.9},
 KRAI:{skin:'#e2ad84',skinS:'#a5685e',hair:'#f0d36a',hairS:'#b98b34',hairH:'#fff6c0',top:'#3a1257',topS:'#1f0733',trim:'#f33b5b',short:'#17131f',shortS:'#0b0811',shoe:'#e8304e',iris:'#8a2be2',num:'1',name:'KRAI',style:'flame',scale:1.08,bulk:1.12,brow:1.2},
 PHUPHA:{skin:'#bf7f57',skinS:'#814a40',hair:'#241a1c',hairS:'#130c10',hairH:'#4a3a3c',top:'#3a1257',topS:'#1f0733',trim:'#f33b5b',short:'#17131f',shortS:'#0b0811',shoe:'#222',iris:'#6b3410',num:'99',name:'PHUPHA',style:'buzz',beard:true,scale:1.17,bulk:1.42,brow:1.7}};
const uniform=c=>({...c,top:'#fbfbff',topS:'#b9c3e2',trim:'#1f3a8f',short:'#22377f',shortS:'#131f52',band:c.band,num:'',shirt:true});
// ---- poses: hands relative to neck in chest frame (x+ = character's left), feet in root frame above ground
const PO={
 stand:{hip:.93,lean:.02,rh:[-.27,-.54,.07],lh:[.27,-.54,.07],rf:[-.12,.08,0],lf:[.12,.08,.03],rk:[-.1,-.75,.6]},
 proud:{hip:.92,lean:-.06,rh:[-.3,-.5,.1],lh:[.23,-.42,.12],rf:[-.2,.08,0],lf:[.2,.08,.05],rk:[-.3,-.8,.4],lp:[1,-.2,-.4]},
 shoulder:{hip:.93,lean:-.05,rh:[-.24,-.2,.24],lh:[.25,-.5,.05],rf:[-.17,.08,0],lf:[.17,.08,.04],rk:[.1,.6,-.75]},
 ready:{hip:.74,lean:.5,rh:[-.28,-.14,.4],lh:[.3,-.2,.34],rf:[-.34,.08,-.16],lf:[.3,.08,.22],rk:[.25,.85,.4],hp:-.35},
 defend:{hip:.6,lean:.62,rh:[-.12,-.32,.42],lh:[.42,-.22,.25],rf:[-.5,.08,0],lf:[.48,.08,.1],rk:[.75,.1,.7],hp:-.5},
 serve:{hip:.88,lean:.15,rh:[-.18,-.34,.36],lh:[.08,-.16,.44],rf:[-.12,.08,.2],lf:[.14,.08,-.2],rk:[.3,-.75,.4]},
 prep:{hip:.95,pitch:-.12,lean:-.42,twist:-.75,rh:[-.4,.16,-.16],lh:[.16,.5,.22],rf:[-.16,.42,-.5],lf:[.16,.34,-.36],rk:[.35,-.35,-.85],hp:-.35,rp:[-1,.2,-.2]},
 cock:{hip:.95,pitch:-.05,lean:-.3,twist:-.5,rh:[-.36,.3,-.2],lh:[.22,.44,.25],rf:[-.16,.45,-.55],lf:[.18,.3,-.3],rk:[.2,-.7,-.7],hp:-.2,rp:[-1,.5,.3]},
 hit:{hip:.95,pitch:.05,lean:.12,twist:.3,rh:[-.1,.54,.16],lh:[.34,-.05,.16],rf:[-.14,.22,-.12],lf:[.16,.3,-.42],rk:[.05,.94,.4],hp:0,rp:[-1,0,.2]},
 follow:{hip:.93,pitch:.05,lean:.5,twist:.65,rh:[.16,-.32,.38],lh:[.4,-.12,-.2],rf:[-.12,.2,.2],lf:[.16,.36,-.55],rk:[.45,-.85,.2],hp:-.3},
 lunge:{hip:.5,lean:.5,rh:[-.14,-.08,.52],lh:[.4,.04,-.36],rf:[-.1,.08,.72],lf:[.2,.12,-.72],rk:[0,.05,1],hp:-.35},
 dive:{hip:.36,pitch:1.28,lean:-.25,rh:[-.08,.52,.14],lh:[.3,.3,.3],rf:[-.12,.02,-.06],lf:[.16,.2,-.3],rk:[0,1,.1],hp:-1.05},
 down:{hip:.2,pitch:1.42,lean:-.1,rh:[-.2,.42,.12],lh:[.28,.2,.14],rf:[-.16,.02,0],lf:[.14,.06,-.08],rk:[-.2,1,.05],hp:-.2},
 kneel:{hip:.5,lean:.62,rh:[-.24,-.48,.2],lh:[.16,-.3,.4],rf:[-.14,.1,-.44],lf:[.16,.08,.34],rk:[-.2,-.5,.85],hp:.25},
 reach:{hip:.86,lean:.5,rh:[-.3,-.3,.1],lh:[.08,-.26,.5],rf:[-.16,.08,-.12],lf:[.16,.08,.24],rk:[-.3,-.7,.4],hp:.05},
 pump:{hip:.86,lean:-.12,rh:[-.3,-.5,.12],lh:[.26,-.02,.34],rf:[-.28,.08,-.05],lf:[.26,.08,.15],rk:[-.3,-.7,.5],hp:-.3},
 roar:{hip:.8,lean:-.28,rh:[-.52,-.3,.12],lh:[.52,-.3,.12],rf:[-.34,.08,0],lf:[.34,.08,.05],rk:[-.6,-.4,.5],hp:-.45},
 five:{hip:.94,lean:.02,twist:-.15,rh:[-.3,-.42,-.1],lh:[.16,.5,.2],rf:[-.14,.08,-.25],lf:[.14,.08,.28],rk:[-.2,-.8,-.3]},
 trophy:{hip:.93,lean:-.12,rh:[-.18,.5,.16],lh:[.2,.5,.16],rf:[-.2,.08,0],lf:[.2,.08,.04],rk:[0,1,0],hp:-.3},
 hug:{hip:.9,lean:.12,rh:[-.18,-.1,.42],lh:[.46,.02,.2],rf:[-.16,.08,0],lf:[.16,.08,.1],rk:[0,1,0]},
 wall:{hip:.68,lean:.25,rh:[-.3,-.16,.38],lh:[.42,-.12,.3],rf:[-.46,.08,0],lf:[.46,.08,.05],rk:[.65,.75,.1],hp:-.2}};
const DEF={pitch:0,roll:0,lean:0,side:0,twist:0,hy:0,hp:0,rp:[-.7,-.5,-.6],lp:[.7,-.5,-.6],dy:0};
const lp=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],t)):lerp(a,b,t);
function blend(A,B,t){const a={...DEF,...A},b={...DEF,...B},o={};for(const k in a)o[k]=lp(a[k],b[k]??a[k],t);return o}
// keys: [[time,poseName|pose],...] eased between
function seq(t,keys,e=ss){if(t<=keys[0][0])return blend(gp(keys[0][1]),gp(keys[0][1]),0);for(let i=0;i<keys.length-1;i++){const[a,p]=keys[i],[b,q,ez]=keys[i+1];if(t<b)return blend(gp(p),gp(q),(ez||e)((t-a)/(b-a)))}const l=gp(keys[keys.length-1][1]);return blend(l,l,0)}
const gp=p=>typeof p==='string'?PO[p]:p;
function run(ph,lean=.35){const s=Math.sin(ph),c=Math.cos(ph);return{...DEF,hip:.86+.05*Math.abs(c),lean,twist:s*.3,rh:[-.27,-.3+.12*s,.2-.32*s],lh:[.27,-.3-.12*s,.2+.32*s],rf:[-.1,.1+.32*Math.max(0,-c),.5*s],lf:[.1,.1+.32*Math.max(0,c),-.5*s],rk:[-.1,.5,.8],hp:-.2}}
function ik(a,t,l1,l2,pole){let d=sub(t,a),L=len(d);const m=(l1+l2)*.995;if(L>m){d=mul(d,m/L);L=m}if(L<.12)L=.12;const n=norm(d),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=norm(sub(pole,mul(n,dot(pole,n))));return[add(add(a,mul(n,x)),mul(p,h)),add(a,mul(n,L))]}
function solve(c,p,pos,yaw){p={...DEF,...p};const k=c.scale,S=v=>mul(v,k),b=c.bulk;
  const R=mm(Ry(yaw),mm(Rx(p.pitch),Rz(p.roll))),C=mm(R,mm(Ry(p.twist),mm(Rx(p.lean),Rz(p.side))));
  const hip=add(pos,[0,(p.hip+p.dy)*k,0]),neck=add(hip,app(C,S([0,.52,0]))),sw=.185*(.5+.5*b);
  const j={R,C,hip,neck,k,head:add(neck,app(C,S([0,.178,.05])))};
  for(const[s,sg]of[['r',-1],['l',1]]){j[s+'S']=add(neck,app(C,S([sg*sw,-.06,0])));const t=add(neck,app(C,S(p[s+'h'])));[j[s+'E'],j[s+'H']]=ik(j[s+'S'],t,.3*k,.27*k,app(C,p[s+'p']));
    j[s+'P']=add(hip,app(R,S([sg*.095,-.02,0])));const f=add(hip,app(R,S(sub(p[s+'f'],[0,p.hip,0]))));[j[s+'K'],j[s+'A']]=ik(j[s+'P'],f,.45*k,.44*k,app(R,[sg*.25,0,1]));
    const air=clamp((p[s+'f'][1]-.1)*3);j[s+'T']=add(j[s+'A'],app(R,S([sg*.04,-.045-.13*air,.19-.06*air])));j[s+'L']=add(j[s+'A'],app(R,S([0,-.045,-.04])))}
  j.HR=p.look?null:mm(mm(R,Rx(p.lean*.35)),mm(Ry(p.twist*.4+p.hy),Rx(p.hp)));
  const d=norm(app(C,p.rk));j.rd=d;j.r0=add(j.rH,mul(d,-.06*k));j.r1=add(j.rH,mul(d,.4*k));j.r2=add(j.rH,mul(d,.68*k));return j}
const circ=(p,r)=>{const q=P(p);return{x:q.x,y:q.y,r:r*q.s,z:q.z}};
function drawRacket(j,lw,col='#e8262e'){const n0=cross(j.rd,cam.F),flat=norm(add(norm(n0),mul(j.C.x,.45)));const a=P(j.r0),b=P(j.r1),h=P(j.rH);
  g.lineCap='round';const st=(p,q,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()};
  st(h,b,INK,lw*2+h.s*.014);st(h,b,'#e9edf5',h.s*.014);const gr=P(add(j.rH,mul(j.rd,.09*j.k)));st(a,gr,INK,lw*2+h.s*.034);st(a,gr,'#2b2f45',h.s*.034);
  const c=mix(j.r1,j.r2,.5),ey=mul(j.rd,.145*j.k),u=sub(flat,mul(j.rd,dot(flat,j.rd))),ex=mul(norm(u),.115*j.k),E=(x,y)=>P(add(c,add(mul(ex,x),mul(ey,y))));
  const rim=[];for(let i=0;i<28;i++){const t=i/28*TAU;rim.push(E(Math.cos(t),Math.sin(t)))}path(rim);g.fillStyle='rgba(255,255,255,.22)';g.fill();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=Math.max(.8,lw*.32);g.beginPath();for(let i=-4;i<=4;i++){const x=i/5,y=Math.sqrt(1-x*x);for(const[p,q]of[[E(x,-y),E(x,y)],[E(-y,x),E(y,x)]]){g.moveTo(p.x,p.y);g.lineTo(q.x,q.y)}}g.stroke();
  path(rim);g.strokeStyle=INK;g.lineWidth=lw*2+h.s*.016;g.stroke();g.strokeStyle=col;g.lineWidth=h.s*.016;g.stroke()}
function flatCuff(a,b,r0,r1,base,shade,lw,trim,ts){ // cloth tube: a,b 3D points, open flat end
  const A=circ(a,r0),B=circ(b,r1),an=Math.atan2(B.y-A.y,B.x-A.x),nx=-Math.sin(an),ny=Math.cos(an),d=Math.hypot(B.x-A.x,B.y-A.y),fl=Math.max(.16,1-d/(len(sub(a,b))*A.r/r0+.01))*.8;
  const mk=()=>{const p=[];for(let i=0;i<=10;i++){const t=an+Math.PI/2+i/10*Math.PI;p.push({x:A.x+Math.cos(t)*A.r,y:A.y+Math.sin(t)*A.r})}for(let i=0;i<=8;i++){const t=-Math.PI/2+i/8*Math.PI;const q=Math.cos(t)*B.r*fl,w=Math.sin(t)*B.r;p.push({x:B.x+Math.cos(an)*q+nx*w,y:B.y+Math.sin(an)*q+ny*w})}return p};
  const p=mk();celPts(p,base,shade,lw,A.r*.45);if(trim){g.save();path(p);g.clip();g.strokeStyle=trim;g.lineWidth=B.r*ts;g.beginPath();p.slice(11).forEach((q,i)=>i?g.lineTo(q.x-Math.cos(an)*B.r*.12,q.y-Math.sin(an)*B.r*.12):g.moveTo(q.x-Math.cos(an)*B.r*.12,q.y-Math.sin(an)*B.r*.12));g.stroke();g.restore()}
  g.strokeStyle=INK;g.globalAlpha=.55;g.lineWidth=lw*.6;g.beginPath();for(const w of[-.35,.3]){g.moveTo(B.x+nx*w*B.r,B.y+ny*w*B.r);g.lineTo(lerp(B.x,A.x,.4)+nx*w*B.r*.7,lerp(B.y,A.y,.4)+ny*w*B.r*.7)}g.stroke();g.globalAlpha=1}
function drawArm(c,j,s,lw){const b=(.55+.45*c.bulk)*j.k,S=j[s+'S'],E=j[s+'E'],Hn=j[s+'H'];const fd=norm(sub(Hn,E));
  cel([circ(S,.066*b),circ(mix(S,E,.45),.058*b),circ(E,.043*b),circ(mix(E,Hn,.28),.049*b),circ(Hn,.029*b)],c.skin,c.skinS,lw);
  if(c.wrist||c.band)cel([circ(mix(E,Hn,.72),.038*b),circ(mix(E,Hn,.86),.036*b)],c.wrist||c.band,c.skinS,lw*.8);
  cel([circ(Hn,.034*b),circ(add(Hn,mul(fd,.045*j.k)),.042*b)],c.skin,c.skinS,lw);const h=circ(add(Hn,mul(fd,.05*j.k)),.042*b);
  if(h.r>9){g.strokeStyle=INK;g.lineWidth=lw*.6;g.beginPath();const a=Math.atan2(h.y-P(Hn).y,h.x-P(Hn).x);for(const o of[-.45,0,.45]){g.moveTo(h.x+Math.cos(a+o)*h.r*.95,h.y+Math.sin(a+o)*h.r*.95);g.lineTo(h.x+Math.cos(a+o*1.6)*h.r*.25,h.y+Math.sin(a+o*1.6)*h.r*.25)}g.stroke()}
  flatCuff(add(S,app(j.C,[0,.005,0])),mix(S,E,.64),.073*b,.082*b,c.top,c.topS,lw,c.trim,.2)}
function drawLeg(c,j,s,lw){const b=(.6+.4*c.bulk)*j.k,A=j[s+'P'],K=j[s+'K'],N=j[s+'A'];
  const T=j[s+'T'],L=j[s+'L'];cel([circ(A,.09*b),circ(K,.058*b),circ(mix(K,N,.3),.062*b),circ(N,.034*b)],c.skin,c.skinS,lw);
  const kn=circ(K,.05*b);if(kn.r>10){g.strokeStyle=c.skinS;g.lineWidth=lw*.8;g.beginPath();g.arc(kn.x,kn.y,kn.r*.6,.4,2.4);g.stroke()}
  cel([circ(mix(K,N,.72),.045*b),circ(N,.041*b)],'#fff','#b9bfdc',lw);
  cel([circ(add(L,mul(j.R.y,-.012*j.k)),.043*b),circ(add(T,mul(j.R.y,-.012*j.k)),.036*b)],'#fff','#aab',lw);
  cel([circ(L,.043*b),circ(mix(N,L,.3),.046*b),circ(mix(L,T,.6),.044*b),circ(T,.032*b)],c.shoe,c.shoe==='#fff'?'#a9b4dd':'#3a0d1c',0,null);
  const m=P(mix(L,T,.55)),n=P(mix(N,L,.2));g.strokeStyle=c.trim;g.lineWidth=m.s*.017;g.beginPath();g.moveTo(n.x,n.y);g.lineTo(m.x,m.y);g.stroke();
  flatCuff(A,mix(A,K,.68),.104*b,.122*b,c.short,c.shortS,lw,c.trim,.12)}
function drawTorso(c,j,lw,wind,t){const k=j.k,b=c.bulk,C=v=>add(j.neck,app(j.C,mul(v,k))),R=v=>add(j.hip,app(j.R,mul(v,k)));const cs=[];const ad=(p,r)=>{const q=circ(p,r*k);for(let i=0;i<14;i++)cs.push({x:q.x+Math.cos(i/14*TAU)*q.r,y:q.y+Math.sin(i/14*TAU)*q.r})};
  // shorts waist
  cel([circ(R([-.07*b,-.01,0]),.1*k*(.6+.4*b)),circ(R([.07*b,-.01,0]),.1*k*(.6+.4*b))],c.short,c.shortS,lw);
  const wd=.185*(.5+.5*b);for(const s of[-1,1]){ad(C([s*(wd-.01),-.055,0]),.07);ad(C([s*.105*b,-.2,.025]),.095*(.5+.5*b))}
  const up=hull(cs);cs.length=0;for(const s of[-1,1]){ad(C([s*.105*b,-.2,.02]),.09*(.5+.5*b));ad(R([s*.075*b,.02,0]),.092*(.5+.5*b))}const lo=hull(cs);
  // flying hem
  const hem=[R([-.16*b,.08,.03]),R([.16*b,.08,.03]),R([.17*b,-.1+.03*Math.sin(t*22),-.06-wind*.1]),R([0,-.12+.04*Math.sin(t*19+1),-.09-wind*.16]),R([-.17*b,-.1+.03*Math.sin(t*21+2),-.06-wind*.1])].map(P);
  g.lineJoin='round';for(const q of[hem,lo,up]){path(q);g.lineWidth=lw*2;g.strokeStyle=INK;g.stroke()}
  const off=P(j.neck).s*.055*k;for(const q of[hem,lo,up])celPts(q,c.top,c.topS,0,off,null);
  // side stripes, collar, number
  const front=dot(j.C.z,cam.F)<0,z=front?.115:-.1;g.strokeStyle=c.trim;g.lineWidth=P(j.neck).s*.02*k;if(!c.shirt){g.beginPath();for(const s of[-1,1]){const a=P(C([s*.15*b,-.14,z*.5])),d=P(R([s*.135*b,.0,z*.4])),m=P(mix(C([s*.13*b,-.3,z*.6]),R([s*.12*b,.1,z*.5]),.5));g.moveTo(a.x,a.y);g.quadraticCurveTo(m.x,m.y,d.x,d.y)}g.stroke()}
  const o=P(C([0,c.shirt?-.2:-.215,z])),ex=P(C([front?.1:-.1,-.215,z])),ey=P(C([0,-.315,z])),vis=Math.abs(dot(j.C.z,norm(sub(j.neck,cam.pos))));
  if(!c.shirt&&vis>.25){g.save();g.transform((ex.x-o.x)/50,(ex.y-o.y)/50,(ey.x-o.x)/50,(ey.y-o.y)/50,o.x,o.y);g.font=`900 ${front?74:96}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle=c.topS;g.strokeText(c.num,0,front?14:22);g.fillStyle='#fff';g.fillText(c.num,0,front?14:22);
    if(!front){g.font=`900 26px ${FONT}`;g.fillStyle=c.trim;g.fillText(c.name,0,-36)}else{g.font=`900 20px ${FONT}`;g.fillStyle=c.trim;g.fillText(c.top==='#1f55d6'?'MONTFORT':'THUNDER',0,-34)}g.restore()}
  if(c.shirt&&front){const a=P(C([0,-.06,.1])),d=P(R([0,.02,.1]));g.strokeStyle=c.topS;g.lineWidth=lw;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(d.x,d.y);g.stroke()}
  // cloth folds
  g.strokeStyle=INK;g.globalAlpha=.5;g.lineWidth=lw*.7;g.beginPath();for(const s of[-1,1]){const a=P(C([s*.15*b,-.36,z*.6])),d=P(C([s*.03*b,-.42,z]));g.moveTo(a.x,a.y);g.lineTo(d.x,d.y);const e=P(C([s*.15*b,-.13,z*.7])),h=P(C([s*.07*b,-.17,z]));g.moveTo(e.x,e.y);g.lineTo(h.x,h.y)}g.stroke();g.globalAlpha=1}
// ---------- head ----------
const sph=(a,e)=>[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
const HS={spiky:[],swept:[],flame:[],buzz:[]};
(()=>{const add_=(st,az,el,w,L,up,out=1,dr=0)=>{const a=sph(az-w,el),b=sph(az+w,el),m=sph(az,el);HS[st].push({a,b,m,tip:[m[0]*(1+L*out)+dr,m[1]+L*up,m[2]*(1+L*out)]})};
 // TAN: wild upward spikes
 for(let r=0;r<4;r++)for(let i=0;i<[12,11,8,4][r];i++){const n=[12,11,8,4][r],az=(i+.5*(r%2))/n*TAU,el=[.38,.72,1.02,1.32][r];if(r===0&&Math.cos(az)<.5&&0)continue;add_('spiky',az,el-(r===0&&Math.cos(az)<.2?.45:0),.36+r*.12,.62+.25*hash(i*3+r),[.25,.8,1.15,1.1][r],[.75,.55,.4,.1][r],.1*Math.sin(i*2.3))}
 // PHET: long swept fringe to one side + layered back
 for(let i=0;i<7;i++){const az=-1.05+i*.35;HS.swept.push({a:sph(az-.3,.82),b:sph(az+.3,.86),m:sph(az,.8),tip:[Math.sin(az)*.98+.34,.12-.18*hash(i+4)-(i===0||i===6?.35:0),Math.cos(az)*.95+.28]})}
 for(let r=0;r<3;r++)for(let i=0;i<10;i++){const az=1.15+i/9*(TAU-2.3),el=[.3,.6,.95][r];add_('swept',az,el,.42,.5+.2*hash(i+r*5),[-1.9,-1.2,-.35][r],[.3,.4,.5][r])}
 for(let i=0;i<6;i++)add_('swept',-1.1+i*.44,1.05,.4,.45,.3,.6,.25);
 // KRAI: flame swept straight back
 for(let r=0;r<4;r++)for(let i=0;i<[9,8,7,4][r];i++){const n=[9,8,7,4][r],az=-1.7+(i/(n-1))*3.4,el=[.44,.68,.95,1.25][r],m=sph(az,el);HS.flame.push({a:sph(az-.24,el-.1),b:sph(az+.24,el-.1),m,tip:[m[0]*1.25,m[1]+.75+.25*hash(i+r),m[2]*.8-.55-.1*r]})}
 for(let i=0;i<7;i++)add_('flame',2+i*.38,.35,.35,.55,-.5,.5)})();
const faceZ=(x,y)=>.99*Math.sqrt(Math.max(.02,1-Math.pow(x/1.0,2)*.85))-(y<-.3?(-.3-y)*.2:0)+(y>.35?-(y-.35)*.4:0);
const EX={ // brow angle, brow height, eye open, pupil scale, mouth
 calm:{ba:.05,by:0,eo:.8,m:'flat'},smirk:{ba:.12,by:0,eo:.7,m:'smirk'},fierce:{ba:.34,by:-.1,eo:.72,m:'flat'},grit:{ba:.36,by:-.1,eo:.75,m:'grit'},shout:{ba:.36,by:-.06,eo:1,ps:.75,m:'shout'},
 shock:{ba:-.12,by:.16,eo:1.35,ps:.5,m:'o'},smile:{ba:-.04,by:.06,eo:.95,m:'smile'},joy:{ba:-.1,by:.12,eo:0,m:'smile'},tired:{ba:-.18,by:.02,eo:.5,m:'pant'},evil:{ba:.38,by:-.1,eo:.62,ps:.6,m:'fang'}};
function drawHead(c,j,o,lw,t){const k=.12*j.k,ctr=P(j.head),s=ctr.s*k,HR=o.look?(()=>{const f=norm(sub(o.look,j.head)),x=norm(cross([0,1,0],f));return M(x,cross(f,x),f)})():j.HR;
  const B={x:[dot(HR.x,cam.R),dot(HR.x,cam.U),dot(HR.x,cam.F)],y:[dot(HR.y,cam.R),dot(HR.y,cam.U),dot(HR.y,cam.F)],z:[dot(HR.z,cam.R),dot(HR.z,cam.U),dot(HR.z,cam.F)]};
  const rel=norm(sub(j.head,cam.pos)),vd=[dot(HR.x,rel),dot(HR.y,rel),dot(HR.z,rel)]; // view dir in head space
  const Q=(x,y,z)=>({x:ctr.x+(x*B.x[0]+y*B.y[0]+z*B.z[0])*s,y:ctr.y-(x*B.x[1]+y*B.y[1]+z*B.z[1])*s,z:x*B.x[2]+y*B.y[2]+z*B.z[2]});
  const F=(x,y,dz=0)=>Q(x,y,faceZ(x,y)+dz),skull=(v,r=1)=>Q(v[0]*.9*r,.24+v[1]*.98*r,-.06+v[2]*1.02*r);
  const e=EX[o.expr||'calm'],wind=o.wind||0,wild=c.style!=='buzz';
  // neck
  const nb=j.neck;cel([circ(add(nb,app(j.C,[0,-.03*j.k,0])),.062*j.k*(.5+.5*c.bulk)),circ(mix(nb,j.head,.75),.054*j.k*(.5+.5*c.bulk))],c.skinS,c.skinS,lw);
  // spikes
  const hs=HS[c.style].map((h,i)=>{const w=(.05+.1*wind)*Math.sin(t*(9+wind*9)+i*1.7);const tp=[h.tip[0]+w,h.tip[1]+w*.5-wind*.05,h.tip[2]-wind*.35*(c.style==='swept'?1:.6)];return{...h,tip:tp,f:-(h.m[0]*vd[0]+h.m[1]*vd[1]+h.m[2]*vd[2])}});
  const spike=h=>{const a=skull(h.a,1.0),b=skull(h.b,1.0),m=skull(h.m,1.12),T=skull(h.tip,1),ex=.16;const cv=(p)=>({x:lerp(p.x,T.x,.5)+(p.x-m.x)*ex*2,y:lerp(p.y,T.y,.5)+(p.y-m.y)*ex*2});const ca=cv(a),cb=cv(b);
    g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(ca.x,ca.y,T.x,T.y);g.quadraticCurveTo(cb.x,cb.y,b.x,b.y);g.lineJoin='miter';g.miterLimit=4;g.strokeStyle=INK;g.lineWidth=lw*1.5;g.stroke();g.fillStyle=h.f<.1?c.hairS:c.hair;g.fill();
    if(h.f>.1&&s>14){g.save();g.clip();g.fillStyle=c.hairS;g.beginPath();g.moveTo(b.x,b.y);g.quadraticCurveTo(cb.x,cb.y,T.x,T.y);g.lineTo(lerp(a.x,b.x,.72),lerp(a.y,b.y,.72));g.fill();if(h.m[1]>.55){g.strokeStyle=c.hairH;g.lineWidth=s*.06;g.globalAlpha=.85;g.beginPath();const u=.3;g.moveTo(lerp(a.x,T.x,u),lerp(a.y,T.y,u));g.lineTo(lerp(lerp(a.x,b.x,.45),T.x,u+.22),lerp(lerp(a.y,b.y,.45),T.y,u+.22));g.stroke()}g.restore()}};
  hs.filter(h=>h.f<=-.05).sort((a,b)=>a.f-b.f).forEach(spike);
  // headband tails
  const tails=()=>{if(!c.band)return;for(const q of[0,1]){const pts=[];for(let i=0;i<=6;i++){const u=i/6;pts.push(skull([.1*q-.05+Math.sin(t*11+i*.9+q)*.16*u,.12-u*(.75-wind*.6)+Math.sin(t*13+i+q*2)*.12*u,-1.05-u*(.35+wind*1.3)]))}for(const[cl,w]of[[INK,lw*2+s*.15],[c.band,s*.15]]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';path(pts,false);g.stroke()}}};
  const bf=-vd[2]<0; if(!bf)tails();
  // ear far/near + skull+jaw hull
  const pts=[];for(let i=0;i<22;i++)for(let q=-2;q<=5;q++)pts.push(skull(sph(i/22*TAU,q*.3)));
  const jw=c.style==='buzz'?1.12:1;for(const x of[-1,1])pts.push(Q(x*.2*jw,-1.2,.74),Q(x*.13,-1.25,.76),Q(x*.44*jw,-1.02,.62),Q(x*.72*jw,-.7,.12),Q(x*.8*jw,-.2,.42),Q(x*.86,-.1,.1));
  const hl=hull(pts);const ear=x=>{const v=Q(x*.94,-.1,-.05);if(-(x*vd[0])<-.55)return;g.beginPath();g.ellipse(v.x,v.y,s*.17,s*.27,-x*.1,0,TAU);g.fillStyle=c.skin;g.strokeStyle=INK;g.lineWidth=lw*1.6;g.stroke();g.fill();g.beginPath();g.ellipse(v.x,v.y,s*.08,s*.15,0,0,TAU);g.fillStyle=c.skinS;g.fill()};
  const nearEar=x=>-(x*vd[0])>.18;for(const x of[-1,1])if(!nearEar(x))ear(x);
  celPts(hl,c.skin,c.skinS,lw,s*.3);
  g.save();path(hl);g.clip();
  const face=-vd[2]; // >0 when the face looks at the camera
  const L=(ps,w,col=INK)=>{g.strokeStyle=col;g.lineWidth=Math.max(1,w*s);g.lineCap='round';g.lineJoin='round';path(ps,false);g.stroke()};
  const cur=(a,b,m,n=8)=>{const r=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;r.push(F(v*v*a[0]+2*u*v*m[0]+u*u*b[0],v*v*a[1]+2*u*v*m[1]+u*u*b[1]))}return r};
  const vis=x=>{const n=norm([x*.95,-.05,.95]);return-(n[0]*vd[0]+n[1]*vd[1]+n[2]*vd[2])>.1};
  if(face>-.45){
   // fringe shadow
   if(c.style!=='buzz'){path([F(-.95,.62),F(.95,.62),F(.93,.26),F(.6,.36),F(.3,.24),F(0,.36),F(-.3,.24),F(-.6,.36),F(-.93,.26)]);g.fillStyle=c.skinS;g.fill()}
   if(c.beard){path([F(-.86,-.35),F(-.6,-.55),F(-.34,-.58),F(0,-.54),F(.34,-.58),F(.6,-.55),F(.86,-.35),F(.7,-1.0),F(0,-1.4),F(-.7,-1.0)]);g.fillStyle=c.hair;g.globalAlpha=.85;g.fill();g.globalAlpha=1}
   for(const x of[-1,1]){if(!vis(x))continue;const ex=.37*x,ey=-.1,w=.235,h=.17*e.eo,tl=e.ba*.35;const I=[ex-x*w,ey-tl*.5-.02],Ou=[ex+x*w*1.08,ey+tl*.55+.03];
    if(e.eo>0){const up=cur(I,Ou,[ex,ey+h*1.9]),dn=cur(Ou,I,[ex+x*.03,ey-h*1.25]);
      path([...up,...dn]);g.fillStyle='#fff';g.fill();g.save();g.clip();const pr=(e.ps||1),ic=F(ex-x*.02+(o.gx||0)*.1,ey+.015+(o.gy||0)*.06),sq=Math.max(.3,Math.min(1,Math.abs(F(ex+.1,ey).x-F(ex-.1,ey).x)/(.2*s)+.1));
      const el=(rx,ry,col)=>{g.beginPath();g.ellipse(ic.x,ic.y,rx*s*sq,ry*s,0,0,TAU);g.fillStyle=col;g.fill()};el(.145*pr,.175*pr,INK);el(.118*pr,.148*pr,o.glow||c.iris);if(o.glow)el(.075*pr,.1*pr,'#fff');else el(.062*pr,.085*pr,INK);
      if(pr>.6){g.beginPath();g.arc(ic.x-.05*s*sq,ic.y-.065*s,.036*s,0,TAU);g.fillStyle='#fff';g.fill()}
      g.globalAlpha=.35;path([...up,...cur(Ou,I,[ex,ey+h*1.0])]);g.fillStyle='#334';g.fill();g.restore();
      const U=up.map((p,i)=>({x:p.x,y:p.y-s*.045*Math.sin(i/8*Math.PI)}));path([...up,...U.reverse()]);g.strokeStyle=INK;g.lineWidth=s*.045;g.fillStyle=INK;g.stroke();g.fill();L(dn.slice(1,6),.022);L(cur([I[0],I[1]+h+.06],[Ou[0],Ou[1]+h*.6+.05],[ex,ey+h*1.9+.06]).slice(2,7),.018,c.skinS)}
    else L(cur(I,Ou,[ex,ey+.22]),.07);
    // brow: thick wedge
    const by=.2+e.by+(c.style==='buzz'?.02:0),t0=.055*c.brow,a=[ex-x*.25,by-e.ba*.42],b=[ex+x*.32,by+e.ba*.38+.02];path([F(a[0],a[1]-t0),F(ex,lerp(a[1],b[1],.5)-t0+.05),F(b[0],b[1]),F(ex,lerp(a[1],b[1],.5)+t0+.05),F(a[0],a[1]+t0)]);g.fillStyle=c.style==='flame'?'#7a5520':c.hairS;g.fill();g.strokeStyle=INK;g.lineWidth=s*.022;g.stroke()}
   // nose
   const nx=vd[0]>0?-1:1;L([F(.035*nx,-.02,.04),Q(.07*nx,-.38,1.13),Q(.0,-.47,1.17),Q(-.09*nx,-.52,1.0)],.032);path([Q(0,-.47,1.15),Q(-.16*nx,-.52,.94),Q(.02,-.54,.98)]);g.fillStyle=c.skinS;g.fill();
   if(e.ba>.3){L([F(-.05,.12),F(-.035,.02)],.024);L([F(.05,.12),F(.035,.02)],.024)}
   // mouth
   const my=-.8,mo=e.m;const teeth=(ps,cl='#fff')=>{path(ps);g.fillStyle=cl;g.fill();g.strokeStyle=INK;g.lineWidth=s*.035;g.stroke()};
   if(mo==='flat')L(cur([-.17,my],[.17,my],[0,my+.02]),.035);
   if(mo==='smirk'){L(cur([-.16,my-.03],[.26,my+.08],[.1,my-.08]),.04);L([F(.27,my+.13),F(.31,my+.05)],.025)}
   if(mo==='grit'||mo==='fang'){const f=mo==='fang',up=cur([-.32,my+.09],[.32,my+.09],[0,my+(f?-.05:.1)]),dn=cur([.32,my+.05],[-.32,my+.05],[0,my-(f?.34:.24)]);teeth([...up,...dn]);g.save();g.clip();if(!f)L(cur([-.32,my+.02],[.32,my+.02],[0,my-.07]),.022);for(let i=-3;i<=3;i++)L([F(i*.085,my+.15),F(i*.085,my-.25)],.013,'#889');g.restore()}
   if(mo==='shout'||mo==='o'||mo==='pant'){const w=mo==='shout'?.3:mo==='o'?.13:.17,hh=mo==='shout'?.4:mo==='o'?.28:.14;const up=cur([-w,my+.06],[w,my+.06],[0,my+.17]),dn=cur([w,my+.06],[-w,my+.06],[0,my-hh*1.7]);teeth([...up,...dn],'#5a0f1c');g.save();g.clip();if(mo==='shout'){path([...up,...cur([w,my-.0],[-w,my-.0],[0,my+.07])]);g.fillStyle='#fff';g.fill()}const q=F(0,my-hh*.75);g.beginPath();g.ellipse(q.x,q.y,s*w*.75,s*.13,0,0,TAU);g.fillStyle='#d9536a';g.fill();g.restore()}
   if(mo==='smile'){const up=cur([-.31,my+.13],[.31,my+.13],[0,my-.02]),dn=cur([.31,my+.13],[-.31,my+.13],[0,my-.46]);teeth([...up,...dn],'#5a0f1c');g.save();g.clip();path([...up,...cur([.31,my+.08],[-.31,my+.08],[0,my-.16])]);g.fillStyle='#fff';g.fill();g.restore()}
   if(!c.beard)L(cur([-.07,my-.2],[.07,my-.2],[0,my-.23]),.02,c.skinS);
   if(c.style==='flame'&&vis(1))L([F(.52,.36),F(.45,-.36)],.035,'#8a3c3c');
   // cheek hatching + sweat
   if(e.ba>.3||e.m==='pant')for(const x of[-1,1])if(vis(x))for(let i=0;i<3;i++)L([F(x*(.5+i*.08),-.36),F(x*(.44+i*.08),-.48)],.014,c.skinS)}
  g.restore();
  if(Math.abs(vd[0])>.55&&face>-.45){const n=[Q(0,.06,.97),Q(0,-.4,1.2),Q(0,-.49,1.2),Q(0,-.56,.98)];path(n);g.fillStyle=c.skin;g.fill();path(n,false);g.strokeStyle=INK;g.lineWidth=lw*1.3;g.lineJoin='round';g.stroke()}
  if(o.sweat&&face>0)for(let i=0;i<5;i++){const u=(t*(.35+.1*i)+i*.37)%1,x=[-.74,.68,-.66,.76,.72][i],p=F(x,.3-u*1.1),r=s*(.05+.02*(i%3));g.beginPath();g.moveTo(p.x,p.y-r*2.2);g.quadraticCurveTo(p.x+r*1.5,p.y+r,p.x,p.y+r);g.quadraticCurveTo(p.x-r*1.5,p.y+r,p.x,p.y-r*2.2);g.fillStyle='#d8f3ff';g.strokeStyle=INK;g.lineWidth=s*.018;g.stroke();g.fill()}
  // hair cap mesh
  const NA=40,NE=8,quads=[];const hl_=az=>{const c0=Math.cos(az),z=c0;const saw=wild&&z>.25?.07*(((az+9)*3.2)%1):0;return(z>.45?lerp(.3,.46,(z-.45)/.55):z>.05?lerp(-.12,.3,ss((z-.05)/.4)):lerp(-.72,-.12,ss((z+.75)/.8)))-saw};
  for(let a=0;a<NA;a++){const a0=a/NA*TAU,a1=(a+1)/NA*TAU,h0=hl_(a0),h1=hl_(a1-1e-4);for(let q=0;q<NE;q++){const E0=[lerp(h0,1.57,q/NE),lerp(h1,1.57,q/NE),lerp(h1,1.57,(q+1)/NE),lerp(h0,1.57,(q+1)/NE)],mz=sph((a0+a1)/2,(E0[0]+E0[2])/2);if(-(mz[0]*vd[0]+mz[1]*vd[1]+mz[2]*vd[2])<-.12)continue;const r=c.style==='buzz'?1.02:1.06;quads.push([a0,a1,a1,a0].map((x,i)=>skull(sph(x,E0[i]),r)))}}
  const cap=()=>{g.beginPath();for(const q of quads){q.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath()}};g.lineJoin='round';cap();g.strokeStyle=INK;g.lineWidth=lw*1.8+2;g.stroke();cap();g.fillStyle=g.strokeStyle=c.hair;g.lineWidth=1.5;g.stroke();g.fill();
  if(c.style==='buzz'&&s>14){g.save();cap();g.clip();const p=skull([-.2,.75,.6]);g.fillStyle=c.hairH;g.globalAlpha=.6;g.beginPath();g.ellipse(p.x,p.y,s*.45,s*.13,-.1,0,TAU);g.fill();g.restore()}
  for(const x of[-1,1])if(nearEar(x))ear(x);
  const fr=hs.filter(h=>h.f>-.05).sort((a,b)=>a.f-b.f);
  const band=()=>{if(!c.band)return;const bp=[];for(let i=0;i<=40;i++){const v=sph(i/40*TAU,.3);if(-(v[0]*vd[0]+v[1]*vd[1]*.3+v[2]*vd[2])>-.02)bp.push([i,skull([v[0],.3+(v[2]<0?-.12*-v[2]:0),v[2]],1.09)])}
    if(bp.length<2)return;let cut=0;for(let i=1;i<bp.length;i++)if(bp[i][0]-bp[i-1][0]>1)cut=i;const ps=[...bp.slice(cut),...bp.slice(0,cut)].map(q=>q[1]);for(const[cl,w]of[[INK,lw*2+s*.24],[c.band,s*.24]]){g.strokeStyle=cl;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';path(ps,false);g.stroke()}g.strokeStyle='#ff8a80';g.lineWidth=s*.05;g.save();g.translate(0,-s*.05);path(ps.slice(2,-4),false);g.stroke();g.restore()};
  if(c.style==='spiky'){fr.filter(h=>h.m[1]<.5).forEach(h=>{if(h.m[2]<.45)spike(h)});fr.filter(h=>h.m[1]>=.5).forEach(spike);band()}else fr.forEach(spike);
  if(bf)tails()}
let T_=0;
function drawChar(c,pose,pos,yaw,o={}){const j=solve(c,pose,pos,yaw),t=o.t??T_;const d=view(j.neck);if(d[2]<.15&&view(j.hip)[2]<.15)return j;const s=P(j.neck).s,lw=clamp(s*.0062,1.4,11)*(o.lw||1);
  if(o.shadow!==false){const q=[];for(let i=0;i<18;i++){const a=i/18*TAU,r=.42*(1-clamp(pos[1]*.25,0,.6));q.push([j.hip[0]+Math.cos(a)*r,.01,j.hip[2]+Math.sin(a)*r*.8])}poly3(q,'rgba(12,6,40,.45)')}
  const z=p=>view(p)[2],parts=[];const ft=dot(j.C.z,norm(sub(j.neck,cam.pos)))<0;
  for(const q of['r','l']){parts.push([z(mix(j[q+'K'],j[q+'P'],.4))+.03,()=>drawLeg(c,j,q,lw)]);const az=z(mix(j[q+'E'],j[q+'H'],.4))*.65+z(j[q+'S'])*.35;parts.push([az,()=>{if(q==='r'&&o.racket!==false){drawRacket(j,lw,c.band||(c.wrist?'#22a7f0':'#b04bff'))}drawArm(c,j,q,lw)}])}
  parts.push([z(mix(j.neck,j.hip,.4)),()=>drawTorso(c,j,lw,o.wind||0,t)]);parts.push([z(j.head)-.04,()=>drawHead(c,j,o,lw,t)]);
  parts.sort((a,b)=>b[0]-a[0]).forEach(p=>p[1]());return j}
