"""
Generates the store's built-in SVG artwork into server/public/seed/:
product images for every category and colour, category cards, homepage
banners and About-page images.

You do NOT need to run this: the generated files are already included.
It is kept so the artwork can be regenerated or restyled.

    python3 server/seed/artwork/generate.py
"""
import math
import os

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'seed')
os.makedirs(OUT, exist_ok=True)

GOLD = '#D4AF37'


def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def shade(h, f):
    """f > 1 lightens, f < 1 darkens."""
    r, g, b = hex_to_rgb(h)
    if f >= 1:
        r, g, b = (int(c + (255 - c) * (f - 1)) for c in (r, g, b))
    else:
        r, g, b = (int(c * f) for c in (r, g, b))
    return '#%02x%02x%02x' % tuple(max(0, min(255, c)) for c in (r, g, b))


def lum(h):
    r, g, b = hex_to_rgb(h)
    return 0.299 * r + 0.587 * g + 0.114 * b


def grad(id_, c1, c2, x2='0', y2='1'):
    return (f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>')


# ── Backgrounds ──────────────────────────────────────────────

def studio_bg(w=800, h=1000):
    return (f'<defs><radialGradient id="bg" cx="50%" cy="38%" r="75%">'
            f'<stop offset="0" stop-color="#fbfaf7"/><stop offset="1" stop-color="#e6e1d8"/></radialGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="url(#bg)"/>'
            f'<ellipse cx="{w/2}" cy="{h*0.88}" rx="{w*0.32}" ry="{h*0.025}" fill="#000" opacity=".10"/>')


def dark_bg(w, h, cx='60%', cy='45%'):
    return (f'<defs><radialGradient id="dbg" cx="{cx}" cy="{cy}" r="70%">'
            f'<stop offset="0" stop-color="#2a2519"/><stop offset=".55" stop-color="#121212"/>'
            f'<stop offset="1" stop-color="#0b0b0b"/></radialGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="url(#dbg)"/>')


def gold_swoosh(w, h, op=0.55):
    return (f'<path d="M {w*0.05} {h*0.92} Q {w*0.55} {h*0.62} {w*1.02} {h*0.78}" '
            f'stroke="{GOLD}" stroke-width="{max(2, w/320)}" fill="none" opacity="{op}"/>'
            f'<path d="M {w*0.12} {h*0.98} Q {w*0.6} {h*0.70} {w*1.02} {h*0.86}" '
            f'stroke="{GOLD}" stroke-width="{max(1, w/800)}" fill="none" opacity="{op*0.6}"/>')


# ── Products (each drawn on an 800 × 1000 canvas) ────────────

def shirt(c, uid):
    d, l, dd = shade(c, 0.82), shade(c, 1.12), shade(c, 0.65)
    btn = '#f5f3ee' if lum(c) < 140 else shade(c, 0.7)
    sleeve_l = 'M 215 270 L 150 300 L 92 650 L 165 668 L 222 420 Z'
    sleeve_r = 'M 585 270 L 650 300 L 708 650 L 635 668 L 578 420 Z'
    return f'''<defs>{grad('s'+uid, l, d)}{grad('sl'+uid, c, dd, '1', '0')}</defs>
<path d="{sleeve_l}" fill="url(#sl{uid})"/><path d="{sleeve_r}" fill="url(#sl{uid})"/>
<path d="M 92 650 L 165 668 L 160 700 L 86 684 Z" fill="{dd}"/><path d="M 708 650 L 635 668 L 640 700 L 714 684 Z" fill="{dd}"/>
<path d="M 300 232 Q 400 212 500 232 L 585 270 L 600 830 Q 400 852 200 830 L 215 270 Z" fill="url(#s{uid})"/>
<path d="M 335 224 Q 400 206 465 224 Q 400 246 335 224 Z" fill="{dd}"/>
<path d="M 340 220 L 400 292 L 366 322 L 318 238 Z" fill="{l}" stroke="{d}" stroke-width="2"/>
<path d="M 460 220 L 400 292 L 434 322 L 482 238 Z" fill="{l}" stroke="{d}" stroke-width="2"/>
<line x1="400" y1="295" x2="400" y2="840" stroke="{d}" stroke-width="3"/>
<line x1="412" y1="295" x2="412" y2="840" stroke="{d}" stroke-width="1.5" opacity=".6"/>
{''.join(f'<circle cx="406" cy="{y}" r="6.5" fill="{btn}" stroke="{d}" stroke-width="1"/>' for y in range(350, 820, 78))}
<path d="M 470 360 L 540 360 L 540 435 Q 505 448 470 435 Z" fill="none" stroke="{d}" stroke-width="2.5"/>
<path d="M 260 300 Q 280 560 250 820" stroke="{dd}" stroke-width="2" fill="none" opacity=".25"/>
<path d="M 545 300 Q 525 560 555 820" stroke="{dd}" stroke-width="2" fill="none" opacity=".25"/>'''


def tshirt(c, uid):
    d, l, dd = shade(c, 0.84), shade(c, 1.1), shade(c, 0.66)
    return f'''<defs>{grad('t'+uid, l, d)}{grad('tl'+uid, c, dd, '1', '0')}</defs>
<path d="M 250 238 L 112 390 L 196 452 L 232 410 Z" fill="url(#tl{uid})"/>
<path d="M 550 238 L 688 390 L 604 452 L 568 410 Z" fill="url(#tl{uid})"/>
<path d="M 112 390 L 196 452 L 188 462 L 104 400 Z" fill="{dd}"/><path d="M 688 390 L 604 452 L 612 462 L 696 400 Z" fill="{dd}"/>
<path d="M 330 222 Q 400 290 470 222 L 550 238 L 588 268 L 598 826 Q 400 846 202 826 L 212 268 L 250 238 Z" fill="url(#t{uid})"/>
<path d="M 330 222 Q 400 290 470 222" stroke="{dd}" stroke-width="13" fill="none" stroke-linecap="round"/>
<path d="M 236 300 Q 262 560 236 820" stroke="{dd}" stroke-width="2" fill="none" opacity=".22"/>
<path d="M 566 300 Q 540 560 566 820" stroke="{dd}" stroke-width="2" fill="none" opacity=".22"/>
<path d="M 380 420 L 400 395 L 420 420 L 400 445 Z" fill="{GOLD}" opacity=".9"/>'''


def pants(c, uid):
    d, l, dd = shade(c, 0.82), shade(c, 1.1), shade(c, 0.62)
    return f'''<defs>{grad('p'+uid, l, d, '1', '1')}</defs>
<path d="M 268 205 L 532 205 L 566 870 L 428 870 L 400 380 L 372 870 L 234 870 Z" fill="url(#p{uid})"/>
<rect x="264" y="170" width="272" height="42" rx="4" fill="{d}"/>
{''.join(f'<rect x="{x}" y="166" width="12" height="52" rx="3" fill="{dd}"/>' for x in (290, 352, 436, 498))}
<circle cx="400" cy="191" r="7" fill="{GOLD}"/>
<path d="M 400 212 L 400 330 Q 398 352 378 362" stroke="{dd}" stroke-width="3" fill="none"/>
<path d="M 280 222 Q 320 262 330 300" stroke="{dd}" stroke-width="3" fill="none"/>
<path d="M 520 222 Q 480 262 470 300" stroke="{dd}" stroke-width="3" fill="none"/>
<path d="M 305 300 L 300 860" stroke="{dd}" stroke-width="2" opacity=".35"/><path d="M 497 300 L 502 860" stroke="{dd}" stroke-width="2" opacity=".35"/>
<rect x="234" y="850" width="138" height="20" fill="{dd}" opacity=".5"/><rect x="428" y="850" width="138" height="20" fill="{dd}" opacity=".5"/>'''


def perfume(c, uid, cap='#121212'):
    l, d = shade(c, 1.25), shade(c, 0.7)
    capl = shade(cap, 1.6) if lum(cap) < 60 else shade(cap, 1.15)
    return f'''<defs>{grad('g'+uid, l, d, '1', '1')}{grad('c'+uid, capl, cap, '1', '0')}
<linearGradient id="n{uid}" x1="0" x2="1"><stop offset="0" stop-color="#b08f26"/><stop offset=".5" stop-color="#f1d27a"/><stop offset="1" stop-color="#b08f26"/></linearGradient></defs>
<rect x="250" y="395" width="300" height="470" rx="34" fill="url(#g{uid})" opacity=".96"/>
<rect x="268" y="415" width="264" height="430" rx="24" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
<rect x="282" y="430" width="26" height="380" rx="13" fill="#fff" opacity=".28"/>
<rect x="360" y="345" width="80" height="60" fill="url(#n{uid})"/>
<rect x="322" y="200" width="156" height="150" rx="14" fill="url(#c{uid})"/>
<rect x="336" y="212" width="18" height="126" rx="9" fill="#fff" opacity=".18"/>
<rect x="318" y="560" width="164" height="150" fill="#0b0b0b" opacity=".88"/>
<rect x="326" y="568" width="148" height="134" fill="none" stroke="{GOLD}" stroke-width="2"/>
<text x="400" y="645" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="62" fill="{GOLD}">S</text>
<text x="400" y="684" text-anchor="middle" font-family="Georgia, serif" font-size="15" letter-spacing="4" fill="#f4f4f4">SHAKEEL'S</text>'''


def shoe(c, uid, sole='#1a1a1a'):
    l, d, dd = shade(c, 1.2), shade(c, 0.78), shade(c, 0.55)
    return f'''<defs>{grad('sh'+uid, l, d, '0.4', '1')}</defs>
<path d="M 118 700 L 694 700 Q 712 730 680 748 L 150 748 Q 112 742 118 700 Z" fill="{sole}"/>
<path d="M 118 724 L 694 724" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>
<path d="M 135 702 Q 120 612 196 590 L 352 560 Q 418 540 468 518 Q 526 498 566 538 Q 642 600 684 652 Q 702 694 668 704 Z" fill="url(#sh{uid})"/>
<path d="M 300 582 Q 380 548 470 522 Q 432 574 332 594 Z" fill="{dd}"/>
<path d="M 466 568 Q 520 556 570 584" stroke="{dd}" stroke-width="22" fill="none" stroke-linecap="round"/>
<path d="M 506 563 L 528 563" stroke="{GOLD}" stroke-width="6" stroke-linecap="round"/>
<path d="M 470 540 Q 590 560 660 650" stroke="{l}" stroke-width="2.5" stroke-dasharray="7 7" fill="none" opacity=".8"/>
<path d="M 170 640 Q 260 610 330 600" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none"/>'''


def ring(c, uid, gem='#f7f7f7'):
    l, d = shade(c, 1.35), shade(c, 0.6)
    return f'''<defs><linearGradient id="r{uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{l}"/>
<stop offset=".45" stop-color="{c}"/><stop offset=".7" stop-color="{d}"/><stop offset="1" stop-color="{l}"/></linearGradient>
{grad('gm'+uid, shade(gem, 1.2), shade(gem, 0.55), '1', '1')}</defs>
<ellipse cx="400" cy="600" rx="178" ry="118" fill="none" stroke="url(#r{uid})" stroke-width="40"/>
<ellipse cx="400" cy="600" rx="178" ry="118" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-dasharray="120 900"/>
<path d="M 352 490 L 448 490 L 432 446 L 368 446 Z" fill="url(#r{uid})"/>
<path d="M 368 446 L 432 446 L 452 410 L 400 360 L 348 410 Z" fill="url(#gm{uid})"/>
<path d="M 348 410 L 452 410 M 400 360 L 380 410 L 400 446 L 420 410 Z" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/>
<path d="M 470 360 l 8 -24 l 8 24 l 24 8 l -24 8 l -8 24 l -8 -24 l -24 -8 Z" fill="#fff" opacity=".85"/>'''


def chain(c, uid):
    l, d = shade(c, 1.35), shade(c, 0.6)
    links = []
    n = 46
    for i in range(n + 1):
        t = i / n
        # quadratic curve from (190,230) via (400,1080) to (610,230)
        x = (1 - t) ** 2 * 190 + 2 * (1 - t) * t * 400 + t ** 2 * 610
        y = (1 - t) ** 2 * 230 + 2 * (1 - t) * t * 1080 + t ** 2 * 230
        dx = 2 * (1 - t) * (400 - 190) + 2 * t * (610 - 400)
        dy = 2 * (1 - t) * (1080 - 230) + 2 * t * (230 - 1080)
        ang = math.degrees(math.atan2(dy, dx))
        if i % 2:
            links.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="17" ry="7" transform="rotate({ang:.1f} {x:.1f} {y:.1f})" fill="none" stroke="url(#ch{uid})" stroke-width="5"/>')
        else:
            links.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="17" ry="10" transform="rotate({ang:.1f} {x:.1f} {y:.1f})" fill="none" stroke="url(#ch{uid})" stroke-width="7"/>')
    return f'''<defs><linearGradient id="ch{uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{l}"/>
<stop offset=".5" stop-color="{c}"/><stop offset="1" stop-color="{d}"/></linearGradient></defs>
{''.join(links)}
<rect x="182" y="200" width="18" height="34" rx="6" fill="url(#ch{uid})"/><rect x="600" y="200" width="18" height="34" rx="6" fill="url(#ch{uid})"/>
<path d="M 400 662 L 430 700 L 400 770 L 370 700 Z" fill="url(#ch{uid})" stroke="{d}" stroke-width="2"/>'''


def watch(case, dial, strap, uid):
    cl, cd = shade(case, 1.35), shade(case, 0.6)
    sl, sd = shade(strap, 1.15), shade(strap, 0.7)
    marks = []
    for i in range(12):
        a = math.radians(i * 30)
        x1, y1 = 400 + 100 * math.sin(a), 500 - 100 * math.cos(a)
        x2, y2 = 400 + 116 * math.sin(a), 500 - 116 * math.cos(a)
        marks.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{GOLD if i % 3 == 0 else "#e8e8e8"}" stroke-width="{7 if i % 3 == 0 else 3}" stroke-linecap="round"/>')
    hand = '#f4f4f4' if lum(dial) < 128 else '#111'
    return f'''<defs>{grad('wc'+uid, cl, cd, '1', '1')}{grad('ws'+uid, sl, sd, '1', '0')}
<radialGradient id="wd{uid}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="{shade(dial, 1.3)}"/><stop offset="1" stop-color="{shade(dial, 0.75)}"/></radialGradient></defs>
<path d="M 335 120 L 465 120 L 455 380 L 345 380 Z" fill="url(#ws{uid})"/>
<path d="M 345 620 L 455 620 L 465 900 L 335 900 Z" fill="url(#ws{uid})"/>
{''.join(f'<line x1="{340 if y < 400 else 338}" y1="{y}" x2="{460 if y < 400 else 462}" y2="{y}" stroke="{sd}" stroke-width="2" opacity=".45"/>' for y in (170, 230, 290, 680, 740, 800, 860))}
<rect x="540" y="482" width="30" height="36" rx="6" fill="url(#wc{uid})"/>
<circle cx="400" cy="500" r="158" fill="url(#wc{uid})"/>
<circle cx="400" cy="500" r="140" fill="{cd}"/>
<circle cx="400" cy="500" r="130" fill="url(#wd{uid})"/>
{''.join(marks)}
<text x="400" y="452" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="{GOLD}">S</text>
<text x="400" y="570" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="3" fill="{hand}" opacity=".8">SHAKEEL'S</text>
<line x1="400" y1="500" x2="452" y2="456" stroke="{hand}" stroke-width="7" stroke-linecap="round"/>
<line x1="400" y1="500" x2="352" y2="408" stroke="{hand}" stroke-width="5" stroke-linecap="round"/>
<line x1="400" y1="530" x2="400" y2="390" stroke="{GOLD}" stroke-width="2"/>
<circle cx="400" cy="500" r="9" fill="{GOLD}"/>
<path d="M 300 420 Q 340 370 410 362" stroke="#fff" stroke-opacity=".25" stroke-width="10" fill="none" stroke-linecap="round"/>'''


# ── Colour palettes per collection ───────────────────────────

APPAREL = {
    'Black': '#1d1d1f', 'White': '#f2f1ec', 'Navy': '#1f2f4f', 'Sky Blue': '#8fb6dc', 'Olive': '#5c6440',
    'Beige': '#cdbb98', 'Maroon': '#6b1f2a', 'Charcoal': '#3a3c40', 'Grey': '#8a8d91', 'Sand': '#d8c7a5',
    'Emerald': '#1f5c46', 'Khaki': '#b5a27a', 'Brown': '#6b4630',
}
LEATHER = {'Black': '#1f1f20', 'Brown': '#5e3a22', 'Tan': '#a8723f', 'Burgundy': '#5a1a24', 'Navy': '#22304d', 'Grey': '#6f7276'}
METAL = {'Gold': '#d4af37', 'Silver': '#bfc4c9', 'Rose Gold': '#c98f73', 'Black': '#3a3a3a'}
PERFUME = {
    'amber': ('#b8792a', '#121212'), 'noir': ('#2a2a2a', '#d4af37'), 'gold': ('#c9a13a', '#121212'),
    'crystal': ('#c7d3dc', '#d4af37'), 'rose': ('#c98a8a', '#121212'), 'emerald': ('#2c6b52', '#d4af37'),
    'navy': ('#2a3c66', '#c0c4c8'), 'smoke': ('#6c6c6c', '#121212'),
}
WATCH = {  # colour name → (case, dial, strap)
    'Black': ('#3a3a3a', '#141414', '#1c1c1c'), 'Silver': ('#c0c4c8', '#eef0f2', '#9ea3a8'),
    'Gold': ('#d4af37', '#1a1a1a', '#d4af37'), 'Blue': ('#c0c4c8', '#1f3a6b', '#22304d'),
    'Brown': ('#d4af37', '#f1ead9', '#5e3a22'), 'Green': ('#c0c4c8', '#1f5c46', '#2a2a2a'),
}

COLLECTIONS = {
    'shirts': (shirt, ['White', 'Sky Blue', 'Navy', 'Black', 'Olive', 'Maroon', 'Beige', 'Charcoal'], APPAREL),
    'tshirts': (tshirt, ['Black', 'White', 'Grey', 'Navy', 'Olive', 'Maroon', 'Sand', 'Emerald'], APPAREL),
    'pants': (pants, ['Black', 'Navy', 'Khaki', 'Charcoal', 'Beige', 'Olive', 'Grey', 'Brown'], APPAREL),
    'shoes': (shoe, list(LEATHER), LEATHER),
    'rings': (ring, list(METAL), METAL),
    'chains': (chain, list(METAL), METAL),
}


def slug(name):
    return name.lower().replace(' ', '-')


def svg(w, h, body, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-label="{label}">{body}</svg>')


def write(name, content):
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(content)


def product_art(collection, colour_name):
    """Returns the inner SVG of one product on the 800×1000 canvas."""
    uid = f'{collection[:2]}{slug(colour_name)}'.replace('-', '')
    if collection == 'perfumes':
        tint, cap = PERFUME[colour_name]
        return perfume(tint, uid, cap)
    if collection == 'watches':
        case, dial, strap = WATCH[colour_name]
        return watch(case, dial, strap, uid)
    fn, _, palette = COLLECTIONS[collection]
    c = palette[colour_name]
    if collection == 'shoes':
        art = shoe(c, uid, '#e8e2d6' if colour_name in ('Tan', 'Grey') else '#141414')
        return f'<g transform="translate(-72 -190) scale(1.18)">{art}</g>'
    if collection == 'rings':
        art = ring(c, uid, '#151515' if colour_name == 'Black' else '#f7f7f7')
        return f'<g transform="translate(-88 -110) scale(1.22)">{art}</g>'
    return fn(c, uid)


def main():
    count = 0
    all_sets = {k: v[1] for k, v in COLLECTIONS.items()}
    all_sets['perfumes'] = list(PERFUME)
    all_sets['watches'] = list(WATCH)

    for collection, colours in all_sets.items():
        for colour in colours:
            body = studio_bg() + product_art(collection, colour)
            write(f'{collection}-{slug(colour)}.svg', svg(800, 1000, body, f'{collection} {colour}'))
            count += 1

    # Category cards (dark, 600 × 750 viewport over the 800 × 1000 art)
    cards = {
        'shirts': ('shirts', 'Navy'), 't-shirts': ('tshirts', 'Black'), 'pants': ('pants', 'Khaki'),
        'perfumes': ('perfumes', 'noir'), 'shoes': ('shoes', 'Tan'), 'accessories': ('watches', 'Gold'),
        'dress': ('shirts', 'White'), 'rings': ('rings', 'Gold'), 'chains': ('chains', 'Gold'),
        'watches': ('watches', 'Silver'),
    }
    for name, (col, colour) in cards.items():
        body = dark_bg(800, 1000, '50%', '40%') + gold_swoosh(800, 1000, 0.35) + product_art(col, colour)
        write(f'category-{name}.svg', svg(800, 1000, body, f'{name} category'))
        count += 1

    # Homepage banners: 1600 × 800, products on the right, empty dark space on the left for text
    def place(col, colour, x, y, s):
        return f'<g transform="translate({x} {y}) scale({s})">{product_art(col, colour)}</g>'

    banners = {
        'banner-signature': [('shirts', 'Navy', 690, 50, 0.74), ('watches', 'Gold', 1040, 250, 0.55), ('perfumes', 'noir', 1210, 160, 0.56)],
        'banner-fragrance': [('perfumes', 'amber', 760, 130, 0.66), ('perfumes', 'gold', 980, 50, 0.78), ('perfumes', 'crystal', 1210, 150, 0.62)],
        'banner-accessories': [('watches', 'Black', 760, 70, 0.74), ('chains', 'Gold', 1040, 40, 0.7), ('rings', 'Rose Gold', 1250, 360, 0.46)],
    }
    for name, items in banners.items():
        body = dark_bg(1600, 800, '72%', '50%') + gold_swoosh(1600, 800, 0.5)
        body += ''.join(place(*i) for i in items)
        write(f'{name}.svg', svg(1600, 800, body, name))
        count += 1

    # About page images
    about = {
        'about-story': [('shirts', 'White', 30, 40, 0.75), ('watches', 'Black', 420, 230, 0.55), ('perfumes', 'gold', 620, 120, 0.6)],
        'about-craft': [('shoes', 'Brown', 20, 260, 0.9), ('chains', 'Gold', 560, 20, 0.6), ('rings', 'Gold', 640, 360, 0.42)],
    }
    for name, items in about.items():
        body = (f'<defs><radialGradient id="bg" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#fbfaf7"/>'
                f'<stop offset="1" stop-color="#e3ddd2"/></radialGradient></defs><rect width="1100" height="900" fill="url(#bg)"/>')
        body += ''.join(place(*i) for i in items)
        write(f'{name}.svg', svg(1100, 900, body, name))
        count += 1

    print(f'Wrote {count} SVG files to {os.path.abspath(OUT)}')


if __name__ == '__main__':
    main()
