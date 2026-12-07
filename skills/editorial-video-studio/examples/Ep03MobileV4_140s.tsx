import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EP03_SKILL_CAPTIONS, Ep03SkillCaptionCue } from "../data/ep03SkillRebuildCaptions";
import {
  CountRoll,
  DualTogglePill,
  ImageCompareSlider,
  KINETIC_SPRING,
  LiquidChapterBanner,
  MOBILE_TYPE,
  MobileAnchorCard,
  ParabolicFlyTile,
  RedCrossSlash,
  SplitStageZoomAside,
  StampSlam,
  TranslateStrikeCard,
  useSnapPop,
} from "./KineticKit";

// ══════════════════════════════════════════════════════════════════════════════
// EP03 · 手机+电脑双端大字 & 让位分屏终版（Ep03MobileV4_140s）
// 严格执行最新全局 3 大新铁律：
//   1. K21 SplitStageZoomAside（录屏多要点先大屏框选 -> 缩至 58% 靠左 -> 右侧冰白大字 -> 回弹）
//   2. MOBILE_TYPE 双端大字红线（淘汰 16–20px 散落小胶囊，主字幕 44px/bottom:48，底部 160px 禁放角标）
//   3. 真人出镜页分拍换屏禁堆字墙、禁缩 <600px 软件模糊截图
// 复用已全量通过 [FIRST]+[LAST] 首尾帧审核的独立素材库 public/ep03_fresh_v3/
// ══════════════════════════════════════════════════════════════════════════════

const FPS = 30;
const TOTAL_FRAMES = 4206;
const F = (sec: number) => Math.round(sec * FPS);
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...CL, easing: EASE });

const ASSET = (rel: string) => staticFile(`ep03_fresh_v3/${rel}`);

const FONT = '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif';
const NUM = '"Segoe UI", "Microsoft YaHei UI", sans-serif';
const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

const C = {
  bg: "#E7EEF6",
  bgTop: "#F6F9FD",
  bgMid: "#EEF3F9",
  ink: "#0F172A",
  sub: "#475569",
  muted: "#94A3B8",
  blue: "#2563EB",
  blueSoft: "#EFF4FF",
  green: "#16A34A",
  greenSoft: "#ECFDF3",
  red: "#DC2626",
  redSoft: "#FEF2F2",
  orange: "#EA580C",
  gold: "#FBBF24",
  card: "#FFFFFF",
  shadow:
    "0 2px 4px rgba(15,23,42,0.06), 0 14px 32px -6px rgba(15,23,42,0.14), 0 34px 72px -18px rgba(15,23,42,0.18), inset 0 2px 0 rgba(255,255,255,1), inset 0 -4px 0 rgba(15,23,42,0.05)",
  shadowActive:
    "0 4px 10px rgba(37,99,235,0.12), 0 22px 48px -8px rgba(37,99,235,0.24), 0 42px 84px -18px rgba(15,23,42,0.22), inset 0 2px 0 rgba(255,255,255,1), inset 0 -4px 0 rgba(37,99,235,0.10)",
};

const STAGE = { left: 270, top: 82, right: 40, bottom: 96 };
const STAGE_W = 1920 - STAGE.left - STAGE.right; // 1610
const STAGE_H = 1080 - STAGE.top - STAGE.bottom; // 902
const STAGE_CX = STAGE.left + STAGE_W / 2; // 1075
const STAGE_CY = STAGE.top + STAGE_H / 2; // 533

const CARD_W = 1472;
const CARD_H = 828;
const CARD_RECT = {
  left: Math.round(STAGE_CX - CARD_W / 2),
  top: Math.round(STAGE_CY - CARD_H / 2),
  right: 1920 - Math.round(STAGE_CX + CARD_W / 2),
  bottom: 1080 - Math.round(STAGE_CY + CARD_H / 2),
};

const CHAPTERS = [
  { id: 1, label: "前后对比", num: "01" },
  { id: 2, label: "模型介绍", num: "02" },
  { id: 3, label: "模型下载", num: "03" },
  { id: 4, label: "怎么使用", num: "04" },
  { id: 5, label: "细节实测", num: "05" },
  { id: 6, label: "云端启动", num: "06" },
] as const;

const chapterAt = (s: number): number => {
  if (s < 15.1) return 1;
  if (s < 53.4) return 2;
  if (s < 69.6) return 3;
  if (s < 92.6) return 4;
  if (s < 113.2) return 5;
  return 6;
};

const WORKBENCH_WINDOWS: [number, number][] = [
  [5.05, 9.45 + 0.75],
  [12.55, 15.10 + 0.75],
  [27.10, 92.60 + 0.85],
  [108.00, 140.25],
];
const isWorkbenchSec = (s: number) => WORKBENCH_WINDOWS.some(([a, b]) => s >= a && s <= b);
const isDarkSceneSec = (s: number) =>
  s < 5.10 ||
  (s >= 9.45 && s < 12.60) ||
  (s >= 15.10 && s < 27.15) ||
  (s >= 92.60 && s < 108.05);

// ══════════════════════════════════════════════════════════════════════════════
// 核心基础原语（全面按 MOBILE_TYPE 升级为手机+电脑双端清晰大字）
// ══════════════════════════════════════════════════════════════════════════════

const Chip: React.FC<{
  children: React.ReactNode;
  tone?: "blue" | "green" | "red" | "orange" | "light" | "dark";
  style?: React.CSSProperties;
}> = ({ children, tone = "light", style }) => {
  const palette: Record<string, React.CSSProperties> = {
    blue: { background: C.blue, color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.24)" },
    green: { background: C.green, color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.24)" },
    red: { background: C.red, color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.24)" },
    orange: { background: C.orange, color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.24)" },
    light: {
      background: "rgba(255,255,255,0.97)",
      color: C.ink,
      border: "1.5px solid rgba(15,23,42,0.14)",
      boxShadow: "0 10px 26px rgba(15,23,42,0.12)",
    },
    dark: {
      background: "rgba(15,23,42,0.90)",
      color: "#FFFFFF",
      border: "1.5px solid rgba(255,255,255,0.20)",
      boxShadow: "0 12px 28px rgba(0,0,0,0.36)",
    },
  };
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 24px",
        borderRadius: 999,
        fontFamily: FONT,
        fontSize: 28,
        fontWeight: 900,
        letterSpacing: 0.3,
        whiteSpace: "nowrap",
        ...palette[tone],
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// 全 11 路防越界 <Clip>（底层垫已肉眼核验过的 last/*.jpg）
const Clip: React.FC<{
  name: string;
  dur: number;
  startFrom?: number;
  style?: React.CSSProperties;
}> = ({ name, dur, startFrom = 0, style }) => {
  const maxFrames = Math.max(1, Math.floor(dur * FPS) - 2 - startFrom);
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Img
        src={ASSET(`last/${name}.jpg`)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style }}
      />
      <Sequence from={0} durationInFrames={maxFrames} layout="none">
        <Video
          src={ASSET(`${name}.mp4`)}
          muted
          startFrom={startFrom}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style }}
        />
      </Sequence>
    </div>
  );
};

const ScreenCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  const frame = useCurrentFrame();
  const amp = interpolate(frame, [10, 26], [0, 1], CL);
  const floatY = Math.sin(frame / 30) * 2.4 * amp;
  return (
    <div
      style={{
        position: "relative",
        width: CARD_W,
        height: CARD_H,
        borderRadius: 18,
        overflow: "hidden",
        background: "#0B1120",
        border: "1.5px solid rgba(15,23,42,0.14)",
        boxShadow:
          "0 6px 16px rgba(15,23,42,0.12), 0 28px 64px -14px rgba(15,23,42,0.24), inset 0 1px 0 rgba(255,255,255,0.28)",
        transform: `translateY(${floatY}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// 大字高对比 OCR 标注框（标签字号按 MOBILE_TYPE.FOCUS_TAG 升级为 30px 粗体！）
const Focus: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  from: number;
  to: number;
  mode: "sweep" | "ring" | "click";
  color?: "blue" | "green" | "amber" | "orange";
  dim?: number;
  label?: string;
  labelPos?: "top" | "bottom" | "left" | "right";
}> = ({ x, y, w, h, from, to, mode, color = "blue", dim = 0, label, labelPos = "top" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = F(from);
  const f1 = F(to);
  if (frame < f0 || frame > f1) return null;

  const lf = frame - f0;
  const spr = spring({ frame: lf, fps, config: KINETIC_SPRING.snappy });
  const fadeOut = interpolate(frame, [f1 - 5, f1], [1, 0], CL);
  const opacity = Math.min(1, Math.max(0, spr * 1.45)) * fadeOut;

  const hex =
    color === "green" ? "#22C55E" : color === "amber" ? "#FBBF24" : color === "orange" ? "#F97316" : "#3B82F6";
  const soft =
    color === "green"
      ? "rgba(34,197,94,0.26)"
      : color === "amber"
      ? "rgba(251,191,36,0.28)"
      : color === "orange"
      ? "rgba(249,115,22,0.26)"
      : "rgba(59,130,246,0.26)";
  const sweepLine = color === "green" ? "#4ADE80" : color === "amber" ? "#FDE047" : "#60A5FA";

  const sweepP = ramp(lf, 0, 11);
  const ripT = (lf % 26) / 26;
  const ripSize = interpolate(ripT, [0, 1], [16, 68], CL);
  const ripOp = interpolate(ripT, [0, 0.15, 1], [0, 0.92, 0], CL);
  const lblScale = 0.72 + 0.28 * spr;

  const labelStyle: React.CSSProperties =
    labelPos === "bottom"
      ? { top: "calc(100% + 12px)", left: "50%", transform: `translateX(-50%) scale(${lblScale})` }
      : labelPos === "left"
      ? { right: "calc(100% + 14px)", top: "50%", transform: `translateY(-50%) scale(${lblScale})` }
      : labelPos === "right"
      ? { left: "calc(100% + 14px)", top: "50%", transform: `translateY(-50%) scale(${lblScale})` }
      : { bottom: "calc(100% + 12px)", left: "50%", transform: `translateX(-50%) scale(${lblScale})` };

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity, zIndex: 20 }}>
      <div
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: `${w}%`,
          height: `${h}%`,
          borderRadius: mode === "sweep" ? 8 : 12,
          border: mode === "sweep" ? "none" : `3.5px solid ${hex}`,
          boxShadow: [
            dim > 0 ? `0 0 0 4000px rgba(11,18,32,${dim})` : "",
            mode !== "sweep" ? `0 0 0 6px ${soft}` : "",
          ]
            .filter(Boolean)
            .join(", "),
        }}
      >
        {mode === "sweep" && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${sweepP * 100}%`,
              background: soft,
              borderRadius: 7,
              boxShadow: `inset 0 -3.5px 0 ${sweepLine}`,
            }}
          />
        )}
        {mode === "click" && (
          <>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: ripSize,
                height: ripSize,
                borderRadius: "50%",
                border: "3px solid #FFFFFF",
                boxShadow: `0 0 14px ${hex}`,
                transform: "translate(-50%, -50%)",
                opacity: ripOp,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: "#FFFFFF",
                boxShadow: `0 0 0 3.5px ${hex}`,
                transform: "translate(-50%, -50%)",
              }}
            />
          </>
        )}
        {label && (
          <div
            style={{
              position: "absolute",
              ...labelStyle,
              background: "rgba(15,23,42,0.95)",
              color: "#FFFFFF",
              border: `2px solid ${hex}`,
              borderRadius: 999,
              padding: "9px 22px",
              fontFamily: FONT,
              fontSize: MOBILE_TYPE.FOCUS_TAG - 2,
              fontWeight: 900,
              whiteSpace: "nowrap",
              boxShadow: "0 12px 30px rgba(0,0,0,0.42)",
            }}
          >
            {label}
          </div>
        )}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 全套 12+ 种不重复短转场包装器
// ══════════════════════════════════════════════════════════════════════════════

type FullEnter = "none" | "fadeBlack" | "iris" | "blur" | "expand";
type FullExit = "none" | "shrink" | "diagonal" | "pushLeft" | "dissolve";

const FullShot: React.FC<{
  from: number;
  to: number;
  enter?: FullEnter;
  exit?: FullExit;
  tail?: number;
  zIndex?: number;
  children: React.ReactNode;
}> = ({ from, to, enter = "none", exit = "none", tail = 0, zIndex = 40, children }) => {
  const start = F(from);
  const base = F(to) - start;
  const total = base + tail;

  const Inner: React.FC = () => {
    const frame = useCurrentFrame();
    let opacity = 1;
    let transform = "";
    let clipPath = "";
    let filter = "";
    let borderRadius = 0;

    if (enter === "fadeBlack") {
      opacity *= ramp(frame, 0, 9);
    } else if (enter === "iris") {
      const p = ramp(frame, 0, 14);
      clipPath = `circle(${p * 115}% at 50% 48%)`;
    } else if (enter === "blur") {
      const p = ramp(frame, 0, 12);
      opacity *= p;
      filter = `blur(${(1 - p) * 14}px)`;
      transform += ` scale(${interpolate(p, [0, 1], [1.05, 1])})`;
    } else if (enter === "expand") {
      const p = ramp(frame, 0, 14);
      const t = CARD_RECT.top * (1 - p);
      const r = CARD_RECT.right * (1 - p);
      const b = CARD_RECT.bottom * (1 - p);
      const l = CARD_RECT.left * (1 - p);
      clipPath = `inset(${t}px ${r}px ${b}px ${l}px round ${18 * (1 - p)}px)`;
    }

    if (exit !== "none" && tail > 0 && frame >= base) {
      const p = ramp(frame, base, base + tail);
      if (exit === "shrink") {
        const t = CARD_RECT.top * p;
        const r = CARD_RECT.right * p;
        const b = CARD_RECT.bottom * p;
        const l = CARD_RECT.left * p;
        clipPath = `inset(${t}px ${r}px ${b}px ${l}px round ${18 * p}px)`;
        opacity *= 1 - ramp(p, 0.72, 1);
      } else if (exit === "diagonal") {
        const x1 = (1 - p) * 140;
        const x2 = x1 - 35;
        clipPath = `polygon(0% 0%, ${x1}% 0%, ${Math.max(0, x2)}% 100%, 0% 100%)`;
      } else if (exit === "pushLeft") {
        transform += ` translateX(${-p * 1920}px) scale(${1 - p * 0.04})`;
        borderRadius = p * 20;
      } else if (exit === "dissolve") {
        opacity *= 1 - p;
        transform += ` scale(${1 + p * 0.04})`;
        filter = `blur(${p * 10}px)`;
      }
    }

    return (
      <AbsoluteFill
        style={{
          zIndex,
          opacity,
          transform: transform.trim() || undefined,
          clipPath: clipPath || undefined,
          filter: filter || undefined,
          borderRadius: borderRadius || undefined,
          overflow: "hidden",
        }}
      >
        {children}
      </AbsoluteFill>
    );
  };

  return (
    <Sequence from={start} durationInFrames={total} layout="none">
      <Inner />
    </Sequence>
  );
};

type StageEnter = "none" | "rise" | "scaleBlur" | "fromRight" | "flip" | "fade" | "snapZoom";
type StageExit = "none" | "hold" | "scatterUp" | "toLeft" | "fadeDown" | "slideUp" | "blurBack";

const StageShot: React.FC<{
  from: number;
  to: number;
  enter?: StageEnter;
  exit?: StageExit;
  tail?: number;
  children: React.ReactNode;
}> = ({ from, to, enter = "fade", exit = "none", tail = 10, children }) => {
  const start = F(from);
  const base = F(to) - start;
  const total = base + (exit === "none" ? 0 : tail);

  const Inner: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    let opacity = 1;
    let transform = "";
    let filter = "";

    if (enter === "rise") {
      const p = ramp(frame, 4, 15);
      opacity *= p;
      transform += ` translateY(${(1 - p) * 44}px) scale(${0.96 + p * 0.04})`;
    } else if (enter === "snapZoom") {
      const sp = frame < 3 ? 0 : spring({ frame: frame - 3, fps, config: KINETIC_SPRING.snappy });
      opacity *= frame < 3 ? 0 : Math.min(1, sp * 1.5);
      transform += ` scale(${0.86 + 0.14 * sp})`;
    } else if (enter === "scaleBlur") {
      const p = ramp(frame, 4, 15);
      opacity *= p;
      transform += ` scale(${0.92 + p * 0.08})`;
      filter = `blur(${(1 - p) * 10}px)`;
    } else if (enter === "fromRight") {
      const p = ramp(frame, 4, 15);
      opacity *= p;
      transform += ` translateX(${(1 - p) * 110}px)`;
    } else if (enter === "flip") {
      const p = ramp(frame, 4, 16);
      opacity *= p;
      transform += ` perspective(1600px) rotateY(${(1 - p) * -12}deg) scale(${0.96 + p * 0.04})`;
    } else if (enter === "fade") {
      opacity *= ramp(frame, 4, 14);
    }

    if (exit !== "none" && exit !== "hold" && frame >= base) {
      const p = ramp(frame, base, base + tail);
      if (exit === "scatterUp") {
        opacity *= 1 - p;
        transform += ` translateY(${-p * 42}px) scale(${1 - p * 0.04})`;
      } else if (exit === "blurBack") {
        opacity *= 1 - p;
        transform += ` scale(${1 - p * 0.05})`;
        filter = `blur(${p * 12}px)`;
      } else if (exit === "toLeft") {
        opacity *= 1 - p;
        transform += ` translateX(${-p * 110}px)`;
      } else if (exit === "fadeDown") {
        opacity *= 1 - p;
        transform += ` translateY(${p * 32}px)`;
      } else if (exit === "slideUp") {
        opacity *= 1 - p;
        transform += ` translateY(${-p * 52}px)`;
      }
    }

    return (
      <div
        style={{
          position: "absolute",
          left: STAGE.left,
          top: STAGE.top,
          width: STAGE_W,
          height: STAGE_H,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity,
          transform: transform.trim() || undefined,
          filter: filter || undefined,
        }}
      >
        {children}
      </div>
    );
  };

  return (
    <Sequence from={start} durationInFrames={total} layout="none">
      <Inner />
    </Sequence>
  );
};

const FlashCut: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={F(at) - 2} durationInFrames={8} layout="none">
    <FlashCutInner />
  </Sequence>
);

const FlashCutInner: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 2, 8], [0.55, 0.35, 0], CL);
  return <AbsoluteFill style={{ background: "#FFFFFF", opacity, zIndex: 60, pointerEvents: "none" }} />;
};

// ══════════════════════════════════════════════════════════════════════════════
// 顶部 BrandIsland + 左侧大号 6 步导航 + 手机级 44px 特粗主字幕
// ══════════════════════════════════════════════════════════════════════════════

const BrandIsland: React.FC<{ dark: boolean; activeCh: number; progress: number }> = ({
  dark,
  activeCh,
  progress,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ch = CHAPTERS[activeCh - 1] ?? CHAPTERS[0];

  const floatY = Math.sin(frame / 28) * 1.8;
  const sheenX = interpolate(frame % 120, [0, 36, 120], [-30, 130, 130], CL);
  const dotPulse = (frame % 48) / 48;
  const pulseSize = interpolate(dotPulse, [0, 1], [12, 30], CL);
  const pulseOp = interpolate(dotPulse, [0, 0.3, 1], [0.65, 0.35, 0], CL);

  const chStarts = [0, 15.1, 53.4, 69.6, 92.6, 113.2];
  const chSpr = spring({ frame: Math.max(0, frame - F(chStarts[activeCh - 1] ?? 0)), fps, config: KINETIC_SPRING.snappy });

  return (
    <div style={{ position: "absolute", top: 14, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 85, pointerEvents: "none" }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 28px",
          borderRadius: 999,
          transform: `translateY(${floatY}px)`,
          background: dark ? "rgba(15,23,42,0.80)" : "rgba(255,255,255,0.95)",
          backdropFilter: "blur(16px)",
          border: dark ? "1.5px solid rgba(255,255,255,0.20)" : "1.5px solid rgba(15,23,42,0.10)",
          boxShadow: dark
            ? "0 12px 32px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.14)"
            : "0 10px 28px rgba(15,23,42,0.12), inset 0 2px 0 rgba(255,255,255,1)",
        }}
      >
        <div style={{ position: "absolute", top: -10, bottom: -10, left: `${sheenX}%`, width: 56, background: dark ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)" : "linear-gradient(90deg, transparent, rgba(37,99,235,0.11), transparent)", transform: "skewX(-24deg)" }} />
        <div style={{ position: "relative", width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", width: pulseSize, height: pulseSize, borderRadius: "50%", background: dark ? "rgba(96,165,250,0.55)" : "rgba(37,99,235,0.38)", opacity: pulseOp }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: dark ? "#60A5FA" : C.blue }} />
        </div>
        <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: dark ? "#F8FAFC" : C.ink, letterSpacing: 0.4 }}>熊猫怪兽AI日记</span>
        <div style={{ width: 1.5, height: 18, background: dark ? "rgba(255,255,255,0.24)" : "rgba(15,23,42,0.16)" }} />
        <span style={{ fontFamily: FONT, fontSize: 20, fontWeight: 800, color: dark ? "#CBD5E1" : C.sub }}>照片高清修复</span>
        <div style={{ padding: "4px 14px", borderRadius: 999, background: dark ? "rgba(59,130,246,0.26)" : C.blueSoft, border: dark ? "1px solid rgba(96,165,250,0.42)" : "1px solid rgba(37,99,235,0.24)", fontFamily: FONT, fontSize: 19, fontWeight: 900, color: dark ? "#93C5FD" : C.blue, transform: `scale(${0.8 + 0.2 * chSpr})` }}>
          {ch.num} · {ch.label}
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 0, height: 2.5, background: dark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.06)", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: dark ? "linear-gradient(90deg, #60A5FA, #34D399)" : "linear-gradient(90deg, #2563EB, #0D9488)" }} />
        </div>
      </div>
    </div>
  );
};

const ChapterRail: React.FC<{ activeCh: number }> = ({ activeCh }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = 0.22 + Math.sin(frame / 18) * 0.08;
  const chStarts = [0, 15.1, 53.4, 69.6, 92.6, 113.2];
  const chSpr = spring({ frame: Math.max(0, frame - F(chStarts[activeCh - 1] ?? 0)), fps, config: KINETIC_SPRING.bounce });

  return (
    <div style={{ position: "absolute", left: 48, top: 152, display: "flex", flexDirection: "column", zIndex: 25 }}>
      {CHAPTERS.map((ch, idx) => {
        const done = ch.id < activeCh;
        const active = ch.id === activeCh;
        return (
          <React.Fragment key={ch.id}>
            <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: NUM,
                  fontSize: 20,
                  fontWeight: 900,
                  background: active ? C.blue : done ? "#DCE8FE" : "rgba(255,255,255,0.92)",
                  color: active ? "#FFFFFF" : done ? C.blue : C.muted,
                  border: active ? "none" : done ? "2px solid rgba(37,99,235,0.34)" : "2px solid rgba(15,23,42,0.12)",
                  boxShadow: active ? `0 0 0 8px rgba(37,99,235,${glow}), 0 8px 20px rgba(37,99,235,0.35)` : "0 4px 12px rgba(15,23,42,0.06)",
                  transform: active ? `scale(${0.86 + 0.14 * chSpr})` : "scale(1)",
                }}
              >
                {done ? "✓" : ch.id}
              </div>
              <div style={{ fontFamily: FONT, fontSize: 29, fontWeight: active ? 900 : done ? 700 : 600, color: active ? C.ink : done ? "#334155" : "#94A3B8", letterSpacing: 0.4, whiteSpace: "nowrap" }}>
                {ch.label}
              </div>
            </div>
            {idx < CHAPTERS.length - 1 && (
              <div style={{ marginLeft: 20.75, width: 2.5, height: 46, borderRadius: 99, background: done ? "linear-gradient(180deg, #3B82F6, #93C5FD)" : "rgba(148,163,184,0.34)" }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// 手机+电脑双端秒看清主字幕（44px 特粗，bottom: 48 避开播放器进度条）
const Captions: React.FC<{ sec: number }> = ({ sec }) => {
  const cue: Ep03SkillCaptionCue | undefined = EP03_SKILL_CAPTIONS.find((c) => sec >= c.start && sec <= c.end);
  if (!cue) return null;
  const renderText = () => {
    if (!cue.highlight || !cue.text.includes(cue.highlight)) return <span>{cue.text}</span>;
    const parts = cue.text.split(cue.highlight);
    return (
      <>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            <span>{part}</span>
            {i < parts.length - 1 && <span style={{ color: "#93C5FD", fontWeight: 900 }}>{cue.highlight}</span>}
          </React.Fragment>
        ))}
      </>
    );
  };
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: MOBILE_TYPE.SUBTITLE_BOTTOM,
        display: "flex",
        justifyContent: "center",
        zIndex: 80,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "rgba(15,23,42,0.88)",
          backdropFilter: "blur(12px)",
          color: "#FFFFFF",
          padding: "10px 30px",
          borderRadius: 20,
          border: "1.5px solid rgba(255,255,255,0.18)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.36)",
          fontFamily: FONT,
          fontSize: MOBILE_TYPE.SUBTITLE,
          fontWeight: 900,
          letterSpacing: 0.6,
          lineHeight: 1.22,
          whiteSpace: "nowrap",
        }}
      >
        {renderText()}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 全 14 段逐句互动分镜（全面遵守 3 大全新全局铁律）
// ══════════════════════════════════════════════════════════════════════════════

// 1. 开场 4K 丝滑双图擦除（0.00s – 2.35s）：K22 ImageCompareSlider 零卡顿零黑条
const SceneHook: React.FC = () => {
  const eyePop = useSnapPop(3, { fromScale: 0.78, fromY: 14 });
  const titlePop = useSnapPop(7, { fromScale: 0.72, fromY: 18 });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ImageCompareSlider
        beforeSrc={ASSET("compare_before.jpg")}
        afterSrc={ASSET("compare_after.jpg")}
        beforeSide="left"
        objectPosition="50% 48%"
        wipeFrames={[6, 62]}
        wipeValues={[86, 16]}
        initialZoom={1.0}
        zoomStartFrame={0}
        zoomEndFrame={70}
        zoomScale={1.06}
        zoomOrigin="50% 48%"
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 320, background: "linear-gradient(180deg, rgba(10,14,22,0.62) 0%, rgba(10,14,22,0) 100%)" }} />
      <div style={{ position: "absolute", left: 72, top: 88 }}>
        <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 900, color: C.gold, letterSpacing: 2, marginBottom: 10, textShadow: "0 3px 14px rgba(0,0,0,0.52)", ...eyePop }}>
          COMFYUI · 一键高清复原
        </div>
        <div style={{ fontFamily: FONT, fontSize: 84, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.06, textShadow: "0 10px 34px rgba(0,0,0,0.58)", ...titlePop }}>
          照片高清修复工作流
        </div>
      </div>
      <MobileAnchorCard
        title="左原图 ｜ 右4K精修"
        tone="blue"
        position="top-right"
        startFrame={14}
      />
    </AbsoluteFill>
  );
};

// 2. 全景前后对比（2.35s – 5.05s）：K22 双图往返丝滑扫过，零手抖掉帧
const SceneWide: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ImageCompareSlider
      beforeSrc={ASSET("compare_before.jpg")}
      afterSrc={ASSET("compare_after.jpg")}
      beforeSide="left"
      objectPosition="50% 48%"
      wipeFrames={[4, 42, 76]}
      wipeValues={[22, 82, 14]}
      initialZoom={1.04}
      zoomStartFrame={0}
      zoomEndFrame={80}
      zoomScale={1.08}
      zoomOrigin="50% 48%"
    />
    <MobileAnchorCard
      title="实录 · 修复前后对比"
      bullets={[{ text: "皮肤发丝自然清晰", startFrame: 20 }]}
      tone="green"
      position="top-right"
      startFrame={4}
    />
  </AbsoluteFill>
);

// 3. 痛点原图无级放大 2.75× 检视噪点锯齿（5.05s – 9.45s）：纯无损原图平滑推近，零慢放卡顿、零软件缩放黑条
const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const isBlur = frame >= F(2.15);
  const webPop = useSnapPop(5, { fromScale: 0.74, fromY: 10 });
  const resPop = useSnapPop(15, { fromScale: 0.74, fromY: 10 });
  const blurPop = useSnapPop(F(2.18), { fromScale: 0.72, fromY: 10 });

  const zoomP = interpolate(frame, [F(2.05), F(2.42)], [1.0, 2.75], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const drift = interpolate(frame, [0, F(2.05)], [1.0, 1.04], CL);
  const imgScale = frame < F(2.05) ? drift : zoomP;

  return (
    <ScreenCard>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${imgScale})`,
          transformOrigin: "59% 47%",
        }}
      >
        <Img
          src={ASSET("compare_before.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 48%" }}
        />
      </div>

      {!isBlur ? (
        <>
          <div style={{ position: "absolute", left: 28, top: 24, ...webPop }}>
            <Chip tone="light">网上截下来的低清原图</Chip>
          </div>
          <div style={{ position: "absolute", right: 28, top: 24, ...resPop }}>
            <Chip tone="dark">低分辨率 · 压缩发糊</Chip>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 28, top: 24, ...blurPop }}>
            <Chip tone="red">放大看原图噪点问题</Chip>
          </div>
          <Focus x={14} y={38} w={24} h={22} from={2.35} to={4.35} mode="ring" color="orange" label="皮肤噪点色块" labelPos="top" />
          <Focus x={48} y={56} w={26} h={22} from={2.48} to={4.35} mode="ring" color="orange" label="眼部发糊" labelPos="bottom" />
          <Focus x={66} y={14} w={24} h={24} from={2.60} to={4.35} mode="ring" color="orange" label="发丝锯齿" labelPos="bottom" />

          <div style={{ position: "absolute", left: 48, bottom: 52, zIndex: 28 }}>
            <StampSlam
              text="满屏噪点锯齿?"
              startFrame={F(2.70)}
              tone="orange"
              rotateDeg={-3.5}
              fontSize={56}
              padding="18px 44px"
            />
          </div>
        </>
      )}
    </ScreenCard>
  );
};

// 4. 全屏眼部高清复原（9.45s – 12.55s）：双图 2.75× 眼部特写丝滑扫清，零卡顿零水印零白页穿帮！
const SceneEyePayoff: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ImageCompareSlider
      beforeSrc={ASSET("compare_before.jpg")}
      afterSrc={ASSET("compare_after.jpg")}
      beforeSide="left"
      objectPosition="50% 48%"
      initialZoom={2.75}
      zoomOrigin="59% 47%"
      wipeFrames={[8, 68]}
      wipeValues={[88, 6]}
    />
    <MobileAnchorCard
      title="修复后 · 细节清晰"
      bullets={[
        { text: "睫毛毛孔根根分明", startFrame: 34 },
        { text: "噪点方块一键清零", startFrame: 44 },
      ]}
      tone="green"
      position="top-right"
      startFrame={5}
    />
  </AbsoluteFill>
);

// 5. K02 景深爆弹「0 提示词」交互框（12.55s – 15.10s）
const SceneZeroPrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bgBlur = interpolate(frame, [2, 10], [0, 14], CL);
  const bgScale = interpolate(frame, [2, 10], [1.0, 0.95], CL);
  const bgOp = interpolate(frame, [2, 10], [0.55, 0.28], CL);

  const cardSpr = spring({ frame: Math.max(0, frame - 4), fps, config: KINETIC_SPRING.slam });
  const cardScale = 1 + (1 - cardSpr) * 0.48;
  const cardOp = frame < 4 ? 0 : Math.min(1, cardSpr * 1.5);

  const sample = "high quality, 4k, ultra detailed portrait...";
  const typedLen = Math.floor(interpolate(frame, [10, 26], [0, sample.length], CL));
  const selected = frame >= 28 && frame < 34;
  const cleared = frame >= 34;
  const caretOn = Math.floor(frame / 7) % 2 === 0;
  const donePop = useSnapPop(38, { fromScale: 0.58, fromY: 12, springType: "bounce" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          width: CARD_W,
          height: CARD_H,
          borderRadius: 18,
          overflow: "hidden",
          filter: `blur(${bgBlur}px)`,
          transform: `scale(${bgScale})`,
          opacity: bgOp,
        }}
      >
        <Img src={ASSET("wf_overview_still.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: 1140,
          borderRadius: 30,
          background: "rgba(255,255,255,0.98)",
          border: "2px solid rgba(37,99,235,0.24)",
          boxShadow: "0 24px 64px rgba(15,23,42,0.22), 0 4px 12px rgba(37,99,235,0.10)",
          padding: "40px 46px",
          opacity: cardOp,
          transform: `scale(${cardScale})`,
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 14 }}>
          <span style={{ fontFamily: FONT, fontSize: 70, fontWeight: 900, color: C.ink }}>连</span>
          <span style={{ fontFamily: NUM, fontSize: 98, fontWeight: 900, color: C.blue, lineHeight: 0.9 }}>0</span>
          <span style={{ fontFamily: FONT, fontSize: 70, fontWeight: 900, color: C.ink }}>个提示词都不用写</span>
        </div>

        <div
          style={{
            minHeight: 114,
            borderRadius: 18,
            background: "#F8FAFC",
            border: cleared ? "2.5px solid rgba(22,163,74,0.50)" : "2px solid rgba(37,99,235,0.28)",
            padding: "22px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.ink }}>
            {!cleared ? (
              <span style={{ background: selected ? "rgba(37,99,235,0.22)" : "transparent", borderRadius: 6, padding: "2px 6px", textDecoration: selected ? "line-through" : "none" }}>
                {sample.slice(0, typedLen)}
              </span>
            ) : (
              <span style={{ color: C.sub, fontFamily: FONT, fontSize: 30, fontWeight: 800 }}>保持空白，直接点运行</span>
            )}
            <span style={{ display: "inline-block", width: 3.5, height: 34, marginLeft: 8, background: C.blue, opacity: caretOn ? 1 : 0 }} />
          </div>
          <div style={donePop}>
            <Chip tone="green" style={{ fontSize: 30, padding: "10px 26px" }}>留空直出 ✓</Chip>
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. 真人讲解底模（15.10s – 27.10s）：彻底执行新铁律——分拍换屏禁堆字墙 + 禁放 <600px 软件模糊截图！
// 同一时刻每侧最多 2–3 个 34–96px 超大号核心元素，手机与电脑一眼秒看清！
const ScenePresenter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = 15.10 + frame / FPS;

  // 三拍精准切分（不堆叠！讲完一拍利落换下一拍）
  const inBeat1 = s < 19.55;              // 15.1–19.55s：底模来源 MiniMax 开源
  const inBeat2 = s >= 19.55 && s < 24.15; // 19.55–24.15s：主角 H3 Image + 底子很硬 + 右侧大字亮点卡
  const inBeat3 = s >= 24.15;             // 24.15–27.10s：文生图 ⇄ 改图修复（超大号滑块 + 右侧双模式大卡）

  // Beat 1 动效
  const b1Title = useSnapPop(6, { fromScale: 0.80, fromY: 16 });
  const b1Badge = useSnapPop(F(17.9 - 15.1), { fromScale: 0.65, fromY: 14, springType: "bounce" });

  // Beat 2 动效
  const b2Start = F(19.55 - 15.1);
  const h3Spr = frame < b2Start ? 0 : spring({ frame: frame - b2Start, fps, config: KINETIC_SPRING.slam });
  const h3Scale = 1 + (1 - h3Spr) * 0.30;
  const h3Op = frame < b2Start ? 0 : Math.min(1, h3Spr * 1.5);
  const b2Sub = useSnapPop(F(22.4 - 15.1), { fromScale: 0.74, fromY: 14 });
  const rCard1 = useSnapPop(F(19.8 - 15.1), { fromScale: 0.80, fromY: 16 });
  const rBullet1 = useSnapPop(F(21.2 - 15.1), { fromScale: 0.74, fromY: 12 });
  const rBullet2 = useSnapPop(F(22.6 - 15.1), { fromScale: 0.74, fromY: 12 });

  // Beat 3 动效
  const b3Title = useSnapPop(F(24.15 - 15.1), { fromScale: 0.80, fromY: 14 });
  const modeCard1 = useSnapPop(F(24.35 - 15.1), { fromScale: 0.78, fromY: 16 });
  const modeCard2 = useSnapPop(F(25.15 - 15.1), { fromScale: 0.78, fromY: 16 });
  const isEditFocus = s >= 25.35;

  return (
    <AbsoluteFill style={{ background: "#0B1018" }}>
      <Clip name="pres_fs_15_27" dur={12.2667} startFrom={2} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(10,14,22,0.86) 0%, rgba(10,14,22,0.52) 26%, rgba(10,14,22,0.02) 48%, rgba(10,14,22,0.04) 58%, rgba(10,14,22,0.78) 84%, rgba(10,14,22,0.88) 100%)",
        }}
      />

      {/* 左侧大字分拍聚焦区（每拍最多 2–3 个超大号元素，彻底告别 8 行堆砌！） */}
      <div style={{ position: "absolute", left: 72, top: 210, width: 520 }}>
        {inBeat1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ display: "flex", alignItems: "stretch", gap: 18, ...b1Title }}>
              <div style={{ width: 7, borderRadius: 99, background: C.gold }} />
              <div style={{ fontFamily: FONT, fontSize: 52, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.18 }}>
                这期用到的
                <br />
                核心底模
              </div>
            </div>
            <div style={b1Badge}>
              <Chip tone="light" style={{ fontSize: 34, padding: "14px 30px" }}>
                MiniMax 官方开源
              </Chip>
            </div>
          </div>
        )}

        {inBeat2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ opacity: h3Op, transform: `scale(${h3Scale})`, transformOrigin: "left center" }}>
              <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 800, color: "#CBD5E1", marginBottom: 8 }}>
                MiniMax 开源底模
              </div>
              <div
                style={{
                  fontFamily: NUM,
                  fontSize: 94,
                  fontWeight: 900,
                  color: "#60A5FA",
                  letterSpacing: -2,
                  lineHeight: 1.0,
                  textShadow: "0 10px 34px rgba(59,130,246,0.44)",
                }}
              >
                H3 Image
              </div>
            </div>
            <div style={{ marginTop: 10, ...b2Sub }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: "rgba(22,163,74,0.22)", border: "2px solid rgba(74,222,128,0.55)", borderRadius: 18, padding: "14px 26px" }}>
                <span style={{ fontFamily: FONT, fontSize: 38, fontWeight: 900, color: "#4ADE80" }}>
                  模型底子非常硬
                </span>
              </div>
            </div>
          </div>
        )}

        {inBeat3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ display: "flex", alignItems: "stretch", gap: 18, ...b3Title }}>
              <div style={{ width: 7, borderRadius: 99, background: "#4ADE80" }} />
              <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2 }}>
                一模两用
                <br />
                <span style={{ color: "#4ADE80" }}>全都能直接跑</span>
              </div>
            </div>
            <DualTogglePill
              leftLabel="文生图"
              rightLabel="改图修复"
              startFrame={F(24.3 - 15.1)}
              switchAtFrame={F(25.35 - 15.1)}
              size="mobile"
            />
          </div>
        )}
      </div>

      {/* 右侧大字图形化亮点区（彻底取消模糊的 492px 节点缩略图与 15.5px 英文长文件名！） */}
      <div style={{ position: "absolute", right: 68, top: 230, width: 472 }}>
        {inBeat2 && (
          <div
            style={{
              background: "rgba(15,23,42,0.82)",
              backdropFilter: "blur(16px)",
              borderRadius: 26,
              padding: "32px 34px",
              border: "1.5px solid rgba(96,165,250,0.38)",
              boxShadow: "0 24px 54px rgba(0,0,0,0.48)",
              display: "flex",
              flexDirection: "column",
              gap: 22,
              ...rCard1,
            }}
          >
            <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 900, color: C.gold, letterSpacing: 1 }}>
              官方开源 · 核心定位
            </div>
            <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.18 }}>
              原生高画质
              <br />
              图像底模
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, ...rBullet1 }}>
                <span style={{ color: "#4ADE80", fontSize: 32, fontWeight: 900 }}>✓</span>
                <span style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: "#F1F5F9" }}>6 步极速出图</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, ...rBullet2 }}>
                <span style={{ color: "#4ADE80", fontSize: 32, fontWeight: 900 }}>✓</span>
                <span style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: "#F1F5F9" }}>原生 4K 不外挂</span>
              </div>
            </div>
          </div>
        )}

        {/* 严格执行「同屏左右零复读铁律」：左侧已是文生图⇄改图修复滑块，右侧直接展示对应实图效果，零文字复读！ */}
        {inBeat3 && (
          <div
            style={{
              background: "rgba(15,23,42,0.88)",
              borderRadius: 26,
              padding: 16,
              border: "2px solid rgba(96,165,250,0.48)",
              boxShadow: "0 24px 54px rgba(0,0,0,0.52)",
              opacity: modeCard1.opacity,
              transform: modeCard1.transform,
            }}
          >
            <div style={{ position: "relative", width: "100%", height: 340, borderRadius: 18, overflow: "hidden" }}>
              {!isEditFocus ? (
                <Img
                  src={ASSET("cases/render_photo.jpg")}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <ImageCompareSlider
                  beforeSrc={ASSET("compare_before.jpg")}
                  afterSrc={ASSET("compare_after.jpg")}
                  beforeSide="left"
                  objectPosition="50% 48%"
                  wipeFrames={[F(25.35 - 15.1), F(26.9 - 15.1)]}
                  wipeValues={[82, 16]}
                  showHandle={false}
                />
              )}
              <div style={{ position: "absolute", left: 16, top: 16 }}>
                <Chip tone={isEditFocus ? "green" : "blue"} style={{ fontSize: 26, padding: "8px 20px" }}>
                  {isEditFocus ? "糊图一键修清实拍" : "原生 4K 直出样片"}
                </Chip>
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// 7. 卖点 3 连实时互动舞台（27.10s – 38.20s）：全部字号拉满手机+电脑清晰档
const SceneFeaturesInteractive: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = 27.10 + frame / FPS;

  const activeTab = s < 30.78 ? 0 : s < 35.85 ? 1 : 2;

  const stepF = frame - F(27.5 - 27.1);
  const litSteps = Math.max(0, Math.min(6, Math.floor(stepF / 8) + 1));
  const previewBlur = interpolate(litSteps, [0, 1, 3, 5, 6], [16, 12, 6, 2, 0], CL);
  const s0Spr = spring({ frame: Math.max(0, frame - 3), fps, config: KINETIC_SPRING.snappy });
  const s0DonePop = useSnapPop(F(29.3 - 27.1), { fromScale: 0.62, springType: "bounce" });

  const s1Start = F(30.78 - 27.10);
  const s1Spr = frame < s1Start ? 0 : spring({ frame: frame - s1Start, fps, config: KINETIC_SPRING.snappy });
  const strikeStart = F(31.8 - 27.10);
  const show4KStart = F(33.15 - 27.10);
  const fourKSpr = frame < show4KStart ? 0 : spring({ frame: frame - show4KStart, fps, config: KINETIC_SPRING.slam });

  const s2Start = F(35.85 - 27.10);
  const s2Spr = frame < s2Start ? 0 : spring({ frame: frame - s2Start, fps, config: KINETIC_SPRING.snappy });

  const thumbPaths = [
    "cases/multi_room.jpg", "cases/multi_item_1.jpg", "cases/multi_item_2.jpg", "cases/multi_item_3.jpg",
    "cases/multi_item_4.jpg", "cases/multi_item_5.jpg", "cases/multi_item_6.jpg", "cases/multi_item_7.jpg",
    "cases/multi_item_8.jpg", "cases/multi_item_9.jpg", "cases/multi_result.jpg", "cases/render_clay.jpg",
    "cases/render_photo.jpg", "cases/map_2d.jpg", "cases/map_3d.jpg", "verdict_4k_still.jpg",
  ];

  return (
    <div style={{ width: 1472, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      {/* 顶部实时联动 3 大卖点状态胶囊条 */}
      <div style={{ display: "flex", gap: 18 }}>
        {[
          { num: "01", label: "6 步极速出图" },
          { num: "02", label: "原生 4K 不外挂" },
          { num: "03", label: "最多 16 张图" },
        ].map((t, idx) => {
          const isAct = activeTab === idx;
          const isDone = idx < activeTab;
          return (
            <div
              key={idx}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "11px 28px",
                borderRadius: 999,
                background: isAct ? C.blue : isDone ? C.greenSoft : "rgba(255,255,255,0.92)",
                border: isAct ? "2px solid #1D4ED8" : isDone ? "1.5px solid rgba(22,163,74,0.38)" : "1.5px solid rgba(15,23,42,0.10)",
                boxShadow: isAct ? "0 12px 28px rgba(37,99,235,0.28)" : "0 6px 18px rgba(15,23,42,0.06)",
                transform: `scale(${isAct ? 1.05 : 0.96})`,
              }}
            >
              <span style={{ fontFamily: NUM, fontSize: 22, fontWeight: 900, color: isAct ? "#BFDBFE" : isDone ? C.green : C.muted }}>
                {isDone ? "✓" : t.num}
              </span>
              <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 900, color: isAct ? "#FFFFFF" : isDone ? C.green : C.sub }}>
                {t.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* 阶段 0（27.10–30.78s）：实时 6 步采样进度灯 + 成图逐帧变清晰 */}
      {activeTab === 0 && (
        <div
          style={{
            width: 1420,
            height: 620,
            borderRadius: 30,
            background: C.card,
            border: "2px solid rgba(37,99,235,0.28)",
            boxShadow: C.shadowActive,
            padding: "44px 52px",
            display: "grid",
            gridTemplateColumns: "1.1fr 1fr",
            gap: 44,
            alignItems: "center",
            opacity: Math.min(1, s0Spr * 1.45),
            transform: `scale(${0.86 + 0.14 * s0Spr})`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <Chip tone="blue" style={{ alignSelf: "flex-start" }}>出图速度 · 实测亮点</Chip>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontFamily: NUM, fontSize: 156, fontWeight: 900, color: C.blue, lineHeight: 0.9, letterSpacing: -4 }}>
                {litSteps}
              </span>
              <span style={{ fontFamily: FONT, fontSize: 56, fontWeight: 900, color: C.ink }}>步生成图片</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
              {[1, 2, 3, 4, 5, 6].map((n) => {
                const on = n <= litSteps;
                return (
                  <div
                    key={n}
                    style={{
                      height: 76,
                      borderRadius: 16,
                      background: on ? (n === 6 ? C.green : C.blue) : "#EEF2F7",
                      color: on ? "#FFFFFF" : C.muted,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: NUM,
                      fontSize: 28,
                      fontWeight: 900,
                      boxShadow: on ? "0 8px 20px rgba(37,99,235,0.25)" : "none",
                      transform: `scale(${on ? 1.04 : 0.96})`,
                    }}
                  >
                    <span>{n}</span>
                    <span style={{ fontSize: 16, fontFamily: FONT, fontWeight: 800, opacity: 0.9 }}>{n === 6 && on ? "完成" : "步"}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 800, color: C.sub }}>
              不用干等 30–50 步，几秒跑完一张高清图
            </div>
          </div>

          <div style={{ position: "relative", height: 470, borderRadius: 22, overflow: "hidden", background: "#0F172A", boxShadow: C.shadow }}>
            <Img
              src={ASSET("verdict_4k_still.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${previewBlur}px)` }}
            />
            <div style={{ position: "absolute", left: 20, top: 20 }}>
              <Chip tone={litSteps >= 6 ? "green" : "dark"}>
                {litSteps >= 6 ? "Step 6/6 · 高清完成 ✓" : `正在采样 · Step ${litSteps}/6`}
              </Chip>
            </div>
            <div style={{ position: "absolute", right: 20, top: 88, ...s0DonePop }}>
              <Chip tone="green">速度极快 ✓</Chip>
            </div>
          </div>
        </div>
      )}

      {/* 阶段 1（30.78–35.85s）：红叉划掉「外挂放大」→ 右边爆弹「4K 高质量直出」 */}
      {activeTab === 1 && (
        <div
          style={{
            width: 1420,
            height: 620,
            display: "grid",
            gridTemplateColumns: "0.95fr 1.15fr",
            gap: 32,
            opacity: Math.min(1, s1Spr * 1.45),
            transform: `scale(${0.88 + 0.12 * s1Spr})`,
          }}
        >
          <div style={{ position: "relative", borderRadius: 28, background: C.card, padding: "36px 38px", boxShadow: C.shadow, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
            <div>
              <Chip tone="red" style={{ marginBottom: 20 }}>以前老办法 · 太折腾</Chip>
              <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 900, color: C.ink, marginBottom: 22 }}>
                还要再挂一堆额外模型
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {["01  先用普通底模出低清图", "02  再外挂放大模型重绘", "03  反复抽卡防人物变形"].map((row, i) => (
                  <div key={i} style={{ padding: "18px 22px", borderRadius: 16, background: "#FEF2F2", border: "1.5px solid rgba(220,38,38,0.24)", fontFamily: FONT, fontSize: 28, fontWeight: 900, color: "#991B1B" }}>
                    {row}
                  </div>
                ))}
              </div>
            </div>

            <RedCrossSlash startFrame={strikeStart} strokeWidth={13} opacity={0.84} />
            <div style={{ position: "absolute", left: "50%", top: "55%", transform: "translate(-50%, -50%)", zIndex: 12 }}>
              <StampSlam text="不用外挂放大!" startFrame={strikeStart + 4} tone="red" rotateDeg={-4} fontSize={40} padding="14px 34px" />
            </div>
          </div>

          <div
            style={{
              borderRadius: 28,
              background: C.card,
              border: frame >= show4KStart ? "2.5px solid rgba(37,99,235,0.52)" : "1.5px solid rgba(15,23,42,0.08)",
              boxShadow: frame >= show4KStart ? C.shadowActive : C.shadow,
              padding: "34px 38px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              opacity: frame >= show4KStart ? Math.min(1, fourKSpr * 1.5) : 0.25,
              transform: frame >= show4KStart ? `scale(${1 + (1 - fourKSpr) * 0.28})` : "scale(0.95)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={{ fontFamily: NUM, fontSize: 108, fontWeight: 900, color: C.blue, lineHeight: 0.9, letterSpacing: -3 }}>4K</span>
                <span style={{ fontFamily: FONT, fontSize: 42, fontWeight: 900, color: C.ink }}>高质量直出</span>
              </div>
              <Chip tone="green">原生 4K ✓</Chip>
            </div>
            <div style={{ height: 326, borderRadius: 18, overflow: "hidden", boxShadow: C.shadow }}>
              <Img src={ASSET("cases/render_photo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.sub }}>
              单底模拉满超清分辨率，一步到位不发糊
            </div>
          </div>
        </div>
      )}

      {/* 阶段 2（35.85–38.20s）：16 张高清样本 2×8 波浪连发 */}
      {activeTab === 2 && (
        <div
          style={{
            width: 1420,
            borderRadius: 28,
            background: "#FFFFFF",
            border: "2.5px solid rgba(37,99,235,0.48)",
            boxShadow: C.shadowActive,
            padding: "28px 34px 32px",
            opacity: Math.min(1, s2Spr * 1.45),
            transform: `scale(${0.86 + 0.14 * s2Spr})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Chip tone="blue">最多同时输入 16 张参考图</Chip>
              <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.sub }}>人物、家具、场景一次全融入</span>
            </div>
            <span style={{ fontFamily: NUM, fontSize: 36, fontWeight: 900, color: C.blue }}>
              <CountRoll from={1} to={16} startFrame={s2Start} durationFrames={22} suffix=" / 16 ✓" />
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 14 }}>
            {thumbPaths.map((rel, i) => {
              const tStart = s2Start + Math.round(i * 1.2);
              const tSpr = frame < tStart ? 0 : spring({ frame: frame - tStart, fps, config: KINETIC_SPRING.snappy });
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    aspectRatio: "1 / 1",
                    borderRadius: 14,
                    overflow: "hidden",
                    background: "#F1F5F9",
                    border: "1.5px solid rgba(15,23,42,0.10)",
                    opacity: Math.min(1, tSpr * 1.45),
                    transform: `scale(${0.64 + 0.36 * tSpr})`,
                  }}
                >
                  <Img src={ASSET(rel)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", left: 6, top: 6, background: "rgba(15,23,42,0.84)", color: "#FFFFFF", fontFamily: NUM, fontSize: 18, fontWeight: 900, padding: "2px 8px", borderRadius: 7 }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// 8. 官方案例 3 连发（38.20s – 53.40s）
const SceneCases: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = 38.20 + frame / FPS;

  const vis = (a: number, b: number) => Math.min(ramp(s, a, a + 0.28), 1 - ramp(s, b - 0.25, b));
  const opA = vis(38.20, 40.85);
  const opB = vis(40.70, 45.25);
  const opC = vis(45.10, 48.55);
  const opD = vis(48.40, 53.55);

  const arrowP = ramp(s, 42.3, 43.0);
  const roomReveal = ramp(s, 43.1, 44.2);
  const sliderPct = interpolate(s, [45.6, 47.9], [0, 100], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const mapSplit = ramp(s, 50.1, 51.1);

  const bStartF = F(40.75 - 38.20);
  const roomDonePop = useSnapPop(F(44.0 - 38.20), { fromScale: 0.65, fromY: 10, springType: "bounce" });
  const roomHighlight = s >= 40.85 && s < 42.25;

  const flyingItems = [
    { img: "cases/multi_item_1.jpg", fx: 430, fy: 420, tx: 1030, ty: 440, arc: 135, delay: 48 },
    { img: "cases/multi_item_2.jpg", fx: 505, fy: 420, tx: 1120, ty: 470, arc: 155, delay: 51 },
    { img: "cases/multi_item_3.jpg", fx: 580, fy: 420, tx: 1210, ty: 450, arc: 125, delay: 54 },
    { img: "cases/multi_item_4.jpg", fx: 430, fy: 520, tx: 1060, ty: 530, arc: 145, delay: 57 },
    { img: "cases/multi_item_5.jpg", fx: 505, fy: 520, tx: 1160, ty: 520, arc: 160, delay: 60 },
    { img: "cases/multi_item_6.jpg", fx: 580, fy: 520, tx: 1260, ty: 540, arc: 130, delay: 63 },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {opA > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: opA, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
          <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 900, color: C.ink }}>
            看看官方放出的 <span style={{ color: C.blue }}>3 个代表案例</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            {[
              { img: "cases/multi_result.jpg", tag: "01 · 空房拼客厅", rot: -5, st: 4 },
              { img: "cases/render_photo.jpg", tag: "02 · 素模变剧照", rot: 0, st: 8 },
              { img: "cases/map_3d.jpg", tag: "03 · 2D 地图变 3D", rot: 5, st: 12 },
            ].map((it, i) => {
              const sp = frame < it.st ? 0 : spring({ frame: frame - it.st, fps, config: KINETIC_SPRING.snappy });
              return (
                <div key={i} style={{ width: 470, borderRadius: 22, background: C.card, padding: 14, boxShadow: C.shadow, opacity: Math.min(1, sp * 1.45), transform: `rotate(${it.rot}deg) translateY(${(i === 1 ? -14 : 8) + (1 - sp) * 26}px) scale(${0.68 + 0.32 * sp})` }}>
                  <div style={{ width: "100%", height: 280, borderRadius: 14, overflow: "hidden" }}>
                    <Img src={ASSET(it.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ marginTop: 14, textAlign: "center", fontFamily: FONT, fontSize: 30, fontWeight: 900, color: C.ink }}>{it.tag}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {opB > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: opB, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
          <div style={{ width: 550, background: C.card, borderRadius: 24, padding: 22, boxShadow: C.shadow }}>
            <div style={{ marginBottom: 14 }}>
              <Chip tone={roomHighlight ? "blue" : "light"}>
                {roomHighlight ? "1 张毛坯空房间" : "1 张空房 + 9 件家具"}
              </Chip>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 14 }}>
              <div style={{ borderRadius: 14, overflow: "hidden", height: 340, border: roomHighlight ? "3px solid #2563EB" : "2px solid transparent" }}>
                <Img src={ASSET("cases/multi_room.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                  const st = F(42.15 - 38.20) + n * 2;
                  const sp = frame < st ? 0 : spring({ frame: frame - st, fps, config: KINETIC_SPRING.snappy });
                  return (
                    <div key={n} style={{ borderRadius: 10, overflow: "hidden", background: "#F8FAFC", border: "1px solid rgba(15,23,42,0.08)", opacity: Math.min(1, sp * 1.45), transform: `scale(${0.65 + 0.35 * sp})` }}>
                      <Img src={ASSET(`cases/multi_item_${n}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <svg width="86" height="40" viewBox="0 0 86 40">
            <path d={`M4 20 H${4 + 66 * arrowP}`} stroke={C.blue} strokeWidth="6" strokeLinecap="round" fill="none" />
            {arrowP > 0.85 && <path d="M60 8 L78 20 L60 32" stroke={C.blue} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          </svg>

          <div style={{ width: 820, background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadowActive }}>
            <div style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Chip tone="blue">自然拼成真实客厅</Chip>
              <div style={roomDonePop}><Chip tone="green">✓ 9 件全融合</Chip></div>
            </div>
            <div style={{ position: "relative", width: "100%", height: 450, borderRadius: 16, overflow: "hidden", background: "linear-gradient(135deg, #EFF4FF 0%, #E2E8F0 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 900, color: C.sub, opacity: 1 - roomReveal }}>单品家具飞入融合中…</div>
              <Img src={ASSET("cases/multi_result.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", clipPath: `inset(0 ${(1 - roomReveal) * 100}% 0 0)` }} />
            </div>
          </div>

          {flyingItems.map((fi, idx) => (
            <ParabolicFlyTile key={idx} startFrame={bStartF + fi.delay} durationFrames={20} fromX={fi.fx} fromY={fi.fy} toX={fi.tx} toY={fi.ty} arcHeight={fi.arc}>
              <div style={{ width: 86, height: 86, borderRadius: 14, overflow: "hidden", border: "3px solid #2563EB", background: "#FFFFFF", boxShadow: "0 14px 32px rgba(37,99,235,0.34)" }}>
                <Img src={ASSET(fi.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </ParabolicFlyTile>
          ))}
        </div>
      )}

      {opC > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: opC, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", width: 1440, height: 811, borderRadius: 22, overflow: "hidden", boxShadow: C.shadowActive }}>
            <Img src={ASSET("cases/render_clay.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            <Img src={ASSET("cases/render_photo.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sliderPct}%`, width: 4, background: "#FFFFFF", boxShadow: "0 0 18px rgba(255,255,255,0.95)" }} />
            <div style={{ position: "absolute", left: 26, top: 24 }}><Chip tone="blue">直出：电影级剧照</Chip></div>
            <div style={{ position: "absolute", right: 26, top: 24 }}><Chip tone="light">输入：灰白 3D 素模</Chip></div>
          </div>
        </div>
      )}

      {opD > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: opD, display: "flex", alignItems: "center", justifyContent: "center", gap: 32 }}>
          <div style={{ width: 680, background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadow, transform: `translateX(${interpolate(mapSplit, [0, 1], [240, 0], CL)}px)` }}>
            <div style={{ marginBottom: 14 }}><Chip tone="light">输入：2D 平面地图</Chip></div>
            <div style={{ width: "100%", height: 460, borderRadius: 16, overflow: "hidden" }}>
              <Img src={ASSET("cases/map_2d.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
          <div style={{ width: 780, background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadowActive, opacity: mapSplit, transform: `translateX(${interpolate(mapSplit, [0, 1], [120, 0], CL)}px)` }}>
            <div style={{ marginBottom: 14 }}><Chip tone="green">生成：第一视角 3D 画面</Chip></div>
            <div style={{ width: "100%", height: 460, borderRadius: 16, overflow: "hidden" }}>
              <Img src={ASSET("cases/map_3d.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 9. 模型下载避坑（53.40s – 63.50s）
const SceneSize: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = 53.40 + frame / FPS;

  const bar1 = ramp(s, 54.5, 56.5);
  const slashStartF = F(56.6 - 53.4);
  const showQuant = s >= 59.7;
  const bar2 = ramp(s, 59.9, 61.5);
  const dimTop = interpolate(s, [59.7, 60.3], [1, 0.36], CL);
  const qSpr = showQuant ? spring({ frame: frame - F(59.7 - 53.4), fps, config: KINETIC_SPRING.snappy }) : 0;

  return (
    <div style={{ width: 1340, display: "flex", flexDirection: "column", gap: 26 }}>
      <LiquidChapterBanner num="03" eyebrow="第三步 · 下载前先看这一条" titleLeft="别下官方" titleRight="60GB 满血版" startFrame={3} compact />

      <div style={{ position: "relative", background: C.card, borderRadius: 24, padding: "28px 36px", boxShadow: C.shadow, opacity: dimTop, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
          <span style={{ fontFamily: FONT, fontSize: 34, fontWeight: 900, color: C.ink }}>官方原始仓库 · 满血权重</span>
          <span style={{ fontFamily: NUM, fontSize: 48, fontWeight: 900, color: C.red }}>{Math.round(60 * bar1)} GB</span>
        </div>
        <div style={{ height: 28, borderRadius: 999, background: "#FEE2E2", overflow: "hidden" }}>
          <div style={{ width: `${bar1 * 100}%`, height: "100%", borderRadius: 999, background: C.red }} />
        </div>
        <RedCrossSlash startFrame={slashStartF} strokeWidth={12} opacity={0.82} />
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 10 }}>
          <StampSlam text="千万别直接下!" startFrame={slashStartF + 4} tone="red" rotateDeg={-4} fontSize={38} padding="12px 32px" />
        </div>
      </div>

      <div
        style={{
          background: C.card,
          borderRadius: 24,
          padding: "28px 36px",
          border: showQuant ? "2.5px solid rgba(22,163,74,0.48)" : "1.5px solid transparent",
          boxShadow: showQuant ? C.shadowActive : C.shadow,
          opacity: showQuant ? Math.min(1, qSpr * 1.4) : 0.22,
          transform: showQuant ? `scale(${0.92 + 0.08 * qSpr})` : "translateY(14px)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontFamily: FONT, fontSize: 34, fontWeight: 900, color: C.ink }}>ComfyUI 官方打包 · 量化版</span>
            {showQuant && <Chip tone="green">推荐下载 ✓</Chip>}
          </div>
          <span style={{ fontFamily: NUM, fontSize: 40, fontWeight: 900, color: C.green }}>轻量省显存</span>
        </div>
        <div style={{ height: 28, borderRadius: 999, background: "#DCFCE7", overflow: "hidden" }}>
          <div style={{ width: `${bar2 * 38}%`, height: "100%", borderRadius: 999, background: C.green }} />
        </div>
        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 22, fontWeight: 700, color: C.sub }}>
          minimax_h3_image_pruned_w4a8.safetensors
        </div>
      </div>
    </div>
  );
};

// 10. 文本编码器复用清单（63.50s – 69.60s）
const SceneEncoder: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = 63.50 + frame / FPS;
  const highlight = s >= 66.3;
  const headPop = useSnapPop(4, { fromScale: 0.85, fromY: 12 });
  const badgePop = useSnapPop(F(66.4 - 63.5), { fromScale: 0.62, springType: "bounce" });

  const rows = [
    { role: "主底模", file: "minimax_h3_image_pruned_w4a8.safetensors", reuse: false },
    { role: "文本编码器", file: "qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors", reuse: true },
    { role: "VAE 解码器", file: "minimax_h3_image_vae_fp16.safetensors", reuse: false },
  ];

  return (
    <div style={{ position: "relative", width: 1320, display: "flex", flexDirection: "column", gap: 22 }}>
      <div style={headPop}>
        <Chip tone="blue" style={{ marginBottom: 14 }}>老玩家省流技巧</Chip>
        <div style={{ fontFamily: FONT, fontSize: 54, fontWeight: 900, color: C.ink }}>
          之前装过 MiniMax H3，<span style={{ color: C.green }}>文本编码器直接复用</span>
        </div>
      </div>

      <div style={{ background: C.card, borderRadius: 26, padding: 20, boxShadow: C.shadow, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r, i) => {
          const st = 5 + i * 4;
          const sp = frame < st ? 0 : spring({ frame: frame - st, fps, config: KINETIC_SPRING.snappy });
          const isFocus = highlight && r.reuse;
          const dimmed = highlight && !r.reuse;
          return (
            <div key={i} style={{ height: 100, borderRadius: 18, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", background: isFocus ? C.greenSoft : "#F8FAFC", border: isFocus ? "2.5px solid rgba(22,163,74,0.50)" : "1px solid rgba(15,23,42,0.06)", opacity: Math.min(1, sp * 1.45) * (dimmed ? 0.45 : 1), transform: `scale(${(0.84 + 0.16 * sp) * (isFocus ? 1.015 : 1)})` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <span style={{ width: 168, fontFamily: FONT, fontSize: 30, fontWeight: 900, color: isFocus ? C.green : C.ink }}>{r.role}</span>
                <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 700, color: C.sub }}>{r.file}</span>
              </div>
              {isFocus && <div style={badgePop}><Chip tone="green">直接复用 ✓</Chip></div>}
            </div>
          );
        })}
      </div>

      <div style={{ alignSelf: "flex-end" }}>
        <TranslateStrikeCard
          eyebrow="不用背这串长英文"
          jargon="qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors"
          plain="以前装过 H3 就有它，直接省下几十 G"
          startFrame={F(66.55 - 63.5)}
          strikeDelay={5}
          size="mobile"
        />
      </div>
    </div>
  );
};

// 11. ComfyUI 工作流实操（69.60s – 92.60s）：核心升级 K21 SplitStageZoomAside 框选 → 缩放靠左 → 右侧大字 → 回弹！
const SceneWorkflow: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 69.60 + frame / FPS;
  const isUpload = s >= 88.10;

  const introChip = useSnapPop(6, { fromScale: 0.72, fromY: 10, endFrame: F(73.2 - 69.6) });

  return (
    <SplitStageZoomAside
      splitStartFrame={F(78.20 - 69.60)}
      splitEndFrame={F(85.55 - 69.60)}
      shrinkScale={0.58}
      screenSide="left"
      eyebrow="照片修复专用 LoRA"
      heading="3 大核心作用"
      items={[
        {
          num: "01",
          title: "去掉压缩噪点方块",
          detail: "把网图压缩色块一次清干净",
          startFrame: F(78.40 - 69.60),
          accent: "blue",
        },
        {
          num: "02",
          title: "补回五官纹理细节",
          detail: "眼睛、睫毛与发丝根根清晰",
          startFrame: F(81.55 - 69.60),
          accent: "blue",
        },
        {
          num: "03",
          title: "保持长相不走样",
          detail: "高清复原同时稳住原本人脸",
          startFrame: F(83.25 - 69.60),
          accent: "green",
        },
      ]}
    >
      <ScreenCard>
        {!isUpload ? (
          <Clip name="wf_nodes_lora" dur={18.0} />
        ) : (
          <Sequence from={F(88.10 - 69.60)} durationInFrames={F(5.5)} layout="none">
            <Clip name="wf_upload" dur={4.4} />
          </Sequence>
        )}

        <div style={{ position: "absolute", left: 26, top: 24, zIndex: 25, ...introChip }}>
          <Chip tone="blue">回到工作流 · 只要 3 步</Chip>
        </div>

        {/* 实测 OCR 坐标 1：unet_name（73.8s–76.2s） */}
        <Focus x={17.4} y={29.9} w={58.8} h={4.8} from={73.8 - 69.6} to={76.2 - 69.6} mode="sweep" color="blue" label="底模选 H3 Image" labelPos="top" />

        {/* 实测 OCR 坐标 2：lora_name（76.9s–85.5s：先大屏绿框选中，78.2s 随录屏一起丝滑缩左，全程亮绿！） */}
        <Focus x={18.8} y={77.8} w={59.2} h={5.2} from={76.9 - 69.6} to={85.5 - 69.6} mode="sweep" color="green" label="照片修复专用 LoRA" labelPos="top" />

        {/* 实测 OCR 坐标 3：空提示词大框（85.7s–87.9s，录屏已丝滑回弹 100% 全幅！） */}
        <Focus x={17.2} y={11.5} w={62.5} h={58.5} from={85.7 - 69.6} to={87.9 - 69.6} mode="ring" color="amber" dim={0.34} label="提示词留空不用写" labelPos="bottom" />

        {/* 实测 OCR 坐标 4：加载图像节点（88.15s–90.0s） */}
        <Focus x={33.8} y={13.0} w={26.6} h={66.0} from={88.15 - 69.6} to={90.0 - 69.6} mode="ring" color="blue" dim={0.34} label="① 上传要修的照片" labelPos="right" />

        {/* 实测 OCR 坐标 5：顶部运行按钮（90.15s–91.65s，随后 91.7–92.5s 展示 ComfyUI 绿条实时运行出图！） */}
        <Focus x={80.6} y={6.0} w={6.8} h={5.0} from={90.15 - 69.6} to={91.65 - 69.6} mode="click" color="blue" dim={0.34} label="② 直接点运行" labelPos="left" />
      </ScreenCard>
    </SplitStageZoomAside>
  );
};

// 12. 全屏 15.4s 双图终极对比滑块 + 无级推镜眼睛发丝（92.60s – 108.00s）：K22 亚像素丝滑推镜，零鼠标卡顿与缩放黑条！
const SceneSliderFull: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 92.60 + frame / FPS;
  const isEye = s >= 100.0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ImageCompareSlider
        beforeSrc={ASSET("compare_before.jpg")}
        afterSrc={ASSET("compare_after.jpg")}
        beforeSide="left"
        objectPosition="50% 48%"
        initialZoom={1.0}
        zoomStartFrame={F(99.6 - 92.6)}
        zoomEndFrame={F(101.0 - 92.6)}
        zoomScale={2.85}
        zoomOrigin="59% 47%"
        wipeFrames={[
          F(0.4),
          F(3.8),
          F(6.8),
          F(8.6),
          F(12.2),
          F(14.5),
        ]}
        wipeValues={[84, 14, 72, 86, 12, 5]}
      />
      <MobileAnchorCard
        title={isEye ? "放大特写 · 看眼睛发丝" : "丝滑滑块 · 看修复对比"}
        tone={isEye ? "green" : "blue"}
        position="top-right"
        startFrame={6}
      />
    </AbsoluteFill>
  );
};

// 13. 实测结论卡（108.00s – 113.20s）：全部结论字号放大至 32px 粗体
const SceneVerdict: React.FC = () => {
  const leftPop = useSnapPop(4, { fromScale: 0.86, fromY: 16 });
  const c1 = useSnapPop(16, { fromScale: 0.68, fromY: 12 });
  const c2 = useSnapPop(20, { fromScale: 0.68, fromY: 12 });
  const c3 = useSnapPop(24, { fromScale: 0.68, fromY: 12 });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 46, width: 1472 }}>
      <div style={{ position: "relative", width: 800, height: 450, borderRadius: 24, overflow: "hidden", boxShadow: C.shadowActive, border: "2px solid rgba(255,255,255,0.9)", flexShrink: 0, ...leftPop }}>
        <Img src={ASSET("verdict_4k_still.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", right: 24, top: 24 }}>
          <StampSlam text="实测过关 ✓" startFrame={30} tone="green" rotateDeg={-3} fontSize={36} padding="12px 28px" />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <LiquidChapterBanner num="05" eyebrow="实测结论" titleLeft="还是" titleRight="非常可以" startFrame={5} compact />
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 4 }}>
          {[
            { txt: "眼睛与发丝清晰自然", anim: c1 },
            { txt: "噪点锯齿清干净不糊", anim: c2 },
            { txt: "原本长相稳住不走样", anim: c3 },
          ].map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, ...it.anim }}>
              <span style={{ width: 42, height: 42, borderRadius: "50%", background: C.greenSoft, color: C.green, display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 24, flexShrink: 0 }}>✓</span>
              <span style={{ fontFamily: FONT, fontSize: 32, fontWeight: 900, color: C.ink }}>{it.txt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 14. 云端 6 步实操（113.20s – 140.20s）：大号步骤胶囊 + 30px OCR 标签 + 结尾安全区收口（淘汰 16px 小胶囊）
const SceneCloud: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 113.20 + frame / FPS;

  const stepIdx =
    s < 116.5 ? 1 : s < 120.0 ? 2 : s < 123.6 ? 3 : s < 127.2 ? 4 : s < 130.6 ? 5 : s < 136.2 ? 6 : 7;
  const stepText = [
    "",
    "点击云端入口",
    "点击云端启动",
    "点击启动镜像",
    "选显卡创建应用",
    "点击进入应用",
    "打开照片修复",
    "全部就绪 · 直接上传 ✓",
  ][stepIdx];

  const summaryPop = useSnapPop(F(137.8 - 113.2), { fromScale: 0.72, fromY: 12 });

  return (
    <ScreenCard>
      <Clip name="cloud_real_27s" dur={26.6} />

      {/* 右上角大号 6 点实时进度胶囊 */}
      <div style={{ position: "absolute", right: 24, top: 20, zIndex: 26 }}>
        <Chip tone={stepIdx === 7 ? "green" : "dark"}>
          <span style={{ display: "inline-flex", gap: 6, alignItems: "center", marginRight: 4 }}>
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <span
                key={d}
                style={{
                  width: d === stepIdx ? 18 : 8,
                  height: 8,
                  borderRadius: 99,
                  background: d < stepIdx ? "#4ADE80" : d === stepIdx ? "#60A5FA" : "rgba(255,255,255,0.28)",
                }}
              />
            ))}
          </span>
          <span>{stepIdx === 7 ? stepText : `${stepIdx}/6 · ${stepText}`}</span>
        </Chip>
      </div>

      {/* 全 8 处实测 OCR 精准坐标（标签已全面升至 30px 粗体！） */}
      <Focus x={64.4} y={20.4} w={8.8} h={4.8} from={114.6 - 113.2} to={116.4 - 113.2} mode="click" color="blue" dim={0.14} label="点击云端入口" labelPos="bottom" />
      <Focus x={72.4} y={27.2} w={7.8} h={4.4} from={116.5 - 113.2} to={118.6 - 113.2} mode="click" color="blue" dim={0.14} label="点击云端启动" labelPos="bottom" />
      <Focus x={69.2} y={49.0} w={22.4} h={4.6} from={120.0 - 113.2} to={123.2 - 113.2} mode="click" color="blue" dim={0.34} label="点击启动镜像" labelPos="top" />
      <Focus x={18.2} y={41.5} w={70.5} h={14.5} from={123.6 - 113.2} to={125.0 - 113.2} mode="ring" color="amber" dim={0.34} label="任选一张可用显卡" labelPos="top" />
      <Focus x={73.8} y={85.5} w={7.6} h={4.8} from={125.1 - 113.2} to={126.7 - 113.2} mode="click" color="blue" dim={0.34} label="点击创建应用" labelPos="top" />
      <Focus x={62.4} y={28.8} w={7.6} h={5.0} from={127.3 - 113.2} to={129.3 - 113.2} mode="click" color="green" dim={0.34} label="点击进入应用" labelPos="bottom" />
      <Focus x={0.1} y={35.0} w={3.8} h={7.5} from={130.8 - 113.2} to={132.9 - 113.2} mode="click" color="blue" dim={0.34} label="左侧工作流" labelPos="right" />
      <Focus x={3.5} y={60.4} w={16.5} h={4.4} from={133.9 - 113.2} to={136.2 - 113.2} mode="sweep" color="green" dim={0.34} label="点开照片修复" labelPos="right" />

      {/* 结尾统一大字收口（避开底部 160px 安全禁区，淘汰 16px 小胶囊） */}
      <div style={{ position: "absolute", right: 40, bottom: 118, zIndex: 28 }}>
        <StampSlam text="直接上传就能修 ✓" startFrame={F(136.8 - 113.2)} tone="green" rotateDeg={-2.5} fontSize={38} padding="14px 32px" />
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 48, zIndex: 28, ...summaryPop }}>
        <Chip tone="dark" style={{ fontSize: 28, padding: "10px 26px" }}>
          ✓ 零提示词 · 原生 4K · 云端一键跑
        </Chip>
      </div>
    </ScreenCard>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 总合成
// ══════════════════════════════════════════════════════════════════════════════

export const Ep03MobileV4_140s: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const activeCh = chapterAt(sec);
  const inWB = isWorkbenchSec(sec);
  const darkBg = isDarkSceneSec(sec);
  const progress = Math.min(100, (frame / TOTAL_FRAMES) * 100);

  const glowX = 68 + Math.sin(frame / 110) * 8;
  const glowY = 24 + Math.cos(frame / 95) * 7;

  return (
    <AbsoluteFill style={{ background: "#0B1018", fontFamily: FONT }}>
      <Audio src={ASSET("mix_full_140s.wav")} />

      {/* L1：冰白底 + 建筑细点阵 + 呼吸光斑 */}
      {inWB && (
        <AbsoluteFill style={{ background: `linear-gradient(155deg, ${C.bgTop} 0%, ${C.bgMid} 52%, ${C.bg} 100%)` }}>
          <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(15,23,42,0.045) 1.25px, transparent 1.25px)", backgroundSize: "28px 28px" }} />
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(37,99,235,0.085), transparent 44%), radial-gradient(circle at ${100 - glowX}% ${100 - glowY}%, rgba(13,148,136,0.065), transparent 46%)`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* L2：白底主舞台 */}
      <StageShot from={5.05} to={9.45} enter="none" exit="hold" tail={20}>
        <SceneProblem />
      </StageShot>

      <StageShot from={12.55} to={15.10} enter="snapZoom" exit="hold" tail={20}>
        <SceneZeroPrompt />
      </StageShot>

      <StageShot from={27.10} to={38.20} enter="none" exit="blurBack">
        <SceneFeaturesInteractive />
      </StageShot>

      <StageShot from={38.20} to={53.40} enter="snapZoom" exit="toLeft">
        <SceneCases />
      </StageShot>

      <StageShot from={53.40} to={63.50} enter="fromRight" exit="slideUp">
        <SceneSize />
      </StageShot>

      <StageShot from={63.50} to={69.60} enter="rise" exit="fadeDown">
        <SceneEncoder />
      </StageShot>

      <StageShot from={69.60} to={92.60} enter="scaleBlur" exit="hold" tail={24}>
        <SceneWorkflow />
      </StageShot>

      <StageShot from={108.00} to={113.20} enter="fade" exit="blurBack">
        <SceneVerdict />
      </StageShot>

      <StageShot from={113.20} to={140.20} enter="flip" exit="none">
        <SceneCloud />
      </StageShot>

      {/* L3：左侧大号 6 步大白话导航 + 左下角 196px 1:1 唇音同步圆框 */}
      {inWB && <ChapterRail activeCh={activeCh} />}
      <div style={{ position: "absolute", left: 44, top: 830, width: 196, height: 196, borderRadius: "50%", overflow: "hidden", border: "5px solid #FFFFFF", boxShadow: "0 0 0 3px rgba(37,99,235,0.48), 0 18px 42px rgba(15,23,42,0.24)", opacity: inWB ? 1 : 0, pointerEvents: "none", zIndex: 30 }}>
        <Clip name="pres_avatar_master_raw" dur={140.2333} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* L4：全屏高能层 */}
      <FullShot from={0.00} to={2.35} enter="fadeBlack" exit="none">
        <SceneHook />
      </FullShot>

      <FlashCut at={2.35} />

      <FullShot from={2.35} to={5.05} enter="fadeBlack" exit="shrink" tail={16}>
        <SceneWide />
      </FullShot>

      <FullShot from={9.45} to={12.55} enter="iris" exit="diagonal" tail={16}>
        <SceneEyePayoff />
      </FullShot>

      <FullShot from={15.10} to={27.10} enter="blur" exit="pushLeft" tail={16}>
        <ScenePresenter />
      </FullShot>

      <FullShot from={92.60} to={108.00} enter="expand" exit="dissolve" tail={16}>
        <SceneSliderFull />
      </FullShot>

      {/* L5：顶部动态微岛 + 手机级 44px 特粗主字幕 */}
      <BrandIsland dark={darkBg} activeCh={activeCh} progress={progress} />
      <Captions sec={sec} />
    </AbsoluteFill>
  );
};
