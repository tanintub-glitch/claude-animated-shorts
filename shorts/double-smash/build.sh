#!/bin/sh
set -e
cd "$(dirname "$0")"; mkdir -p out
node render.mjs timeline out/timeline.json
python3 audio.py out/timeline.json out/mix.wav
node render.mjs video out/picture.mp4 4
ffmpeg -v error -y -i out/picture.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -af "volume=-2dB,alimiter=limit=0.8:level=false" -ar 48000 -c:a aac -b:a 192k -movflags +faststart out/double-smash.mp4
