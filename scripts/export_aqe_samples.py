"""Export 3 clean DUT Anti-UAV (Apache-2.0) Before/After showcase pairs from a v12 cleaning run."""

from __future__ import annotations

import argparse
import json
import sqlite3
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

OUT_SIZE = 720


def load_font(size: int) -> ImageFont.ImageFont:
    for cand in (
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        try:
            return ImageFont.truetype(cand, size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def box_iou(a: list[float], b: list[float]) -> float:
    ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])
    ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)
    aa = max(0.0, a[2] - a[0]) * max(0.0, a[3] - a[1])
    ab = max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])
    denom = aa + ab - inter
    return inter / denom if denom > 0 else 0.0


def union_square_crop(a: list[float], b: list[float], w: int, h: int, factor: float = 2.1) -> list[int]:
    ux1, uy1 = min(a[0], b[0]), min(a[1], b[1])
    ux2, uy2 = max(a[2], b[2]), max(a[3], b[3])
    bw, bh = max(1.0, ux2 - ux1), max(1.0, uy2 - uy1)
    cx, cy = (ux1 + ux2) / 2.0, (uy1 + uy2) / 2.0
    side = min(float(min(w, h)), max(160.0, max(bw, bh) * factor))
    left = max(0.0, min(cx - side / 2.0, w - side))
    top = max(0.0, min(cy - side / 2.0, h - side))
    return [int(round(left)), int(round(top)), min(w, int(round(left + side))), min(h, int(round(top + side)))]


def map_box(box: list[float], crop: list[int], out_size: int) -> list[int]:
    cw = max(1.0, float(crop[2] - crop[0]))
    ch = max(1.0, float(crop[3] - crop[1]))
    return [
        int(round((box[0] - crop[0]) / cw * (out_size - 1))),
        int(round((box[1] - crop[1]) / ch * (out_size - 1))),
        int(round((box[2] - crop[0]) / cw * (out_size - 1))),
        int(round((box[3] - crop[1]) / ch * (out_size - 1))),
    ]


def draw_dashed_rect(draw: ImageDraw.ImageDraw, rect: list[int], color: tuple[int, int, int], width: int = 3) -> None:
    x1, y1, x2, y2 = rect
    dash, gap = 12, 8
    for x in range(x1, x2, dash + gap):
        draw.line([(x, y1), (min(x + dash, x2), y1)], fill=color, width=width)
        draw.line([(x, y2), (min(x + dash, x2), y2)], fill=color, width=width)
    for y in range(y1, y2, dash + gap):
        draw.line([(x1, y), (x1, min(y + dash, y2))], fill=color, width=width)
        draw.line([(x2, y), (x2, min(y + dash, y2))], fill=color, width=width)


def draw_pill(img: Image.Image, text: str, bg: tuple[int, int, int, int], anchor: str = "tl") -> Image.Image:
    rgba = img.convert("RGBA")
    overlay = Image.new("RGBA", rgba.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    font = load_font(17)
    bb = draw.textbbox((0, 0), text, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad_x, pad_y = 14, 9
    w = tw + pad_x * 2
    h = th + pad_y * 2
    x = 18 if anchor == "tl" else rgba.width - w - 18
    y = 18
    draw.rounded_rectangle([x, y, x + w, y + h], radius=8, fill=bg)
    draw.text((x + pad_x, y + pad_y - 2), text, fill=(255, 255, 255, 255), font=font)
    return Image.alpha_composite(rgba, overlay).convert("RGB")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--base-dir", type=Path, required=True, help="v12 Track A base directory")
    ap.add_argument("--out-dir", type=Path, default=Path(__file__).resolve().parent.parent / "assets")
    args = ap.parse_args()

    man = json.loads((args.base_dir / "manifest.json").read_text(encoding="utf-8"))
    db = (args.base_dir / "v5_clean_run" / "run.sqlite").as_posix()
    con = sqlite3.connect(f"file:/{db}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    rows = {Path(r["image_id"]).stem: dict(r) for r in con.execute("SELECT * FROM boxes").fetchall()}
    con.close()

    specs = [
        ("loose_box", "loose", "过宽框（Loose Box）", 0.55, 0.90),
        ("clipped_edge", "clipped", "截断漏包（Clipped Edge）", 0.72, 0.90),
        ("offset_drift", "drift", "漂移偏位（Offset Drift）", 0.55, 0.90),
    ]

    args.out_dir.mkdir(parents=True, exist_ok=True)
    cases = []

    for defect, slug, title, max_before, min_after in specs:
        cands = []
        for it in man["items"]:
            if it["split"] != "train" or it.get("defect") != defect:
                continue
            r = rows.get(it["image_id"])
            if not r or not r["final_bbox_json"]:
                continue
            fb = json.loads(r["final_bbox_json"])
            gb, db_box = it["gt_bbox"], it["dirty_bbox"]
            bw, bh = gb[2] - gb[0], gb[3] - gb[1]
            if min(bw, bh) < 55 or max(bw, bh) > 260:
                continue
            ib, ia = box_iou(db_box, gb), box_iou(fb, gb)
            if ib <= max_before and ia >= min_after:
                cands.append((ia - ib, ia, it, fb, ib))
        if not cands:
            raise SystemExit(f"No matching candidate for {defect}")
        cands.sort(key=lambda x: (x[0], x[1]), reverse=True)
        _, ia, it, fb, ib = cands[0]

        img_path = args.base_dir / "images" / "train" / f"{it['image_id']}.jpg"
        with Image.open(img_path) as raw_im:
            im = ImageOps.exif_transpose(raw_im).convert("RGB")
        crop = union_square_crop(it["dirty_bbox"], fb, im.width, im.height)
        tile = im.crop(tuple(crop)).resize((OUT_SIZE, OUT_SIZE), Image.Resampling.BICUBIC)

        before_im = tile.copy()
        draw_dashed_rect(ImageDraw.Draw(before_im), map_box(it["dirty_bbox"], crop, OUT_SIZE), (239, 68, 68), width=3)
        before_im = draw_pill(before_im, f"Before · Dirty Box (IoU {ib:.3f})", (185, 28, 28, 220), anchor="tl")

        after_im = tile.copy()
        b_after = map_box(fb, crop, OUT_SIZE)
        ImageDraw.Draw(after_im).rectangle(b_after, outline=(16, 185, 129), width=3)
        after_im = draw_pill(after_im, f"After · Qwen4 Native (IoU {ia:.3f})", (5, 150, 105, 225), anchor="tr")

        before_name = f"aqe-{slug}-before.jpg"
        after_name = f"aqe-{slug}-after.jpg"
        before_im.save(args.out_dir / before_name, quality=92)
        after_im.save(args.out_dir / after_name, quality=92)

        cases.append({
            "slug": slug,
            "defect": defect,
            "title": title,
            "image_id": it["image_id"],
            "iou_before": round(ib, 3),
            "iou_after": round(ia, 3),
            "delta_iou": round(ia - ib, 3),
            "before_img": f"assets/{before_name}",
            "after_img": f"assets/{after_name}",
        })
        print(f"[{defect}] {it['image_id']}: {ib:.3f} -> {ia:.3f} (+{ia - ib:.3f})")

    (args.out_dir / "aqe-cases.json").write_text(json.dumps(cases, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
