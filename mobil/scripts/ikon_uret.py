#!/usr/bin/env python3
"""manifest.webmanifest içindeki resmi Sîga Avı simgelerinden Android ikon ve yazısız açılış görseli üretir."""
import base64
import io
import json
import pathlib
import re
from PIL import Image

MOBIL = pathlib.Path(__file__).resolve().parent.parent
ROOT = MOBIL.parent
RES = MOBIL / "android" / "app" / "src" / "main" / "res"
BG = (16, 26, 19, 255)  # #101a13
BG_HEX = "#101a13"

if not RES.exists():
    raise SystemExit("android/app/src/main/res bulunamadı; önce 'npx cap add android' çalıştırın.")

manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))


def load_icon(purpose):
    for ic in manifest["icons"]:
        if ic.get("sizes") == "512x512" and ic.get("purpose") == purpose:
            _, b64 = ic["src"].split(",", 1)
            return Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA")
    for ic in manifest["icons"]:
        if ic.get("sizes") == "512x512":
            _, b64 = ic["src"].split(",", 1)
            return Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA")
    raise SystemExit(f"512x512 simge bulunamadı: {purpose}")


icon_any = load_icon("any")
icon_mask = load_icon("maskable")

densities = {
    "mdpi": (48, 108),
    "hdpi": (72, 162),
    "xhdpi": (96, 216),
    "xxhdpi": (144, 324),
    "xxxhdpi": (192, 432),
}

for d, (sz, fg_sz) in densities.items():
    out = RES / f"mipmap-{d}"
    out.mkdir(parents=True, exist_ok=True)
    icon_any.resize((sz, sz), Image.LANCZOS).save(out / "ic_launcher.png")
    icon_mask.resize((sz, sz), Image.LANCZOS).save(out / "ic_launcher_round.png")
    # Uyarlanabilir ikon ön planı: güvenli alan içinde ortala
    fg = Image.new("RGBA", (fg_sz, fg_sz), (0, 0, 0, 0))
    inner = int(fg_sz * 0.66)
    resized = icon_any.resize((inner, inner), Image.LANCZOS)
    fg.paste(resized, ((fg_sz - inner) // 2, (fg_sz - inner) // 2), resized)
    fg.save(out / "ic_launcher_foreground.png")

bg_xml = RES / "values" / "ic_launcher_background.xml"
if bg_xml.exists():
    txt = bg_xml.read_text(encoding="utf-8")
    txt = re.sub(r"#[0-9a-fA-F]{6}", BG_HEX, txt)
    bg_xml.write_text(txt, encoding="utf-8")

# Yazısız açılış görseli (#101a13 zemin + ortada resmi simge)
def make_splash(w, h):
    canvas = Image.new("RGBA", (w, h), BG)
    side = int(min(w, h) * 0.34)
    emblem = icon_any.resize((side, side), Image.LANCZOS)
    canvas.paste(emblem, ((w - side) // 2, (h - side) // 2), emblem)
    return canvas.convert("RGB")


splash_targets = list(RES.glob("drawable*/splash.png"))
if not splash_targets:
    (RES / "drawable").mkdir(parents=True, exist_ok=True)
    splash_targets = [RES / "drawable" / "splash.png"]

for p in splash_targets:
    if p.exists():
        with Image.open(p) as cur:
            w, h = cur.size
    else:
        w, h = 480, 800
    make_splash(w, h).save(p)

print(f"Android ikonları ve {len(splash_targets)} yazısız açılış görseli güncellendi.")
