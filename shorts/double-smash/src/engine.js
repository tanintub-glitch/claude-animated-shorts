// Math, camera, ink/cel drawing helpers and manga effects. Everything is a pure function of time.
const W=1080,H=1920,TAU=Math.PI*2;
let g; // current 2D context
const setCtx=c=>{g=c};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=t=>{t=clamp(t);return t*t*(3-2*t)},eo=t=>1-Math.pow(1-clamp(t),3),ei=t=>Math.pow(clamp(t),3);
const back=t=>{t=clamp(t)-1;return 1+2.7*t*t*t+1.7*t*t};
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const V=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const norm=a=>{const l=len(a)||1;return mul(a,1/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// 3x3 as three column vectors
const M=(x,y,z)=>({x,y,z}),app=(m,v)=>add(add(mul(m.x,v[0]),mul(m.y,v[1])),mul(m.z,v[2]));
const mm=(a,b)=>M(app(a,b.x),app(a,b.y),app(a,b.z));
const Rx=a=>{const c=Math.cos(a),s=Math.sin(a);return M([1,0,0],[0,c,s],[0,-s,c])};
const Ry=a=>{const c=Math.cos(a),s=Math.sin(a);return M([c,0,-s],[0,1,0],[s,0,c])};
const Rz=a=>{const c=Math.cos(a),s=Math.sin(a);return M([c,s,0],[-s,c,0],[0,0,1])};
let cam;
function setCam(pos,look,fov=40,roll=0){const F=norm(sub(look,pos));let R=norm(cross(F,[0,1,0])),U=cross(R,F);
  const c=Math.cos(roll),s=Math.sin(roll);cam={pos,F,R:add(mul(R,c),mul(U,s)),U:add(mul(U,c),mul(R,-s)),f:H/2/Math.tan(fov*Math.PI/360)};}
const view=p=>{const v=sub(p,cam.pos);return[dot(v,cam.R),dot(v,cam.U),dot(v,cam.F)]};
const pv=v=>{const s=cam.f/Math.max(v[2],.02);return{x:W/2+v[0]*s,y:H/2-v[1]*s,z:v[2],s}};
const P=p=>pv(view(p));
function clipPoly(pts){const n=.08,o=[];const vs=pts.map(view);for(let i=0;i<vs.length;i++){const a=vs[i],b=vs[(i+1)%vs.length];
  if(a[2]>n)o.push(a);if((a[2]>n)!==(b[2]>n))o.push(mix(a,b,(n-a[2])/(b[2]-a[2])))}return o.map(pv)}
function poly3(pts,fill,ink,lw=3){const q=clipPoly(pts);if(q.length<3)return;path(q);if(fill){g.fillStyle=fill;g.fill()}if(ink){g.strokeStyle=ink;g.lineWidth=lw;g.stroke()}}
function line3(a,b,c,w){let va=view(a),vb=view(b),n=.08;if(va[2]<n&&vb[2]<n)return;if(va[2]<n)va=mix(va,vb,(n-va[2])/(vb[2]-va[2]));if(vb[2]<n)vb=mix(vb,va,(n-vb[2])/(va[2]-vb[2]));
  const p=pv(va),q=pv(vb);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
function path(p,close=true){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));if(close)g.closePath()}
function hull(ps){ps=ps.slice().sort((a,b)=>a.x-b.x||a.y-b.y);const c=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),r=[];
  for(const d of[0,1]){const s=r.length;for(const p of d?ps.slice().reverse():ps){while(r.length>=s+2&&c(r[r.length-2],r[r.length-1],p)<=0)r.pop();r.push(p)}r.pop()}return r}
const INK='#15101c';
// union of tapered capsules through circles {x,y,r}
function chainPath(cs,grow=0,dx=0,dy=0){g.beginPath();for(let i=0;i<cs.length;i++){const a=cs[i],ar=a.r+grow;g.moveTo(a.x+dx+ar,a.y+dy);g.arc(a.x+dx,a.y+dy,Math.max(.1,ar),0,TAU);
  const b=cs[i+1];if(!b)break;const br=b.r+grow,X=b.x-a.x,Y=b.y-a.y,d=Math.hypot(X,Y);if(d<=Math.abs(ar-br)+.01)continue;
  const t=Math.atan2(Y,X),k=Math.acos(clamp((ar-br)/d,-1,1));const q=[[a,ar,t+k],[a,ar,t-k],[b,br,t-k],[b,br,t+k]];
  // keep winding positive (clockwise on screen) so nonzero fill unions correctly
  q.forEach(([c,r,an],j)=>{const x=c.x+dx+Math.cos(an)*r,y=c.y+dy+Math.sin(an)*r;j?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}}
let LIGHT=[-.55,-.8]; // screen-space direction towards the key light
function cel(cs,base,shade,lw,ink=INK){if(ink){chainPath(cs,lw);g.fillStyle=ink;g.fill()}
  chainPath(cs);g.fillStyle=shade;g.fill();g.save();g.clip();const r=Math.max(...cs.map(c=>c.r))*.42;chainPath(cs,0,LIGHT[0]*r,LIGHT[1]*r*.6);g.fillStyle=base;g.fill();g.restore()}
function celPts(pts,base,shade,lw,off,ink=INK){path(pts);if(ink){g.lineWidth=lw*2;g.strokeStyle=ink;g.lineJoin='round';g.stroke()}g.fillStyle=shade;g.fill();
  g.save();g.clip();g.translate(LIGHT[0]*off,LIGHT[1]*off*.6);path(pts);g.fillStyle=base;g.fill();g.restore()}
const lg=(x0,y0,x1,y1,...st)=>{const G=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,c])=>G.addColorStop(o,c));return G};
const rg=(x,y,r,...st)=>{const G=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,c])=>G.addColorStop(o,c));return G};
const fillAll=(c,a=1,op='source-over')=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.globalCompositeOperation=op;g.fillStyle=c;g.fillRect(0,0,W,H);g.restore()};
// ---------- manga effects ----------
function focusLines(cx,cy,col,seed,n=90,inner=430,a=1,w=1){g.save();g.globalAlpha=a;g.fillStyle=col;for(let i=0;i<n;i++){const h=hash(i+seed*17.3),an=(i+h)/n*TAU,r=inner*(.75+hash(i*3+seed)*.7),wd=(.003+hash(i*7+seed)*.014)*w,R=2300;
  g.beginPath();g.moveTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r*1.35);g.lineTo(cx+Math.cos(an-wd)*R,cy+Math.sin(an-wd)*R);g.lineTo(cx+Math.cos(an+wd)*R,cy+Math.sin(an+wd)*R);g.fill()}g.restore()}
function speedBG(ang,c1,c2,streak,t,n=110,sp=5200){fillAll(c1);g.save();g.translate(W/2,H/2);g.rotate(ang);const L=2300;g.fillStyle=lg(0,-L/2,0,L/2,[0,c1],[.5,c2],[1,c1]);g.fillRect(-L,-L,2*L,2*L);
  for(let i=0;i<n;i++){const h=hash(i),y=(hash(i*5.1)-.5)*L,w=3+Math.pow(hash(i*9.7),3)*46,l=400+h*1500,x=((h*7919+t*sp*(.6+h))%(2*L+l))-L-l;
    g.globalAlpha=.25+.6*hash(i*2.3);g.fillStyle=i%5?streak:'#fff';g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y-w/2);g.lineTo(x+l*1.04,y);g.lineTo(x+l,y+w/2);g.fill()}g.restore()}
function burst(x,y,r,col,seed,n=16,ink){g.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+seed,q=r*(i%2?.42+.12*hash(i+seed):.8+.5*hash(i*3+seed*7));g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();if(ink){g.strokeStyle=ink;g.lineWidth=14;g.lineJoin='miter';g.stroke()}g.fillStyle=col;g.fill()}
function shock(x,y,k,col='#fff',sc=1){const r=eo(k)*900*sc;g.save();g.globalAlpha=1-k;g.strokeStyle=col;g.lineWidth=60*(1-k)*sc+2;g.beginPath();g.ellipse(x,y,r,r,0,0,TAU);g.stroke();g.lineWidth=20*(1-k)+1;g.beginPath();g.ellipse(x,y,r*.68,r*.68,0,0,TAU);g.stroke();g.restore()}
function bolt(x0,y0,x1,y1,col,w,seed,j=60){const p=[];const n=9;for(let i=0;i<=n;i++){const k=i/n,o=i&&i<n?1:0;p.push({x:lerp(x0,x1,k)+(hash(seed+i*3.7)-.5)*2*j*o,y:lerp(y0,y1,k)+(hash(seed*2+i*9.1)-.5)*2*j*o})}
  g.save();g.lineJoin='miter';g.globalCompositeOperation='lighter';for(const[c,m]of[[col,3.4],['#fff',1]]){g.strokeStyle=c;g.globalAlpha=m>1?.45:1;g.lineWidth=w*m;path(p,false);g.stroke()}g.restore()}
function flames(x,yb,w,h,cols,t,n=11){ // layered cel flames
  cols.forEach((c,L)=>{const k=1-L*.27;g.fillStyle=c;g.beginPath();g.moveTo(x-w/2*k,yb);for(let i=0;i<=n*2;i++){const u=i/(n*2),env=Math.pow(Math.sin(u*Math.PI),.7);
    const pk=i%2?.95+.35*Math.sin(t*15+i*2.1+L):.45+.12*Math.sin(t*11+i*4);g.lineTo(x+(u-.5)*w*k+Math.sin(t*9+i)*w*.025,yb-h*k*env*pk)}g.lineTo(x+w/2*k,yb);g.quadraticCurveTo(x+w*.3*k,yb+h*.16*k,x+Math.sin(t*8)*w*.05,yb+h*.2*k);g.quadraticCurveTo(x-w*.3*k,yb+h*.16*k,x-w/2*k,yb);g.fill()})}
let dots;function halftone(a,col='#000',s=14){if(!dots){dots={}}const key=col+s;if(!dots[key]){const c=new OffscreenCanvas(s*2,s*2),q=c.getContext('2d');q.fillStyle=col;for(const[x,y]of[[0,0],[s*2,0],[0,s*2],[s*2,s*2],[s,s]]){q.beginPath();q.arc(x,y,s*.42,0,TAU);q.fill()}dots[key]=c}
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.fillStyle=g.createPattern(dots[key],'repeat');g.fillRect(0,0,W,H);g.restore()}
const bw=()=>{fillAll('#808080',1,'saturation');fillAll('#777',1,'color-dodge');fillAll('#666',1,'color-burn')};
const invert=()=>fillAll('#fff',1,'difference');
const FONT='Kanit';
function text(s,x,y,size,{fill='#fff',ink=INK,lw=.16,rot=0,align='center',it=true,wt=900,sk=0,alpha=1,sc=1}={}){g.save();g.globalAlpha*=alpha;g.translate(x,y);g.rotate(rot);g.transform(sc,0,sk,sc,0,0);g.font=`${it?'italic ':''}${wt} ${size}px ${FONT}`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  if(ink){g.strokeStyle=ink;g.lineWidth=size*lw;g.strokeText(s,0,0)}g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
// hand-lettered style impact word: double outline, slam-in scale, jitter
function sfxWord(s,x,y,size,rot,col,k,seed=1){if(k<0||k>1)return;const sc=lerp(2.2,1,eo(k*5)),j=(1-k)*10;x+=(hash(seed+Math.floor(k*30))-.5)*j;y+=(hash(seed*2+Math.floor(k*30))-.5)*j;const a=k>.85?(1-k)/.15:1;
  text(s,x,y,size,{fill:'#fff',ink:'#fff',lw:.34,rot,sc,alpha:a});text(s,x,y,size,{fill:col,ink:INK,lw:.2,rot,sc,alpha:a})}
function subtitle(who,s,k=1){const cols={TAN:'#ffd23e',PHET:'#7fe3ff',KRAI:'#d9a2ff',PHUPHA:'#ff9d8a'};const L=s.split('|');g.save();g.globalAlpha=clamp(k);const y0=1600-(L.length-1)*42;
  if(who)text(who,W/2,y0-74,38,{fill:cols[who]||'#fff',it:false,wt:700,lw:.24});L.forEach((l,i)=>text(l,W/2,y0+i*80,62,{fill:'#fff',it:false,wt:700,lw:.2}));g.restore()}
let grainC;function finish(f,vig=.5){const G=rg(W/2,H/2,1200,[0,'rgba(0,0,0,0)'],[.62,'rgba(10,0,30,0)'],[1,`rgba(8,0,26,${vig})`]);g.setTransform(1,0,0,1,0,0);g.fillStyle=G;g.fillRect(0,0,W,H)}
