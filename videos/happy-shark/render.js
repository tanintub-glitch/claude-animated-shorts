// node render.js stills 1,5.5,8   |   node render.js video
const {chromium}=require('playwright'),{spawn}=require('child_process'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,arg]=process.argv,FPS=30;process.chdir(__dirname);fs.mkdirSync('out',{recursive:true});
(async()=>{
  const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'..',path.normalize(q.url));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
  await new Promise(r=>srv.on('listening',r));const b=await chromium.launch();
  const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://127.0.0.1:${srv.address().port}/happy-shark/index.html`);await p.evaluate(()=>boot());return p};
  const shot=async(p,t)=>Buffer.from(await p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.96).slice(23)},t),'base64');
  if(mode==='stills'){const p=await open();for(const t of arg.split(','))fs.writeFileSync(`out/s_${(+t).toFixed(2).padStart(5,'0')}.jpg`,await shot(p,+t))}
  else{const pages=await Promise.all([0,1,2,3].map(open)),N=Math.round(await pages[0].evaluate(()=>DUR)*FPS);
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','out/silent.mp4'],{stdio:['pipe','inherit','inherit']});
    for(let i=0;i<N;i+=4){const fr=await Promise.all(pages.map((p,k)=>i+k<N?shot(p,(i+k)/FPS):null));for(const f of fr)if(f&&!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))}
    ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('frames',N)}
  await b.close();srv.close()})();
