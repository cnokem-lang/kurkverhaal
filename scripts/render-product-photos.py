import sys
from PIL import Image
from corkbox import render, glass_prop, plant_prop

# slug, title, date, wall, wall kind, fill, font family, props
DESIGNS = [
    ('kurkenbox', 'Jullie namen', '14 · 06 · 2025', '#E9DCC7', 'plain', 0.5, 'Inter Display', [plant_prop(1010, 800)]),
    ('kurkenbox-bruiloft', 'Sanne & Daan', '14 · 06 · 2025', '#F2E8DA', 'plain', 0.45, 'DejaVu Serif', [plant_prop(1010, 800)]),
    ('kurkenbox-samen', 'Lisa & Tom', 'ONS EERSTE HUIS', '#DCE7DD', 'panel', 0.6, 'Inter Display', [glass_prop(980, 820)]),
    ('kurkenbox-jubileum', 'Jubileum 25', '1999 · 2024', '#2C4A3A', 'plain', 0.75, 'DejaVu Serif', [glass_prop(1000, 830)]),
    ('kurkenbox-familie', 'Familie de Vries', 'SINDS 1998', '#C9D9E4', 'panel', 0.7, 'Inter Display', []),
    ('kurkenbox-vrienden', 'Wijnclub Proost', 'ELKE KURK EEN VERHAAL', '#8E5B3E', 'brick', 0.85, 'Inter Display', []),
    ('kurkenbox-verjaardag', 'Mark 50', 'PROOST OP 50 JAAR', '#D9B98A', 'plain', 0.55, 'Inter Display', [glass_prop(990, 830)]),
    ('kurkenbox-zakelijk', 'Studio Noord', 'PROOST OP 10 JAAR', '#E4E1DA', 'panel', 0.65, 'Inter Display', [plant_prop(1030, 800)]),
]

out = sys.argv[1]
for i, (slug, title, date, wall, kind, fill, fam, props) in enumerate(DESIGNS):
    a = f'/tmp/{slug}-a.jpg'; b = f'/tmp/{slug}-b.jpg'
    render(a, 100 + i, wall, kind, 520, 680, title, date, fill, 0.0, 1.0, props, title_family=fam)
    render(b, 200 + i, wall, kind, 520, 680, title, date, max(fill, 0.8), 0.0, 1.9, [], top=40, title_family=fam)
    for src, n in ((a, 1), (b, 2)):
        im = Image.open(src).crop((150, 0, 1050, 900)).resize((800, 800), Image.LANCZOS)
        im.save(f'{out}/{slug}-{n}.jpg', quality=82, progressive=True)
    print(slug)
