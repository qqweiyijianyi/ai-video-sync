import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// ══════════════════════════════════════════════════════════════════════════════
// Style 03 · KineticExplainerKit.tsx（冰白高动感小剧场教学风 · 可复用组件引擎）
// 核心公式：空间做减法（单焦点 + 70% 冰白留白）× 时间做加法（1–3 秒物理状态翻转小剧场）
// 严守与 Style 01（冻结）及 Style 02（暗黑一镜到底）100% 物理隔离，零跨包依赖！
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_SMOOTH = Easing.inOut(Easing.cubic);

export const KINETIC_TOKENS = {
  bgCanvas: "#F4F7FB",
  dotGrid: "radial-gradient(rgba(15,23,42,0.06) 1.3px, transparent 1.3px)",
  inkPrimary: "#0F172A",
  inkSecondary: "#334155",
  inkMuted: "#64748B",
  inkFaint: "#94A3B8",
  electricBlue: "#2563EB",
  stampOrange: "#EA580C",
  warningRed: "#EF4444",
  emeraldOk: "#10B981",
  amberGold: "#F59E0B",
  violetTag: "#7C3AED",
  darkClimaxBg: "radial-gradient(circle at 50% 44%, #151926 0%, #090B10 60%, #050608 100%)",
  spotlightScrim: (alpha: number) => `rgba(15, 23, 42, ${alpha})`,
  FONT_SANS: '"Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", sans-serif',
  FONT_MONO: '"Cascadia Code", "JetBrains Mono", Consolas, monospace',
  FONT_IMPACT: '"Arial Black", "Helvetica Neue", sans-serif',
} as const;

export interface TocStepItem {
  id: number;
  label: string;
}

/**
 * 数学边界钳位工具：保证真实 UI 截图缩放推进时 100% 满画幅铺满圆角视口，彻底杜绝底/侧白边露底！
 * 前置条件：scale >= Math.max(viewW / imgW, viewH / imgH)
 */
export function clampCameraOffset(params: {
  viewW: number;
  viewH: number;
  imgW: number;
  imgH: number;
  focusX: number;
  focusY: number;
  scale: number;
  anchorX?: number;
  anchorY?: number;
}): { tx: number; ty: number; minCoverScale: number } {
  const { viewW, viewH, imgW, imgH, focusX, focusY, scale, anchorX = viewW / 2, anchorY = viewH / 2 } = params;
  const minCoverScale = Math.max(viewW / imgW, viewH / imgH);
  const safeScale = Math.max(scale, minCoverScale);
  const tx = Math.min(0, Math.max(viewW - imgW * safeScale, anchorX - focusX * safeScale));
  const ty = Math.min(0, Math.max(viewH - imgH * safeScale, anchorY - focusY * safeScale));
  return { tx, ty, minCoverScale };
}

/**
 * 左侧极淡常驻学习路径目录条（210px 宽，低干扰不抢主舞台）+ 左下极简主讲徽章
 */
export const LeftTocRail: React.FC<{
  brandTag?: string;
  steps: TocStepItem[];
  activeStep: number;
  doneUntil: number;
  speakerAvatarText?: string;
  speakerName?: string;
  speakerSub?: string;
}> = ({
  brandTag = "AI 实操课程",
  steps,
  activeStep,
  doneUntil,
  speakerAvatarText = "熊",
  speakerName = "熊猫怪兽",
  speakerSub = "AI 实操日记",
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      bottom: 0,
      width: 210,
      padding: "52px 20px 42px 26px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      zIndex: 35,
      pointerEvents: "none",
    }}
  >
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div style={{ fontFamily: KINETIC_TOKENS.FONT_MONO, fontSize: 14, fontWeight: 700, color: KINETIC_TOKENS.inkFaint, letterSpacing: 1 }}>
        {brandTag}
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 24, paddingLeft: 6 }}>
        <div style={{ position: "absolute", left: 12, top: 10, bottom: 10, width: 2, background: "#E2E8F0" }} />
        {steps.map((st) => {
          const isActive = st.id === activeStep;
          const isDone = st.id <= doneUntil;
          return (
            <div key={st.id} style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: isActive ? KINETIC_TOKENS.electricBlue : isDone ? KINETIC_TOKENS.emeraldOk : "#CBD5E1",
                  boxShadow: isActive ? "0 0 0 5px rgba(37,99,235,0.18)" : "none",
                  zIndex: 2,
                }}
              />
              <span
                style={{
                  fontFamily: KINETIC_TOKENS.FONT_SANS,
                  fontSize: isActive ? 20 : 17,
                  fontWeight: isActive ? 900 : 600,
                  color: isActive ? KINETIC_TOKENS.inkPrimary : isDone ? KINETIC_TOKENS.inkMuted : KINETIC_TOKENS.inkFaint,
                }}
              >
                {st.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>

    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #1E293B 0%, #0F172A 100%)",
          border: "2.5px solid #FFFFFF",
          boxShadow: "0 8px 22px rgba(15,23,42,0.16)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: KINETIC_TOKENS.FONT_SANS,
          fontSize: 22,
          fontWeight: 900,
          color: "#F8FAFC",
        }}
      >
        {speakerAvatarText}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 15, fontWeight: 800, color: KINETIC_TOKENS.inkSecondary }}>{speakerName}</span>
        <span style={{ fontFamily: KINETIC_TOKENS.FONT_MONO, fontSize: 12, color: KINETIC_TOKENS.inkFaint }}>{speakerSub}</span>
      </div>
    </div>
  </div>
);

/**
 * 极短行动胶囊（强制 3–7 字行动指令，彻底杜绝白底盖大段文字说明卡）
 */
export const ShortPill: React.FC<{
  text: string;
  bg?: string;
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, bg = KINETIC_TOKENS.electricBlue, color = "#FFFFFF", style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "8px 18px",
      borderRadius: 10,
      background: bg,
      color,
      fontFamily: KINETIC_TOKENS.FONT_SANS,
      fontSize: 22,
      fontWeight: 900,
      letterSpacing: 0.5,
      boxShadow: "0 10px 26px rgba(15,23,42,0.18)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {text}
  </div>
);

/**
 * 底部居中高对比短字幕胶囊
 */
export const KineticCaption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 4], [0, 1], CL);
  return (
    <div
      style={{
        position: "absolute",
        left: 210,
        right: 60,
        bottom: 34,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
        opacity: op,
      }}
    >
      <div
        style={{
          padding: "10px 28px",
          borderRadius: 14,
          background: "rgba(15, 23, 42, 0.90)",
          color: "#F8FAFC",
          fontFamily: KINETIC_TOKENS.FONT_SANS,
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 1,
          boxShadow: "0 14px 34px rgba(15,23,42,0.22)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/**
 * E01 + E02：橙红斜盖章砸屏微震 + 磨砂虚化扫清干扰弹出大白话承诺
 */
export const StampSlamHero: React.FC<{
  bgImageSrc?: string;
  bgContent?: React.ReactNode;
  stampText: string;
  promisePrefix?: string;
  promiseHighlight: string;
  promiseSuffix?: string;
  stampFrame?: number;
  wipeFrame?: number;
}> = ({
  bgImageSrc,
  bgContent,
  stampText,
  promisePrefix = "给我",
  promiseHighlight,
  promiseSuffix = "",
  stampFrame = 10,
  wipeFrame = 44,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampSpr = spring({ frame: Math.max(0, frame - stampFrame), fps, config: { damping: 12, stiffness: 320 } });
  const impactAge = frame - (stampFrame + 3);
  const shakeX = impactAge >= 0 && impactAge <= 8 ? Math.sin(impactAge * 3.1) * (8 - impactAge) * 1.4 : 0;
  const shakeY = impactAge >= 0 && impactAge <= 8 ? Math.cos(impactAge * 2.8) * (8 - impactAge) * 1.2 : 0;

  const blurP = interpolate(frame, [wipeFrame, wipeFrame + 14], [0, 1], { ...CL, easing: EASE_SMOOTH });
  const promiseSpr = spring({ frame: Math.max(0, frame - (wipeFrame + 4)), fps, config: { damping: 14, stiffness: 220 } });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 44, bottom: 114, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          width: 1120,
          height: 540,
          borderRadius: 24,
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 24px 68px rgba(15,23,42,0.10)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 36,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          filter: blurP > 0.01 ? `blur(${blurP * 11}px)` : "none",
          opacity: 1 - blurP * 0.45,
        }}
      >
        {bgImageSrc ? (
          <Img src={staticFile(bgImageSrc)} style={{ width: "100%", height: "auto", borderRadius: 12 }} />
        ) : (
          bgContent
        )}
      </div>

      {frame >= stampFrame && blurP < 0.7 && (
        <div
          style={{
            position: "absolute",
            transform: `rotate(-6deg) scale(${interpolate(stampSpr, [0, 1], [2.4, 1.0], CL)})`,
            opacity: (1 - blurP * 1.45) * Math.min(1, stampSpr * 2),
            padding: "22px 46px",
            borderRadius: 18,
            background: "linear-gradient(135deg, #F97316 0%, #EA580C 100%)",
            border: "5px solid #FFF7ED",
            boxShadow: "0 24px 58px rgba(234,88,12,0.45)",
            fontFamily: KINETIC_TOKENS.FONT_SANS,
            fontSize: 66,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 3,
          }}
        >
          {stampText}
        </div>
      )}

      {frame >= wipeFrame + 2 && (
        <div
          style={{
            position: "absolute",
            transform: `scale(${0.82 + promiseSpr * 0.18})`,
            opacity: Math.min(1, promiseSpr * 1.6),
            padding: "36px 76px",
            borderRadius: 26,
            background: "rgba(255,255,255,0.96)",
            border: "2px solid #E2E8F0",
            boxShadow: "0 28px 80px rgba(15,23,42,0.14)",
            display: "flex",
            alignItems: "baseline",
            gap: 14,
          }}
        >
          {promisePrefix && (
            <span style={{ fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 64, fontWeight: 900, color: KINETIC_TOKENS.inkPrimary }}>
              {promisePrefix}
            </span>
          )}
          <span style={{ fontFamily: KINETIC_TOKENS.FONT_IMPACT, fontSize: 82, fontWeight: 900, color: KINETIC_TOKENS.electricBlue }}>
            {promiseHighlight}
          </span>
          {promiseSuffix && (
            <span style={{ fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 64, fontWeight: 900, color: KINETIC_TOKENS.inkPrimary }}>
              {promiseSuffix}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * E05：空心线稿数字 -> 指定帧瞬间注满电光蓝实心体冲击页
 */
export const HollowToSolidChapter: React.FC<{
  num: string;
  sub: string;
  title: string;
  desc: string;
  fillFrame?: number;
  accent?: string;
}> = ({ num, sub, title, desc, fillFrame = 12, accent = KINETIC_TOKENS.electricBlue }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isFilled = frame >= fillFrame;
  const fillPunch = spring({ frame: Math.max(0, frame - fillFrame), fps, config: { damping: 12, stiffness: 320 } });
  const textIn = spring({ frame: Math.max(0, frame - fillFrame), fps, config: { damping: 18, stiffness: 240 } });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
        <div
          style={{
            fontFamily: KINETIC_TOKENS.FONT_IMPACT,
            fontSize: 186,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: -6,
            color: isFilled ? accent : "transparent",
            WebkitTextStroke: isFilled ? "0px transparent" : `4px ${accent}`,
            transform: `scale(${isFilled ? 1 + (1 - fillPunch) * 0.16 : interpolate(frame, [0, fillFrame], [0.88, 1.0], CL)})`,
          }}
        >
          {num}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            opacity: isFilled ? Math.min(1, textIn * 1.5) : 0,
            transform: `translateX(${(1 - textIn) * 28}px)`,
          }}
        >
          <div style={{ fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 24, fontWeight: 700, color: KINETIC_TOKENS.inkMuted, letterSpacing: 2 }}>
            {sub}
          </div>
          <div
            style={{
              fontFamily: KINETIC_TOKENS.FONT_SANS,
              fontSize: 74,
              fontWeight: 900,
              color: KINETIC_TOKENS.inkPrimary,
              paddingBottom: 14,
              borderBottom: `5px solid ${accent}`,
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>
          <div style={{ fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 26, fontWeight: 600, color: KINETIC_TOKENS.inkMuted, marginTop: 4 }}>
            {desc}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * E07 交互原语：光标平滑滑向按钮真实按压回弹 + 水波扩散反馈（Style 03 独立零依赖版）
 */
export const CursorClickButton: React.FC<{
  label?: string;
  activeLabel?: string;
  glideStartFrame?: number;
  clickFrame?: number;
  accent?: string;
}> = ({
  label = "点击生成",
  activeLabel = "正在生成...",
  glideStartFrame = 0,
  clickFrame = 14,
  accent = KINETIC_TOKENS.amberGold,
}) => {
  const frame = useCurrentFrame();
  const glideP = interpolate(frame, [glideStartFrame, clickFrame - 2], [0, 1], { ...CL, easing: EASE_CINE });
  const pressScale = interpolate(frame, [clickFrame - 1, clickFrame + 2, clickFrame + 7], [1, 0.92, 1], CL);
  const clicked = frame >= clickFrame;
  const rippleP = interpolate(frame, [clickFrame, clickFrame + 16], [0, 1], { ...CL, easing: EASE_CINE });
  const curX = interpolate(glideP, [0, 1], [110, 12], CL);
  const curY = interpolate(glideP, [0, 1], [86, 16], CL);
  const curOp = interpolate(frame, [glideStartFrame, glideStartFrame + 4], [0, 1], CL);

  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      {rippleP > 0 && rippleP < 1 && (
        <div
          style={{
            position: "absolute",
            inset: -4 - rippleP * 26,
            borderRadius: 20 + rippleP * 12,
            border: `2.5px solid ${accent}`,
            opacity: 1 - rippleP,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          padding: "16px 42px",
          borderRadius: 16,
          background: clicked
            ? `linear-gradient(135deg, ${accent} 0%, #D97706 100%)`
            : "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
          boxShadow: clicked ? `0 0 36px ${accent}66` : "0 14px 34px rgba(37,99,235,0.45)",
          fontFamily: KINETIC_TOKENS.FONT_SANS,
          fontSize: 30,
          fontWeight: 900,
          color: clicked ? "#090A0D" : "#FFFFFF",
          letterSpacing: 2,
          transform: `scale(${pressScale})`,
        }}
      >
        {clicked ? activeLabel : label}
      </div>

      <svg
        width={42}
        height={42}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: "56%",
          top: "52%",
          transform: `translate(${curX}px, ${curY}px) scale(${pressScale})`,
          opacity: curOp,
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.65))",
          pointerEvents: "none",
        }}
      >
        <path d="M4 2 L20 12 L13 14 L10 21 Z" fill="#FFFFFF" stroke="#0B0B0E" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/**
 * E07 进度条原语：点击后 0% -> 100% 极速实景生成进度条（100% 自动转翠绿完成态）
 */
export const LiveProgressCard: React.FC<{
  startFrame: number;
  doneFrame: number;
  runningLabel?: string;
  doneLabel?: string;
  width?: number;
}> = ({ startFrame, doneFrame, runningLabel = "生成语音中...", doneLabel = "合成完成 ✓", width = 310 }) => {
  const frame = useCurrentFrame();
  const pct = Math.round(interpolate(frame, [startFrame, doneFrame], [0, 100], { ...CL, easing: EASE_CINE }));
  const isDone = pct >= 100;

  return (
    <div
      style={{
        width,
        padding: "18px 22px",
        borderRadius: 16,
        background: isDone ? KINETIC_TOKENS.emeraldOk : KINETIC_TOKENS.inkPrimary,
        color: "#FFFFFF",
        boxShadow: isDone ? "0 16px 40px rgba(16,185,129,0.45)" : "0 14px 36px rgba(0,0,0,0.40)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 22, fontWeight: 900 }}>
        <span>{isDone ? doneLabel : runningLabel}</span>
        <span style={{ fontFamily: KINETIC_TOKENS.FONT_MONO }}>{pct}%</span>
      </div>
      <div style={{ width: "100%", height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: isDone ? "#FFFFFF" : "#FBBF24", borderRadius: 4 }} />
      </div>
    </div>
  );
};

/**
 * E08：黑白剧烈明暗反转 -> 全画幅深炭黑原声成品试听舞台（带金黄动态声波 + 逐句高亮）
 */
export const DarkContrastVoiceStage: React.FC<{
  headerTitle: string;
  tagBadge: string;
  line1: string;
  line2: string;
  playStartFrame?: number;
  switchLineFrame?: number;
  playEndFrame?: number;
  totalFrames?: number;
}> = ({
  headerTitle,
  tagBadge,
  line1,
  line2,
  playStartFrame = 14,
  switchLineFrame = 42,
  playEndFrame = 82,
  totalFrames = 123,
}) => {
  const frame = useCurrentFrame();
  const inOp = interpolate(frame, [0, 8], [0, 1], CL);
  const outOp = interpolate(frame, [totalFrames - 9, totalFrames], [1, 0], CL);

  const isPlaying = frame >= playStartFrame && frame <= playEndFrame;
  const activeWave = interpolate(frame, [playStartFrame, playStartFrame + 6, playEndFrame - 8, playEndFrame], [0, 1, 1, 0], CL);
  const line1Bright = interpolate(frame, [playStartFrame - 2, playStartFrame + 4, switchLineFrame, switchLineFrame + 6], [0.35, 1, 1, 0.28], CL);
  const line2Bright = interpolate(frame, [switchLineFrame - 2, switchLineFrame + 6, playEndFrame + 2, playEndFrame + 10], [0.22, 1, 1, 0.94], CL);
  const line1Bg = interpolate(frame, [playStartFrame, playStartFrame + 6, switchLineFrame, switchLineFrame + 6], [0, 1, 1, 0], CL);
  const line2Bg = interpolate(frame, [switchLineFrame, switchLineFrame + 6], [0, 1], CL);
  const bars = 36;

  return (
    <AbsoluteFill
      style={{
        background: KINETIC_TOKENS.darkClimaxBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: inOp * outOp,
        zIndex: 55,
      }}
    >
      <div
        style={{
          width: 1220,
          padding: "56px 68px 48px",
          borderRadius: 34,
          background: "linear-gradient(165deg, #121620 0%, #0A0C12 100%)",
          border: "1.5px solid rgba(251,191,36,0.40)",
          boxShadow: "0 44px 110px rgba(0,0,0,0.92), 0 0 66px rgba(251,191,36,0.14)",
          display: "flex",
          flexDirection: "column",
          gap: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#FBBF24", boxShadow: "0 0 14px #FBBF24" }} />
            <span style={{ fontFamily: KINETIC_TOKENS.FONT_SANS, fontSize: 26, fontWeight: 800, color: "#FEF3C7" }}>{headerTitle}</span>
          </div>
          <ShortPill
            text={tagBadge}
            bg="rgba(251,191,36,0.18)"
            color="#FBBF24"
            style={{ fontFamily: KINETIC_TOKENS.FONT_MONO, boxShadow: "none", border: "1px solid rgba(251,191,36,0.45)" }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              padding: "14px 26px",
              borderRadius: 16,
              background: `rgba(251,191,36,${0.12 * line1Bg})`,
              border: `1px solid rgba(251,191,36,${0.35 * line1Bg})`,
              fontFamily: KINETIC_TOKENS.FONT_SANS,
              fontSize: 54,
              fontWeight: 900,
              color: `rgba(255,251,235,${line1Bright})`,
            }}
          >
            {line1}
          </div>
          <div
            style={{
              padding: "14px 26px",
              borderRadius: 16,
              background: `rgba(251,191,36,${0.16 * line2Bg})`,
              border: `1px solid rgba(251,191,36,${0.48 * line2Bg})`,
              fontFamily: KINETIC_TOKENS.FONT_SANS,
              fontSize: 64,
              fontWeight: 900,
              color: `rgba(254,243,199,${line2Bright})`,
            }}
          >
            {line2}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, height: 60 }}>
          {Array.from({ length: bars }).map((_, idx) => {
            const centerEnv = Math.sin((idx / (bars - 1)) * Math.PI);
            const h = isPlaying
              ? 10 + (18 + 34 * Math.abs(Math.sin(frame * 0.44 + idx * 0.56)) * centerEnv) * activeWave
              : 8;
            return (
              <div
                key={idx}
                style={{
                  width: 8,
                  height: h,
                  borderRadius: 4,
                  background: isPlaying ? "linear-gradient(180deg, #FDE68A 0%, #F59E0B 100%)" : "rgba(251,191,36,0.22)",
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * E09：空心星 -> 炸成 12 道橙红烟花放射线收藏尾屏
 */
export const StarFireworkOutro: React.FC<{
  idleText?: string;
  burstText?: string;
  burstFrame?: number;
}> = ({ idleText = "点个收藏", burstText = "已收藏 · 随时照着调 ✓", burstFrame = 22 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isBurst = frame >= burstFrame;
  const burstSpr = spring({ frame: Math.max(0, frame - burstFrame), fps, config: { damping: 10, stiffness: 280 } });
  const rayP = interpolate(frame, [burstFrame, burstFrame + 24], [0, 1], { ...CL, easing: EASE_CINE });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
      <div style={{ position: "relative", width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {isBurst && (
          <svg width={260} height={260} style={{ position: "absolute", pointerEvents: "none" }}>
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2;
              const r1 = 64 + rayP * 28;
              const r2 = 84 + rayP * 40;
              return (
                <line
                  key={i}
                  x1={130 + Math.cos(ang) * r1}
                  y1={130 + Math.sin(ang) * r1}
                  x2={130 + Math.cos(ang) * r2}
                  y2={130 + Math.sin(ang) * r2}
                  stroke={i % 2 === 0 ? "#F97316" : "#FBBF24"}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={1 - rayP * 0.85}
                />
              );
            })}
          </svg>
        )}

        <svg
          width={140}
          height={140}
          viewBox="0 0 24 24"
          style={{
            transform: `scale(${isBurst ? 0.85 + burstSpr * 0.30 : 1.0})`,
            filter: isBurst ? "drop-shadow(0 14px 32px rgba(249,115,22,0.42))" : "none",
          }}
        >
          <path
            d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
            fill={isBurst ? "#F97316" : "none"}
            stroke={isBurst ? KINETIC_TOKENS.stampOrange : KINETIC_TOKENS.inkFaint}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div
        style={{
          fontFamily: KINETIC_TOKENS.FONT_SANS,
          fontSize: 52,
          fontWeight: 900,
          color: isBurst ? KINETIC_TOKENS.stampOrange : "#475569",
          letterSpacing: 3,
        }}
      >
        {isBurst ? burstText : idleText}
      </div>
    </div>
  );
};
