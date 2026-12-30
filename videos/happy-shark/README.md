# Happy Shark
32 s vertical cartoon: a shark's toothy smile scares every fish away, until a tiny fish smiles back.
Shares the drawing kit in `../birthday/` (`toon.js`, `world.js`, font).

    node render.js video && python3 audio.py
    ffmpeg -i out/silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac out/happy_shark.mp4
