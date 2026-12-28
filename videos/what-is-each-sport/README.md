# What Is Each Sport?
A 76 s vertical cartoon for young kids: eight sports, one sentence or two each, and a dog who joins in.

- `SCRIPT.md` - narration; edit it and everything re-times itself
- `engine.js` / `scenes.js` - 2D characters in a 3D world (Canvas2D, no libraries); one block per sport
- `voice.py` / `audio.py` - narration with a listening check; original music and synthesized effects
- `./make.sh piper <voice.onnx>` - builds `what-is-each-sport.mp4` (1440x2560, 30 fps). `./make.sh pico` uses a basic offline voice

Needs: Node + Playwright, ffmpeg, Python with numpy, scipy, piper-tts (optional: faster-whisper).
Voice: Piper `en_US-ljspeech-high` (public-domain LJ Speech dataset).
