// Writes build/events.json: every sound cue, computed by the scenes themselves.
import fs from 'fs'; import vm from 'vm';
const c = vm.createContext({ Math, console }); vm.runInContext(fs.readFileSync('engine.js', 'utf8') + fs.readFileSync('scenes.js', 'utf8') + ';this.S=S', c);
const TL = JSON.parse(fs.readFileSync('build/timeline.json'));
fs.writeFileSync('build/events.json', JSON.stringify(TL.scenes.flatMap(s => c.S[s.id].ev(s.cues, s.dur).map(([t, n, g]) => [Math.max(0, +(s.start + t).toFixed(3)), n, g]))));
