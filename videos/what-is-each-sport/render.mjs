// node render.mjs still <t,t,...> <out_prefix> [scale]   |   node render.mjs video <out.mp4> [scale] [workers]
import { createRequire } from 'module'; import fs from 'fs'; import { spawn } from 'child_process'; import { execFileSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const TL = JSON.parse(fs.readFileSync('build/timeline.json')); const [mode, a, b, c] = process.argv.slice(2);
const browser = await chromium.launch();
async function page(scale) {
  const p = await browser.newPage(); p.on('pageerror', e => { console.error('PAGE', e.message); }); const w = Math.round(1080 * scale / 2) * 2, h = Math.round(1920 * scale / 2) * 2;
  await p.setContent(`<canvas id=c width=${w} height=${h}></canvas>`); for (const f of ['engine.js', 'scenes.js']) await p.addScriptTag({ path: f });
  await p.evaluate(([TL, s]) => { window.TL = TL; const x = document.getElementById('c').getContext('2d', { alpha: false }); setCtx(x); window.shot = (T, q) => { x.setTransform(s, 0, 0, s, 0, 0); film(T, TL); return document.getElementById('c').toDataURL('image/jpeg', q).slice(23); }; }, [TL, scale]); return p;
}
if (mode === 'still') { const p = await page(+(c || .5)); for (const t of a.split(',')) fs.writeFileSync(`${b}${(+t).toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(await p.evaluate(t => shot(t, .93), +t), 'base64')); }
else {
  const scale = +(b || 1), n = +(c || 4), N = TL.frames, t0 = Date.now(); let done = 0;
  const files = await Promise.all(Array.from({ length: n }, async (_, k) => {
    const f0 = Math.floor(N * k / n), f1 = Math.floor(N * (k + 1) / n), f = `build/part${k}.mp4`, p = await page(scale);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-threads', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = f0; i < f1; i++) { const buf = Buffer.from(await p.evaluate(t => shot(t, .97), i / 30 + 1e-4), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 200 === 0) console.log(done, '/', N, ((Date.now() - t0) / done).toFixed(0), 'ms/f'); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); return f;
  }));
  fs.writeFileSync('build/parts.txt', files.map(f => `file '${f.slice(6)}'`).join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', 'build/parts.txt', '-c', 'copy', a]);
}
await browser.close();
