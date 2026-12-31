# "My Amazing Body" (kids, ages 2-6)

What each body part does. Pip asks "What do our eyes do?", children get a moment to answer, then Mia or Leo shows it.

| Part | What it does | Shown by |
|---|---|---|
| Eyes | see | Mia watches a butterfly and a rainbow |
| Ears | hear | Leo nods along to a drum |
| Nose | smell | Mia smells a flower, then sneezes |
| Mouth | eat and talk | Leo bites an apple and speaks |
| Hands | hold and clap | Mia hugs a teddy, then claps |
| Legs | run and jump | Leo and Mia |
| Brain | think | Mia gets an idea |
| Heart | beats day and night, sends blood around | Leo |

Then a move-along game: touch your nose, clap your hands, stomp your feet, wiggle your whole body.
Spoken lines are in `audio/lines.py`. No words appear on screen.

## Rebuild (from `videos/`; engine, cast and setup are in `animal-homes/`)
    python animal-homes/audio/voice.py <model dir> out body/audio/lines.py
    python body/audio/sound.py out
    FILM=pets/petcast.js,pets/pets.js,body/kids.js,body/body.js node animal-homes/render.cjs out video 1.33334 4
    ffmpeg -i out/picture.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 256k final.mp4
