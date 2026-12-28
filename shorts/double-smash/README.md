# DOUBLE SMASH

A 105 s vertical (1080x1920, 30 fps) sports-anime short. Tan and Phet of Montfort, Thailand, fight back from 15-20
in the final game to win the National Cup badminton doubles, 22-20.

Everything is code: characters are 3D skeletons drawn as inked, cel-shaded Canvas2D figures; score and effects are synthesised.

| File | What it is |
|---|---|
| `src/engine.js` | math, camera, ink and cel helpers, manga effects |
| `src/char.js` | cast, poses, IK, body and face drawing |
| `src/world.js` | Montfort exterior, arena, net, shuttlecock |
| `src/story.js` | shot list, dialogue, sound events |
| `audio.py` | music and SFX, timed from the shot list |
| `render.mjs` | frame renderer and contact sheets |

Open `index.html` in a browser for a silent looping preview. To render (needs Playwright, ffmpeg, numpy, scipy):

    ./build.sh        # writes out/double-smash.mp4

Contains brief flashes on smash impacts. The font is Kanit (SIL OFL, `fonts/LICENSE`).
