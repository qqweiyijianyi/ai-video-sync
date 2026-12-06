#!/usr/bin/env python3
"""
FFmpeg Media Preparation & Broadcast Delivery Helper for editorial-video-studio.
Subcommands:
  - slice           : Encode all-intra (-g 1, 30fps, zero seek jitter) clips from a JSON manifest
  - avatar          : Extract 1:1 raw circular-crop presenter master (360x360 all-intra, 0 grading)
  - last-frames     : Batch-extract last/*.jpg stills (for <Clip> anti-timeout) + print exact ffprobe durations
  - transcode-bt709 : Transcode Remotion raw master to broadcast BT.709 H.264 High@L4.1 +faststart
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Sequence


def run_ff(args: Sequence[str]) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return round(float(out), 4)


def probe_video_info(path: Path) -> dict[str, object]:
    raw = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,color_space",
            "-of", "json",
            str(path),
        ],
        text=True,
    )
    return json.loads(raw)


def cmd_slice(manifest_path: Path) -> None:
    """
    Manifest JSON schema:
    {
      "out_dir": "D:/.../public/ep04_full",
      "clips": [
        { "name": "wf_nodes", "src": "D:/.../视频.mp4", "ss": "69.60", "dur": "18.00",
          "vf": "fps=30,crop=2360:1328:120:96,scale=1440:810:flags=lanczos,setsar=1", "crf": 15 }
      ]
    }
    """
    cfg = json.loads(manifest_path.read_text(encoding="utf-8"))
    out_dir = Path(cfg["out_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for item in cfg["clips"]:
        name = str(item["name"])
        out_mp4 = out_dir / f"{name}.mp4"
        vf = str(item.get("vf", "fps=30,scale=1920:1080:flags=lanczos,setsar=1"))
        crf = str(item.get("crf", 15))
        cmd = []
        if item.get("ss") is not None:
            cmd += ["-ss", str(item["ss"])]
        if item.get("dur") is not None:
            cmd += ["-t", str(item["dur"])]
        cmd += [
            "-i", str(item["src"]),
            "-vf", vf,
            "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", crf,
            "-pix_fmt", "yuv420p", "-g", "1", "-bf", "0",
            "-video_track_timescale", "30000",
            str(out_mp4),
        ]
        run_ff(cmd)
        results.append({"name": name, "path": str(out_mp4), "dur": probe_duration(out_mp4)})
    print(json.dumps({"sliced": results}, ensure_ascii=False, indent=2))


def cmd_avatar(src: Path, out_mp4: Path, crop: str, size: int, crf: int) -> None:
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    vf = f"fps=30,crop={crop},scale={size}:{size}:flags=lanczos,setsar=1"
    run_ff([
        "-i", str(src),
        "-vf", vf,
        "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-g", "1", "-bf", "0",
        "-video_track_timescale", "30000",
        str(out_mp4),
    ])
    print(json.dumps({"avatar": str(out_mp4), "dur": probe_duration(out_mp4)}, ensure_ascii=False, indent=2))


def cmd_last_frames(clips_dir: Path, out_dir: Path | None, names: list[str] | None) -> None:
    target_dir = out_dir or (clips_dir / "last")
    target_dir.mkdir(parents=True, exist_ok=True)
    mp4s = [clips_dir / f"{n}.mp4" for n in names] if names else sorted(clips_dir.glob("*.mp4"))
    manifest: dict[str, dict[str, object]] = {}
    for mp4 in mp4s:
        if not mp4.exists():
            raise FileNotFoundError(f"Clip not found: {mp4}")
        jpg = target_dir / f"{mp4.stem}.jpg"
        run_ff(["-sseof", "-0.08", "-i", str(mp4), "-frames:v", "1", "-q:v", "2", str(jpg)])
        manifest[mp4.stem] = {"dur": probe_duration(mp4), "last_jpg": str(jpg)}
    print(json.dumps({"count": len(manifest), "clips": manifest}, ensure_ascii=False, indent=2))


def cmd_transcode_bt709(raw_mp4: Path, out_mp4: Path, crf: int) -> None:
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    run_ff([
        "-i", str(raw_mp4),
        "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
        "-pix_fmt", "yuv420p",
        "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-profile:v", "high", "-level:v", "4.1",
        "-maxrate", "12M", "-bufsize", "24M",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(out_mp4),
    ])
    info = probe_video_info(out_mp4)
    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    print(json.dumps({"out": str(out_mp4), "size_mb": size_mb, "probe": info}, ensure_ascii=False, indent=2))


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description="FFmpeg media prep & BT.709 delivery helper.")
    sub = p.add_subparsers(dest="cmd", required=True)

    p_slice = sub.add_parser("slice", help="Batch-encode all-intra 30fps clips from JSON manifest")
    p_slice.add_argument("manifest", type=Path)

    p_av = sub.add_parser("avatar", help="Build 1:1 ungraded circular-crop presenter master")
    p_av.add_argument("src", type=Path)
    p_av.add_argument("out_mp4", type=Path)
    p_av.add_argument("--crop", default="580:580:542:60", help="FFmpeg crop W:H:X:Y (default: 580:580:542:60)")
    p_av.add_argument("--size", type=int, default=360)
    p_av.add_argument("--crf", type=int, default=16)

    p_last = sub.add_parser("last-frames", help="Extract last/*.jpg stills & exact durations for <Clip>")
    p_last.add_argument("clips_dir", type=Path)
    p_last.add_argument("--out-dir", type=Path, default=None)
    p_last.add_argument("--names", nargs="*", default=None, help="Optional clip stems without .mp4")

    p_tx = sub.add_parser("transcode-bt709", help="Transcode Remotion raw master to broadcast BT.709 MP4")
    p_tx.add_argument("raw_mp4", type=Path)
    p_tx.add_argument("out_mp4", type=Path)
    p_tx.add_argument("--crf", type=int, default=16)

    args = p.parse_args()
    if args.cmd == "slice":
        cmd_slice(args.manifest)
    elif args.cmd == "avatar":
        cmd_avatar(args.src, args.out_mp4, args.crop, args.size, args.crf)
    elif args.cmd == "last-frames":
        cmd_last_frames(args.clips_dir, args.out_dir, args.names)
    elif args.cmd == "transcode-bt709":
        cmd_transcode_bt709(args.raw_mp4, args.out_mp4, args.crf)


if __name__ == "__main__":
    main()
