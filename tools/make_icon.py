"""Draw the installer icon (gold crescent and star on dark ember) -> installer/assets/icon.ico and docs/img/logo.png.

Usage: python tools/make_icon.py   (needs Pillow)
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SS = 4  # supersampling


def gradient(size, inner, outer, center=(0.42, 0.38)):
    """Radial gradient, inner colour at `center`, outer at the far corner."""
    img = Image.new('RGB', (size, size))
    px = img.load()
    cx, cy = center[0] * size, center[1] * size
    far = math.hypot(max(cx, size - cx), max(cy, size - cy))
    for y in range(size):
        for x in range(size):
            t = min(1, math.hypot(x - cx, y - cy) / far) ** 1.2
            px[x, y] = tuple(round(a + (b - a) * t) for a, b in zip(inner, outer))
    return img


def gold(size):
    img = Image.new('RGB', (1, size))
    for y in range(size):
        t = y / (size - 1)
        img.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip((250, 230, 185), (196, 146, 76))))
    return img.resize((size, size))


def render(n):
    s = n * SS
    r = round(s * (0.16 if n <= 24 else 0.22))
    shape = Image.new('L', (s, s))
    ImageDraw.Draw(shape).rounded_rectangle((0, 0, s - 1, s - 1), r, fill=255)
    bg = gradient(s // 4, (78, 32, 20), (16, 12, 10)).resize((s, s), Image.BICUBIC)

    mark = Image.new('L', (s, s))
    d = ImageDraw.Draw(mark)
    circle = lambda cx, cy, rr, fill: d.ellipse(((cx - rr) * s, (cy - rr) * s, (cx + rr) * s, (cy + rr) * s), fill=fill)
    circle(0.43, 0.5, 0.29, 255)
    circle(0.505, 0.5, 0.235, 0)
    # five-pointed star, one point toward the crescent
    cx, cy, ro, ri = 0.715, 0.5, 0.12, 0.048
    pts = [((cx + (ro if i % 2 == 0 else ri) * math.cos(math.pi + i * math.pi / 5)) * s,
            (cy + (ro if i % 2 == 0 else ri) * math.sin(math.pi + i * math.pi / 5)) * s) for i in range(10)]
    d.polygon(pts, fill=255)

    out = Image.new('RGBA', (s, s))
    out.paste(bg, mask=shape)
    out.paste(gold(s), mask=mark)
    if n >= 48:  # thin gold frame, lost at small sizes
        frame = Image.new('L', (s, s))
        fd = ImageDraw.Draw(frame)
        w, inset = max(SS, s // 90), s * 0.045
        fd.rounded_rectangle((inset, inset, s - inset, s - inset), r * 0.8, outline=110, width=w)
        out.paste((210, 168, 103), mask=ImageChops.multiply(frame, shape))
    return out.resize((n, n), Image.LANCZOS)


sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256]
images = [render(n) for n in sizes]
icon = ROOT / 'installer' / 'assets' / 'icon.ico'
images[-1].save(icon, sizes=[(n, n) for n in sizes], append_images=images[:-1])
render(512).save(ROOT / 'docs' / 'img' / 'logo.png')
check = Image.open(icon)
assert sorted(check.info['sizes']) == sorted((n, n) for n in sizes), check.info['sizes']
print('wrote', icon, sorted(check.info['sizes']))
