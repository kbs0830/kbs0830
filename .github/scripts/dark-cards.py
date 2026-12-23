# 由 assets/*.png（淺色卡片）產生 *-dark.png，給 README 的 <picture> 用。換了淺色圖之後重跑：
#   python .github/scripts/dark-cards.py      （需要 Pillow）
# 做法：卡片只用網站的幾個色票，灰階照明度、藍色照與底色的混合比例，對應到深色模式的色票。
from pathlib import Path

from PIL import Image

ASSETS = Path(__file__).resolve().parents[2] / "assets"

# (淺色, 深色)，依淺色明度由暗到亮
GRAYS = [
    ((26, 26, 26), (232, 230, 225)),     # 文字
    ((107, 107, 107), (160, 158, 150)),  # 次要文字
    ((155, 155, 155), (128, 126, 119)),  # 頁尾淡字
    ((224, 221, 216), (46, 44, 41)),     # 框線
    ((240, 237, 232), (26, 25, 23)),     # 色塊
    ((250, 250, 248), (15, 15, 13)),     # 底色
]
BG, BG_DARK = GRAYS[-1]
ACCENT, ACCENT_DARK = (45, 90, 142), (98, 149, 204)


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def dark(rgb):
    r, g, b = rgb
    if b - r > 12:  # 藍色（含與底色混合的反鋸齒邊）
        t = min(1.0, max(0.0, (BG[0] - r) / (BG[0] - ACCENT[0])))
        return mix(BG_DARK, ACCENT_DARK, t)
    v = (r + g + b) / 3
    lo = GRAYS[0]
    for hi in GRAYS:
        v_hi = sum(hi[0]) / 3
        if v <= v_hi:
            v_lo = sum(lo[0]) / 3
            return mix(lo[1], hi[1], (v - v_lo) / (v_hi - v_lo)) if v_hi > v_lo else hi[1]
        lo = hi
    return BG_DARK


def convert(src):
    im = Image.open(src).convert("RGB")
    table = {bytes(c): bytes(dark(c)) for _, c in im.getcolors(im.width * im.height)}
    raw = im.tobytes()
    out = Image.frombytes("RGB", im.size, b"".join(table[raw[i : i + 3]] for i in range(0, len(raw), 3)))
    out.quantize(256, dither=Image.Dither.NONE).save(src.with_name(f"{src.stem}-dark.png"), optimize=True)


for path in sorted(ASSETS.glob("*.png")):
    if not path.stem.endswith("-dark"):
        convert(path)
        print(path.name)
