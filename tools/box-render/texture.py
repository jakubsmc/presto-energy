import sys, random
from PIL import Image, ImageFilter, ImageChops
src, dst, amt = sys.argv[1], sys.argv[2], float(sys.argv[3])
im = Image.open(src).convert('RGBA'); a = im.split()[3]
W, H = im.size
random.seed(7)
# fine paper grain (1-2 px) + coarser mottling, monochrome
fine = Image.effect_noise((W, H), 60).filter(ImageFilter.GaussianBlur(0.6))
coarse = Image.effect_noise((W // 6, H // 6), 40).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
noise = ImageChops.add(fine.point(lambda v: v * 0.7), coarse.point(lambda v: v * 0.3))
# map 128 -> no change; apply as soft-light style brightness modulation
rgb = im.convert('RGB')
px = rgb.load(); nz = noise.load(); al = a.load()
for y in range(H):
    for x in range(W):
        if al[x, y] == 0: continue
        d = (nz[x, y] - 128) / 128 * amt
        r, g, b = px[x, y]
        px[x, y] = (max(0, min(255, int(r * (1 + d)))), max(0, min(255, int(g * (1 + d)))), max(0, min(255, int(b * (1 + d)))))
out = rgb.convert('RGBA'); out.putalpha(a); out.save(dst)
