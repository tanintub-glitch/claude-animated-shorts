# python scripts/sheet.py out.jpg cols width img...
import sys; from PIL import Image, ImageDraw
o, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]; h = w * 16 // 9
S = Image.new("RGB", (c * w, -(-len(fs) // c) * h))
for i, f in enumerate(fs): im = Image.open(f).convert("RGB").resize((w, h)); ImageDraw.Draw(im).text((5, 5), f.split("/")[-1], fill="yellow", stroke_width=2, stroke_fill="black"); S.paste(im, (i % c * w, i // c * h))
S.save(o, quality=88)
