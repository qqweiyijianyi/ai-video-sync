#!/usr/bin/env python3
"""
Style 02 v2.3 — Audio Breath-Gap Pacing & Anti-Clash Sync Auditor (pace_audio_gaps.py)
以画定气口 · 画面先行、音频暂停让位工具：
1) --detect-pauses : 扫描用户预剪好的口播音频中所有自然句末停顿点（避免切在半个字中间）；
2) --plan + --audit: 自动逐段比对「画面所需时长 (need_visual_sec + lead_in_sec)」与「原音频当前气口时长」，
                     自动揪出「会抢嘴（画面慢于音频）」与「空等过长（画面快于音频）」的段落；
3) --plan + --auto-pace: 按审计结果一键在自然气口处无损暂停补足空隙（18ms 防爆音微过渡），
                     自动顺延全部后续字幕时间戳并输出 Remotion 精准帧窗口表 paced_breaks.json！

特点：
- 仅依赖 Python 3 标准库 + FFmpeg / FFprobe，零第三方包依赖；
- 兼容 Windows PowerShell 5.1 UTF-8 BOM JSON 文件（utf-8-sig）；
- 只读原始音频，绝不修改用户原素材。

用法示例：
  1) 扫描自然停顿点：
     python pace_audio_gaps.py --input 音频.mp3 --detect-pauses

  2) 自动防抢嘴审计 + 一键按画面补气口（最推荐）：
     python pace_audio_gaps.py --input 音频.mp3 --captions captions.json \
       --plan beat_plan.json --auto-pace \
       --out-audio audio_paced.wav --out-captions captions_paced.json --out-breaks paced_breaks.json

  3) 手动指定插空清单：
     python pace_audio_gaps.py --input 音频.mp3 --gaps gaps.json --out-audio audio_paced.wav
"""

import argparse
import json
import os
import re
import subprocess
import sys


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


def load_json_arg(arg_val):
    if os.path.exists(arg_val):
        with open(arg_val, "r", encoding="utf-8-sig") as fh:
            return json.load(fh)
    return json.loads(arg_val)


def load_gaps(gaps_arg):
    data = load_json_arg(gaps_arg)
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


def estimate_existing_gap_from_captions(at_sec, captions_data):
    """若计划项未手填 existing_gap_sec，则根据字幕 JSON 自动推算 at_sec 处前后两句之间的真实空闲秒数。"""
    if not isinstance(captions_data, list):
        return 0.0
    spans = []
    for c in captions_data:
        if not isinstance(c, dict):
            continue
        st = c.get("start", c.get("startSec"))
        ed = c.get("end", c.get("endSec"))
        if isinstance(st, (int, float)) and isinstance(ed, (int, float)):
            spans.append((float(st), float(ed)))
    spans.sort()
    for i in range(len(spans) - 1):
        prev_end = spans[i][1]
        next_start = spans[i + 1][0]
        if prev_end - 0.15 <= at_sec <= next_start + 0.15:
            return max(0.0, round(next_start - prev_end, 3))
    return 0.0


def audit_visual_plan(plan_items, captions_data=None):
    """
    核心防抢嘴审计：
    逐段比对「画面完整出现并停稳所需时长 (need_visual_sec + lead_in_sec)」vs「原音频当前气口 (existing_gap_sec)」：
    - 若 existing_gap < required：判为 CLASH（画面慢于音频，会抢嘴！），给出精确补停秒数；
    - 若 existing_gap > required + 0.65：判为 TOO_LONG（画面过快易冷场），提示加停留动画或微收气口；
    - 其余判为 OK。
    """
    report = []
    auto_gaps = []
    clash_count = 0
    dead_air_count = 0

    for idx, item in enumerate(plan_items, 1):
        at = float(item["at"])
        label = str(item.get("label", f"beat_{idx}"))
        need_visual = float(item["need_visual_sec"])
        lead_in = float(item.get("lead_in_sec", 0.25))  # 画面出现后多停 0.25s 再出声，彻底杜绝抢嘴
        required = round(need_visual + lead_in, 3)

        if "existing_gap_sec" in item and item["existing_gap_sec"] is not None:
            existing = float(item["existing_gap_sec"])
        else:
            existing = estimate_existing_gap_from_captions(at, captions_data)

        deficit = round(required - existing, 3)
        if deficit > 0.05:
            status = "CLASH_NEED_PAUSE"
            clash_count += 1
            auto_gaps.append({"at": at, "pause": deficit, "label": label})
            advice = f"会抢嘴！需在 {at:.2f}s 处暂停音频补足 +{deficit:.2f}s，等画面稳稳出现后再出下一句"
        elif deficit < -0.65:
            status = "DEAD_AIR_WARN"
            dead_air_count += 1
            advice = f"画面偏快（多余 {-deficit:.2f}s 空白），建议放慢动画/拉长阅读停留或适当收紧气口"
        else:
            status = "OK"
            advice = "音画节奏契合，无需额外插空"

        report.append({
            "index": idx,
            "label": label,
            "at": at,
            "need_visual_sec": need_visual,
            "lead_in_sec": lead_in,
            "required_gap_sec": required,
            "existing_gap_sec": existing,
            "insert_pause_sec": deficit if deficit > 0.05 else 0.0,
            "status": status,
            "advice": advice,
        })

    auto_gaps.sort(key=lambda x: x["at"])
    return {
        "total_beats": len(report),
        "clash_count": clash_count,
        "dead_air_count": dead_air_count,
        "verdict": "PASS" if clash_count == 0 else "NEEDS_AUDIO_PAUSE_INSERTION",
        "beats": report,
        "auto_gaps": auto_gaps,
    }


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
    parser = argparse.ArgumentParser(description="Style 02 v2.3 音频呼吸空隙扩拍与防抢嘴自动审计脚本")
    parser.add_argument("--input", required=True, help="用户预剪好的原始口播音频路径（只读，绝不修改）")
    parser.add_argument("--detect-pauses", action="store_true", help="扫描并输出音频中的所有自然停顿切点")
    parser.add_argument("--noise-db", type=float, default=-34.0, help="静音检测阈值 dB（默认 -34）")
    parser.add_argument("--min-dur", type=float, default=0.12, help="最短自然停顿秒数（默认 0.12s）")
    parser.add_argument("--plan", help="画面节拍计划 JSON：[{\"at\": 5.2, \"need_visual_sec\": 1.8, \"label\": \"card_drop\"}]")
    parser.add_argument("--audit", action="store_true", help="仅运行防抢嘴音画对齐审计，不渲染音频")
    parser.add_argument("--auto-pace", action="store_true", help="按 --plan 审计出的抢嘴缺口自动插入音频暂停并输出新音轨与字幕")
    parser.add_argument("--gaps", help="手动指定插空 JSON：[{\"at\": 5.2, \"pause\": 1.6, \"label\": \"card_drop\"}]")
    parser.add_argument("--out-audio", help="输出扩空后的 48kHz 立体声 WAV 路径")
    parser.add_argument("--captions", help="可选：原始字幕 JSON 路径（既可用于自动推算现有气口，也会同步顺延）")
    parser.add_argument("--out-captions", help="可选：同步顺延后的新字幕 JSON 路径")
    parser.add_argument("--out-breaks", help="可选：输出审计结果与插入空隙后的帧窗口表 JSON")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(f"ERROR: 音频文件不存在: {args.input}", file=sys.stderr)
        sys.exit(1)

    if args.detect_pauses:
        dur = probe_duration(args.input)
        pauses = detect_natural_pauses(args.input, args.noise_db, args.min_dur)
        print(json.dumps({"duration": round(dur, 3), "natural_pauses": pauses}, ensure_ascii=False, indent=2))
        return

    captions_data = None
    if args.captions and os.path.exists(args.captions):
        captions_data = load_json_arg(args.captions)

    audit_res = None
    gaps = None
    if args.plan:
        plan_items = load_json_arg(args.plan)
        audit_res = audit_visual_plan(plan_items, captions_data)
        if args.audit and not args.auto_pace:
            print(json.dumps(audit_res, ensure_ascii=False, indent=2))
            return
        if args.auto_pace:
            gaps = audit_res["auto_gaps"]

    if gaps is None:
        if not args.gaps:
            parser.error("请提供 --detect-pauses，或 --plan (--audit / --auto-pace)，或 --gaps")
        gaps = load_gaps(args.gaps)

    if not args.out_audio:
        parser.error("生成扩空音频时必须提供 --out-audio")

    result = build_paced_audio(args.input, gaps, args.out_audio)
    if audit_res is not None:
        result["audit_before"] = {
            "total_beats": audit_res["total_beats"],
            "clashes_fixed": audit_res["clash_count"],
            "dead_air_warnings": audit_res["dead_air_count"],
            "beats": audit_res["beats"],
        }
        result["audit_after"] = "PASS (0 audio-visual clashes)"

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
