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
  KINETIC_SPRING,
  LiquidChapterBanner,
  ParabolicFlyTile,
  RedCrossSlash,
  StampSlam,
  TranslateStrikeCard,
  useSnapPop,
} from "./KineticKit";

// ══════════════════════════════════════════════════════════════════════════════
// EP03 · 推倒重做饱满互动版（Ep03FreshV3_140s）
// 100% 独立全新素材目录 public/ep03_fresh_v3/（全 11 路首尾帧核验零切穿）
// 设计原则：逐句按口播配交互画面，说到哪个词、哪个功能，画面立刻演给你看！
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
// 核心基础原语
// ══════════════════════════════════════════════════════════════════════════════

const Chip: React.FC<{
  children: React.ReactNode;
  tone?: "blue" | "green" | "red" | "orange" | "light" | "dark";
  style?: React.CSSProperties;
}> = ({ children, tone = "light", style }) => {
  const palette: Record<string, React.CSSProperties> = {
    blue: { background: C.blue, color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.22)" },
    green: { background: C.green, color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.22)" },
    red: { background: C.red, color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.22)" },
    orange: { background: C.orange, color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.22)" },
    light: {
      background: "rgba(255,255,255,0.96)",
      color: C.ink,
      border: "1px solid rgba(15,23,42,0.12)",
      boxShadow: "0 8px 24px rgba(15,23,42,0.12)",
    },
    dark: {
      background: "rgba(15,23,42,0.86)",
      color: "#FFFFFF",
      border: "1px solid rgba(255,255,255,0.16)",
      boxShadow: "0 10px 26px rgba(0,0,0,0.32)",
    },
  };
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 18px",
        borderRadius: 999,
        fontFamily: FONT,
        fontSize: 20,
        fontWeight: 700,
        letterSpacing: 0.2,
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
  const floatY = Math.sin(frame / 30) * 2.6 * amp;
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
      ? "rgba(34,197,94,0.24)"
      : color === "amber"
      ? "rgba(251,191,36,0.26)"
      : color === "orange"
      ? "rgba(249,115,22,0.24)"
      : "rgba(59,130,246,0.24)";
  const sweepLine = color === "green" ? "#4ADE80" : color === "amber" ? "#FDE047" : "#60A5FA";

  const sweepP = ramp(lf, 0, 11);
  const ripT = (lf % 26) / 26;
  const ripSize = interpolate(ripT, [0, 1], [14, 62], CL);
  const ripOp = interpolate(ripT, [0, 0.15, 1], [0, 0.9, 0], CL);
  const lblScale = 0.72 + 0.28 * spr;

  const labelStyle: React.CSSProperties =
    labelPos === "bottom"
      ? { top: "calc(100% + 10px)", left: "50%", transform: `translateX(-50%) scale(${lblScale})` }
      : labelPos === "left"
      ? { right: "calc(100% + 12px)", top: "50%", transform: `translateY(-50%) scale(${lblScale})` }
      : labelPos === "right"
      ? { left: "calc(100% + 12px)", top: "50%", transform: `translateY(-50%) scale(${lblScale})` }
      : { bottom: "calc(100% + 10px)", left: "50%", transform: `translateX(-50%) scale(${lblScale})` };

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
          border: mode === "sweep" ? "none" : `2.5px solid ${hex}`,
          boxShadow: [
            dim > 0 ? `0 0 0 4000px rgba(11,18,32,${dim})` : "",
            mode !== "sweep" ? `0 0 0 5px ${soft}` : "",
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
              boxShadow: `inset 0 -2.5px 0 ${sweepLine}`,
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
                border: "2.5px solid #FFFFFF",
                boxShadow: `0 0 12px ${hex}`,
                transform: "translate(-50%, -50%)",
                opacity: ripOp,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: "#FFFFFF",
                boxShadow: `0 0 0 3px ${hex}`,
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
              background: "rgba(15,23,42,0.92)",
              color: "#FFFFFF",
              border: `1.5px solid ${hex}`,
              borderRadius: 999,
              padding: "6px 15px",
              fontFamily: FONT,
              fontSize: 18,
              fontWeight: 800,
              whiteSpace: "nowrap",
              boxShadow: "0 8px 24px rgba(0,0,0,0.28)",
            }}
          >
            {label}
          </div>
        )}
      </div>
    </div>
  );
};

// 全屏与舞台转场包装
type FullEnter = "fadeBlack" | "iris" | "blur" | "expand";
type FullExit = "shrink" | "diagonal" | "pushLeft" | "dissolve" | "none";

const FullShot: React.FC<{
  from: number;
  to: number;
  enter: FullEnter;
  exit: FullExit;
  tail?: number;
  children: React.ReactNode;
}> = ({ from, to, enter, exit, tail = 14, children }) => {
  const start = F(from);
  const main = F(to) - start;
  const total = main + (exit === "none" ? 0 : tail);

  const Inner: React.FC = () => {
    const frame = useCurrentFrame();
    const e = ramp(frame, 0, enter === "expand" ? 18 : 14);
    const x = exit === "none" ? 0 : ramp(frame, main, main + tail);

    let opacity = 1;
    let transform = "";
    let filter = "";
    let clipPath = "";
    let borderRadius = 0;

    if (enter === "fadeBlack") opacity *= ramp(frame, 0, 7);
    else if (enter === "iris") clipPath = `circle(${e * 78}% at 50% 50%)`;
    else if (enter === "blur") {
      opacity *= e;
      filter = `blur(${(1 - e) * 16}px)`;
    } else if (enter === "expand") {
      const k = 1 - e;
      clipPath = `inset(${CARD_RECT.top * k}px ${CARD_RECT.right * k}px ${CARD_RECT.bottom * k}px ${CARD_RECT.left * k}px round ${18 * k}px)`;
    }

    if (x > 0) {
      if (exit === "shrink") {
        const sc = 1 - (1 - CARD_W / 1920) * x;
        transform = `translate(${(STAGE_CX - 960) * x}px, ${(STAGE_CY - 540) * x}px) scale(${sc})`;
        borderRadius = 18 * x;
        opacity *= interpolate(x, [0, 0.55, 1], [1, 1, 0], CL);
      } else if (exit === "diagonal") {
        const p = x * 140;
        clipPath = `polygon(${p}% 0%, 100% 0%, 100% 100%, ${p - 30}% 100%)`;
      } else if (exit === "pushLeft") {
        transform = `translateX(${-x * 100}%)`;
      } else if (exit === "dissolve") {
        opacity *= 1 - x;
        filter = `blur(${x * 10}px)`;
      }
    }

    return (
      <AbsoluteFill
        style={{
          zIndex: 40,
          overflow: "hidden",
          opacity,
          transform: transform || undefined,
          filter: filter || undefined,
          clipPath: clipPath || undefined,
          borderRadius: borderRadius || undefined,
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

type StageEnter = "snapZoom" | "rise" | "scaleBlur" | "fromRight" | "flip" | "fade" | "none";
type StageExit = "blurBack" | "scatterUp" | "toLeft" | "fadeDown" | "slideUp" | "hold" | "none";

const StageShot: React.FC<{
  from: number;
  to: number;
  enter: StageEnter;
  exit: StageExit;
  tail?: number;
  children: React.ReactNode;
}> = ({ from, to, enter, exit, tail = 9, children }) => {
  const start = F(from);
  const main = F(to) - start;
  const total = main + (exit === "none" ? 0 : tail);

  const Inner: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const e = enter === "none" ? 1 : ramp(frame, 4, 15);
    const snap =
      enter === "snapZoom" && frame >= 4
        ? spring({ frame: frame - 4, fps, config: KINETIC_SPRING.snappy })
        : 0;
    const x = exit === "none" || exit === "hold" ? 0 : ramp(frame, main, main + tail);

    let opacity = 1;
    let transform = "";
    let filter = "";

    if (enter === "snapZoom") {
      opacity *= frame < 4 ? 0 : Math.min(1, snap * 1.45);
      transform += ` scale(${0.86 + 0.14 * snap})`;
    } else if (enter === "rise") {
      opacity *= e;
      transform += ` perspective(1800px) translateY(${(1 - e) * 48}px) rotateX(${(1 - e) * 6}deg)`;
    } else if (enter === "scaleBlur") {
      opacity *= e;
      transform += ` scale(${0.92 + 0.08 * e})`;
      filter = `blur(${(1 - e) * 9}px)`;
    } else if (enter === "fromRight") {
      opacity *= e;
      transform += ` translateX(${(1 - e) * 110}px)`;
    } else if (enter === "flip") {
      opacity *= e;
      transform += ` perspective(1800px) rotateY(${(1 - e) * -16}deg) translateX(${(1 - e) * 36}px)`;
    } else if (enter === "fade") {
      opacity *= e;
    }

    if (x > 0) {
      if (exit === "blurBack") {
        opacity *= 1 - x;
        transform += ` scale(${1 - 0.04 * x})`;
        filter = `blur(${x * 10}px)`;
      } else if (exit === "scatterUp") {
        opacity *= 1 - x;
        transform += ` translateY(${-x * 46}px)`;
      } else if (exit === "toLeft") {
        opacity *= 1 - x;
        transform += ` translateX(${-x * 130}px)`;
      } else if (exit === "fadeDown") {
        opacity *= 1 - x;
        transform += ` translateY(${x * 36}px) scale(${1 - 0.03 * x})`;
      } else if (exit === "slideUp") {
        opacity *= 1 - x;
        transform += ` translateY(${-x * 84}px)`;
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
// 顶部 BrandIsland + 左侧大号 6 步导航 + 底部轻量字幕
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
          padding: "10px 26px",
          borderRadius: 999,
          transform: `translateY(${floatY}px)`,
          background: dark ? "rgba(15,23,42,0.74)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)",
          border: dark ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(15,23,42,0.10)",
          boxShadow: dark
            ? "0 12px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.14)"
            : "0 10px 28px rgba(15,23,42,0.12), inset 0 2px 0 rgba(255,255,255,1)",
        }}
      >
        <div style={{ position: "absolute", top: -10, bottom: -10, left: `${sheenX}%`, width: 56, background: dark ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)" : "linear-gradient(90deg, transparent, rgba(37,99,235,0.11), transparent)", transform: "skewX(-24deg)" }} />
        <div style={{ position: "relative", width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", width: pulseSize, height: pulseSize, borderRadius: "50%", background: dark ? "rgba(96,165,250,0.55)" : "rgba(37,99,235,0.38)", opacity: pulseOp }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: dark ? "#60A5FA" : C.blue }} />
        </div>
        <span style={{ fontFamily: FONT, fontSize: 19, fontWeight: 900, color: dark ? "#F8FAFC" : C.ink, letterSpacing: 0.4 }}>熊猫怪兽AI日记</span>
        <div style={{ width: 1.5, height: 16, background: dark ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.14)" }} />
        <span style={{ fontFamily: FONT, fontSize: 17, fontWeight: 700, color: dark ? "#CBD5E1" : C.sub }}>照片高清修复</span>
        <div style={{ padding: "4px 13px", borderRadius: 999, background: dark ? "rgba(59,130,246,0.22)" : C.blueSoft, border: dark ? "1px solid rgba(96,165,250,0.38)" : "1px solid rgba(37,99,235,0.20)", fontFamily: FONT, fontSize: 16, fontWeight: 800, color: dark ? "#93C5FD" : C.blue, transform: `scale(${0.8 + 0.2 * chSpr})` }}>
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
                  background: active ? C.blue : done ? "#DCE8FE" : "#E2E8F0",
                  color: active ? "#FFFFFF" : done ? C.blue : "#64748B",
                  transform: active ? `scale(${0.82 + 0.18 * chSpr})` : undefined,
                  boxShadow: active ? `0 0 0 8px rgba(37,99,235,${glow}), 0 8px 18px rgba(37,99,235,0.34)` : "none",
                }}
              >
                {done ? "✓" : ch.id}
              </div>
              <div style={{ fontFamily: FONT, fontSize: 29, fontWeight: active ? 900 : done ? 700 : 600, color: active ? C.ink : done ? "#334155" : "#94A3B8", letterSpacing: 0.3, lineHeight: 1.15, whiteSpace: "nowrap" }}>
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
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center", zIndex: 80, pointerEvents: "none" }}>
      <div style={{ background: "rgba(15,23,42,0.82)", backdropFilter: "blur(10px)", color: "#F8FAFC", padding: "7px 22px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 10px 28px rgba(0,0,0,0.28)", fontFamily: FONT, fontSize: 32, fontWeight: 700, letterSpacing: 0.4, lineHeight: 1.25, whiteSpace: "nowrap" }}>
        {renderText()}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 全新推倒重做的逐句互动场景（每一句口播必有同步响应！）
// ══════════════════════════════════════════════════════════════════════════════

// 1. 开场 4K 擦除（0.00s – 2.35s）
const SceneHook: React.FC = () => {
  const eyePop = useSnapPop(3, { fromScale: 0.78, fromY: 14 });
  const titlePop = useSnapPop(7, { fromScale: 0.72, fromY: 18 });
  const badgePop = useSnapPop(16, { fromScale: 0.68, fromY: 12 });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip name="hook_open_wipe" dur={2.5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(180deg, rgba(10,14,22,0.58) 0%, rgba(10,14,22,0) 100%)" }} />
      <div style={{ position: "absolute", left: 72, top: 82 }}>
        <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 800, color: C.gold, letterSpacing: 2.2, marginBottom: 8, textShadow: "0 2px 12px rgba(0,0,0,0.45)", ...eyePop }}>
          COMFYUI · 一键高清复原
        </div>
        <div style={{ fontFamily: FONT, fontSize: 78, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08, textShadow: "0 8px 30px rgba(0,0,0,0.52)", ...titlePop }}>
          照片高清修复工作流
        </div>
      </div>
      <div style={{ position: "absolute", right: 56, bottom: 112, ...badgePop }}>
        <Chip tone="dark">左：压缩原图 ｜ 右：4K 精修</Chip>
      </div>
    </AbsoluteFill>
  );
};

// 2. 全景前后对比（2.35s – 5.05s）
const SceneWide: React.FC = () => {
  const pop = useSnapPop(4, { fromScale: 0.68, fromY: 12 });
  const afterPop = useSnapPop(22, { fromScale: 0.68, fromY: 12, springType: "bounce" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip name="comp_wide" dur={2.9} />
      <div style={{ position: "absolute", right: 56, top: 84, ...pop }}>
        <Chip tone="dark">实录 · 修复前后对比</Chip>
      </div>
      <div style={{ position: "absolute", left: 56, bottom: 112, ...afterPop }}>
        <Chip tone="green">✓ 皮肤发丝五官自然清晰</Chip>
      </div>
    </AbsoluteFill>
  );
};

// 3. 痛点红圈 3 连扫 + 倾斜橙章迎面砸落（5.05s – 9.45s）
const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const isBlur = frame >= F(2.15);
  const webPop = useSnapPop(5, { fromScale: 0.72, fromY: 10 });
  const resPop = useSnapPop(15, { fromScale: 0.72, fromY: 10 });
  const blurPop = useSnapPop(F(2.18), { fromScale: 0.7, fromY: 10 });

  return (
    <ScreenCard>
      {!isBlur ? (
        <Clip name="comp_web" dur={2.3} />
      ) : (
        <Sequence from={F(2.15)} durationInFrames={F(3.5)} layout="none">
          <Clip name="comp_blur" dur={2.4667} />
        </Sequence>
      )}

      {!isBlur ? (
        <>
          <div style={{ position: "absolute", left: 26, top: 24, ...webPop }}>
            <Chip tone="light">平时网上直接截下来的原图</Chip>
          </div>
          <div style={{ position: "absolute", right: 26, bottom: 24, ...resPop }}>
            <Chip tone="dark">低分辨率 · 压缩发糊</Chip>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 26, top: 24, ...blurPop }}>
            <Chip tone="red">放大 700% 查看原图问题</Chip>
          </div>
          {/* K01：先 3 帧错峰连环亮起 3 个橘红痛点框（噪点 / 糊眼 / 锯齿），再砸大印章！ */}
          <Focus x={24} y={56} w={30} h={24} from={2.25} to={4.35} mode="ring" color="orange" label="皮肤噪点色块" labelPos="bottom" />
          <Focus x={36} y={24} w={25} h={20} from={2.38} to={4.35} mode="ring" color="orange" label="眼部轮廓糊成一团" labelPos="top" />
          <Focus x={5} y={12} w={26} h={22} from={2.50} to={4.35} mode="ring" color="orange" label="发丝边缘锯齿" labelPos="bottom" />

          <div style={{ position: "absolute", right: 64, bottom: 64, zIndex: 28 }}>
            <StampSlam
              text="满屏噪点锯齿?"
              startFrame={F(2.62)}
              tone="orange"
              rotateDeg={-3.5}
              fontSize={52}
              padding="18px 42px"
            />
          </div>
        </>
      )}
    </ScreenCard>
  );
};

// 4. 全屏眼部高清复原（9.45s – 12.55s，严格截止于 113.10s 绝无网页穿帮！）
const SceneEyePayoff: React.FC = () => {
  const topPop = useSnapPop(5, { fromScale: 0.68, fromY: 12 });
  const tag1 = useSnapPop(42, { fromScale: 0.66, fromY: 12, springType: "bounce" });
  const tag2 = useSnapPop(50, { fromScale: 0.66, fromY: 12, springType: "bounce" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip name="comp_eye_full" dur={2.6} />
      <div style={{ position: "absolute", right: 56, top: 84, ...topPop }}>
        <Chip tone="green">修复后 · 放大看细节依然清楚</Chip>
      </div>
      <div style={{ position: "absolute", left: 68, bottom: 118, display: "flex", gap: 14 }}>
        <div style={tag1}><Chip tone="dark">✓ 睫毛瞳孔根根分明</Chip></div>
        <div style={tag2}><Chip tone="dark">✓ 噪点方块一键清干净</Chip></div>
      </div>
    </AbsoluteFill>
  );
};

// 5. K02 景深爆弹「0 提示词」交互框（12.55s – 15.10s）
const SceneZeroPrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // K02：真实工作流界面作为底层在 4 帧内同步虚化 blur(14px) 拉开景深！
  const bgBlur = interpolate(frame, [2, 10], [0, 14], CL);
  const bgScale = interpolate(frame, [2, 10], [1.0, 0.95], CL);
  const bgOp = interpolate(frame, [2, 10], [0.55, 0.28], CL);

  const cardSpr = spring({ frame: Math.max(0, frame - 4), fps, config: KINETIC_SPRING.slam });
  const cardScale = 1 + (1 - cardSpr) * 0.48; // 1.48x -> 0.95x -> 1.00x 迎面砸稳！
  const cardOp = frame < 4 ? 0 : Math.min(1, cardSpr * 1.5);

  const sample = "high quality, 4k, ultra detailed portrait, sharp eyes...";
  const typedLen = Math.floor(interpolate(frame, [10, 26], [0, sample.length], CL));
  const selected = frame >= 28 && frame < 34;
  const cleared = frame >= 34;
  const caretOn = Math.floor(frame / 7) % 2 === 0;
  const donePop = useSnapPop(38, { fromScale: 0.58, fromY: 12, springType: "bounce" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {/* 景深底层工作流（同步虚化） */}
      <div
        style={{
          position: "absolute",
          width: CARD_W,
          height: CARD_H,
          borderRadius: 18,
          overflow: "hidden",
          opacity: bgOp,
          filter: `blur(${bgBlur}px)`,
          transform: `scale(${bgScale})`,
        }}
      >
        <Img src={ASSET("wf_overview_still.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* 前景景深爆弹纯白高软影交互卡 */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: 1080,
          borderRadius: 28,
          background: "rgba(255,255,255,0.98)",
          border: "2px solid rgba(37,99,235,0.22)",
          boxShadow: "0 24px 64px rgba(15,23,42,0.22), 0 4px 12px rgba(37,99,235,0.10)",
          padding: "36px 42px",
          opacity: cardOp,
          transform: `scale(${cardScale})`,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 12 }}>
          <span style={{ fontFamily: FONT, fontSize: 66, fontWeight: 900, color: C.ink }}>连</span>
          <span style={{ fontFamily: NUM, fontSize: 94, fontWeight: 900, color: C.blue, lineHeight: 0.9 }}>0</span>
          <span style={{ fontFamily: FONT, fontSize: 66, fontWeight: 900, color: C.ink }}>个提示词都不用写</span>
        </div>

        <div
          style={{
            minHeight: 108,
            borderRadius: 16,
            background: "#F8FAFC",
            border: cleared ? "2px solid rgba(22,163,74,0.45)" : "2px solid rgba(37,99,235,0.25)",
            padding: "22px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 26, color: C.ink }}>
            {!cleared ? (
              <span style={{ background: selected ? "rgba(37,99,235,0.22)" : "transparent", borderRadius: 6, padding: "2px 6px", textDecoration: selected ? "line-through" : "none" }}>
                {sample.slice(0, typedLen)}
              </span>
            ) : (
              <span style={{ color: C.muted, fontFamily: FONT, fontSize: 26 }}>（直接保持空白，点运行就行）</span>
            )}
            <span style={{ display: "inline-block", width: 3, height: 30, marginLeft: 6, background: C.blue, opacity: caretOn ? 1 : 0 }} />
          </div>
          <div style={donePop}>
            <Chip tone="green">留空直出 ✓</Chip>
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. 真人讲解底模（15.10s – 27.10s）：逐词同步弹出 + MiniMax 徽标 + H3 Image 快砸 + 文生图⇄改图修复滑动胶囊
const ScenePresenter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEyebrow = useSnapPop(8, { fromScale: 0.84, fromY: 10 });
  const mmBadge = useSnapPop(F(18.1 - 15.1), { fromScale: 0.65, fromY: 10, springType: "bounce" });

  const h3Start = F(19.7 - 15.1);
  const h3Spr = frame < h3Start ? 0 : spring({ frame: frame - h3Start, fps, config: KINETIC_SPRING.slam });
  const h3Scale = 1 + (1 - h3Spr) * 0.28;
  const h3Op = frame < h3Start ? 0 : Math.min(1, h3Spr * 1.5);

  const rightNode = useSnapPop(F(19.9 - 15.1), { fromScale: 0.84, fromY: 14 });
  const rightFile = useSnapPop(F(22.6 - 15.1), { fromScale: 0.76, fromY: 10 });

  const hardPop = useSnapPop(F(22.6 - 15.1), { fromScale: 0.78, fromY: 12 });
  const mini1 = useSnapPop(F(25.0 - 15.1), { fromScale: 0.68, fromY: 8 });
  const mini2 = useSnapPop(F(25.6 - 15.1), { fromScale: 0.68, fromY: 8 });

  return (
    <AbsoluteFill style={{ background: "#0B1018" }}>
      <Clip name="pres_fs_15_27" dur={12.2667} startFrom={2} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(10,14,22,0.82) 0%, rgba(10,14,22,0.44) 24%, rgba(10,14,22,0.02) 48%, rgba(10,14,22,0.04) 60%, rgba(10,14,22,0.72) 84%, rgba(10,14,22,0.84) 100%)",
        }}
      />

      {/* 左侧逐句联动 */}
      <div style={{ position: "absolute", left: 76, top: 138, width: 520 }}>
        <div style={{ display: "flex", alignItems: "stretch", gap: 16, marginBottom: 28, ...leftEyebrow }}>
          <div style={{ width: 4, borderRadius: 99, background: C.gold }} />
          <div>
            <div style={{ fontFamily: NUM, fontSize: 17, fontWeight: 800, color: C.gold, letterSpacing: 2.2, marginBottom: 6 }}>
              CORE BASE MODEL
            </div>
            <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2 }}>
              这期用的核心底模
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 18, ...mmBadge }}>
          <Chip tone="light" style={{ padding: "6px 16px", fontSize: 18 }}>MiniMax 官方开源</Chip>
        </div>

        <div style={{ marginBottom: 38, opacity: h3Op, transform: `scale(${h3Scale})`, transformOrigin: "left center" }}>
          <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 800, color: "#E2E8F0", marginBottom: 4 }}>底模直接用</div>
          <div style={{ fontFamily: NUM, fontSize: 68, fontWeight: 900, color: "#60A5FA", letterSpacing: -1, lineHeight: 1.04, textShadow: "0 8px 28px rgba(59,130,246,0.38)" }}>
            H3 Image
          </div>
        </div>

        <div style={hardPop}>
          <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: "#4ADE80", marginBottom: 14 }}>
            模型底子非常硬 · 全都能打
          </div>
          <DualTogglePill
            leftLabel="文生图"
            rightLabel="改图修复"
            startFrame={F(24.7 - 15.1)}
            switchAtFrame={F(25.4 - 15.1)}
          />
          <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
            <div style={mini1}><Chip tone="dark" style={{ fontSize: 16, padding: "5px 13px" }}>✓ 直接生图</Chip></div>
            <div style={mini2}><Chip tone="dark" style={{ fontSize: 16, padding: "5px 13px" }}>✓ 高清修图</Chip></div>
          </div>
        </div>
      </div>

      {/* 右侧节点实拍 + 精确 OCR 扫光 */}
      <div style={{ position: "absolute", right: 72, top: 264, width: 492, ...rightNode }}>
        <div style={{ fontFamily: NUM, fontSize: 16, fontWeight: 800, color: C.gold, letterSpacing: 1.8, marginBottom: 6 }}>
          TIP · 节点实拍
        </div>
        <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 900, color: "#FFFFFF", marginBottom: 16 }}>
          加载底模，直接选这一行
        </div>
        <div style={{ position: "relative", width: 492, height: 276.75, borderRadius: 16, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.22)", boxShadow: "0 20px 50px rgba(0,0,0,0.48)" }}>
          <Img src={ASSET("h3_node_clean.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <Focus x={8.4} y={25.3} w={77.6} h={6.2} from={5.0} to={11.8} mode="sweep" color="blue" />
        </div>
        <div style={{ marginTop: 14, background: "#FFFFFF", borderRadius: 14, padding: "11px 16px", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 14px 34px rgba(0,0,0,0.34)", ...rightFile }}>
          <span style={{ background: C.blueSoft, color: C.blue, fontFamily: NUM, fontSize: 14, fontWeight: 900, padding: "3px 8px", borderRadius: 7 }}>H3</span>
          <span style={{ fontFamily: MONO, fontSize: 15.5, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}>
            minimax_h3_image_pruned_w4a8.safetensors
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 7. 彻底推倒重做：「说到哪个功能，舞台现场演哪个功能」高密度动态交互舞台（27.10s – 38.20s）
const SceneFeaturesInteractive: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = 27.10 + frame / FPS;

  const activeTab = s < 30.78 ? 0 : s < 35.85 ? 1 : 2;

  // Stage 0（27.10–30.78s）：6 步极速出图实时采样进度灯 + 画面从糊变清！
  const stepF = frame - F(27.5 - 27.1);
  const litSteps = Math.max(0, Math.min(6, Math.floor(stepF / 8) + 1));
  const previewBlur = interpolate(litSteps, [0, 1, 3, 5, 6], [16, 12, 6, 2, 0], CL);
  const s0Spr = spring({ frame: Math.max(0, frame - 3), fps, config: KINETIC_SPRING.snappy });
  const s0DonePop = useSnapPop(F(29.3 - 27.1), { fromScale: 0.62, springType: "bounce" });

  // Stage 1（30.78–35.85s）：红叉划掉「外挂放大模型」→ 爆弹「4K 原生直出」！
  const s1Start = F(30.78 - 27.10);
  const s1Spr = frame < s1Start ? 0 : spring({ frame: frame - s1Start, fps, config: KINETIC_SPRING.snappy });
  const strikeStart = F(31.8 - 27.10);
  const show4KStart = F(33.15 - 27.10);
  const fourKSpr = frame < show4KStart ? 0 : spring({ frame: frame - show4KStart, fps, config: KINETIC_SPRING.slam });

  // Stage 2（35.85–38.20s）：16 张高清样本波浪连发 + 计数器实时 01/16 -> 16/16！
  const s2Start = F(35.85 - 27.10);
  const s2Spr = frame < s2Start ? 0 : spring({ frame: frame - s2Start, fps, config: KINETIC_SPRING.snappy });

  const thumbPaths = [
    "cases/multi_room.jpg", "cases/multi_item_1.jpg", "cases/multi_item_2.jpg", "cases/multi_item_3.jpg",
    "cases/multi_item_4.jpg", "cases/multi_item_5.jpg", "cases/multi_item_6.jpg", "cases/multi_item_7.jpg",
    "cases/multi_item_8.jpg", "cases/multi_item_9.jpg", "cases/multi_result.jpg", "cases/render_clay.jpg",
    "cases/render_photo.jpg", "cases/map_2d.jpg", "cases/map_3d.jpg", "verdict_4k_still.jpg",
  ];

  return (
    <div style={{ width: 1472, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      {/* 顶部实时联动 3 大卖点状态胶囊条（说到哪项哪项立刻高亮！） */}
      <div style={{ display: "flex", gap: 18 }}>
        {[
          { num: "01", label: "6 步极速出图" },
          { num: "02", label: "原生 4K 不用外挂" },
          { num: "03", label: "最多支持 16 张图" },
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
                padding: "10px 24px",
                borderRadius: 999,
                background: isAct ? C.blue : isDone ? C.greenSoft : "rgba(255,255,255,0.88)",
                border: isAct ? "2px solid #1D4ED8" : isDone ? "1.5px solid rgba(22,163,74,0.35)" : "1.5px solid rgba(15,23,42,0.08)",
                boxShadow: isAct ? "0 12px 28px rgba(37,99,235,0.28)" : "0 6px 18px rgba(15,23,42,0.06)",
                transform: `scale(${isAct ? 1.05 : 0.96})`,
              }}
            >
              <span style={{ fontFamily: NUM, fontSize: 16, fontWeight: 900, color: isAct ? "#BFDBFE" : isDone ? C.green : C.muted }}>
                {isDone ? "✓" : t.num}
              </span>
              <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 900, color: isAct ? "#FFFFFF" : isDone ? C.green : C.sub }}>
                {t.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* 阶段 0（27.10–30.78s）：实时 6 步采样进度灯 + 成图逐帧变清晰！ */}
      {activeTab === 0 && (
        <div
          style={{
            width: 1420,
            height: 640,
            borderRadius: 30,
            background: C.card,
            border: "2px solid rgba(37,99,235,0.28)",
            boxShadow: C.shadowActive,
            padding: "46px 54px",
            display: "grid",
            gridTemplateColumns: "1.1fr 1fr",
            gap: 48,
            alignItems: "center",
            opacity: Math.min(1, s0Spr * 1.45),
            transform: `scale(${0.86 + 0.14 * s0Spr})`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <Chip tone="blue" style={{ alignSelf: "flex-start" }}>出图速度 · 实测亮点</Chip>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontFamily: NUM, fontSize: 156, fontWeight: 900, color: C.blue, lineHeight: 0.9, letterSpacing: -4 }}>
                {litSteps}
              </span>
              <span style={{ fontFamily: FONT, fontSize: 54, fontWeight: 900, color: C.ink }}>步生成图片</span>
            </div>
            {/* 6 格实时点亮采样步数条 */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
              {[1, 2, 3, 4, 5, 6].map((n) => {
                const on = n <= litSteps;
                return (
                  <div
                    key={n}
                    style={{
                      height: 68,
                      borderRadius: 14,
                      background: on ? (n === 6 ? C.green : C.blue) : "#EEF2F7",
                      color: on ? "#FFFFFF" : C.muted,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: NUM,
                      fontSize: 22,
                      fontWeight: 900,
                      boxShadow: on ? "0 8px 20px rgba(37,99,235,0.25)" : "none",
                      transform: `scale(${on ? 1.04 : 0.96})`,
                    }}
                  >
                    <span>{n}</span>
                    <span style={{ fontSize: 12, fontFamily: FONT, fontWeight: 700, opacity: 0.85 }}>{n === 6 && on ? "完成" : "步"}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ fontFamily: FONT, fontSize: 25, fontWeight: 700, color: C.sub }}>
              不用传统模型干等 30–50 步，几秒钟就能跑完一张高清成图
            </div>
          </div>

          <div style={{ position: "relative", height: 480, borderRadius: 22, overflow: "hidden", background: "#0F172A", boxShadow: C.shadow }}>
            <Img
              src={ASSET("verdict_4k_still.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${previewBlur}px)` }}
            />
            <div style={{ position: "absolute", left: 20, top: 20 }}>
              <Chip tone={litSteps >= 6 ? "green" : "dark"}>
                {litSteps >= 6 ? "Step 6/6 · 高清出图完成 ✓" : `正在采样 · Step ${litSteps}/6`}
              </Chip>
            </div>
            <div style={{ position: "absolute", right: 20, bottom: 20, ...s0DonePop }}>
              <Chip tone="green">速度极快 ✓</Chip>
            </div>
          </div>
        </div>
      )}

      {/* 阶段 1（30.78–35.85s）：左边红叉划掉「外挂放大模型」→ 右边爆弹「4K 高质量直出」！ */}
      {activeTab === 1 && (
        <div
          style={{
            width: 1420,
            height: 640,
            display: "grid",
            gridTemplateColumns: "0.95fr 1.15fr",
            gap: 32,
            opacity: Math.min(1, s1Spr * 1.45),
            transform: `scale(${0.88 + 0.12 * s1Spr})`,
          }}
        >
          {/* 左卡：旧做法被双笔红叉干脆划掉！ */}
          <div style={{ position: "relative", borderRadius: 28, background: C.card, padding: "40px 38px", boxShadow: C.shadow, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
            <div>
              <Chip tone="red" style={{ marginBottom: 22 }}>以前的老办法 · 太折腾</Chip>
              <div style={{ fontFamily: FONT, fontSize: 40, fontWeight: 900, color: C.ink, marginBottom: 24 }}>
                还要再挂一堆额外模型
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {["01  先用普通底模出低清图", "02  再外挂放大模型重绘", "03  反复抽卡防人物变形"].map((row, i) => (
                  <div key={i} style={{ padding: "16px 20px", borderRadius: 14, background: "#FEF2F2", border: "1.5px solid rgba(220,38,38,0.22)", fontFamily: FONT, fontSize: 22, fontWeight: 800, color: "#991B1B" }}>
                    {row}
                  </div>
                ))}
              </div>
            </div>

            <RedCrossSlash startFrame={strikeStart} strokeWidth={12} opacity={0.82} />
            <div style={{ position: "absolute", left: "50%", top: "54%", transform: "translate(-50%, -50%)", zIndex: 12 }}>
              <StampSlam text="不用外挂放大!" startFrame={strikeStart + 4} tone="red" rotateDeg={-4} fontSize={36} padding="12px 30px" />
            </div>
          </div>

          {/* 右卡：说到“就能 4K 高质量的出图”瞬间爆弹亮起！ */}
          <div
            style={{
              borderRadius: 28,
              background: C.card,
              border: frame >= show4KStart ? "2.5px solid rgba(37,99,235,0.52)" : "1.5px solid rgba(15,23,42,0.08)",
              boxShadow: frame >= show4KStart ? C.shadowActive : C.shadow,
              padding: "36px 40px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              opacity: frame >= show4KStart ? Math.min(1, fourKSpr * 1.5) : 0.25,
              transform: frame >= show4KStart ? `scale(${1 + (1 - fourKSpr) * 0.28})` : "scale(0.95)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={{ fontFamily: NUM, fontSize: 112, fontWeight: 900, color: C.blue, lineHeight: 0.9, letterSpacing: -3 }}>4K</span>
                <span style={{ fontFamily: FONT, fontSize: 40, fontWeight: 900, color: C.ink }}>高质量直出</span>
              </div>
              <Chip tone="green">原生 3840×2160 ✓</Chip>
            </div>
            <div style={{ height: 340, borderRadius: 18, overflow: "hidden", boxShadow: C.shadow }}>
              <Img src={ASSET("cases/render_photo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 700, color: C.sub }}>
              单底模直接拉满超清分辨率，画面细节锐利自然、一步到位
            </div>
          </div>
        </div>
      )}

      {/* 阶段 2（35.85–38.20s）：16 张高清样本 2×8 网格波浪弹入 + 计数器实时跳到 16/16！ */}
      {activeTab === 2 && (
        <div
          style={{
            width: 1420,
            borderRadius: 28,
            background: "#FFFFFF",
            border: "2.5px solid rgba(37,99,235,0.48)",
            boxShadow: C.shadowActive,
            padding: "30px 36px 34px",
            opacity: Math.min(1, s2Spr * 1.45),
            transform: `scale(${0.86 + 0.14 * s2Spr})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Chip tone="blue">最多同时输入 16 张参考图</Chip>
              <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: C.sub }}>人物、家具、风格、场景一次全融进去</span>
            </div>
            <span style={{ fontFamily: NUM, fontSize: 28, fontWeight: 900, color: C.blue }}>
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
                  <div style={{ position: "absolute", left: 6, top: 6, background: "rgba(15,23,42,0.78)", color: "#FFFFFF", fontFamily: NUM, fontSize: 13, fontWeight: 800, padding: "2px 7px", borderRadius: 6 }}>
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

// 8. 官方案例 3 连发（38.20s – 53.40s，每句口播精准触发对应动作 + 家具抛物线飞移！）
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
          <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 900, color: C.ink }}>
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
                  <div style={{ marginTop: 14, textAlign: "center", fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.ink }}>{it.tag}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {opB > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: opB, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
          <div style={{ width: 540, background: C.card, borderRadius: 24, padding: 22, boxShadow: C.shadow }}>
            <div style={{ marginBottom: 14 }}>
              <Chip tone={roomHighlight ? "blue" : "light"}>
                {roomHighlight ? "1 张毛坯空房间" : "输入：1 张空房 + 9 件家具单品"}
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

          <svg width="96" height="40" viewBox="0 0 96 40">
            <path d={`M4 20 H${4 + 74 * arrowP}`} stroke={C.blue} strokeWidth="6" strokeLinecap="round" fill="none" />
            {arrowP > 0.85 && <path d="M68 8 L86 20 L68 32" stroke={C.blue} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          </svg>

          <div style={{ width: 820, background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadowActive }}>
            <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Chip tone="blue">直出效果：自然拼成真实客厅</Chip>
              <div style={roomDonePop}><Chip tone="green" style={{ padding: "5px 14px", fontSize: 17 }}>✓ 9 件单品全部融合</Chip></div>
            </div>
            <div style={{ position: "relative", width: "100%", height: 460, borderRadius: 16, overflow: "hidden", background: "linear-gradient(135deg, #EFF4FF 0%, #E2E8F0 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.sub, opacity: 1 - roomReveal }}>单品家具正在飞入融合…</div>
              <Img src={ASSET("cases/multi_result.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", clipPath: `inset(0 ${(1 - roomReveal) * 100}% 0 0)` }} />
            </div>
          </div>

          {flyingItems.map((fi, idx) => (
            <ParabolicFlyTile key={idx} startFrame={bStartF + fi.delay} durationFrames={20} fromX={fi.fx} fromY={fi.fy} toX={fi.tx} toY={fi.ty} arcHeight={fi.arc}>
              <div style={{ width: 84, height: 84, borderRadius: 14, overflow: "hidden", border: "2.5px solid #2563EB", background: "#FFFFFF", boxShadow: "0 14px 32px rgba(37,99,235,0.34)" }}>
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
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sliderPct}%`, width: 3, background: "#FFFFFF", boxShadow: "0 0 18px rgba(255,255,255,0.95)" }} />
            <div style={{ position: "absolute", left: 26, top: 24 }}><Chip tone="blue">直出：电影级真实剧照</Chip></div>
            <div style={{ position: "absolute", right: 26, top: 24 }}><Chip tone="light">输入：灰白 3D 素模</Chip></div>
          </div>
        </div>
      )}

      {opD > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: opD, display: "flex", alignItems: "center", justifyContent: "center", gap: 32 }}>
          <div style={{ width: 680, background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadow, transform: `translateX(${interpolate(mapSplit, [0, 1], [240, 0], CL)}px)` }}>
            <div style={{ marginBottom: 12 }}><Chip tone="light">输入：2D 平面游戏地图</Chip></div>
            <div style={{ width: "100%", height: 470, borderRadius: 16, overflow: "hidden" }}>
              <Img src={ASSET("cases/map_2d.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
          <div style={{ width: 780, background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadowActive, opacity: mapSplit, transform: `translateX(${interpolate(mapSplit, [0, 1], [120, 0], CL)}px)` }}>
            <div style={{ marginBottom: 12 }}><Chip tone="green">生成：第一视角 3D 场景画面</Chip></div>
            <div style={{ width: "100%", height: 470, borderRadius: 16, overflow: "hidden" }}>
              <Img src={ASSET("cases/map_3d.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 9. 模型下载避坑（53.40s – 63.50s）：03 液面灌蓝 + 双笔红叉 + 居中红章 + 量化绿卡弹起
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
    <div style={{ width: 1320, display: "flex", flexDirection: "column", gap: 26 }}>
      <LiquidChapterBanner num="03" eyebrow="第三步 · 下载前先看这一条" titleLeft="别下官方" titleRight="60GB 满血版" startFrame={3} compact />

      <div style={{ position: "relative", background: C.card, borderRadius: 24, padding: "28px 36px", boxShadow: C.shadow, opacity: dimTop, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
          <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.ink }}>官方原始仓库 · 满血权重</span>
          <span style={{ fontFamily: NUM, fontSize: 44, fontWeight: 900, color: C.red }}>{Math.round(60 * bar1)} GB</span>
        </div>
        <div style={{ height: 26, borderRadius: 999, background: "#FEE2E2", overflow: "hidden" }}>
          <div style={{ width: `${bar1 * 100}%`, height: "100%", borderRadius: 999, background: C.red }} />
        </div>
        <RedCrossSlash startFrame={slashStartF} strokeWidth={11} opacity={0.78} />
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 10 }}>
          <StampSlam text="千万别直接下!" startFrame={slashStartF + 4} tone="red" rotateDeg={-4} fontSize={32} padding="10px 28px" />
        </div>
      </div>

      <div
        style={{
          background: C.card,
          borderRadius: 24,
          padding: "28px 36px",
          border: showQuant ? "2px solid rgba(22,163,74,0.46)" : "1.5px solid transparent",
          boxShadow: showQuant ? C.shadowActive : C.shadow,
          opacity: showQuant ? Math.min(1, qSpr * 1.4) : 0.22,
          transform: showQuant ? `scale(${0.92 + 0.08 * qSpr})` : "translateY(14px)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 900, color: C.ink }}>ComfyUI 官方打包 · 量化版</span>
            {showQuant && <Chip tone="green">推荐下载 ✓</Chip>}
          </div>
          <span style={{ fontFamily: NUM, fontSize: 38, fontWeight: 900, color: C.green }}>轻量省显存</span>
        </div>
        <div style={{ height: 26, borderRadius: 999, background: "#DCFCE7", overflow: "hidden" }}>
          <div style={{ width: `${bar2 * 38}%`, height: "100%", borderRadius: 999, background: C.green }} />
        </div>
        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 20, fontWeight: 700, color: C.sub }}>
          minimax_h3_image_pruned_w4a8.safetensors
        </div>
      </div>
    </div>
  );
};

// 10. 文本编码器复用清单（63.50s – 69.60s）：4 帧连发 + 红线翻译白卡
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
    <div style={{ position: "relative", width: 1260, display: "flex", flexDirection: "column", gap: 26 }}>
      <div style={headPop}>
        <Chip tone="blue" style={{ marginBottom: 14 }}>老玩家省流技巧</Chip>
        <div style={{ fontFamily: FONT, fontSize: 52, fontWeight: 900, color: C.ink }}>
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
            <div key={i} style={{ height: 100, borderRadius: 18, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", background: isFocus ? C.greenSoft : "#F8FAFC", border: isFocus ? "2px solid rgba(22,163,74,0.46)" : "1px solid rgba(15,23,42,0.06)", opacity: Math.min(1, sp * 1.45) * (dimmed ? 0.45 : 1), transform: `scale(${(0.84 + 0.16 * sp) * (isFocus ? 1.015 : 1)})` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <span style={{ width: 148, fontFamily: FONT, fontSize: 25, fontWeight: 900, color: isFocus ? C.green : C.ink }}>{r.role}</span>
                <span style={{ fontFamily: MONO, fontSize: 21, fontWeight: 700, color: C.sub }}>{r.file}</span>
              </div>
              {isFocus && <div style={badgePop}><Chip tone="green">已有 · 直接复用 ✓</Chip></div>}
            </div>
          );
        })}
      </div>

      <div style={{ alignSelf: "flex-end" }}>
        <TranslateStrikeCard
          eyebrow="不用背这串长英文"
          jargon="qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors"
          plain="以前装过 H3 电脑里就有它，省几十 G 不用重下"
          startFrame={F(66.55 - 63.5)}
          strikeDelay={5}
        />
      </div>
    </div>
  );
};

// 11. ComfyUI 工作流实操（69.60s – 92.60s，wf_upload 严格从 88.10s 切入，零错帧！）
const SceneWorkflow: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 69.60 + frame / FPS;
  const isUpload = s >= 88.10;

  const introChip = useSnapPop(6, { fromScale: 0.72, fromY: 10, endFrame: F(73.2 - 69.6) });
  const p1 = useSnapPop(F(78.4 - 69.6), { fromScale: 0.72, fromY: 14, endFrame: F(85.6 - 69.6) });
  const p2 = useSnapPop(F(81.6 - 69.6), { fromScale: 0.72, fromY: 14, endFrame: F(85.6 - 69.6) });
  const p3 = useSnapPop(F(83.3 - 69.6), { fromScale: 0.72, fromY: 14, endFrame: F(85.6 - 69.6) });

  return (
    <ScreenCard>
      {!isUpload ? (
        <Clip name="wf_nodes_lora" dur={18.0} />
      ) : (
        <Sequence from={F(88.10 - 69.60)} durationInFrames={F(5.5)} layout="none">
          <Clip name="wf_upload" dur={4.4} />
        </Sequence>
      )}

      <div style={{ position: "absolute", left: 26, top: 24, zIndex: 25, ...introChip }}>
        <Chip tone="blue">回到工作流 · 操作超简单，只要 3 步</Chip>
      </div>

      {/* 实测 OCR 坐标 1：unet_name（73.8s–76.2s） */}
      <Focus x={17.4} y={29.9} w={58.8} h={4.8} from={73.8 - 69.6} to={76.2 - 69.6} mode="sweep" color="blue" label="底模选 H3 Image" labelPos="top" />
      {/* 实测 OCR 坐标 2：lora_name（76.9s–85.5s） */}
      <Focus x={18.8} y={77.8} w={59.2} h={5.2} from={76.9 - 69.6} to={85.5 - 69.6} mode="sweep" color="green" label="照片修复专用 LoRA" labelPos="top" />

      {/* 空白提示词区逐句高弹亮勾 3 张 LoRA 作用功能卡 */}
      {s >= 78.3 && s <= 85.7 && (
        <div style={{ position: "absolute", left: "21%", top: "23%", width: "54%", display: "flex", flexDirection: "column", gap: 16, zIndex: 22, pointerEvents: "none" }}>
          {[
            { num: "01", text: "去掉压缩带来的噪点方块", anim: p1 },
            { num: "02", text: "把糊掉的五官和纹理细节补回来", anim: p2 },
            { num: "03", text: "尽量保持原本长相不走样", anim: p3 },
          ].map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(15,23,42,0.90)", border: "1.5px solid rgba(59,130,246,0.52)", borderRadius: 16, padding: "14px 22px", boxShadow: "0 12px 30px rgba(0,0,0,0.34)", ...it.anim }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ background: C.blue, color: "#FFFFFF", fontFamily: NUM, fontSize: 18, fontWeight: 900, padding: "4px 10px", borderRadius: 8 }}>{it.num}</span>
                <span style={{ fontFamily: FONT, fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>{it.text}</span>
              </div>
              <span style={{ color: "#4ADE80", fontWeight: 900, fontSize: 22 }}>✓</span>
            </div>
          ))}
        </div>
      )}

      {/* 实测 OCR 坐标 3：空提示词大框（85.7s–87.9s） */}
      <Focus x={17.2} y={11.5} w={62.5} h={58.5} from={85.7 - 69.6} to={87.9 - 69.6} mode="ring" color="amber" dim={0.34} label="提示词保持空白，不用写" labelPos="bottom" />
      {/* 实测 OCR 坐标 4：加载图像节点（88.15s–90.0s，严格与 wf_upload 同步） */}
      <Focus x={33.8} y={13.0} w={26.6} h={66.0} from={88.15 - 69.6} to={90.0 - 69.6} mode="ring" color="blue" dim={0.34} label="第一步：上传需要修复的照片" labelPos="right" />
      {/* 实测 OCR 坐标 5：顶部运行按钮（90.15s–91.65s，随后 91.7s–92.5s 完整展示运行出图！） */}
      <Focus x={80.6} y={6.0} w={6.8} h={5.0} from={90.15 - 69.6} to={91.65 - 69.6} mode="click" color="blue" dim={0.34} label="第二步：直接点运行" labelPos="bottom" />
    </ScreenCard>
  );
};

// 12. 全屏 707% 细节滑块实测（92.60s – 108.00s，严格截止 113.10s 零网页串入）
const SceneSliderFull: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 92.60 + frame / FPS;
  const pop = useSnapPop(6, { fromScale: 0.72, fromY: 10 });
  const isEye = s >= 100.2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Clip name="slider_full_15s" dur={15.5} />
      <div style={{ position: "absolute", right: 56, top: 84, ...pop }}>
        <Chip tone={isEye ? "green" : "dark"}>
          {isEye ? "放大细节实测 · 眼睛与头发丝" : "拖动对比滑块 · 查看修复效果"}
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

// 13. 实测结论卡（108.00s – 113.20s）：05 液面灌蓝 + 3 绿勾 4 帧连打 + 绿章砸落
const SceneVerdict: React.FC = () => {
  const leftPop = useSnapPop(4, { fromScale: 0.86, fromY: 16 });
  const c1 = useSnapPop(16, { fromScale: 0.68, fromY: 12 });
  const c2 = useSnapPop(20, { fromScale: 0.68, fromY: 12 });
  const c3 = useSnapPop(24, { fromScale: 0.68, fromY: 12 });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 48, width: 1472 }}>
      <div style={{ position: "relative", width: 820, height: 461, borderRadius: 24, overflow: "hidden", boxShadow: C.shadowActive, border: "2px solid rgba(255,255,255,0.9)", flexShrink: 0, ...leftPop }}>
        <Img src={ASSET("verdict_4k_still.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", right: 24, bottom: 24 }}>
          <StampSlam text="实测过关 ✓" startFrame={32} tone="green" rotateDeg={-3} fontSize={32} padding="10px 26px" />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <LiquidChapterBanner num="05" eyebrow="实测结论" titleLeft="还是" titleRight="非常可以" startFrame={5} compact />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 4 }}>
          {[
            { txt: "眼睛、头发丝纹理清晰自然", anim: c1 },
            { txt: "噪点锯齿清理干净不发糊", anim: c2 },
            { txt: "人脸长相保持稳定不走样", anim: c3 },
          ].map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, ...it.anim }}>
              <span style={{ width: 32, height: 32, borderRadius: "50%", background: C.greenSoft, color: C.green, display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 18 }}>✓</span>
              <span style={{ fontFamily: FONT, fontSize: 25, fontWeight: 700, color: C.sub }}>{it.txt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 14. 云端 6 步实操（113.20s – 140.20s，首帧即干净白网页 + 6 点实时进度条 + 8 处实测 OCR 精准偏移）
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
    "选显卡并创建应用",
    "点击进入应用",
    "左侧找 H3Image 照片修复",
    "全部就绪 · 直接上传修复 ✓",
  ][stepIdx];

  const b1 = useSnapPop(F(138.0 - 113.2), { fromScale: 0.68, fromY: 10 });
  const b2 = useSnapPop(F(138.2 - 113.2), { fromScale: 0.68, fromY: 10 });
  const b3 = useSnapPop(F(138.4 - 113.2), { fromScale: 0.68, fromY: 10 });

  return (
    <ScreenCard>
      {/* cloud_real_27s 已精确从 113.55s 起切：第 0 帧即为干净白底资源库网页，零眼图闪过！ */}
      <Clip name="cloud_real_27s" dur={26.6} />

      {/* 右上角实时 6 点步骤进度条胶囊 */}
      <div style={{ position: "absolute", right: 24, top: 20, zIndex: 26 }}>
        <Chip tone={stepIdx === 7 ? "green" : "dark"}>
          <span style={{ display: "inline-flex", gap: 5, alignItems: "center", marginRight: 4 }}>
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <span
                key={d}
                style={{
                  width: d === stepIdx ? 16 : 7,
                  height: 7,
                  borderRadius: 99,
                  background: d < stepIdx ? "#4ADE80" : d === stepIdx ? "#60A5FA" : "rgba(255,255,255,0.28)",
                }}
              />
            ))}
          </span>
          <span>{stepIdx === 7 ? stepText : `步骤 ${stepIdx}/6 · ${stepText}`}</span>
        </Chip>
      </div>

      {/* 全 8 处实测 OCR 精准坐标（已同步对齐 113.55s 新起点，-0.35s 偏移校准） */}
      <Focus x={64.4} y={20.4} w={8.8} h={4.8} from={114.6 - 113.2} to={116.4 - 113.2} mode="click" color="blue" dim={0.14} label="点这里：云端入口" labelPos="bottom" />
      <Focus x={72.4} y={27.2} w={7.8} h={4.4} from={116.5 - 113.2} to={118.6 - 113.2} mode="click" color="blue" dim={0.14} label="点击云端启动" labelPos="bottom" />
      <Focus x={69.2} y={49.0} w={22.4} h={4.6} from={120.0 - 113.2} to={123.2 - 113.2} mode="click" color="blue" dim={0.34} label="点击启动镜像" labelPos="top" />
      <Focus x={18.2} y={41.5} w={70.5} h={14.5} from={123.6 - 113.2} to={125.0 - 113.2} mode="ring" color="amber" dim={0.34} label="任选一张可用显卡" labelPos="top" />
      <Focus x={73.8} y={85.5} w={7.6} h={4.8} from={125.1 - 113.2} to={126.7 - 113.2} mode="click" color="blue" dim={0.34} label="点击创建应用" labelPos="top" />
      <Focus x={62.4} y={28.8} w={7.6} h={5.0} from={127.3 - 113.2} to={129.3 - 113.2} mode="click" color="green" dim={0.34} label="点击进入应用" labelPos="bottom" />
      <Focus x={0.1} y={35.0} w={3.8} h={7.5} from={130.8 - 113.2} to={132.9 - 113.2} mode="click" color="blue" dim={0.34} label="打开左侧工作流" labelPos="right" />
      <Focus x={3.5} y={60.4} w={16.5} h={4.4} from={133.9 - 113.2} to={136.2 - 113.2} mode="sweep" color="green" dim={0.34} label="点开 H3Image 照片修复" labelPos="right" />

      {/* 结尾砸绿章 + 3 颗绿勾总结徽章收口 */}
      <div style={{ position: "absolute", right: 44, bottom: 88, zIndex: 28 }}>
        <StampSlam text="直接上传就能修 ✓" startFrame={F(136.8 - 113.2)} tone="green" rotateDeg={-2.5} fontSize={34} padding="12px 30px" />
      </div>
      <div style={{ position: "absolute", right: 44, bottom: 26, display: "flex", gap: 10, zIndex: 28 }}>
        <div style={b1}><Chip tone="dark" style={{ fontSize: 16, padding: "6px 14px" }}>✓ 零提示词</Chip></div>
        <div style={b2}><Chip tone="dark" style={{ fontSize: 16, padding: "6px 14px" }}>✓ 原生 4K 直出</Chip></div>
        <div style={b3}><Chip tone="dark" style={{ fontSize: 16, padding: "6px 14px" }}>✓ 云端一键跑</Chip></div>
      </div>
    </ScreenCard>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 总合成
// ══════════════════════════════════════════════════════════════════════════════

export const Ep03FreshV3_140s: React.FC = () => {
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

      {/* L5：顶部动态微岛 + 底部轻量字幕 */}
      <BrandIsland dark={darkBg} activeCh={activeCh} progress={progress} />
      <Captions sec={sec} />
    </AbsoluteFill>
  );
};
