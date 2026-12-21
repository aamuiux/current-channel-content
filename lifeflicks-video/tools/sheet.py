# Contact sheet: python3 tools/sheet.py out.jpg f1.png f2.png ... (7 per row, labelled)
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
w, h = 270, 480
cols = 7
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (h + 20)), 'white')
d = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, files)):
    x, y = (i % cols) * w, (i // cols) * (h + 20)
    sheet.paste(im.resize((w, h)), (x, y + 20))
    d.text((x + 4, y + 4), f.split('/')[-1].replace('.png', ''), fill='black')
sheet.save(out, quality=88)
