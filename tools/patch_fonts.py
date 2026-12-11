"""
Add the Turkish letters the game's fonts lack (ş Ş ğ Ğ ı İ), so the game stops drawing them with a
fallback font. Fontin regular/bold/italic (body text) and Optimus Princeps (buttons, small caps) lack
them; fontin-smallcaps already has them.

    python tools/patch_fonts.py   # tools/fonts/<font>_original.ttf -> <font>_patched.ttf

Each new glyph is a composite of letters and accents already in the font (s + cedilla, g + breve,
I + dotaccent), so it matches the font's own drawing. Import with: pwsh tools/ggpk.ps1
"""
import math
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent

FONTS = Path(__file__).parent / 'fonts'
# new glyph: (codepoint, base, accent, base is a capital)
NEW = {
    'scedilla': (0x015F, 's', 'cedilla', False),
    'Scedilla': (0x015E, 'S', 'cedilla', True),
    'gbreve': (0x011F, 'g', 'breve', False),
    'Gbreve': (0x011E, 'G', 'breve', True),
    'Idotaccent': (0x0130, 'I', 'dotaccent', True),
}
DOTLESS_I = 0x0131  # a small-caps font draws 'i' without a dot, so ı can reuse it


def patch(font):
    glyf, hmtx = font['glyf'], font['hmtx']
    # place accents the way the font places them on ö/Ö (above) and ç/Ç (below)
    dieresis = glyf['dieresis'].yMax - glyf['dieresis'].yMin
    above = {cap: glyf[a + 'dieresis'].yMax - dieresis - glyf[a].yMax for cap, a in ((False, 'o'), (True, 'O'))}
    below = {cap: glyf[c + 'cedilla'].yMin - glyf[c].yMin for cap, c in ((False, 'c'), (True, 'C'))}
    slant = math.tan(math.radians(-font['post'].italicAngle))
    order = font.getGlyphOrder()
    for name, (cp, base, accent, cap) in NEW.items():
        b, a = glyf[base], glyf[accent]
        if accent == 'cedilla':
            dy = b.yMin + below[cap] - a.yMin
        else:
            dy = b.yMax + above[cap] - a.yMin
        # center the accent on the base, following the italic slant to the accent's height
        dx = (b.xMin + b.xMax - a.xMin - a.xMax) / 2 + slant * ((a.yMin + a.yMax) / 2 + dy - (b.yMin + b.yMax) / 2)
        g = Glyph()
        g.numberOfContours = -1
        g.components = []
        for gname, x, y in ((base, 0, 0), (accent, round(dx), round(dy))):
            c = GlyphComponent()
            c.glyphName, c.x, c.y, c.flags = gname, x, y, 0
            g.components.append(c)
        g.components[0].flags = 0x0200  # USE_MY_METRICS: take advance and side bearing from the base
        if name not in order:
            order.append(name)
        glyf[name] = g
        hmtx[name] = hmtx[base]
        for t in font['cmap'].tables:
            if t.isUnicode():
                t.cmap[cp] = name
    for t in font['cmap'].tables:
        if t.isUnicode():
            t.cmap.setdefault(DOTLESS_I, 'dotlessi' if 'dotlessi' in glyf else 'i')
    font.setGlyphOrder(order)
    glyf.glyphOrder = order
    font['maxp'].numGlyphs = len(order)


def main():
    for src in sorted(FONTS.glob('*_original.ttf')):
        dst = src.with_name(src.name.replace('_original', '_patched'))
        font = TTFont(src)
        patch(font)
        font.save(dst)
        check = TTFont(dst).getBestCmap()
        assert all(check.get(cp) == name for name, (cp, *_) in NEW.items()), f'{dst.name}: cmap missing new glyphs'
        assert DOTLESS_I in check, f'{dst.name}: no dotless i'
        print(f'{src.name} -> {dst.name}')


if __name__ == '__main__':
    main()
