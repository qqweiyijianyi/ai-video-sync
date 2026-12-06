#!/usr/bin/env python3
"""
Broadcast 4-Layer Audio Mix Builder (Voice + Warmed Emotional BGM + Sidechain Ducking + Event SFX)
Produces a single 48kHz stereo PCM WAV ready to mount once in Remotion (<Audio src=... />).
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from typing import Sequence


def run_ff(args: Sequence[str]) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def build_broadcast_mix(
    voice_in: Path,
    bgm_in: Path,
    out_wav: Path,
    duration_sec: float,
    sfx_events: Sequence[tuple[int, Path, float]],
    bgm_vol_expr: str = "0.60",
    fade_in_sec: float = 0.4,
    fade_out_sec: float = 3.2,
    tmp_dir: Path | None = None,
) -> dict[str, str]:
    """
    Build a 4-layer broadcast mix:
      1) Voice: 75Hz highpass + loudnorm (-16 LUFS, TP -1.5)
      2) BGM:   6.8kHz lowpass + 240Hz warm (+2dB) + 3.2kHz vocal pocket (-2.5dB)
                + loudnorm (-21 LUFS) + per-frame emotional volume curve + fade in/out
      3) Duck:  sidechaincompress (threshold=0.025, ratio=6, attack=80ms, release=480ms)
      4) SFX:   48kHz stereo, individual gain (0.18-0.26), millisecond adelay,
                amix with normalize=0 + master loudnorm (-15.5 LUFS) + alimiter (0.84)
    """
    work = tmp_dir or out_wav.parent
    work.mkdir(parents=True, exist_ok=True)
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    voice_wav = work / "_voice_48k.wav"
    bgm_wav = work / "_bgm_48k.wav"

    # Layer 1: Voice cleanup & loudness baseline
    run_ff([
        "-t", f"{duration_sec:.3f}", "-i", str(voice_in),
        "-af", "highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000",
        "-ac", "2", "-c:a", "pcm_s16le", str(voice_wav),
    ])

    # Layer 2: Warmed BGM with vocal pocket EQ + emotional curve + fades
    fade_out_start = max(0.0, duration_sec - fade_out_sec)
    run_ff([
        "-stream_loop", "-1", "-i", str(bgm_in), "-t", f"{duration_sec:.3f}",
        "-af", (
            "aresample=48000,"
            "lowpass=f=6800,"
            "equalizer=f=240:t=q:w=1.1:g=2.0,"
            "equalizer=f=3200:t=q:w=1.4:g=-2.5,"
            "loudnorm=I=-21:TP=-3:LRA=8,"
            f"volume='{bgm_vol_expr}':eval=frame,"
            f"afade=t=in:st=0:d={fade_in_sec:.2f},"
            f"afade=t=out:st={fade_out_start:.2f}:d={fade_out_sec:.2f}"
        ),
        "-ac", "2", "-c:a", "pcm_s16le", str(bgm_wav),
    ])

    # Layer 3 & 4: Sidechain ducking + millisecond-aligned SFX + broadcast limiter
    inputs: list[str] = ["-i", str(voice_wav), "-i", str(bgm_wav)]
    for _, fp, _ in sfx_events:
        inputs += ["-i", str(fp)]

    fc_parts: list[str] = [
        "[0:a]asplit=2[v_main][v_sc]",
        "[1:a][v_sc]sidechaincompress=threshold=0.025:ratio=6:attack=80:release=480:makeup=1[bgm_duck]",
    ]
    mix_labels = ["[v_main]", "[bgm_duck]"]
    for idx, (ms, _, vol) in enumerate(sfx_events, start=2):
        lbl = f"[sx{idx}]"
        fc_parts.append(
            f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={ms}|{ms}{lbl}"
        )
        mix_labels.append(lbl)

    fc_parts.append(
        "".join(mix_labels)
        + f"amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        + "loudnorm=I=-15.5:TP=-1.5:LRA=7,alimiter=limit=0.84:level=false[aout]"
    )

    run_ff([
        *inputs,
        "-filter_complex", ";".join(fc_parts),
        "-map", "[aout]",
        "-t", f"{duration_sec:.3f}",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        str(out_wav),
    ])

    # Verify loudness with EBU R128
    res = subprocess.run(
        ["ffmpeg", "-i", str(out_wav), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    metrics: dict[str, str] = {}
    for ln in res.stderr.splitlines():
        s = ln.strip()
        if s.startswith("I:") or s.startswith("LRA:") or s.startswith("Peak:"):
            k, _, v = s.partition(":")
            metrics[k.strip()] = v.strip()
    return metrics


if __name__ == "__main__":
    # Optional JSON config runner:
    # python build_audio_mix.py mix_config.json
    if len(sys.argv) == 2 and sys.argv[1] in ("-h", "--help"):
        print("Usage: python build_audio_mix.py <mix_config.json>")
        print("JSON keys: voice, bgm, out, duration, sfx([{ms, file, vol}]), bgm_vol_expr, fade_in, fade_out, tmp_dir")
        sys.exit(0)
    if len(sys.argv) != 2:
        print("Usage: python build_audio_mix.py <mix_config.json>")
        sys.exit(1)
    cfg = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    events = [(int(e["ms"]), Path(e["file"]), float(e.get("vol", 0.20))) for e in cfg.get("sfx", [])]
    m = build_broadcast_mix(
        voice_in=Path(cfg["voice"]),
        bgm_in=Path(cfg["bgm"]),
        out_wav=Path(cfg["out"]),
        duration_sec=float(cfg["duration"]),
        sfx_events=events,
        bgm_vol_expr=str(cfg.get("bgm_vol_expr", "0.60")),
        fade_in_sec=float(cfg.get("fade_in", 0.4)),
        fade_out_sec=float(cfg.get("fade_out", 3.2)),
        tmp_dir=Path(cfg["tmp_dir"]) if cfg.get("tmp_dir") else None,
    )
    print(json.dumps(m, ensure_ascii=False, indent=2))
