# Guess the Pet!

A 75-second vertical short (1080x1920, 30 fps) for young children, hosted by Pip the bluebird. Each pet gives one clue, children get a moment to guess, then the pet pops out.

| Pet | Clue | What it does |
|---|---|---|
| Dog | a wagging tail behind a bush | leaps and catches a ball |
| Cat | ear tips in a cardboard box | purrs |
| Rabbit | long ears behind the hay | hops, munches hay |
| Goldfish | bubbles behind a castle | swims in a big, clean tank |
| Hamster | a shadow in a spinning wheel | stuffs seeds in its cheeks |
| Parrot | a voice behind the leaves | copies Pip's words |
| Turtle | a "rock" Pip sits on | hides in its shell |

It ends with what every pet needs (food, water, a cozy home, love) and the question "Which pet do you like best?"

The spoken words are in `audio/lines.py`. No words appear on screen.

## Rebuild

Run from `videos/`. `$O` is a working folder and `$M` holds the Kokoro voice model files.

```
python animal-homes/audio/voice.py $M $O pets/audio/lines.py
python pets/audio/sound.py $O
FILM=pets/petcast.js,pets/pets.js node animal-homes/render.cjs $O video 1.33334 4
ffmpeg -i $O/picture.mp4 -i $O/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest guess-the-pet.mp4
```
