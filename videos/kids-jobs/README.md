# What Do Grown-Ups Do All Day?
A 58 s vertical cartoon for children (about 4-8) on what different jobs do: baker, firefighter, doctor, teacher, builder,
farmer, garbage collector, pilot and astronaut. 1080x1920, 30 fps, no captions.

| Path | What it is |
|---|---|
| `SCRIPT.md` | The narration, one line per scene |
| `voice/voice.wav`, `src/timing.json` | Narration (Kokoro TTS, voice `af_heart`) and its word timings |
| `src/sets.ts` | One 3D set per job: scenery, action, camera |
| `src/people.ts` | The characters: uniforms, hats, hair, poses |
| `src/engine.ts` | Renderer, light moods, shape helpers, iris transition |
| `src/toon.ts`, `ink.ts`, `shade.ts` | From `templates/bridge/` (toon.ts: some helpers exported) |
| `audio/mix.py` | Original music, sound effects and the mix (uses `templates/audio/`) |

## Make it
```
npm install
python audio/mix.py        # needs numpy + scipy -> out/mix.wav
npm run render             # -> out/kids-jobs.mp4
scripts/look.sh name 4 400 fire:1.2 farmer:3.5     # contact sheet of stills (scene:seconds)
```
New words: edit `SCRIPT.md`, run `MODELS=<dir> python audio/voice.py` (see its header), then check the action times in `src/sets.ts`.
