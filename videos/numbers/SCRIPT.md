# "Count with Pip!" (kids, ages 2-6)

How to count from 1 to 10. In each scene Pip asks "How many?", a star bounces onto one thing for each number said, and the last number is the answer.

| Number | Things | Place |
|---|---|---|
| 1 | elephant | savanna |
| 2 | puppies | meadow |
| 3 | frogs | pond |
| 4 | fish | ocean |
| 5 | butterflies | flowers |
| 6 | bees | sunflowers |
| 7 | ladybugs | leaf |
| 8 | chicks | ice |
| 9 | balloons | sky |
| 10 | stars | night |

Then a rocket countdown from 10 to 1, and all ten numbers dance. Each number has its own note, one step higher than the last. Numerals are part of the lesson; there are no captions. Spoken lines are in `audio/lines.py`.

## Rebuild (from `videos/`; engine, cast and setup are in `animal-homes/`)
    python animal-homes/audio/voice.py <model dir> out numbers/audio/lines.py
    python numbers/audio/sound.py out
    FILM=pets/petcast.js,numbers/numbers.js node animal-homes/render.cjs out video 1.33334 4
    ffmpeg -i out/picture.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 256k final.mp4
