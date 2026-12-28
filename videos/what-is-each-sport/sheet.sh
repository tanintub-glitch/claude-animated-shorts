#!/bin/bash
# sheet.sh out.jpg cols t,t,t...  -> contact sheet of stills
rm -f build/s_*.jpg; node render.mjs still "$3" build/s_ ${4:-0.4} && ffmpeg -y -loglevel error -pattern_type glob -i 'build/s_*.jpg' -vf "tile=${2}x$(( ($(ls build/s_*.jpg|wc -l)+$2-1)/$2 )):padding=6" -frames:v 1 "$1"
