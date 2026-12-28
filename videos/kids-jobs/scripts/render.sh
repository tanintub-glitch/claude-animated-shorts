#!/bin/bash
# Full render: picture (Remotion) + sound (audio/mix.py output) -> out/kids-jobs.mp4.
# Software WebGL uses one core per browser, so the frames are split over JOBS separate browsers and joined.
set -e; cd "$(dirname "$0")/.."; mkdir -p out/parts; rm -f out/parts/*
B=${CHROME:-$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1)}
J=${JOBS:-4}; N=$(node -p 'Math.round(JSON.parse(require("fs").readFileSync("src/timing.json")).dur*30)')
npx remotion bundle src/index.tsx --out-dir=out/bundle --log=error
for i in $(seq 0 $((J - 1))); do
  a=$((N * i / J)); b=$((N * (i + 1) / J - 1))
  npx remotion render out/bundle KidsJobs out/parts/$i.mp4 --frames=$a-$b ${B:+--browser-executable="$B"} --chrome-mode=headless-shell --gl=${GL:-swangle} --concurrency=1 \
    --codec=h264 --crf=17 --jpeg-quality=95 --muted --log=error & P="$P $!"
done
for p in $P; do wait $p; done
for i in $(seq 0 $((J - 1))); do echo "file '$i.mp4'"; done > out/parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/parts/list.txt -i out/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -movflags +faststart out/kids-jobs.mp4
echo done
