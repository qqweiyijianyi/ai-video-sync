#!/usr/bin/env python3
"""
Build clean, single-line Remotion caption TypeScript data from a Whisper transcript JSON.
Features:
  - Term correction dictionary (fixes common ASR typos like ComfyUI / LoRA / model names)
  - Punctuation stripping & comma-based splitting into <= max_chars single lines
  - Tiny-fragment merging (<= 3 chars merged with neighbor when total <= max_chars)
  - Proportional timestamp distribution + anti-overlap clamping
  - Automatic keyword highlight tagging
  - Built-in self-audit report (cue count, max line length, overlaps, empty cues)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

DEFAULT_FIXES: list[tuple[str, str]] = [
    ("齿轮", "锯齿"),
    ("放大了模型", "放大模型"),
    ("居照", "剧照"),
    ("生成给这张游戏平面地图,都安装了第一视角的3D画面", "甚至给一张游戏平面地图，都生成了第一视角的3D画面"),
    ("ConvUI", "ComfyUI"),
    ("工作里", "工作流"),
    ("罗拉", "LoRA"),
    ("压缩了来的方块去照掉", "压缩出来的方块去噪掉"),
    ("非常可疑", "非常可以"),
    ("认定其中一个显卡", "选定其中一个显卡"),
    ("创新应用", "创建应用"),
    ("H3N面具", "H3 Image"),
]

DEFAULT_HIGHLIGHTS: list[str] = [
    "照片高清修复", "照片修复", "噪点跟锯齿", "直接修清楚", "提示词",
    "MiniMax", "H3 Image", "6步", "4K", "16张", "60个G", "量化模型",
    "文本编码器", "LoRA", "上传图片", "眼睛", "头发丝", "非常可以",
    "云端入口", "启动镜像", "创建应用", "进入应用", "工作流",
]


def _is_ascii_alnum(ch: str) -> bool:
    return ch.isascii() and (ch.isalnum() or ch in "._-")


def split_long_phrase(text: str, max_chars: int, protected: list[str] | None = None) -> list[str]:
    """Split a no-comma long phrase near max_chars without breaking English or protected terms."""
    if len(text) <= max_chars:
        return [text]

    # Longest connectors first so "是因为" wins over "因为"
    preferred_before = ("是因为", "就可以", "就能", "并且", "而且", "但是", "所以", "然后", "直接", "因为")

    def inside_protected(s: str, idx: int) -> bool:
        if not protected:
            return False
        for term in protected:
            if len(term) < 2:
                continue
            start = 0
            while True:
                p = s.find(term, start)
                if p == -1:
                    break
                if p < idx < p + len(term):
                    return True
                start = p + 1
        return False

    out: list[str] = []
    rem = text
    while len(rem) > max_chars:
        target = min(max_chars, max(6, len(rem) // 2 + 2))
        cut = -1
        lo = max(4, int(max_chars * 0.4))
        hi = min(len(rem) - 3, max_chars)

        # 1. Prefer natural Chinese clause starters (longest match first)
        for kw in preferred_before:
            pos = rem.find(kw, lo, hi + 1)
            if pos != -1 and not inside_protected(rem, pos):
                cut = pos
                break
        # 2. Fallback: split right after '的' / '了' / space (not inside protected term)
        if cut == -1:
            for idx in range(hi, lo - 1, -1):
                if rem[idx - 1] in "的了 " and not inside_protected(rem, idx):
                    cut = idx
                    break
        # 3. Hard fallback near max_chars without splitting an ASCII token or protected term
        if cut == -1:
            cut = hi
            while cut > lo and (
                (cut < len(rem) and _is_ascii_alnum(rem[cut - 1]) and _is_ascii_alnum(rem[cut]))
                or inside_protected(rem, cut)
            ):
                cut -= 1
            if cut <= lo:
                cut = hi
                while cut < len(rem) and (
                    (_is_ascii_alnum(rem[cut - 1]) and _is_ascii_alnum(rem[cut]))
                    or inside_protected(rem, cut)
                ):
                    cut += 1
        head = rem[:cut].strip()
        tail = rem[cut:].strip()
        if head:
            out.append(head)
        rem = tail
    if rem:
        out.append(rem)
    return out


def build_cues(
    segments: list[dict[str, Any]],
    fixes: list[tuple[str, str]],
    highlights: list[str],
    max_chars: int = 16,
    tail_pad: float = 0.08,
) -> list[dict[str, Any]]:
    cues: list[dict[str, Any]] = []
    for seg in segments:
        txt = str(seg.get("text", "")).strip()
        for wrong, right in fixes:
            txt = txt.replace(wrong, right)
        txt_clean = txt.rstrip("。，,.")
        raw_parts = [
            p.strip("，,。. ")
            for p in re.split(r"[，,。；;]", txt_clean)
            if p.strip("，,。. ")
        ]
        if not raw_parts:
            continue

        # Split any no-comma long segment cleanly to <= max_chars (keeping highlight terms intact)
        parts: list[str] = []
        for rp in raw_parts:
            parts.extend(split_long_phrase(rp, max_chars, protected=highlights))

        merged: list[str] = []
        for p in parts:
            if (
                merged
                and (len(p) <= 3 or len(merged[-1]) <= 3)
                and len(merged[-1]) + len(p) + 1 <= max_chars
            ):
                merged[-1] = merged[-1] + "，" + p
            else:
                merged.append(p)

        total_chars = max(1, sum(len(x) for x in merged))
        t_cur = float(seg["start"])
        dur_seg = max(0.0, float(seg["end"]) - t_cur)

        for p in merged:
            frac = len(p) / total_chars
            t_next = t_cur + dur_seg * frac
            hl = next((k for k in highlights if k in p), None)
            cue: dict[str, Any] = {
                "start": round(t_cur, 2),
                "end": round(t_next + tail_pad, 2),
                "text": p,
            }
            if hl:
                cue["highlight"] = hl
            cues.append(cue)
            t_cur = t_next

    # Clamp overlaps so end <= next start
    for i in range(len(cues) - 1):
        if cues[i]["end"] > cues[i + 1]["start"]:
            cues[i]["end"] = cues[i + 1]["start"]
    return cues


def audit_cues(cues: list[dict[str, Any]]) -> dict[str, Any]:
    overlaps = 0
    invalid_dur = 0
    empty = 0
    max_len = 0
    max_text = ""
    highlighted = 0
    for i, c in enumerate(cues):
        txt = str(c.get("text", ""))
        if not txt.strip():
            empty += 1
        if len(txt) > max_len:
            max_len = len(txt)
            max_text = txt
        if c["end"] <= c["start"]:
            invalid_dur += 1
        if i + 1 < len(cues) and c["end"] > cues[i + 1]["start"]:
            overlaps += 1
        if "highlight" in c:
            highlighted += 1
    return {
        "count": len(cues),
        "highlighted": highlighted,
        "max_chars": max_len,
        "longest_text": max_text,
        "overlaps": overlaps,
        "invalid_dur": invalid_dur,
        "empty": empty,
    }


def write_ts(
    cues: list[dict[str, Any]],
    out_path: Path,
    interface_name: str = "Ep03CaptionCue",
    export_name: str = "EP03_FULL_CAPTIONS",
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    header = (
        f"export interface {interface_name} "
        "{ start: number; end: number; text: string; highlight?: string; }\n"
        f"export const {export_name}: {interface_name}[] = "
    )
    body = json.dumps(cues, ensure_ascii=False, indent=2) + ";\n"
    out_path.write_text(header + body, encoding="utf-8")


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Generate Remotion caption TS file from Whisper JSON.")
    parser.add_argument("transcript_json", type=Path, help="Path to Whisper transcript JSON (with 'segments')")
    parser.add_argument("out_ts", type=Path, help="Output .ts file path")
    parser.add_argument("--rules", type=Path, default=None, help="Optional JSON file with 'fixes' and 'highlights'")
    parser.add_argument("--max-chars", type=int, default=16, help="Target max chars per line when merging (default: 16)")
    parser.add_argument("--tail-pad", type=float, default=0.08, help="End-time tail pad in seconds (default: 0.08)")
    parser.add_argument("--interface-name", default="Ep03CaptionCue", help="TypeScript interface name")
    parser.add_argument("--export-name", default="EP03_FULL_CAPTIONS", help="TypeScript exported constant name")
    args = parser.parse_args()

    tr = json.loads(args.transcript_json.read_text(encoding="utf-8"))
    fixes = list(DEFAULT_FIXES)
    highlights = list(DEFAULT_HIGHLIGHTS)
    if args.rules:
        rule_data = json.loads(args.rules.read_text(encoding="utf-8"))
        if "fixes" in rule_data:
            fixes = [(str(a), str(b)) for a, b in rule_data["fixes"]]
        if "highlights" in rule_data:
            highlights = [str(k) for k in rule_data["highlights"]]

    cues = build_cues(tr["segments"], fixes=fixes, highlights=highlights, max_chars=args.max_chars, tail_pad=args.tail_pad)
    write_ts(cues, args.out_ts, interface_name=args.interface_name, export_name=args.export_name)
    report = audit_cues(cues)
    print(json.dumps({"out": str(args.out_ts), **report}, ensure_ascii=False, indent=2))
    if report["overlaps"] > 0 or report["invalid_dur"] > 0 or report["empty"] > 0:
        sys.exit(2)


if __name__ == "__main__":
    main()
