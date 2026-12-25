# -*- coding: utf-8 -*-
"""
EP11 4-Chapter Varied BGM + Pro SFX Mix (exact 5888 frames / 196.266667s @ 48kHz, zero drift)
"""
import math
import os
import subprocess
import wave
import numpy as np

PROJ = r"D:\AI_Video_Studio\projects\EP11_H3提示词技能实战"
WORK = os.path.join(PROJ, "work")
PUB = r"D:\AI_Video_Studio\remotion-app\public\ep11_skill"
VOICE_CLEAN = os.path.join(WORK, "voice_full_clean.wav")
OUT_WAV = os.path.join(PUB, "audio_ep11_full.wav")

SFX_DIR = r"D:\AI_Video_Studio\remotion-app\public\ep02_workbench_preview\sfx_pro"
BGM_CH1 = r"D:\AI_Video_Studio\remotion-app\public\sfx\bgm_viral_upbeat.m4a"
BGM_CH2 = r"D:\AI_Video_Studio\remotion-app\public\sfx\bgm_editorial_warm.m4a"
BGM_CH3 = r"D:\AI_Video_Studio\assets\bgm\FlowMusic_KeynotePulse.wav"
BGM_CH4 = r"D:\AI_Video_Studio\skills\video-shotcraft\assets\audio\bgm\bgm-tech-house.mp3"

SR = 48000
FPS = 30
TOTAL_FRAMES = 5888
TOTAL_DUR = TOTAL_FRAMES / float(FPS)
N_SAMP = int(round(TOTAL_DUR * SR))

def load_mono(path):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", path, "-vn", "-ar", str(SR), "-ac", "1", "-f", "f32le", "pipe:1"
    ])
    return np.nan_to_num(np.frombuffer(raw, dtype=np.float32).copy(), nan=0.0)

def load_stereo_loop(path, dur_s, start_s=0.0):
    af = (
        "highpass=f=45,"
        "equalizer=f=1350:t=q:w=1.1:g=-4.5,"
        "equalizer=f=3200:t=q:w=1.2:g=-2.8,"
        "lowpass=f=11500"
    )
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error",
        "-stream_loop", "-1", "-ss", f"{start_s:.2f}", "-i", path,
        "-t", f"{dur_s:.3f}", "-af", af,
        "-ar", str(SR), "-ac", "2", "-f", "f32le", "pipe:1"
    ])
    arr = np.nan_to_num(np.frombuffer(raw, dtype=np.float32).copy(), nan=0.0).reshape(-1, 2)
    rms = float(np.sqrt(np.mean(arr ** 2)) + 1e-9)
    target = 10 ** (-24.5 / 20.0)
    return arr * (target / rms)

def load_sfx(name, gain=0.14):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", os.path.join(SFX_DIR, name),
        "-ar", str(SR), "-ac", "2", "-f", "f32le", "pipe:1"
    ])
    arr = np.nan_to_num(np.frombuffer(raw, dtype=np.float32).copy(), nan=0.0).reshape(-1, 2)
    pk = float(np.max(np.abs(arr)) + 1e-9)
    return arr * (gain / pk)

print("[1/3] Loading clean voice & synthesizing 4-chapter varied BGM...")
voice = load_mono(VOICE_CLEAN)
if len(voice) < N_SAMP:
    voice = np.pad(voice, (0, N_SAMP - len(voice)))
voice = voice[:N_SAMP]
v_rms = float(np.sqrt(np.mean(voice ** 2)) + 1e-9)
target_v = 10 ** (-17.2 / 20.0)
voice = voice * (target_v / v_rms)

bgm = np.zeros((N_SAMP, 2), dtype=np.float32)

def place_chapter(src_arr, t0_s, t1_s, fade_in_s=1.8, fade_out_s=1.8):
    i0 = max(0, int(round(t0_s * SR)))
    i1 = min(N_SAMP, int(round(t1_s * SR)))
    seg_n = i1 - i0
    if seg_n <= 0:
        return
    seg = src_arr[:seg_n].copy()
    if len(seg) < seg_n:
        seg = np.pad(seg, ((0, seg_n - len(seg)), (0, 0)))
    env = np.ones(seg_n, dtype=np.float32)
    fi = min(seg_n // 2, int(round(fade_in_s * SR)))
    fo = min(seg_n // 2, int(round(fade_out_s * SR)))
    if fi > 0:
        # Equal-power sin taper for seamless musical chapter crossfade
        env[:fi] = np.sin(np.linspace(0, math.pi * 0.5, fi, dtype=np.float32))
    if fo > 0:
        env[-fo:] = np.cos(np.linspace(0, math.pi * 0.5, fo, dtype=np.float32))
    bgm[i0:i1] += seg * env[:, None]

# 4 Distinct Emotional BGM Chapters with smooth 2.0s crossfades:
# Ch1 (0..14.6s): Viral upbeat hook + comfyui99.com
place_chapter(load_stereo_loop(BGM_CH1, 15.0, start_s=0.0), 0.0, 14.6, fade_in_s=0.35, fade_out_s=2.0)
# Ch2 (12.6..74.5s): Editorial warm explanation + search contrast
place_chapter(load_stereo_loop(BGM_CH2, 62.5, start_s=0.0), 12.6, 74.5, fade_in_s=2.0, fade_out_s=2.0)
# Ch3 (72.5..141.5s): FlowMusic KeynotePulse build-up + workflow prep
place_chapter(load_stereo_loop(BGM_CH3, 69.5, start_s=12.0), 72.5, 141.5, fade_in_s=2.0, fade_out_s=2.0)
# Ch4 (139.5..196.27s): Tech-House sleek groove + demo playback & outro climax
place_chapter(load_stereo_loop(BGM_CH4, 57.5, start_s=24.0), 139.5, TOTAL_DUR, fade_in_s=2.0, fade_out_s=1.8)

# Sidechain voice-ducking envelope
hop = SR // 100
v_env = np.array([float(np.sqrt(np.mean(voice[i:i+hop] ** 2))) for i in range(0, N_SAMP, hop)], dtype=np.float32)
k = np.hanning(45).astype(np.float32); k /= k.sum()
v_sm = np.convolve(v_env, k, mode="same")
sp = np.clip(v_sm / (target_v * 0.45), 0.0, 1.0)
duck = np.interp(np.arange(N_SAMP), np.arange(len(sp)) * hop, 1.52 - 0.72 * sp).astype(np.float32)

# Gentle duck on silent AI video demo preview (154.0s .. 161.2s)
duck[int(154.0 * SR):int(161.2 * SR)] *= 0.42
bgm *= duck[:, None]

print("[2/3] Placing pro SFX chapter risers, pops, and UI clicks...")
sfx = np.zeros((N_SAMP, 2), dtype=np.float32)
sfx_cache = {
    "whoosh": load_sfx("whoosh-fast.mp3", 0.13),
    "soft": load_sfx("transition-soft.mp3", 0.11),
    "snap": load_sfx("transition-snap.mp3", 0.12),
    "pop": load_sfx("pop.mp3", 0.12),
    "click": load_sfx("click-camera.mp3", 0.10),
    "sparkle": load_sfx("sparkle.mp3", 0.12),
    "riser": load_sfx("riser-cine.mp3", 0.13),
    "impact": load_sfx("impact-cine.mp3", 0.16),
}

def put_sfx(key, t_s):
    arr = sfx_cache[key]
    i0 = max(0, int(round(t_s * SR)))
    n = min(len(arr), N_SAMP - i0)
    if n > 0:
        sfx[i0:i0+n] += arr[:n]

for t_s in [1.8, 5.9, 13.6, 42.4, 73.5, 93.5, 112.5, 127.5, 141.3, 161.4, 179.5, 188.4]:
    put_sfx("whoosh", max(0.0, t_s - 0.08))
for t_s in [16.3, 25.7, 30.3, 66.0, 80.2, 84.5, 88.5]:
    put_sfx("soft", t_s)
for t_s in [3.6, 35.2, 69.5, 100.0, 101.8, 122.8, 169.5, 194.2]:
    put_sfx("sparkle" if t_s in [3.6, 194.2] else "pop", t_s)
for t_s in [8.46, 10.83, 55.2, 70.6, 110.0, 134.8, 137.0, 181.8]:
    put_sfx("click", t_s)
put_sfx("impact", 0.03)
put_sfx("impact", 3.60)
put_sfx("riser", 72.0)
put_sfx("riser", 139.0)

mix = np.zeros((N_SAMP, 2), dtype=np.float32)
mix[:, 0] = np.nan_to_num(voice + bgm[:, 0] + sfx[:, 0], nan=0.0)
mix[:, 1] = np.nan_to_num(voice + bgm[:, 1] + sfx[:, 1], nan=0.0)
tail_n = int(0.25 * SR)
mix[-tail_n:, :] *= np.linspace(1.0, 0.0, tail_n, dtype=np.float32)[:, None]

raw_mix = os.path.join(WORK, "mix_full_varied_raw.wav")
with wave.open(raw_mix, "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes(np.clip(mix * 32767.0, -32768, 32767).astype(np.int16).tobytes())

print("[3/3] Mastering final WAV (-15.2 LUFS / TP <= -2.0)...")
subprocess.run([
    "ffmpeg", "-y", "-i", raw_mix,
    "-af", "loudnorm=I=-15.2:TP=-2.0:LRA=8,alimiter=limit=0.81:attack=3:release=40:level=false",
    "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le",
    OUT_WAV, "-loglevel", "error"
], check=True)

qc = subprocess.run(["ffmpeg", "-i", OUT_WAV, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
for ln in qc.stderr.splitlines()[-10:]:
    if any(k in ln for k in ["I:", "Peak:", "LRA:"]):
        print("  [AUDIO QC]", ln.strip())
print("SAVED:", OUT_WAV)
