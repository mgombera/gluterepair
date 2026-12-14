"""Print and web exports of the 12/13/2026 illustrations, each one credited
"Art developed by Mufaddal Gombera, MD" (burned into the picture and written
into the file's Artist and Copyright fields).

Run: python scripts/make-art-exports.py OUT_DIR
Needs Pillow and Playwright (Chrome). Labels match the poster
(scripts/make-poster.mjs TORN and REPAIRED callouts).
"""
import base64, io, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, TiffImagePlugin

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]).resolve()
DATE = "2026-12-14"
CREDIT = "Art developed by Mufaddal Gombera, MD"
SOURCE = "Bone shapes based on HuBMAP Visible Human Male (CC BY 4.0)."
META = f"{CREDIT}. {SOURCE}"
NAVY = (29, 36, 64)
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
STAGES = {
    "torn": "Torn gluteus medius and minimus tendons pulled off the greater trochanter, leaving a bare footprint (orange) and an irritated bursa (pink).",
    "repaired": "Gluteus medius and minimus tendons repaired back onto the greater trochanter with anchors in the bone and crossing sutures (blue).",
}

def art(stage):
    """Full-size drawing (3200 x 2560, transparent) with the bone cut ends faded, as on the poster."""
    im = Image.open(ROOT / f"docs/art/2026-12-13-illustration-{stage}.png").convert("RGBA")
    w, h = im.size
    fade = Image.new("L", (1, h))
    for y in range(h):
        t = y / h
        fade.putpixel((0, y), int(255 * min(1, t / 0.06, (1 - t) / 0.10)))
    a = Image.composite(im.getchannel("A"), Image.new("L", im.size, 0), fade.resize(im.size))
    im.putalpha(a)
    return im

def credit(im, theme):
    """Credit at bottom left: the name line, and the source line under it when there is room."""
    im = im.copy()
    d = ImageDraw.Draw(im)
    w, h = im.size
    big = max(15, round(w * 0.015))
    small = max(11, round(w * 0.0085))
    main, sub = {"white": ((58, 65, 80, 255), (107, 114, 128, 255)),
                 "navy": ((233, 237, 246, 255), (174, 183, 207, 255)),
                 "clear": ((122, 129, 144, 255), (122, 129, 144, 255))}[theme]
    m = round(w * 0.025)
    show_sub = w >= 1200
    y = h - m - (big + (small * 1.5 if show_sub else 0))
    d.text((m, y), CREDIT, font=ImageFont.truetype(FONT_B, big), fill=main)
    if show_sub:
        d.text((m, y + big * 1.35), SOURCE, font=ImageFont.truetype(FONT, small), fill=sub)
    return im

def flat(im, bg):
    base = Image.new("RGBA", im.size, bg + (255,))
    return Image.alpha_composite(base, im).convert("RGB")

def exif():
    e = Image.Exif()
    e[0x013B] = CREDIT   # Artist
    e[0x8298] = META     # Copyright
    e[0x010E] = META     # ImageDescription
    return e

def save(im, path, dpi=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    kw = {"exif": exif()}
    if dpi: kw["dpi"] = (dpi, dpi)
    ext = path.suffix
    if ext == ".png":
        from PIL import PngImagePlugin
        info = PngImagePlugin.PngInfo()
        info.add_text("Author", CREDIT); info.add_text("Copyright", META); info.add_text("Description", META)
        im.save(path, pnginfo=info, optimize=True, **kw)
    elif ext == ".tiff":
        im.save(path, compression="tiff_lzw", **kw)
    elif ext == ".jpg":
        im.convert("RGB").save(path, quality=88, progressive=True, optimize=True, **kw)
    elif ext == ".webp":
        im.save(path, quality=86, method=6, **kw)
    print("wrote", path.relative_to(OUT))

# ---------- labeled figures (Chrome) ----------
W, H = 3200, 2560
K = W / 2773
TORN = [
    (["Gluteus medius"], 53.3, 27.8, 30, 20, "left"),
    (["Torn tendon end"], 50.3, 58.6, 30, 50, "left"),
    (["Irritated bursa"], 43.4, 69.6, 30, 66, "left"),
    (["Greater trochanter"], 48.7, 81.2, 30, 84, "left"),
    (["Gluteus", "minimus"], 66, 33, 82, 26, "right"),
    (["Bare", "footprint"], 54.7, 69, 82, 80, "right"),
]
REPAIRED = [
    (["Gluteus medius"], 52.4, 34.8, 30, 27, "left"),
    (["Double-row repair"], 48.2, 71, 30, 66, "left"),
    (["Anchors", "in the bone"], 42.4, 75.7, 30, 82, "left"),
    (["Gluteus", "minimus"], 64.5, 42, 82, 36, "right"),
    (["Tendon repaired", "back onto bone"], 55.7, 65.5, 78, 76, "right"),
]

def callouts(items):
    fs = 96 * K
    out = []
    for lines, px, py, lx, ly, side in items:
        x1, y1, x2, y2 = px * W / 100, py * H / 100, lx * W / 100, ly * H / 100
        end = x2 + 40 * K if side == "left" else x2 - 40 * K
        anchor = "end" if side == "left" else "start"
        tx = x2 + 10 * K if side == "left" else x2 - 10 * K
        top = y2 - ((len(lines) - 1) * fs * 1.15) / 2 + fs * 0.35
        spans = "".join(f'<tspan x="{tx}" y="{top + i * fs * 1.15}">{l}</tspan>' for i, l in enumerate(lines))
        tail = x2 + (30 if side == "left" else -30) * K
        out.append(f'<polyline points="{x1},{y1} {end},{y2} {tail},{y2}"/><circle cx="{x1}" cy="{y1}" r="{20 * K}"/>'
                   f'<text text-anchor="{anchor}" font-size="{fs}">{spans}</text>')
    return "".join(out)

def labeled_html(stage, theme, png_b64):
    bg, ink, sub = ("#1d2440", "#ffffff", "#aeb7cf") if theme == "navy" else ("#ffffff", "#1d2440", "#6b7280")
    font = base64.b64encode((ROOT / "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2").read_bytes()).decode()
    art_h = 11 * H / W
    items = TORN if stage == "torn" else REPAIRED
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: Inter; src: url(data:font/woff2;base64,{font}) format("woff2"); font-weight: 100 900; }}
@page {{ size: 13.4in {art_h + 1.15:.2f}in; margin: 0; }}
html, body {{ margin: 0; }}
body {{ width: 13.4in; height: {art_h + 1.15:.2f}in; background: {bg}; -webkit-print-color-adjust: exact; print-color-adjust: exact;
  padding: 0.4in 1.2in 0; box-sizing: border-box; font-family: Inter, sans-serif; }}
.fig {{ position: relative; width: 11in; }}
.fig img {{ display: block; width: 100%; }}
.fig svg {{ position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }}
polyline {{ fill: none; stroke: {ink}; stroke-width: {7 * K}; stroke-linejoin: round; }}
circle {{ fill: {ink}; }}
text {{ fill: {ink}; font-family: Inter, sans-serif; font-weight: 600; }}
.credit {{ position: absolute; left: 0.5in; bottom: 0.25in; color: {ink}; font-size: 11pt; font-weight: 600; }}
.credit span {{ display: block; color: {sub}; font-size: 8pt; font-weight: 400; margin-top: 2pt; }}
</style></head><body><div class="fig"><img src="data:image/png;base64,{png_b64}" alt="">
<svg viewBox="0 0 {W} {H}" aria-hidden="true">{callouts(items)}</svg></div>
<p class="credit">{CREDIT}<span>{SOURCE}</span></p></body></html>"""

def main():
    from playwright.sync_api import sync_playwright
    arts = {s: art(s) for s in STAGES}
    for s, im in arts.items():
        p = OUT / "print"
        save(flat(credit(im, "white"), (255, 255, 255)), p / f"{DATE}-gluteus-{s}-art-white-300dpi.tiff", 300)
        save(flat(credit(im, "white"), (255, 255, 255)), p / f"{DATE}-gluteus-{s}-art-white-300dpi.png", 300)
        save(flat(credit(im, "navy"), NAVY), p / f"{DATE}-gluteus-{s}-art-navy-300dpi.tiff", 300)
        save(flat(credit(im, "navy"), NAVY), p / f"{DATE}-gluteus-{s}-art-navy-300dpi.png", 300)
        save(credit(im, "clear"), p / f"{DATE}-gluteus-{s}-art-transparent-300dpi.png", 300)
        wdir = OUT / "web" / "images"
        for w in (800, 1200, 1600, 2400):
            small = im.resize((w, round(w * H / W)), Image.LANCZOS)
            white = flat(credit(small, "white"), (255, 255, 255))
            save(white, wdir / f"gluteus-{s}-art-{w}.webp")
            save(white, wdir / f"gluteus-{s}-art-{w}.jpg")
        t = im.resize((1600, 1280), Image.LANCZOS)
        save(credit(t, "clear"), wdir / f"gluteus-{s}-art-transparent-1600.webp")
        save(credit(t, "clear"), wdir / f"gluteus-{s}-art-transparent-1600.png")

    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chrome")
        for s, im in arts.items():
            buf = io.BytesIO(); im.save(buf, "PNG"); b64 = base64.b64encode(buf.getvalue()).decode()
            for theme in ("navy", "white"):
                html = labeled_html(s, theme, b64)
                page_h = (11 * H / W + 1.15) * 96
                # PDF (vector labels) for print
                pg = b.new_page()
                pg.set_content(html); pg.wait_for_timeout(300)
                pdf = OUT / "print" / f"{DATE}-gluteus-{s}-art-labeled-{theme}.pdf"
                pg.pdf(path=str(pdf), width="13.4in", height=f"{11 * H / W + 1.15:.2f}in", print_background=True)
                print("wrote", pdf.relative_to(OUT)); pg.close()
                # 600 dpi raster for print (13.4 in wide = 8040 px)
                for scale, dest in ((6.25, "print"), (1600 / (13.4 * 96), "web")):
                    pg = b.new_page(viewport={"width": round(13.4 * 96), "height": round(page_h)}, device_scale_factor=scale)
                    pg.set_content(html); pg.wait_for_timeout(300)
                    shot = Image.open(io.BytesIO(pg.screenshot(full_page=False))).convert("RGB"); pg.close()
                    if dest == "print":
                        save(shot, OUT / "print" / f"{DATE}-gluteus-{s}-art-labeled-{theme}-600dpi.tiff", 600)
                        save(shot, OUT / "print" / f"{DATE}-gluteus-{s}-art-labeled-{theme}-600dpi.png", 600)
                    else:
                        save(shot, OUT / "web" / "images" / f"gluteus-{s}-art-labeled-{theme}-1600.webp")
                        save(shot, OUT / "web" / "images" / f"gluteus-{s}-art-labeled-{theme}-1600.jpg")
        b.close()

main()
