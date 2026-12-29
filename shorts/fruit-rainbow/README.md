# The Rainbow That Lost Its Colors

A 65 s vertical short for little kids about fruits and colours. The rainbow has gone grey, and each fruit
leaps up to bring its own colour back. Blue is missing until tiny Blueberry gets brave.

Teaches: strawberry/red, orange/orange, banana/yellow, pear/green, blueberry/blue, grapes/purple, and one simple thing about each.

| File | What it does |
|---|---|
| `audio/voice.py` | The script. Speaks it with Kokoro-82M and writes `timeline.json`, which times everything |
| `src/story.js` | Who does what and when, plus the camera, as pure functions of time |
| `src/fruits.js`, `src/face.js` | The characters: 3D bodies, 2D ink faces, stick limbs |
| `src/world.js`, `src/toon.js` | Meadow, rainbow, clouds, toon shading, ink outlines |
| `audio/mix.py` | Original music and sound effects, ducked under the voice, timed to `cues.json` |
| `render.mjs` | Frame-exact stills and video through headless Chromium |

## Build
Needs Node, Playwright with Chromium, ffmpeg, and Python with `kokoro-onnx soundfile scipy numpy`.
The Kokoro model and voices come from `onnx-community/Kokoro-82M-v1.0-ONNX` on Hugging Face.
```sh
npm install
python audio/voice.py kokoro.onnx voices/          # build/voice.wav + timeline.json
node render.mjs stills build/stills 960 5,20,49    # quick look; also writes cues.json
python audio/mix.py                                # build/premix.wav
ffmpeg -i build/premix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000 build/mix.wav
node render.mjs video build/video.mp4 2560 4       # 1440x2560, 30 fps; restarts where it stopped
ffmpeg -i build/video.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart build/fruit-rainbow.mp4
```
Changed the picture? Delete `build/video.mp4.parts` first, or finished segments are reused.
