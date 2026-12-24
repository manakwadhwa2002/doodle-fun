"""Tile screenshots into one image: python3 tools/sheet.py out.png a.png b.png ..."""
import sys
from PIL import Image
H = 620
ims = [Image.open(p).convert('RGB') for p in sys.argv[2:]]
ims = [i.resize((max(1, i.width * H // i.height), H)) for i in ims]
out = Image.new('RGB', (sum(i.width + 10 for i in ims), H), 'white'); x = 0
for i in ims: out.paste(i, (x, 0)); x += i.width + 10
out.save(sys.argv[1])
