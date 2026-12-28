# "Pip Paints the World" (kids, ages 2-6)

Colours, and the things that have them. The world loses its colour; Pip the bluebird paints it back.

| Colour | Things |
|---|---|
| Red | apple, strawberry, fire truck |
| Orange | carrot, pumpkin, orange |
| Yellow | sun, banana, duck |
| Green | leaf, broccoli, frog |
| Blue | sky, ocean, Pip |
| Purple | grapes, eggplant, butterfly |

Then a quiz (banana, apple, frog) with a pause so children can answer first, and a rainbow finale.
The band gains instruments as the colours come back. Spoken lines are in `audio/lines.py`.

## Rebuild (from `videos/`; engine, cast and setup are in `animal-homes/`)
    python animal-homes/audio/voice.py <model dir> out color-world/audio/lines.py
    python color-world/audio/sound.py out
    FILM=color-world/colors.js node animal-homes/render.cjs out video 1.33334 4
    ffmpeg -i out/picture.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 256k final.mp4
