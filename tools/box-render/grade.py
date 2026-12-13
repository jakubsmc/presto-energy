import sys
from PIL import Image, ImageEnhance
src, dst, sat, bri, con = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6])
im = Image.open(src).convert('RGBA'); a = im.split()[3]
rgb = im.convert('RGB')
rgb = ImageEnhance.Color(rgb).enhance(sat)
rgb = ImageEnhance.Brightness(rgb).enhance(bri)
rgb = ImageEnhance.Contrast(rgb).enhance(con)
out = rgb.convert('RGBA'); out.putalpha(a); out.save(dst)
r = out.convert('RGB'); bb = im.getbbox(); x0,y0,x1,y1 = bb
print(dst, r.getpixel((int(x0+(x1-x0)*0.2), int(y0+(y1-y0)*0.75))))
