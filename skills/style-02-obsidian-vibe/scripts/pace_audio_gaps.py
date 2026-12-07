#!/usr/bin/env python3
"""
Style 02 v2.2 — Audio Breath-Gap Pacing Tool (pace_audio_gaps.py)
无损给粗剪去气口后的口播音频在关键视觉演示处插入电影级「呼吸空隙」，
同步生成偏移后的字幕 JSON 与扩空区间时间表，彻底根治画面赶场、字没看清就切走的问题。

特点：
- 仅依赖 Python 3 标准库 + FFmpeg / FFprobe，零第三方包依赖；
- 只读原始音频，绝不修改原素材；
- 每个切点自动加 18ms 淡入/淡出微过渡（zero-click），彻底杜绝爆音杂音；
- 支持 --detect-pauses 先自动扫描音频中所有自然语句停顿点，避免一刀切在字中间！

用法示例：
  1) 先扫描自然停顿点（推荐第一步）：
     python pace_audio_gaps.py --input 音频.mp3 --detect-pauses

  2) 按停顿清单无损插空隙并同步顺延字幕时间轴：
     python pace_audio_gaps.py --input 音频.mp3 \
       --gaps '[{"at": 4.82, "pause": 0.7, "label": "whip_to_node2"}, {"at": 9.35, "pause": 2.0, "label": "card_drop_and_slow_type"}]' \
       --captions captions.json \
       --out-audio audio_paced.wav \
       --out-captions captions_paced.json \
       --out-breaks paced_breaks.json
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile


def run_cmd(cmd):
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr}")
    return proc.stdout, proc.stderr


def probe_duration(audio_path):
    out, _ = run_cmd([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        audio_path,
    ])
    return float(out.strip())


def detect_natural_pauses(audio_path, noise_db=-34, min_dur=0.12):
    """用 FFmpeg silencedetect 扫描自然语句停顿，输出建议切点中点时间戳（秒）。"""
    _, err = run_cmd([
        "ffmpeg", "-hide_banner", "-i", audio_path,
        "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}",
        "-f", "null", "-",
    ])
    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", err)]
    pauses = []
    for idx, st in enumerate(starts):
        ed = ends[idx] if idx < len(ends) else None
        if ed is not None:
            pauses.append({
                "index": idx + 1,
                "start": round(st, 3),
                "end": round(ed, 3),
                "midpoint": round((st + ed) / 2.0, 3),
                "natural_dur": round(ed - st, 3),
            })
    return pauses


def load_gaps(gaps_arg):
    if os.path.exists(gaps_arg):
        with open(gaps_arg, "r", encoding="utf-8-sig") as fh:
            data = json.load(fh)
    else:
        data = json.loads(gaps_arg)
    if not isinstance(data, list):
        raise ValueError("--gaps 必须是 JSON 数组，每项包含 at（秒）与 pause（插入秒数）")
    cleaned = []
    for item in data:
        at = float(item["at"])
        pause = float(item["pause"])
        if pause <= 0:
            continue
        cleaned.append({
            "at": at,
            "pause": pause,
            "label": str(item.get("label", "visual_breath")),
        })
    cleaned.sort(key=lambda x: x["at"])
    return cleaned


def shift_time(orig_t, gaps):
    """把原音频时间点映射到插空隙后的新时间点。"""
    offset = 0.0
    for g in gaps:
        if orig_t >= g["at"] - 1e-6:
            offset += g["pause"]
        else:
            break
    return round(orig_t + offset, 4)


def shift_captions(captions_path, gaps, out_path):
    with open(captions_path, "r", encoding="utf-8-sig") as fh:
        data = json.load(fh)

    def map_obj(obj):
        if isinstance(obj, list):
            return [map_obj(x) for x in obj]
        if isinstance(obj, dict):
            res = {}
            for k, v in obj.items():
                if k in ("start", "end", "startSec", "endSec", "fromSec", "toSec") and isinstance(v, (int, float)):
                    res[k] = shift_time(float(v), gaps)
                elif k in ("startFrame", "endFrame") and isinstance(v, (int, float)):
                    res[k] = int(round(shift_time(float(v) / 30.0, gaps) * 30.0))
                else:
                    res[k] = map_obj(v)
            return res
        return obj

    shifted = map_obj(data)
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(shifted, fh, ensure_ascii=False, indent=2)
    return shifted


def build_paced_audio(input_path, gaps, out_audio, sample_rate=48000, fade_sec=0.018):
    total_dur = probe_duration(input_path)
    valid_gaps = [g for g in gaps if 0.02 < g["at"] < total_dur - 0.02]

    # 构建分段语音片段 + 静音呼吸空隙
    segments = []
    breaks_out = []
    prev_t = 0.0
    cursor_new = 0.0

    for g in valid_gaps:
        cut_t = g["at"]
        if cut_t > prev_t + 0.01:
            seg_len = cut_t - prev_t
            segments.append(("speech", prev_t, cut_t))
            cursor_new += seg_len
        pause_len = g["pause"]
        segments.append(("silence", pause_len, g["label"]))
        breaks_out.append({
            "label": g["label"],
            "orig_at": round(cut_t, 3),
            "paced_start": round(cursor_new, 3),
            "paced_end": round(cursor_new + pause_len, 3),
            "pause_dur": round(pause_len, 3),
            "start_frame_30fps": int(round(cursor_new * 30)),
            "end_frame_30fps": int(round((cursor_new + pause_len) * 30)),
        })
        cursor_new += pause_len
        prev_t = cut_t

    if total_dur > prev_t + 0.01:
        segments.append(("speech", prev_t, total_dur))
        cursor_new += (total_dur - prev_t)

    # 使用 FFmpeg filter_complex 一次性无损拼接（48kHz 立体声 PCM，每段头尾 18ms 淡入淡出防爆音）
    fc_lines = [f"[0:a]aresample={sample_rate},aformat=channel_layouts=stereo[src_base]"]
    speech_indices = [i for i, s in enumerate(segments) if s[0] == "speech"]
    if len(speech_indices) > 1:
        split_outs = "".join(f"[sp{i}]" for i in speech_indices)
        fc_lines.append(f"[src_base]asplit={len(speech_indices)}{split_outs}")
    elif len(speech_indices) == 1:
        fc_lines.append(f"[src_base]acopy[sp{speech_indices[0]}]")

    concat_inputs = []
    for idx, seg in enumerate(segments):
        if seg[0] == "speech":
            _, st, ed = seg
            dur = ed - st
            f_in = min(fade_sec, dur * 0.25)
            f_out = min(fade_sec, dur * 0.25)
            f_out_st = max(0.0, dur - f_out)
            fc_lines.append(
                f"[sp{idx}]atrim=start={st:.4f}:end={ed:.4f},asetpts=PTS-STARTPTS,"
                f"afade=t=in:st=0:d={f_in:.4f},afade=t=out:st={f_out_st:.4f}:d={f_out:.4f}[seg{idx}]"
            )
            concat_inputs.append(f"[seg{idx}]")
        else:
            _, pause_len, _ = seg
            fc_lines.append(
                f"anullsrc=r={sample_rate}:cl=stereo:d={pause_len:.4f}[seg{idx}]"
            )
            concat_inputs.append(f"[seg{idx}]")

    fc_lines.append(f"{''.join(concat_inputs)}concat=n={len(concat_inputs)}:v=0:a=1[aout]")
    filter_complex = ";".join(fc_lines)

    out_parent = os.path.dirname(os.path.abspath(out_audio))
    if out_parent:
        os.makedirs(out_parent, exist_ok=True)

    run_cmd([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", input_path,
        "-filter_complex", filter_complex,
        "-map", "[aout]",
        "-c:a", "pcm_s16le", "-ar", str(sample_rate), "-ac", "2",
        out_audio,
    ])

    final_dur = probe_duration(out_audio)
    return {
        "orig_duration": round(total_dur, 3),
        "paced_duration": round(final_dur, 3),
        "added_total_sec": round(final_dur - total_dur, 3),
        "breaks": breaks_out,
    }


def main():
    parser = argparse.ArgumentParser(description="Style 02 v2.2 音频呼吸空隙自动扩拍脚本")
    parser.add_argument("--input", required=True, help="原始口播音频路径（只读，绝不修改）")
    parser.add_argument("--detect-pauses", action="store_true", help="扫描并输出音频中的所有自然停顿切点")
    parser.add_argument("--noise-db", type=float, default=-34.0, help="静音检测阈值 dB（默认 -34）")
    parser.add_argument("--min-dur", type=float, default=0.12, help="最短自然停顿秒数（默认 0.12s）")
    parser.add_argument("--gaps", help="JSON 字符串或 JSON 文件路径：[{\"at\": 5.2, \"pause\": 1.6, \"label\": \"card_drop\"}]")
    parser.add_argument("--out-audio", help="输出扩空后的 48kHz 立体声 WAV 路径")
    parser.add_argument("--captions", help="可选：原始字幕 JSON 路径")
    parser.add_argument("--out-captions", help="可选：同步顺延后的新字幕 JSON 路径")
    parser.add_argument("--out-breaks", help="可选：输出插入空隙后的新时间窗口表 JSON（供 Remotion 对齐）")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(f"ERROR: 音频文件不存在: {args.input}", file=sys.stderr)
        sys.exit(1)

    if args.detect_pauses:
        dur = probe_duration(args.input)
        pauses = detect_natural_pauses(args.input, args.noise_db, args.min_dur)
        print(json.dumps({"duration": round(dur, 3), "natural_pauses": pauses}, ensure_ascii=False, indent=2))
        return

    if not args.gaps or not args.out_audio:
        parser.error("非 --detect-pauses 模式下必须同时提供 --gaps 与 --out-audio")

    gaps = load_gaps(args.gaps)
    result = build_paced_audio(args.input, gaps, args.out_audio)

    if args.captions and args.out_captions:
        shift_captions(args.captions, gaps, args.out_captions)
        result["out_captions"] = args.out_captions

    if args.out_breaks:
        bp = os.path.dirname(os.path.abspath(args.out_breaks))
        if bp:
            os.makedirs(bp, exist_ok=True)
        with open(args.out_breaks, "w", encoding="utf-8") as fh:
            json.dump(result, fh, ensure_ascii=False, indent=2)

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
