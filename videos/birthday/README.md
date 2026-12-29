# Birthday short
30 s vertical cartoon (Canvas2D, rendered in Chromium). Put the photo at `private/photo.jpg` (git-ignored), then:

    node render.js video && python3 audio.py
    ffmpeg -i out/silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac out/happy_birthday.mp4

`node render.js stills 1,8,24` renders single frames. Font: Luckiest Guy (Apache 2.0).
