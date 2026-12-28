#!/bin/bash
# ./make.sh [pico | piper voice.onnx]  -> what-is-each-sport.mp4 (1440x2560, 30 fps)
set -e; cd "$(dirname "$0")"
python3 voice.py "$@"; node events.mjs; python3 audio.py; node render.mjs video build/pic.mp4 1.33333 4
ffmpeg -y -loglevel error -i build/pic.mp4 -i build/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -movflags +faststart what-is-each-sport.mp4
