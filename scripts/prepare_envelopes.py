#!/usr/bin/env python3
"""Prepare the four Da3wety envelope themes from source images.

Expected input files: royal-blue.jpg, emerald-fern.jpg, burgundy-velvet.jpg,
magnolia-ivory.jpg. Source images should show the complete closed envelope.
Run: python scripts/prepare_envelopes.py --source-dir "D:/envelope-sources"
Requires: opencv-python and numpy.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import sys

import cv2
import numpy as np

THEMES = {
    "royal-blue": {"cx": 288, "cy": 486, "r": 62, "apex_y": 486},
    "emerald-fern": {"cx": 289, "cy": 505, "r": 60, "apex_y": 505},
    "burgundy-velvet": {"cx": 288, "cy": 498, "r": 63, "apex_y": 498},
    "magnolia-ivory": {"cx": 290, "cy": 502, "r": 58, "apex_y": 502},
}
WIDTH, HEIGHT = 576, 1024


def write_image(path: Path, image: np.ndarray, params: list[int] | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    ok = cv2.imwrite(str(path), image, params or [])
    if not ok:
        raise RuntimeError(f"Could not write image: {path}")


def process(theme: str, source: Path, output_root: Path) -> None:
    info = THEMES[theme]
    image = cv2.imread(str(source), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError(f"Cannot read source image: {source}")
    height, width = image.shape[:2]
    if abs(width / height - WIDTH / HEIGHT) > 0.015:
        raise ValueError(f"{source.name} must be portrait 9:16; got {width}x{height}")
    image = cv2.resize(image, (WIDTH, HEIGHT), interpolation=cv2.INTER_AREA)
    out = output_root / theme
    write_image(out / "envelope_closed.jpg", image, [cv2.IMWRITE_JPEG_QUALITY, 92])

    cx, cy, radius = info["cx"], info["cy"], info["r"]
    pad = radius + 10
    crop = image[cy - pad:cy + pad, cx - pad:cx + pad]
    if crop.shape[:2] != (pad * 2, pad * 2):
        raise ValueError(f"Seal crop is outside the image for {theme}")
    mask = np.zeros(crop.shape[:2], dtype=np.uint8)
    cv2.circle(mask, (pad, pad), radius, 255, -1)
    mask = cv2.GaussianBlur(mask, (5, 5), 0)
    seal = cv2.cvtColor(crop, cv2.COLOR_BGR2BGRA)
    seal[:, :, 3] = mask
    ok, encoded = cv2.imencode(".webp", seal, [cv2.IMWRITE_WEBP_QUALITY, 92])
    if not ok:
        raise RuntimeError(f"Could not encode seal for {theme}")
    (out / "seal.webp").write_bytes(encoded.tobytes())

    apex = info["apex_y"]
    flap_mask = np.zeros((HEIGHT, WIDTH), dtype=np.uint8)
    cv2.fillPoly(flap_mask, [np.array([[0, 0], [WIDTH - 1, 0], [WIDTH // 2, apex]], np.int32)], 255)
    flap = cv2.cvtColor(image, cv2.COLOR_BGR2BGRA)
    flap[:, :, 3] = flap_mask
    flap = flap[:apex + 5]
    ok, encoded = cv2.imencode(".webp", flap, [cv2.IMWRITE_WEBP_QUALITY, 92])
    if not ok:
        raise RuntimeError(f"Could not encode flap for {theme}")
    (out / "flap.webp").write_bytes(encoded.tobytes())

    pocket_mask = np.zeros((HEIGHT, WIDTH), dtype=np.uint8)
    cv2.fillPoly(pocket_mask, [np.array([[0, 0], [WIDTH // 2, apex], [WIDTH - 1, 0], [WIDTH - 1, HEIGHT - 1], [0, HEIGHT - 1]], np.int32)], 255)
    pocket = cv2.cvtColor(image, cv2.COLOR_BGR2BGRA)
    pocket[:, :, 3] = pocket_mask
    ok, encoded = cv2.imencode(".webp", pocket, [cv2.IMWRITE_WEBP_QUALITY, 92])
    if not ok:
        raise RuntimeError(f"Could not encode pocket for {theme}")
    (out / "pocket.webp").write_bytes(encoded.tobytes())

    liner = cv2.GaussianBlur(image, (45, 45), 0)
    liner = cv2.convertScaleAbs(liner, alpha=0.75, beta=10)
    write_image(out / "liner.jpg", liner, [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(f"Prepared {theme}: {out}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", required=True, type=Path, help="Folder containing one source image per theme")
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).resolve().parents[1] / "public" / "envelopes")
    args = parser.parse_args()
    missing = [theme for theme in THEMES if not any((args.source_dir / f"{theme}{ext}").is_file() for ext in (".jpg", ".jpeg", ".png", ".webp"))]
    if missing:
        parser.error("Missing source image(s): " + ", ".join(missing))
    try:
        for theme in THEMES:
            source = next(args.source_dir / f"{theme}{ext}" for ext in (".jpg", ".jpeg", ".png", ".webp") if (args.source_dir / f"{theme}{ext}").is_file())
            process(theme, source, args.output_dir)
    except (OSError, RuntimeError, ValueError) as error:
        print(f"Image preparation failed: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
