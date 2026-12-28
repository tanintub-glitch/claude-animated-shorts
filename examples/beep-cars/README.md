# Beep and the Busy Cars

A 79 s vertical cartoon (1080x1920, 30 fps) for young children: Beep, a little red car, meets the school bus, fire truck,
ambulance, dump truck and race car, learns how a car goes, and finds out his own job.

Finished film: `beep-and-the-busy-cars.mp4`

| File | What it is |
|---|---|
| `src/story.js` | shot list, cameras, acting; `CUE` holds every time the sound also uses |
| `src/cars.js`, `src/world.js`, `src/people.js`, `src/engine.js` | vehicles, sets, people, toon + ink look |
| `audio/voice.py` | script and voices (Kokoro-82M, Apache-2.0); writes `src/timeline.json` |
| `audio/sound.py` | original music, effects and mix |
| `render.mjs` | stills and video (needs Playwright + ffmpeg) |

Rebuild: `npm i`, `node render.mjs cues build/cues.json`, `node render.mjs video out/beep.mp4`,
`python audio/sound.py build/cues.json voice.wav mix.wav`, then mux with ffmpeg. After changing `src/`, delete
`out/beep.mp4.frames` (finished frames are reused). Python needs numpy, scipy, soundfile and kokoro-onnx.
