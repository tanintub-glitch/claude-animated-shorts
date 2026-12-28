// node render.cjs <out dir> video [scale] [workers]      -> <out>/picture.mp4
// node render.cjs <out dir> stills 100,200,... [scale]   -> <out>/s_<frame>.jpg
// FILM=<a.js,b.js> loads another short's scenes on top of this engine (see ../color-world)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const [out, mode, A, B] = process.argv.slice(2), tl = JSON.parse(fs.readFileSync(path.join(out, 'timeline.json')));
const scale = +(mode === 'video' ? A : B) || (mode === 'video' ? 1 : .5), w = Math.round(1080 * scale / 2) * 2, h = Math.round(1920 * scale / 2) * 2;
async function open() {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); });
  await p.setContent(`<canvas id=k width=${w} height=${h}></canvas>`);
  for (const f of ['cast.js', 'film.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
  for (const f of (process.env.FILM || '').split(',').filter(Boolean)) await p.addScriptTag({ path: path.resolve(f) });
  await p.evaluate(([tl, s]) => init(document.getElementById('k'), tl, s), [tl, scale]);
  return { b, shot: async f => Buffer.from((await p.evaluate(f => { draw(f); return document.getElementById('k').toDataURL('image/jpeg', .96); }, f)).split(',')[1], 'base64') };
}
(async () => {
  if (mode === 'stills') { const { b, shot } = await open(); for (const f of A.split(',').map(Number)) fs.writeFileSync(`${out}/s_${String(f).padStart(4, '0')}.jpg`, await shot(f)); return b.close(); }
  const n = +B || 4, N = tl.frames, parts = [];
  await Promise.all([...Array(n)].map(async (_, i) => {
    const a = Math.floor(N * i / n), z = Math.floor(N * (i + 1) / n), file = `${out}/part${i}.mp4`; parts[i] = file;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-threads', '1', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const { b, shot } = await open(); for (let f = a; f < z; f++) if (!ff.stdin.write(await shot(f))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  }));
  fs.writeFileSync(`${out}/parts.txt`, parts.map(p => `file '${path.resolve(p)}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${out}/parts.txt`, '-c', 'copy', `${out}/picture.mp4`]);
})();
