# One colour per section: every icon in a section uses that section's light fill and dark line colour.
# Light shades in an icon become the section's light colour, dark shades its dark colour; white and ink stay.
# Run: python3 scripts/recolor-icons.py   (re-run after adding icons)
import json, re, os
PAL = {
  'PDF & Documents': ('#B9D7FF', '#2459C4'), 'Photos & Images': ('#FFC2D9', '#C02D69'),
  'Study & Maths': ('#B6F0CB', '#18804A'), 'Money & Finance': ('#FFD2B3', '#BF5413'),
  'Time & Focus': ('#FFE58F', '#946200'), 'Files, QR & Privacy': ('#B2EEEA', '#11736E'),
  'Writing & Text': ('#D9CBFF', '#5B3BC8'), 'Billing & Business': ('#E2DCFF', '#4B45C9'),
  'Career & Office': ('#FFE0DA', '#B23A26'), 'Everyday Life': ('#D8F0A8', '#3C7D1F'),
  'Audio & Video': ('#C9F0FF', '#0B6E8F'), 'Coding Corner': ('#DCE3EC', '#3B4A5E'),
  'Social & Content': ('#F5D0F5', '#9A2A9A'),
}
KEEP = {'#FFFFFF', '#1E1B4B'}
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace('&', 'and')).strip('-')
def lum(h): r, g, b = (int(h[i:i+2], 16) / 255 for i in (1, 3, 5)); return .2126*r + .7152*g + .0722*b
def recolor(path, light, dark):
    s = open(path).read()
    out = re.sub(r'#[0-9A-Fa-f]{6}', lambda m: m[0] if m[0].upper() in KEEP else (light if lum(m[0]) > .55 else dark), s)
    if out != s: open(path, 'w').write(out); return True
    return False
tools = json.load(open('src/data/tools.json'))
done = set(); changed = 0
for t in tools:
    cat = t['cat']; light, dark = PAL[cat]
    for ic in {t['icon'] or f"cat-{slug(cat)}", f"cat-{slug(cat)}"}:
        p = f'public/icons/{ic}.svg'
        if ic in done or not os.path.exists(p): continue
        done.add(ic); changed += recolor(p, light, dark)
print(f'{len(done)} icons checked, {changed} recoloured')
