#!/bin/sh
# contact sheet of the stills in out/
cd "$(dirname "$0")/out" && ffmpeg -y -loglevel error -pattern_type glob -i 's_*.jpg' -vf "scale=${2:-450}:-1,tile=${1:-4x2}" -frames:v 1 sheet.jpg
