#!/usr/bin/env python3
"""
Visual QC Contact-Sheet & Crop Builder (FFmpeg 8.x compatible: uses xstack, no -vsync 0 / drawtext).
Subcommands:
  - scan       : Extract frames every N seconds & stitch into 4x4 contact sheets (raw footage audit)
  - timestamps : Extract exact timestamps & stitch into 3x3 contact sheets (50-frame preview / 18-frame final QC)
  - crop       : Extract a full-res cropped detail frame at `sec` (e.g. verify tiny node highlight alignment)
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path
from typing import Sequence


def run_ff(args: Sequence[str]) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def probe_duration(video: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(video),
        ],
        text=True,
    ).strip()
    return float(out)


def stitch_xstack(frames: list[Path], out_jpg: Path, cols: int, tile_w: int, tile_h: int) -> None:
    if len(frames) == 1:
        out_jpg.write_bytes(frames[0].read_bytes())
        return
    inputs: list[str] = []
    layout_parts: list[str] = []
    idx_labels: list[str] = []
    for k, fp in enumerate(frames):
        inputs += ["-i", str(fp)]
        x = (k % cols) * tile_w
        y = (k // cols) * tile_h
        layout_parts.append(f"{x}_{y}")
        idx_labels.append(f"[{k}]")
    fc = f"{''.join(idx_labels)}xstack=inputs={len(frames)}:layout={'|'.join(layout_parts)}:fill=black"
    run_ff([*inputs, "-filter_complex", fc, "-q:v", "3", str(out_jpg)])


def extract_and_sheet(
    video: Path,
    times: list[float],
    out_dir: Path,
    cols: int,
    rows: int,
    tile_w: int,
    tile_h: int,
    prefix: str,
) -> list[str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    frames: list[Path] = []
    for i, sec in enumerate(times):
        fp = out_dir / f"{prefix}_{i:02d}.jpg"
        run_ff([
            "-ss", f"{sec:.3f}", "-i", str(video),
            "-frames:v", "1", "-vf", f"scale={tile_w}:{tile_h}",
            "-q:v", "3", str(fp),
        ])
        frames.append(fp)

    per_sheet = cols * rows
    sheets: list[str] = []
    for s in range(0, len(frames), per_sheet):
        grp = frames[s : s + per_sheet]
        sheet_path = out_dir / f"{prefix}_sheet_{s // per_sheet}.jpg"
        stitch_xstack(grp, sheet_path, cols=cols, tile_w=tile_w, tile_h=tile_h)
        sheets.append(str(sheet_path))
    return sheets


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description="FFmpeg xstack contact-sheet & crop visual QC tool.")
    sub = p.add_subparsers(dest="cmd", required=True)

    p_scan = sub.add_parser("scan", help="Sample frames every N seconds into 4x4 contact sheets")
    p_scan.add_argument("video", type=Path)
    p_scan.add_argument("out_dir", type=Path)
    p_scan.add_argument("--interval", type=float, default=5.0)
    p_scan.add_argument("--start", type=float, default=1.0)
    p_scan.add_argument("--cols", type=int, default=4)
    p_scan.add_argument("--rows", type=int, default=4)
    p_scan.add_argument("--width", type=int, default=640)
    p_scan.add_argument("--height", type=int, default=360)

    p_ts = sub.add_parser("timestamps", help="Extract specific timestamps into 3x3 contact sheets")
    p_ts.add_argument("video", type=Path)
    p_ts.add_argument("out_dir", type=Path)
    p_ts.add_argument("--times", required=True, help="Comma-separated seconds, e.g. 1.5,3.6,20.8,45.6")
    p_ts.add_argument("--cols", type=int, default=3)
    p_ts.add_argument("--rows", type=int, default=3)
    p_ts.add_argument("--width", type=int, default=960)
    p_ts.add_argument("--height", type=int, default=540)
    p_ts.add_argument("--prefix", default="qc")

    p_crop = sub.add_parser("crop", help="Extract a full-resolution cropped detail image at a timestamp")
    p_crop.add_argument("video", type=Path)
    p_crop.add_argument("out_jpg", type=Path)
    p_crop.add_argument("--sec", type=float, required=True)
    p_crop.add_argument("--crop", required=True, help="FFmpeg crop W:H:X:Y, e.g. 680:560:1220:90")

    args = p.parse_args()
    if args.cmd == "scan":
        dur = probe_duration(args.video)
        n = max(1, int(math.floor((dur - args.start) / args.interval)) + 1)
        times = [round(args.start + k * args.interval, 3) for k in range(n) if args.start + k * args.interval < dur]
        sheets = extract_and_sheet(args.video, times, args.out_dir, args.cols, args.rows, args.width, args.height, "scan")
        print(json.dumps({"frames": len(times), "sheets": sheets}, ensure_ascii=False, indent=2))
    elif args.cmd == "timestamps":
        times = [float(x.strip()) for x in args.times.split(",") if x.strip()]
        sheets = extract_and_sheet(args.video, times, args.out_dir, args.cols, args.rows, args.width, args.height, args.prefix)
        print(json.dumps({"frames": len(times), "sheets": sheets}, ensure_ascii=False, indent=2))
    elif args.cmd == "crop":
        args.out_jpg.parent.mkdir(parents=True, exist_ok=True)
        run_ff([
            "-ss", f"{args.sec:.3f}", "-i", str(args.video),
            "-frames:v", "1", "-vf", f"crop={args.crop}",
            "-q:v", "2", str(args.out_jpg),
        ])
        print(json.dumps({"crop_jpg": str(args.out_jpg), "bytes": args.out_jpg.stat().st_size}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
