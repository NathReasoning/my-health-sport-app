"""Generate Android launcher, adaptive foreground, round icons & splash screens from icons/icon-512.png."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "icons" / "icon-512.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"
BG = (6, 8, 12, 255)  # #06080c obsidian

if not SRC.exists():
    raise FileNotFoundError(f"Missing source icon: {SRC}")
if not RES.exists():
    raise FileNotFoundError(f"Android res directory not found: {RES}")

icon = Image.open(SRC).convert("RGBA")

# Legacy & round launcher icons
densities = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192,
}
for d, sz in densities.items():
    out_dir = RES / f"mipmap-{d}"
    out_dir.mkdir(parents=True, exist_ok=True)
    sq = icon.resize((sz, sz), Image.Resampling.LANCZOS)
    sq.save(out_dir / "ic_launcher.png", "PNG")

    mask = Image.new("L", (sz, sz), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, sz - 1, sz - 1), fill=255)
    rnd = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    rnd.paste(sq, (0, 0), mask)
    rnd.save(out_dir / "ic_launcher_round.png", "PNG")

# Adaptive foreground icons (108dp canvas; inner 66% safe zone keeps logo unclipped)
fg_densities = {
    "mdpi": 108,
    "hdpi": 162,
    "xhdpi": 216,
    "xxhdpi": 324,
    "xxxhdpi": 432,
}
for d, sz in fg_densities.items():
    out_dir = RES / f"mipmap-{d}"
    out_dir.mkdir(parents=True, exist_ok=True)
    canvas = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    inner = int(round(sz * 0.66))
    fg = icon.resize((inner, inner), Image.Resampling.LANCZOS)
    off = (sz - inner) // 2
    canvas.paste(fg, (off, off), fg)
    canvas.save(out_dir / "ic_launcher_foreground.png", "PNG")

# Ensure adaptive background color is obsidian #06080c
values_dir = RES / "values"
values_dir.mkdir(parents=True, exist_ok=True)
(values_dir / "ic_launcher_background.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<resources>\n'
    '    <color name="ic_launcher_background">#06080c</color>\n'
    '</resources>\n',
    encoding="utf-8",
)

# Splash screens (obsidian background + centered crisp icon)
splashes = {
    "drawable/splash.png": (480, 800, 180),
    "drawable-port-mdpi/splash.png": (320, 480, 140),
    "drawable-port-hdpi/splash.png": (480, 800, 180),
    "drawable-port-xhdpi/splash.png": (720, 1280, 260),
    "drawable-port-xxhdpi/splash.png": (960, 1600, 340),
    "drawable-port-xxxhdpi/splash.png": (1280, 1920, 420),
    "drawable-land-mdpi/splash.png": (480, 320, 140),
    "drawable-land-hdpi/splash.png": (800, 480, 180),
    "drawable-land-xhdpi/splash.png": (1280, 720, 240),
    "drawable-land-xxhdpi/splash.png": (1600, 960, 320),
    "drawable-land-xxxhdpi/splash.png": (1920, 1280, 380),
}
for rel, (w, h, logo_sz) in splashes.items():
    p = RES / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    canvas = Image.new("RGBA", (w, h), BG)
    lg = icon.resize((logo_sz, logo_sz), Image.Resampling.LANCZOS)
    canvas.paste(lg, ((w - logo_sz) // 2, (h - logo_sz) // 2), lg)
    canvas.convert("RGB").save(p, "PNG")

print("Generated all Android launcher icons, adaptive foregrounds, and splash screens.")
