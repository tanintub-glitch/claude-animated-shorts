# Momo's Tooth
67 s talking cartoon for small kids: a baby shark loses a tooth, looks for it, and grows a new one.
The script is `LINES` in `voice.py`; picture and sound are timed to the `timeline.json` it writes.

    pip install kokoro-onnx scipy     # models/: kokoro-v1.0.onnx + voices-v1.0.bin from the kokoro-onnx releases
    python3 voice.py && python3 audio.py && node render.js video
    ffmpeg -i out/silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac out/momos_tooth.mp4
