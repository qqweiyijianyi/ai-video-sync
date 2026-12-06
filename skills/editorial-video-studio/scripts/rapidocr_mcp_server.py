#!/usr/bin/env python3
"""
RapidOCR Vision & Video UI Coordinate MCP Server
Provides pixel-exact & percentage bounding boxes for UI text/buttons in images and video frames,
plus automated verification of proposed annotation boxes against actual OCR text.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

from PIL import Image
from rapidocr_onnxruntime import RapidOCR

_OCR_ENGINE: RapidOCR | None = None


def get_ocr() -> RapidOCR:
    global _OCR_ENGINE
    if _OCR_ENGINE is None:
        _OCR_ENGINE = RapidOCR()
    return _OCR_ENGINE


def _extract_frame(video_path: str, sec: float) -> tuple[str, int, int]:
    tmp_dir = Path(tempfile.gettempdir()) / "rapidocr_mcp_frames"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    out_jpg = tmp_dir / f"frame_{os.getpid()}_{int(sec * 1000)}.jpg"
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-ss",
        f"{sec:.3f}",
        "-i",
        video_path,
        "-frames:v",
        "1",
        "-q:v",
        "2",
        str(out_jpg),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not out_jpg.exists():
        raise RuntimeError(f"FFmpeg frame extraction failed: {res.stderr}")
    with Image.open(out_jpg) as im:
        w, h = im.size
    return str(out_jpg), w, h


def run_ocr_on_image(image_path: str, query: str = "") -> dict[str, Any]:
    with Image.open(image_path) as im:
        w, h = im.size
    ocr = get_ocr()
    result, _ = ocr(image_path)
    items: list[dict[str, Any]] = []
    q = query.strip().lower()
    if result:
        for box, text, score in result:
            xs = [float(pt[0]) for pt in box]
            ys = [float(pt[1]) for pt in box]
            x1, x2 = min(xs), max(xs)
            y1, y2 = min(ys), max(ys)
            item = {
                "text": str(text),
                "score": round(float(score), 4),
                "px": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                "pct": {
                    "left": round(x1 / w * 100, 2),
                    "top": round(y1 / h * 100, 2),
                    "width": round((x2 - x1) / w * 100, 2),
                    "height": round((y2 - y1) / h * 100, 2),
                },
            }
            if not q or q in item["text"].lower():
                items.append(item)
    return {
        "image": image_path,
        "width": w,
        "height": h,
        "count": len(items),
        "items": items,
    }


def run_locate_video_text(video_path: str, sec: float, query: str = "") -> dict[str, Any]:
    frame_path, _, _ = _extract_frame(video_path, sec)
    data = run_ocr_on_image(frame_path, query=query)
    data["video"] = video_path
    data["sec"] = sec
    return data


def run_verify_video_box(
    video_path: str,
    sec: float,
    left_pct: float,
    top_pct: float,
    width_pct: float,
    height_pct: float,
    expected_text: str = "",
) -> dict[str, Any]:
    data = run_locate_video_text(video_path, sec, query="")
    bx1 = left_pct
    by1 = top_pct
    bx2 = left_pct + width_pct
    by2 = top_pct + height_pct

    overlapping: list[dict[str, Any]] = []
    for it in data["items"]:
        p = it["pct"]
        ix1, iy1 = p["left"], p["top"]
        ix2, iy2 = ix1 + p["width"], iy1 + p["height"]
        ox = max(0.0, min(bx2, ix2) - max(bx1, ix1))
        oy = max(0.0, min(by2, iy2) - max(by1, iy1))
        inter = ox * oy
        area = max(1e-6, p["width"] * p["height"])
        ratio = inter / area
        if ratio >= 0.35:
            overlapping.append({"text": it["text"], "coverage": round(ratio, 3), "pct": p})

    exp = expected_text.strip().lower()
    matched = bool(exp) and any(exp in o["text"].lower() for o in overlapping)
    return {
        "video": video_path,
        "sec": sec,
        "box_pct": {"left": left_pct, "top": top_pct, "width": width_pct, "height": height_pct},
        "expected_text": expected_text,
        "matched": matched if exp else True,
        "texts_inside_box": overlapping,
    }


def start_mcp_server() -> None:
    try:
        from mcp.server.mcpserver import MCPServer as _ServerCls
    except ImportError:
        from mcp.server.fastmcp import FastMCP as _ServerCls

    mcp = _ServerCls("rapidocr-vision")

    @mcp.tool()
    def ocr_image_boxes(image_path: str, query: str = "") -> str:
        """Detect all text boxes in a local image and return exact pixel & percentage coordinates."""
        return json.dumps(run_ocr_on_image(image_path, query), ensure_ascii=False, indent=2)

    @mcp.tool()
    def locate_video_text(video_path: str, sec: float, query: str = "") -> str:
        """Extract a frame from a local video at `sec` seconds and return exact pixel & percentage boxes for UI text."""
        return json.dumps(run_locate_video_text(video_path, sec, query), ensure_ascii=False, indent=2)

    @mcp.tool()
    def verify_video_box(
        video_path: str,
        sec: float,
        left_pct: float,
        top_pct: float,
        width_pct: float,
        height_pct: float,
        expected_text: str = "",
    ) -> str:
        """Verify what UI text actually lies inside a proposed percentage box on a video frame at `sec`."""
        return json.dumps(
            run_verify_video_box(video_path, sec, left_pct, top_pct, width_pct, height_pct, expected_text),
            ensure_ascii=False,
            indent=2,
        )

    mcp.run()


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) >= 2 and sys.argv[1] == "--cli-image":
        # Usage: python rapidocr_mcp_server.py --cli-image <image> [query]
        img = sys.argv[2]
        q = sys.argv[3] if len(sys.argv) > 3 else ""
        print(json.dumps(run_ocr_on_image(img, q), ensure_ascii=False, indent=2))
    elif len(sys.argv) >= 2 and sys.argv[1] == "--cli-video":
        # Usage: python rapidocr_mcp_server.py --cli-video <video> <sec> [query]
        v = sys.argv[2]
        s = float(sys.argv[3])
        q = sys.argv[4] if len(sys.argv) > 4 else ""
        print(json.dumps(run_locate_video_text(v, s, q), ensure_ascii=False, indent=2))
    elif len(sys.argv) >= 2 and sys.argv[1] == "--cli-verify":
        # Usage: python rapidocr_mcp_server.py --cli-verify <video> <sec> <l> <t> <w> <h> [expected]
        v = sys.argv[2]
        s = float(sys.argv[3])
        l, t, w, h = map(float, sys.argv[4:8])
        exp = sys.argv[8] if len(sys.argv) > 8 else ""
        print(json.dumps(run_verify_video_box(v, s, l, t, w, h, exp), ensure_ascii=False, indent=2))
    else:
        start_mcp_server()
