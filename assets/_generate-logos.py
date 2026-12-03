#!/usr/bin/env python3
"""Erzeugt alle BidWolf-Logodateien der Website aus einer einzigen
Parameterquelle: SVGs (Icon, Favicon, Lockup dunkel und hell) und die
Rasterbilder (favicon.ico, Apple- und Android-Icons, OG-Bild 1200x630).
Wolf-Pfad + eingebetteter Font stammen aus den vorhandenen Assets.

Aufruf (aus dem Website-Ordner):  py assets/_generate-logos.py
Mit --extern zusaetzlich Report-Logo (Projekt amazon-ads-reporting) und
E-Mail-Master. Die liegen ausserhalb der Website und laufen nur auf Wunsch.
"""
import re, sys, pathlib
from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent

# --- Wolfspfad (aus dem Report-Logo, Rohkoordinaten) ---
WOLF = ("M 350 153 L 301 407 L 297 407 L 295 360 L 292 357 L 157 481 L 157 484 "
        "L 229 485 L 166 584 L 165 589 L 438 870 L 442 870 L 562 656 L 701 656 "
        "L 702 690 L 705 691 L 761 649 L 762 646 L 737 646 L 722 664 L 717 667 "
        "L 714 642 L 592 615 L 484 662 L 480 661 L 481 658 L 586 593 L 732 630 "
        "L 787 629 L 867 552 L 867 549 L 675 456 L 668 447 L 622 364 L 467 306 "
        "L 365 170 Z M 537 437 L 590 436 L 615 470 L 571 467 L 538 440 Z "
        "M 371 239 L 432 328 L 432 331 L 350 390 L 349 382 L 367 240 Z")
WOLF_MINX, WOLF_MINY, WOLF_MAXX, WOLF_MAXY = 157, 153, 867, 870
WOLF_W = WOLF_MAXX - WOLF_MINX          # 710
WOLF_H = WOLF_MAXY - WOLF_MINY          # 717
WOLF_CX = (WOLF_MINX + WOLF_MAXX) / 2   # 512
WOLF_CY = (WOLF_MINY + WOLF_MAXY) / 2   # 511.5

# --- Farben (Streifenpalette, Dezember 2026) ---
PETROL = "#1D6A65"        # Markenfarbe, Wolf auf hellem Grund
PETROL_HELL = "#3FA79D"   # Wolf auf dunklem Grund (Dunkelmodus, Footer)
INK = "#1B1A17"           # Schrift auf Creme
CREME = "#F0EBE1"         # Seitenhintergrund
STRIPES = ["#CC4422", "#EB7722", "#EEAA2E", PETROL, "#1E5185"]  # Rost, Orange, Senf, Petrol, Blau

# --- Wortmarke ---
TEXT = "BidWolf"
FONT_SIZE = 110
BASELINE = 155
LETTER_SPACING = -2
TEXT_WIDTH = 431          # gemessene Laufweite aus logo-wordmark.svg
CAP_RATIO = 0.70         # Versalhoehe / font-size (Space Grotesk)
CAP = CAP_RATIO * FONT_SIZE
CAP_TOP = BASELINE - CAP
CAP_MID = (CAP_TOP + BASELINE) / 2

# --- STELLSCHRAUBEN ---
DIAMOND_RATIO = 1.28     # Diamant-Hoehe / Versalhoehe  (Variante B, an Canva-Bild ausgerichtet)
# Abstand Wolf-rechts -> Text-links. Metrisch enger als die Faustregel (eine
# Buchstabenbreite), weil die Schnauze spitz nach rechts auslaeuft: gemessen ab
# der Spitze wirkt jeder Abstand optisch groesser, als er ist.
GAP = 20
PAD = 8                  # viewBox-Rand
TEXT_FILL = "#f0f0f0"    # helle Schrift (dunkle Website)

# Font-defs aus vorhandenem Wordmark ziehen
wm = (HERE / "logo-wordmark.svg").read_text(encoding="utf-8")
DEFS = re.search(r"<defs>.*?</defs>", wm, re.S).group(0)


def fmt(v):
    return f"{v:.3f}".rstrip("0").rstrip(".")


def lockup_geometry():
    """Gemeinsame Geometrie des Lockups (Wolf links, Wortmarke rechts) in SVG-Einheiten."""
    diamond_h = DIAMOND_RATIO * CAP
    s = diamond_h / WOLF_H
    wolf_w = WOLF_W * s
    tx = -s * WOLF_MINX                  # linke Kante -> x=0
    ty = CAP_MID - s * WOLF_CY           # vertikal auf Cap-Mitte zentriert
    text_x = wolf_w + GAP
    top = min(CAP_MID - diamond_h / 2, CAP_TOP)
    bot = max(CAP_MID + diamond_h / 2, BASELINE)
    right = text_x + TEXT_WIDTH
    return dict(s=s, tx=tx, ty=ty, text_x=text_x, top=top, bot=bot, right=right, diamond_h=diamond_h)


def lockup_svg(wolf_fill, text_fill, label):
    """Baut das Lockup mit tightem viewBox."""
    g = lockup_geometry()
    vb = f"{fmt(-PAD)} {fmt(g['top']-PAD)} {fmt(g['right']+2*PAD)} {fmt(g['bot']-g['top']+2*PAD)}"
    svg = f'''<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg" aria-label="{label}">
  {DEFS}
  <g transform="translate({fmt(g['tx'])},{fmt(g['ty'])}) scale({fmt(g['s'])})">
    <path fill="{wolf_fill}" fill-rule="evenodd" d="{WOLF}"/>
  </g>
  <text x="{fmt(g['text_x'])}" y="{BASELINE}" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="{FONT_SIZE}" fill="{text_fill}" letter-spacing="{LETTER_SPACING}">{TEXT}</text>
</svg>
'''
    return svg, vb, g


def build_primary():
    # Dunkler Grund (Dunkelmodus, Footer): heller Wolf, helle Schrift
    svg, vb, g = lockup_svg(PETROL_HELL, TEXT_FILL, "BidWolf Primary Logo")
    (HERE / "logo-primary.svg").write_text(svg, encoding="utf-8")
    print(f"primary: s={fmt(g['s'])} diamond_h={fmt(g['diamond_h'])} cap={fmt(CAP)} text_x={fmt(g['text_x'])} viewBox='{vb}'")


def build_primary_ink():
    # Heller Grund (Standard): Petrol-Wolf, Tinte als Schrift
    svg, vb, g = lockup_svg(PETROL, INK, "BidWolf Primary Logo (hell)")
    (HERE / "logo-primary-ink.svg").write_text(svg, encoding="utf-8")
    print(f"primary-ink: viewBox='{vb}'")


def build_report():
    # Report laeuft auf weissem Grund -> dunkle Schrift (Design-Token --text)
    svg, vb, g = lockup_svg(PETROL, "#16202c", "BidWolf")
    (HERE / ".." / ".." / "amazon-ads-reporting" / "vorlage" / "logo.svg").write_text(svg, encoding="utf-8")
    print(f"report:  dunkle Schrift, viewBox='{vb}'")


def build_email_master():
    # dunkle Schrift, fuer Raster-Export (E-Mail-Signatur auf hellem Grund)
    svg, vb, g = lockup_svg(PETROL, "#16202c", "BidWolf")
    (HERE / "_email-master.svg").write_text(svg, encoding="utf-8")
    print(f"email-master: viewBox='{vb}'")


def build_icon():
    pad = 44
    side = WOLF_H + 2 * pad
    tx = side / 2 - WOLF_CX
    ty = side / 2 - WOLF_CY
    svg = f'''<svg viewBox="0 0 {fmt(side)} {fmt(side)}" xmlns="http://www.w3.org/2000/svg" aria-label="BidWolf Icon">
  <g transform="translate({fmt(tx)},{fmt(ty)})">
    <path fill="{PETROL}" fill-rule="evenodd" d="{WOLF}"/>
  </g>
</svg>
'''
    (HERE / "logo-icon.svg").write_text(svg, encoding="utf-8")
    (HERE / "logo-favicon.svg").write_text(svg, encoding="utf-8")
    print(f"icon+favicon: side={fmt(side)}")


# ─── Raster (Pillow) ──────────────────────────────────────────────
SS = 4  # Supersampling-Faktor fuer glatte Kanten


def wolf_polygons():
    """Zerlegt den Wolfspfad (nur M/L/Z) in Polygone: [Umriss, Loch, Loch]."""
    polys = []
    for teil in WOLF.split("Z"):
        pts = re.findall(r"[ML] (\d+) (\d+)", teil)
        if pts:
            polys.append([(float(x), float(y)) for x, y in pts])
    return polys


def draw_wolf(img, color, scale, ox, oy):
    """Zeichnet den Wolf mit Loechern (evenodd) per Maske auf img.
    Rohkoordinate (x, y) landet bei (ox + x*scale, oy + y*scale)."""
    mask = Image.new("L", img.size, 0)
    d = ImageDraw.Draw(mask)
    umriss, *loecher = wolf_polygons()
    d.polygon([(ox + x * scale, oy + y * scale) for x, y in umriss], fill=255)
    for loch in loecher:
        d.polygon([(ox + x * scale, oy + y * scale) for x, y in loch], fill=0)
    img.paste(Image.new(img.mode, img.size, color), (0, 0), mask)


def icon_image(size, bg, pad_ratio):
    """Quadratisches Icon, Wolf zentriert; bg=None ergibt transparenten Grund."""
    big = size * SS
    img = Image.new("RGBA", (big, big), bg or (0, 0, 0, 0))
    inner = big * (1 - 2 * pad_ratio)
    scale = inner / max(WOLF_W, WOLF_H)
    ox = big / 2 - WOLF_CX * scale
    oy = big / 2 - WOLF_CY * scale
    draw_wolf(img, PETROL, scale, ox, oy)
    return img.resize((size, size), Image.LANCZOS)


def draw_stripes(d, width, y, sh, brk):
    """Streifenband wie .stripes in styles.css: drei Reihen, oben zwei mit 45°-Bruch.
    Die Bruchkante steigt nach rechts, die untere Reihe bricht zuerst."""
    for i, farbe in enumerate(STRIPES[:3]):
        d.rectangle([0, y + i * sh, width, y + (i + 1) * sh], fill=farbe)
    for i, farbe in enumerate(STRIPES[3:]):
        links = brk + (1 - i) * sh
        y0, y1 = y + i * sh, y + (i + 1) * sh
        d.polygon([(links + sh, y0), (width, y0), (width, y1), (links, y1)], fill=farbe)


def og_image():
    """1200x630: Creme, Lockup mittig, Streifenband unten wie im Hero."""
    W, H = 1200 * SS, 630 * SS
    img = Image.new("RGB", (W, H), CREME)
    d = ImageDraw.Draw(img)

    sh = 26 * SS
    draw_stripes(d, W, H - 3 * sh - 48 * SS, sh, int(W * 0.62))

    g = lockup_geometry()
    k = (700 * SS) / g["right"]                      # Lockup 700 px breit
    lock_h = (g["bot"] - g["top"]) * k
    band_top = H - 3 * sh - 48 * SS
    x0 = (W - g["right"] * k) / 2
    y0 = (band_top - lock_h) / 2 - g["top"] * k      # mittig ueber dem Band
    draw_wolf(img, PETROL, g["s"] * k, x0 + g["tx"] * k, y0 + g["ty"] * k)

    font = ImageFont.truetype(str(ROOT / "fonts" / "space-grotesk-latin.woff2"), round(FONT_SIZE * k))
    font.set_variation_by_axes([700])
    ls = LETTER_SPACING * k
    tx, ty = x0 + g["text_x"] * k, y0 + BASELINE * k
    for i, ch in enumerate(TEXT):                    # Laufweite wie im SVG, Kerning bleibt
        d.text((tx + font.getlength(TEXT[:i]) + i * ls, ty), ch, font=font, fill=INK, anchor="ls")
    return img.resize((1200, 630), Image.LANCZOS)


def build_rasters():
    ico = icon_image(256, None, 0.04)
    ico.save(ROOT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    icon_image(180, CREME, 0.12).convert("RGB").save(ROOT / "apple-touch-icon.png", optimize=True)
    for n in (192, 512):
        icon_image(n, CREME, 0.12).convert("RGB").save(ROOT / f"android-chrome-{n}x{n}.png", optimize=True)
    og_image().save(HERE / "og-image.png", optimize=True)
    print("raster: favicon.ico, apple-touch-icon.png, android-chrome-192/512, og-image.png")


if __name__ == "__main__":
    build_primary()
    build_primary_ink()
    build_icon()
    build_rasters()
    if "--extern" in sys.argv:
        build_report()
        build_email_master()
