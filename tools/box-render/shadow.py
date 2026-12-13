import sys
from PIL import Image, ImageFilter, ImageChops
def with_shadow(src, out_png, out_webp, bgcol=None):
    im = Image.open(src).convert('RGBA')
    bb = im.getbbox(); im = im.crop(bb)
    w, h = im.size
    pad_l, pad_t, pad_r, pad_b = int(w*0.12), int(h*0.06), int(w*0.5), int(h*0.2)
    W, H = w+pad_l+pad_r, h+pad_t+pad_b
    a = im.split()[3]
    def layer(dx, dy, blur, op, squash=1.0):
        c = Image.new('L', (W, H), 0)
        sa = a if squash == 1 else a.resize((w, int(h*squash)))
        c.paste(sa, (pad_l+dx, pad_t+dy + (h-sa.size[1])))
        c = c.filter(ImageFilter.GaussianBlur(blur))
        return c.point(lambda v: int(v*op))
    far = layer(int(w*0.15), int(h*0.045), int(w*0.12), 0.68)
    near = layer(int(w*0.037), int(h*0.013), int(w*0.024), 0.66)
    sh = ImageChops.lighter(far, near)
    # fade the shadow in from the top so it has no visible upper boundary
    mask = Image.new('L', (1, H), 0)
    top, full = pad_t + int(h * 0.02), pad_t + int(h * 0.45)
    for y in range(H):
        t = 0 if y <= top else 1 if y >= full else (y - top) / (full - top)
        mask.putpixel((0, y), int(255 * (t * t * (3 - 2 * t))))
    sh = ImageChops.multiply(sh, mask.resize((W, H)))
    shadow = Image.new('RGBA', (W, H), (9, 37, 31, 0)); shadow.putalpha(sh)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.alpha_composite(shadow); out.alpha_composite(im, (pad_l, pad_t))
    out.thumbnail((1000, 1300), Image.LANCZOS)
    out.save(out_png, optimize=True); out.save(out_webp, quality=90, method=6)
    return out
for n in ['a','b']:
    o = with_shadow(f'p_{n}.png', f'sh_{n}.png', f'sh_{n}.webp')
    bg = Image.new('RGBA', o.size, (242, 248, 247, 255)); bg.alpha_composite(o); bg.convert('RGB').resize((o.size[0]//2, o.size[1]//2)).save(f'sh_{n}_view.jpg')
    print(n, o.size)
