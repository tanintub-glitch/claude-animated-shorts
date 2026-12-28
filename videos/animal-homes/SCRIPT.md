# "Where Do Animals Live?" (kids, ages 3-7)

Vertical 9:16 short. Host and narrator: Pip, a little bluebird who flies from home to home.
Six types of animals, one home each. No on-screen text (repo rule).

| Scene | Type | Home | Animals | Fact |
|---|---|---|---|---|
| hello | - | hills | Pip | - |
| savanna | mammals | savanna | lion, elephant + calf | fur or hair, babies drink milk |
| ocean | fish | coral reef | clownfish, blue tang, pufferfish | gills, fins |
| desert | reptiles | desert | snake, lizard | dry, scaly skin |
| pond | amphibians | pond | frog, tadpoles | tadpole in water, then land |
| ice | birds | Antarctica | penguins + chick | feathers, eggs |
| garden | insects | garden | bee, butterfly, ladybug | six legs |
| earth | all | Earth | everyone | we share one home |

Facts kept true to life: no polar bears beside penguins (opposite poles), the animals on the reef are
all real fish, and every insect is drawn with six legs.

The spoken lines and their timing live in `audio/voice.py`.

## Rebuild
Picture is Canvas2D in headless Chromium (Playwright): 2.5D cards on a pinhole camera, no GPU needed.
Voice: Kokoro TTS (`af_heart`), model files from the `kokoro-onnx` GitHub release `model-files-v1.0`.

    pip install kokoro-onnx soundfile scipy
    python audio/voice.py <model dir> out        # voice.wav + timeline.json (drives everything)
    python audio/sound.py out                    # score, effects, mix.wav
    node render.cjs out video 1.33334 4          # out/picture.mp4, 1440x2560
    ffmpeg -i out/picture.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 256k final.mp4

`cast.js` holds the characters, `film.js` the worlds, cameras and transitions. The committed mp4 is 1080x1920.
