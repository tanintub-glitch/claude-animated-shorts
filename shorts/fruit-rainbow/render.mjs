// node render.mjs stills <outdir> <height> t1,t2,...   |   node render.mjs video <out.mp4> <height> [workers]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { createRequire } from 'module'
let pw; try { pw = await import('playwright') } catch { pw = createRequire('/')(process.env.PLAYWRIGHT || execFileSync('npm', ['root', '-g']).toString().trim() + '/playwright') }
const { chromium } = pw
const root = import.meta.dirname, [mode, out, h = '1920', arg] = process.argv.slice(2), FPS = 30
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return s.writeHead(f === root + '/' ? 200 : 404, { 'content-type': 'text/html' }).end(f === root + '/' ? fs.readFileSync(root + '/index.html') : '')
  s.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)) })
await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/?render&h=${h}`
const open = async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage()
  p.on('console', m => m.type() !== 'warning' && console.log('page:', m.text())); p.on('pageerror', e => console.log('page error:', e.message))
  await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 60000 }); return { b, p } }
if (mode === 'stills') { fs.mkdirSync(out, { recursive: true }); const ts = arg.split(','), { b, p } = await open(), t0 = Date.now()
  for (const t of ts) fs.writeFileSync(`${out}/${(+t).toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(await p.evaluate(t => shot(t), +t), 'base64'))
  fs.writeFileSync(`${root}/cues.json`, JSON.stringify(await p.evaluate('cues'), null, 1)); console.log((Date.now() - t0) / ts.length, 'ms/frame'); await b.close() }
else { const dur = JSON.parse(fs.readFileSync(root + '/timeline.json')).duration, N = Math.round(dur * FPS), W = +(arg || 4), dir = out + '.parts'; fs.mkdirSync(dir, { recursive: true }); let done = 0
  // short segments that survive a restart: finished ones are skipped
  const SEG = 60, jobs = []; for (let a = 0; a < N; a += SEG) jobs.push(a)
  const name = a => `${dir}/${String(a).padStart(5, '0')}.mp4`
  await Promise.all([...Array(W)].map(async () => { const { b, p } = await open()
    while (jobs.length) { const a = jobs.shift(), e = Math.min(N, a + SEG); if (fs.existsSync(name(a))) { done += e - a; continue }
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', name(a) + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] })
      for (let i = a; i < e; i++) ff.stdin.write(Buffer.from(await p.evaluate(t => shot(t), i / FPS), 'base64'))
      ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code) throw Error('ffmpeg ' + code)
      fs.renameSync(name(a) + '.tmp.mp4', name(a)); done += e - a; console.log(`${done}/${N}`) }
    await b.close() }))
  fs.writeFileSync(dir + '/list.txt', fs.readdirSync(dir).filter(f => /^\d+\.mp4$/.test(f)).sort().map(f => `file '${path.resolve(dir, f)}'`).join('\n'))
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', dir + '/list.txt', '-c', 'copy', out]); console.log('wrote', out) }
srv.close()
