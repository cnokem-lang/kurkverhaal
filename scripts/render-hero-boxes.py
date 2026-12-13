"""Renders cork box scenes for the Kurkverhaal hero gallery.

Each scene: a wall, a walnut-stained pine shadow box with a glass front, corks inside
(lying at random angles, some with wine-stained ends), a cream printed name plate, a
soft shadow and glass reflections. Output: 1200x900 JPEG.
"""
import math
import random
import sys

import cairocffi as cairo
import numpy as np
from PIL import Image, ImageFilter

W, H = 1200, 900


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def wall(ctx, base, rng, kind):
    r, g, b = hexrgb(base)
    grad = cairo.LinearGradient(0, 0, W, H)
    grad.add_color_stop_rgb(0, min(1, r * 1.08), min(1, g * 1.08), min(1, b * 1.08))
    grad.add_color_stop_rgb(1, r * 0.82, g * 0.82, b * 0.82)
    ctx.set_source(grad)
    ctx.paint()
    if kind == 'brick':
        ctx.set_source_rgba(0, 0, 0, 0.07)
        ctx.set_line_width(3)
        for row, y in enumerate(range(0, H, 46)):
            ctx.move_to(0, y); ctx.line_to(W, y); ctx.stroke()
            off = 0 if row % 2 else 70
            for x in range(off, W, 140):
                ctx.move_to(x, y); ctx.line_to(x, y + 46); ctx.stroke()
    elif kind == 'panel':
        ctx.set_source_rgba(0, 0, 0, 0.06)
        ctx.set_line_width(2)
        for x in range(0, W, 90):
            ctx.move_to(x, 0); ctx.line_to(x, H); ctx.stroke()


def rounded(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def wood(ctx, x, y, w, h, rng, vertical):
    # walnut stain ("Noten") over pine, satin finish
    grad = cairo.LinearGradient(x, y, x + w, y + h)
    grad.add_color_stop_rgb(0, *hexrgb('#6B4428'))
    grad.add_color_stop_rgb(0.5, *hexrgb('#55351F'))
    grad.add_color_stop_rgb(1, *hexrgb('#432916'))
    ctx.rectangle(x, y, w, h)
    ctx.set_source(grad)
    ctx.fill()
    # grain
    ctx.save()
    ctx.rectangle(x, y, w, h)
    ctx.clip()
    n = int((w if vertical else h) / 3)
    for i in range(n):
        a = rng.uniform(0.04, 0.13)
        ctx.set_source_rgba(0.16, 0.09, 0.04, a) if rng.random() < 0.7 else ctx.set_source_rgba(0.55, 0.36, 0.2, a * 0.8)
        ctx.set_line_width(rng.uniform(0.6, 2.2))
        if vertical:
            px = x + rng.uniform(0, w)
            ctx.move_to(px, y)
            ctx.curve_to(px + rng.uniform(-6, 6), y + h * 0.33, px + rng.uniform(-6, 6), y + h * 0.66, px + rng.uniform(-4, 4), y + h)
        else:
            py = y + rng.uniform(0, h)
            ctx.move_to(x, py)
            ctx.curve_to(x + w * 0.33, py + rng.uniform(-6, 6), x + w * 0.66, py + rng.uniform(-6, 6), x + w, py + rng.uniform(-4, 4))
        ctx.stroke()
    # a knot or two (pine)
    for _ in range(rng.randint(0, 1)):
        kx, ky = x + rng.uniform(0.2, 0.8) * w, y + rng.uniform(0.2, 0.8) * h
        for k in range(5, 0, -1):
            ctx.set_source_rgba(0.2, 0.11, 0.05, 0.08)
            ctx.save(); ctx.translate(kx, ky); ctx.scale(1.0, 0.55)
            ctx.arc(0, 0, k * 2.2, 0, 2 * math.pi); ctx.restore(); ctx.fill()
    ctx.restore()


def cork(ctx, cx, cy, length, dia, angle, rng, stained):
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    x, y = -length / 2, -dia / 2
    tone = rng.uniform(-0.06, 0.06)
    grad = cairo.LinearGradient(0, y, 0, y + dia)
    grad.add_color_stop_rgb(0, 0.86 + tone, 0.72 + tone, 0.52 + tone)
    grad.add_color_stop_rgb(0.45, 0.80 + tone, 0.64 + tone, 0.44 + tone)
    grad.add_color_stop_rgb(1, 0.55 + tone, 0.40 + tone, 0.25 + tone)
    rounded(ctx, x, y, length, dia, dia * 0.18)
    ctx.set_source(grad)
    ctx.fill_preserve()
    ctx.set_source_rgba(0.3, 0.18, 0.09, 0.35)
    ctx.set_line_width(1)
    ctx.stroke()
    # cork pores
    for _ in range(int(length * dia / 40)):
        px, py = rng.uniform(x + 2, x + length - 2), rng.uniform(y + 2, y + dia - 2)
        ctx.set_source_rgba(0.35, 0.22, 0.1, rng.uniform(0.25, 0.6))
        ctx.arc(px, py, rng.uniform(0.5, 1.6), 0, 2 * math.pi)
        ctx.fill()
    # wine stain at one end
    if stained:
        sg = cairo.LinearGradient(x, 0, x + length * 0.28, 0)
        sg.add_color_stop_rgba(0, 0.42, 0.05, 0.16, 0.95)
        sg.add_color_stop_rgba(1, 0.42, 0.05, 0.16, 0.0)
        rounded(ctx, x, y, length * 0.3, dia, dia * 0.18)
        ctx.set_source(sg)
        ctx.fill()
    # printed winery band on some corks
    if rng.random() < 0.35:
        ctx.set_source_rgba(0.35, 0.18, 0.1, 0.35)
        ctx.rectangle(x + length * 0.42, y + 2, length * 0.16, dia - 4)
        ctx.fill()
    ctx.restore()


def text_center(ctx, txt, cx, y, size, rgb, family='Inter', weight=cairo.FONT_WEIGHT_BOLD, spacing=0.0, maxw=None):
    ctx.select_font_face(family, cairo.FONT_SLANT_NORMAL, weight)
    ctx.set_font_size(size)
    ext = ctx.text_extents(txt)
    total = ext[4] + spacing * max(0, len(txt) - 1)
    if maxw and total > maxw:
        size *= maxw / total
        ctx.set_font_size(size)
        ext = ctx.text_extents(txt)
        total = ext[4] + spacing * size / size * max(0, len(txt) - 1)
    ctx.set_source_rgb(*rgb)
    if spacing:
        x = cx - total / 2
        for ch in txt:
            ctx.move_to(x, y); ctx.show_text(ch)
            x += ctx.text_extents(ch)[4] + spacing
    else:
        ctx.move_to(cx - ext[4] / 2 - ext[0] * 0, y)
        ctx.show_text(txt)


def render(out, seed, wall_color, wall_kind, box_w, box_h, title, date, fill, tilt=0.0, scale=1.0, props=()):
    rng = random.Random(seed)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    wall(ctx, wall_color, rng, wall_kind)

    bw, bh = box_w * scale, box_h * scale
    bx, by = (W - bw) / 2, (H - bh) / 2 - 10

    # soft drop shadow (drawn into its own layer and blurred with Pillow below)
    shadow = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    sctx = cairo.Context(shadow)
    sctx.set_source_rgba(0, 0, 0, 0.55)
    rounded(sctx, bx + 18, by + 30, bw, bh, 6)
    sctx.fill()
    shadow_img = Image.frombuffer('RGBA', (W, H), bytes(shadow.get_data()), 'raw', 'BGRA', 0, 1).filter(ImageFilter.GaussianBlur(26))
    base_img = Image.frombuffer('RGBA', (W, H), bytes(surf.get_data()), 'raw', 'BGRA', 0, 1)
    base_img = Image.alpha_composite(base_img, shadow_img)
    # back to cairo
    arr = np.array(base_img)[:, :, [2, 1, 0, 3]].copy()
    surf = cairo.ImageSurface.create_for_data(bytearray(arr.tobytes()), cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)

    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.rotate(tilt)
    ctx.translate(-W / 2, -H / 2)

    fw = 34 * scale  # frame width
    # frame: four wooden sides
    wood(ctx, bx, by, bw, fw, rng, False)
    wood(ctx, bx, by + bh - fw, bw, fw, rng, False)
    wood(ctx, bx, by, fw, bh, rng, True)
    wood(ctx, bx + bw - fw, by, fw, bh, rng, True)
    # mitre lines
    ctx.set_source_rgba(0.12, 0.06, 0.02, 0.5)
    ctx.set_line_width(1.2)
    for (x1, y1, x2, y2) in [(bx, by, bx + fw, by + fw), (bx + bw, by, bx + bw - fw, by + fw),
                             (bx, by + bh, bx + fw, by + bh - fw), (bx + bw, by + bh, bx + bw - fw, by + bh - fw)]:
        ctx.move_to(x1, y1); ctx.line_to(x2, y2); ctx.stroke()

    ix, iy, iw, ih = bx + fw, by + fw, bw - 2 * fw, bh - 2 * fw
    # inside: dark back panel with inner shadow
    ctx.rectangle(ix, iy, iw, ih)
    ctx.set_source_rgb(*hexrgb('#2E1D12'))
    ctx.fill()

    # name plate (printed, full colour) at the top of the inside
    plate_h = ih * 0.24
    ctx.rectangle(ix, iy, iw, plate_h)
    ctx.set_source_rgb(*hexrgb('#F2E8DA'))
    ctx.fill()
    # little pop lines like the logo, above the title
    cx = ix + iw / 2
    ctx.set_source_rgb(*hexrgb('#D9B98A'))
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_width(4 * scale)
    for dx, dy1, dy2 in [(-16, -2, -12), (0, -4, -18), (16, -2, -12)]:
        sx = cx + dx * scale
        ctx.move_to(sx, iy + plate_h * 0.22 + dy1 * scale)
        ctx.line_to(sx + dx * 0.5 * scale, iy + plate_h * 0.22 + dy2 * scale)
        ctx.stroke()
    text_center(ctx, title, cx, iy + plate_h * 0.62, plate_h * 0.34, hexrgb('#1F3A2C'), 'Inter Display', cairo.FONT_WEIGHT_BOLD, maxw=iw * 0.86)
    if date:
        text_center(ctx, date, cx, iy + plate_h * 0.88, plate_h * 0.13, hexrgb('#B8854A'), 'Inter', cairo.FONT_WEIGHT_BOLD, spacing=plate_h * 0.035)

    # corks, filled from the bottom up to the fill level
    ctx.save()
    ctx.rectangle(ix, iy + plate_h, iw, ih - plate_h)
    ctx.clip()
    dia = 21 * scale
    length = 50 * scale
    top = iy + plate_h + (ih - plate_h) * (1 - fill)
    y = iy + ih - dia * 0.45
    while y > top - dia:
        x = ix - length * 0.2 + rng.uniform(0, length * 0.5)
        while x < ix + iw + length * 0.2:
            ang = rng.gauss(0, 0.35) + (math.pi / 2 if rng.random() < 0.22 else 0)
            cork(ctx, x, y + rng.uniform(-4, 4), length * rng.uniform(0.9, 1.06), dia * rng.uniform(0.92, 1.08), ang, rng, rng.random() < 0.55)
            x += length * rng.uniform(0.82, 1.0)
        y -= dia * 0.78
    ctx.restore()

    # inner shadow of the frame on the contents
    for i in range(14):
        a = 0.05 * (1 - i / 14)
        ctx.set_source_rgba(0, 0, 0, a)
        ctx.set_line_width(2)
        ctx.rectangle(ix + i, iy + i, iw - 2 * i, ih - 2 * i)
        ctx.stroke()

    # glass: faint tint and two diagonal reflections
    ctx.save()
    ctx.rectangle(ix, iy, iw, ih)
    ctx.clip()
    ctx.set_source_rgba(1, 1, 1, 0.035)
    ctx.paint()
    for off, wdt, a in [(0.18, 0.16, 0.10), (0.42, 0.05, 0.08)]:
        g = cairo.LinearGradient(ix, iy, ix + iw, iy + ih)
        g.add_color_stop_rgba(max(0, off - 0.001), 1, 1, 1, 0)
        g.add_color_stop_rgba(off, 1, 1, 1, a)
        g.add_color_stop_rgba(off + wdt, 1, 1, 1, 0)
        g.add_color_stop_rgba(1, 1, 1, 1, 0)
        ctx.set_source(g)
        ctx.paint()
    ctx.restore()

    # cork slot at the top of the frame
    ctx.set_source_rgba(0.08, 0.04, 0.02, 0.9)
    rounded(ctx, bx + bw / 2 - 34 * scale, by + fw * 0.32, 68 * scale, fw * 0.36, fw * 0.18)
    ctx.fill()
    # frame edge highlight (satin)
    ctx.set_source_rgba(1, 0.92, 0.8, 0.18)
    ctx.set_line_width(1.5)
    ctx.rectangle(bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5)
    ctx.stroke()
    ctx.restore()

    for prop in props:
        prop(ctx, rng)

    img = Image.frombuffer('RGBA', (W, H), bytes(surf.get_data()), 'raw', 'BGRA', 0, 1).convert('RGB')
    # subtle vignette and grain for a photographic feel
    vig = Image.new('L', (W, H), 0)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    mask = np.clip((d - 0.55) / 0.9, 0, 1) * 70
    arr = np.array(img).astype(np.int16) - mask[..., None].astype(np.int16)
    noise = np.random.default_rng(seed).normal(0, 3.2, arr.shape[:2])[..., None]
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    Image.fromarray(arr).save(out, quality=86)


def glass_prop(x, y, s=1.0):
    def draw(ctx, rng):
        # a wine glass beside the box, partly in frame
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(s, s)
        ctx.set_source_rgba(1, 1, 1, 0.16)
        ctx.set_line_width(3)
        ctx.move_to(-46, -170); ctx.curve_to(-50, -90, -30, -40, 0, -36); ctx.curve_to(30, -40, 50, -90, 46, -170)
        ctx.stroke()
        ctx.move_to(0, -36); ctx.line_to(0, 40); ctx.stroke()
        ctx.move_to(-38, 42); ctx.line_to(38, 42); ctx.stroke()
        ctx.set_source_rgba(0.45, 0.04, 0.14, 0.85)
        ctx.move_to(-44, -110); ctx.curve_to(-40, -70, -26, -42, 0, -40); ctx.curve_to(26, -42, 40, -70, 44, -110); ctx.close_path()
        ctx.fill()
        ctx.restore()
    return draw


def plant_prop(x, y):
    def draw(ctx, rng):
        ctx.save()
        for i in range(9):
            ang = -math.pi / 2 + rng.uniform(-1.0, 1.0)
            ln = rng.uniform(80, 150)
            ctx.set_source_rgba(0.2, 0.36, 0.24, 0.9)
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
            ctx.move_to(0, 0); ctx.curve_to(ln * 0.4, -14, ln * 0.8, -10, ln, 0); ctx.curve_to(ln * 0.8, 10, ln * 0.4, 14, 0, 0)
            ctx.fill(); ctx.restore()
        ctx.set_source_rgb(*hexrgb('#E9DCC7'))
        rounded(ctx, x - 50, y - 6, 100, 80, 10)
        ctx.fill()
        ctx.restore()
    return draw


SCENES = [
    # file, seed, wall colour, wall kind, box w, box h, title, date, fill, tilt, scale, props
    ('corkbox-sanne-daan.jpg', 1, '#E9DCC7', 'plain', 520, 680, 'Sanne & Daan', '14 · 06 · 2025', 0.82, 0.0, 1.0, [glass_prop(980, 820)]),
    ('corkbox-groot-wall.jpg', 2, '#C9D9E4', 'panel', 760, 600, 'Familie de Vries', 'SINDS 1998', 0.7, 0.0, 1.0, []),
    ('corkbox-wedding.jpg', 3, '#F2E8DA', 'plain', 500, 660, 'Just married', '22 · 08 · 2026', 0.35, -0.03, 1.0, [plant_prop(1010, 800)]),
    ('corkbox-wijnclub.jpg', 4, '#8E5B3E', 'brick', 560, 640, 'Wijnclub Proost', 'ELKE KURK EEN VERHAAL', 0.9, 0.0, 1.0, []),
    ('corkbox-closeup.jpg', 5, '#D9B98A', 'plain', 560, 720, 'Lisa & Tom', '03 · 05 · 2024', 0.6, 0.0, 1.12, []),
    ('corkbox-kitchen.jpg', 6, '#DCE7DD', 'panel', 470, 620, 'Onze Kurken', 'AMSTERDAM', 0.55, 0.02, 1.0, [glass_prop(190, 830, 0.9), plant_prop(1040, 790)]),
    ('corkbox-dark.jpg', 7, '#2C4A3A', 'plain', 520, 680, 'Jubileum 25', '1999 · 2024', 0.75, 0.0, 1.0, [glass_prop(1000, 830)]),
]

if __name__ == '__main__':
    out_dir = sys.argv[1]
    for name, seed, wc, wk, bw, bh, title, date, fill, tilt, scale, props in SCENES:
        render(f'{out_dir}/{name}', seed, wc, wk, bw, bh, title, date, fill, tilt, scale, props)
        print('rendered', name)
