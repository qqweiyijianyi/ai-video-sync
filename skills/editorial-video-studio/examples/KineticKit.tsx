import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// ══════════════════════════════════════════════════════════════════════════════
// KineticKit · 高动感交互与文字排版动效原语库（源自 30fps 逐帧拆解 K01–K20）
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const FONT = '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif';
const NUM = '"Segoe UI", "Microsoft YaHei UI", sans-serif';
const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

// 精确控制理论标定的 3 档物理弹簧（30fps）
export const KINETIC_SPRING = {
  // 胶囊/小卡 4-6 帧快出过冲（fromScale=0.68 时过冲峰值 1.062x）
  snappy: { damping: 14, stiffness: 380, mass: 0.6 },
  // 印章/金句白卡 6-8 帧由大砸小压缩反弹（startScale=1.70 时压扁至 0.94x）
  slam: { damping: 18, stiffness: 400, mass: 0.58 },
  // 图标/绿勾/问号 Q 弹微摆
  bounce: { damping: 12, stiffness: 360, mass: 0.55 },
} as const;

export interface SnapPopOpts {
  fromScale?: number;
  fromY?: number;
  tiltDeg?: number;
  endFrame?: number;
  springType?: keyof typeof KINETIC_SPRING;
}

/**
 * K05 / K06：4–6 帧高弹过冲入场 Hook（保留真实过冲，不把 scale 截死在 1.0）
 */
export const useSnapPop = (startFrame: number, opts: SnapPopOpts = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    fromScale = 0.68,
    fromY = 12,
    tiltDeg = 0,
    endFrame,
    springType = "snappy",
  } = opts;

  if (frame < startFrame) {
    return {
      opacity: 0,
      transform: `translateY(${fromY}px) scale(${fromScale}) rotate(${tiltDeg}deg)`,
    };
  }

  const spr = spring({
    frame: frame - startFrame,
    fps,
    config: KINETIC_SPRING[springType],
  });
  let opacity = Math.min(1, Math.max(0, spr * 1.45));
  if (endFrame !== undefined) {
    opacity *= interpolate(frame, [endFrame - 5, endFrame], [1, 0], CL);
  }
  const scale = fromScale + (1 - fromScale) * spr;
  const y = fromY * (1 - spr);
  const rot = tiltDeg + (1 - Math.min(1, spr)) * (tiltDeg >= 0 ? 2.5 : -2.5);

  return {
    opacity,
    transform: `translateY(${y}px) scale(${scale}) rotate(${rot}deg)`,
  };
};

/**
 * K01：痛点/结论大印章由大砸小压扁反弹（1.72x -> 0.94x -> 1.00x，8 帧收敛）
 */
export const StampSlam: React.FC<{
  text: string;
  startFrame: number;
  endFrame?: number;
  tone?: "orange" | "red" | "green" | "blue";
  rotateDeg?: number;
  fontSize?: number;
  padding?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  startFrame,
  endFrame,
  tone = "orange",
  rotateDeg = -3.2,
  fontSize = 52,
  padding = "18px 44px",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || (endFrame !== undefined && frame > endFrame)) return null;

  const spr = spring({
    frame: frame - startFrame,
    fps,
    config: KINETIC_SPRING.slam,
  });
  // 由大砸小：spr 从 0 -> 1.09 -> 1.00 时，scale 从 1.72 -> 0.935 -> 1.00
  const scale = 1 + (1 - spr) * 0.72;
  let opacity = Math.min(1, Math.max(0, spr * 1.5));
  if (endFrame !== undefined) {
    const out = interpolate(frame, [endFrame - 4, endFrame], [1, 0], CL);
    opacity *= out;
  }

  const colors: Record<string, { bg: string; shadow: string }> = {
    orange: {
      bg: "linear-gradient(135deg, #F97316 0%, #EA580C 100%)",
      shadow: "0 18px 44px rgba(234,88,12,0.42), inset 0 2px 0 rgba(255,255,255,0.32)",
    },
    red: {
      bg: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
      shadow: "0 18px 44px rgba(220,38,38,0.42), inset 0 2px 0 rgba(255,255,255,0.30)",
    },
    green: {
      bg: "linear-gradient(135deg, #22C55E 0%, #16A34A 100%)",
      shadow: "0 18px 44px rgba(22,163,74,0.38), inset 0 2px 0 rgba(255,255,255,0.32)",
    },
    blue: {
      bg: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
      shadow: "0 18px 44px rgba(37,99,235,0.40), inset 0 2px 0 rgba(255,255,255,0.32)",
    },
  };

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding,
        borderRadius: 20,
        background: colors[tone].bg,
        boxShadow: colors[tone].shadow,
        color: "#FFFFFF",
        fontFamily: FONT,
        fontSize,
        fontWeight: 900,
        letterSpacing: 1,
        whiteSpace: "nowrap",
        opacity,
        transform: `rotate(${rotateDeg}deg) scale(${scale})`,
        pointerEvents: "none",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/**
 * K07：4 层接力章节大字揭幕（镂空数字 -> 眉标与横线生长 -> 从底向上液面灌蓝 + 双色标题遮罩上滑 -> 副标）
 */
export const LiquidChapterBanner: React.FC<{
  num: string;
  eyebrow: string;
  titleLeft: string;
  titleRight: string;
  subtitle?: string;
  startFrame?: number;
  compact?: boolean;
  style?: React.CSSProperties;
}> = ({
  num,
  eyebrow,
  titleLeft,
  titleRight,
  subtitle,
  startFrame = 0,
  compact = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const lf = frame - startFrame;
  if (lf < 0) return null;

  // 层 1：镂空数字 0-5 帧淡入微扩
  const outlineOp = interpolate(lf, [0, 5], [0, 1], CL);
  const outlineSc = interpolate(lf, [0, 6], [0.93, 1], { ...CL, easing: EASE_OUT });

  // 层 2：眉标 + 底横线 4-8 帧从左向右生长
  const eyeOp = interpolate(lf, [4, 8], [0, 1], CL);
  const lineW = interpolate(lf, [5, 10], [0, 100], { ...CL, easing: EASE_OUT });

  // 层 3：液面从底向上灌满钴蓝 + 右侧双色标题从底横线遮罩上推（8-14 帧双联动）
  const fillP = interpolate(lf, [8, 14], [0, 1], { ...CL, easing: EASE_OUT });
  const titleY = interpolate(lf, [8, 14], [105, 0], { ...CL, easing: EASE_OUT });
  const titleOp = interpolate(lf, [8, 11], [0, 1], CL);

  // 层 4：副标题最后 13-17 帧轻柔淡入
  const subOp = interpolate(lf, [13, 17], [0, 1], CL);

  const numSize = compact ? 102 : 168;
  const titleSize = compact ? 50 : 76;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 24 : 38,
        ...style,
      }}
    >
      {/* 左侧巨型数字：底层镂空描边 + 顶层 clipPath 液面灌蓝 */}
      <div
        style={{
          position: "relative",
          fontFamily: NUM,
          fontSize: numSize,
          fontWeight: 900,
          lineHeight: 0.92,
          letterSpacing: -4,
          opacity: outlineOp,
          transform: `scale(${outlineSc})`,
          userSelect: "none",
        }}
      >
        <span
          style={{
            color: "transparent",
            WebkitTextStroke: `${compact ? 2.5 : 3.5}px #2563EB`,
          }}
        >
          {num}
        </span>
        <span
          style={{
            position: "absolute",
            inset: 0,
            color: "#2563EB",
            clipPath: `inset(${(1 - fillP) * 100}% 0 0 0)`,
          }}
        >
          {num}
        </span>
      </div>

      {/* 右侧眉标 + 遮罩上滑双色大字 + 生长底线 + 副标题 */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: compact ? 19 : 24,
            fontWeight: 700,
            color: "#64748B",
            letterSpacing: 1,
            marginBottom: compact ? 4 : 6,
            opacity: eyeOp,
          }}
        >
          {eyebrow}
        </div>

        <div style={{ overflow: "hidden", paddingBottom: compact ? 6 : 10 }}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: titleSize,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -0.5,
              opacity: titleOp,
              transform: `translateY(${titleY}%)`,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: "#0F172A" }}>{titleLeft}</span>
            <span style={{ color: "#2563EB" }}>{titleRight}</span>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            height: compact ? 3 : 4,
            background: "transparent",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${lineW}%`,
              height: "100%",
              borderRadius: 99,
              background: "linear-gradient(90deg, #0F172A 0%, #2563EB 100%)",
            }}
          />
        </div>

        {subtitle && (
          <div
            style={{
              marginTop: compact ? 8 : 12,
              fontFamily: FONT,
              fontSize: compact ? 18 : 22,
              fontWeight: 600,
              color: "#64748B",
              opacity: subOp,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * K09：双笔交叉巨型红叉（先画 \ 4 帧，再画 / 4 帧）
 */
export const RedCrossSlash: React.FC<{
  startFrame: number;
  strokeWidth?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({ startFrame, strokeWidth = 10, opacity = 0.88, style }) => {
  const frame = useCurrentFrame();
  const lf = frame - startFrame;
  if (lf < 0) return null;

  const p1 = interpolate(lf, [0, 5], [0, 1], { ...CL, easing: EASE_OUT });
  const p2 = interpolate(lf, [4, 9], [0, 1], { ...CL, easing: EASE_OUT });

  return (
    <svg
      viewBox="0 0 1000 300"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <line
        x1={120}
        y1={36}
        x2={120 + 760 * p1}
        y2={36 + 228 * p1}
        stroke="#DC2626"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {p2 > 0 && (
        <line
          x1={880}
          y1={36}
          x2={880 - 760 * p2}
          y2={36 + 228 * p2}
          stroke="#DC2626"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

/**
 * K12：英文专业词「红线从左到右划掉 → 大白话解释浮卡」
 */
export const TranslateStrikeCard: React.FC<{
  jargon: string;
  plain: string;
  eyebrow?: string;
  startFrame: number;
  strikeDelay?: number;
  style?: React.CSSProperties;
}> = ({
  jargon,
  plain,
  eyebrow = "大白话翻译",
  startFrame,
  strikeDelay = 5,
  style,
}) => {
  const frame = useCurrentFrame();
  const pop = useSnapPop(startFrame, { fromScale: 0.78, fromY: 14 });
  if (frame < startFrame) return null;

  const strikeP = interpolate(frame - startFrame - strikeDelay, [0, 7], [0, 100], {
    ...CL,
    easing: EASE_OUT,
  });

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.96)",
        borderRadius: 16,
        padding: "14px 20px",
        border: "1.5px solid rgba(15,23,42,0.12)",
        boxShadow: "0 16px 38px rgba(15,23,42,0.22)",
        display: "inline-flex",
        flexDirection: "column",
        gap: 6,
        ...pop,
        ...style,
      }}
    >
      <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 800, color: "#64748B", letterSpacing: 0.6 }}>
        {eyebrow}
      </span>
      <div style={{ position: "relative", display: "inline-block", alignSelf: "flex-start" }}>
        <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: "#94A3B8" }}>
          {jargon}
        </span>
        <div
          style={{
            position: "absolute",
            left: -3,
            top: "52%",
            height: 2.5,
            width: `calc(${strikeP}% + 6px)`,
            background: "#EF4444",
            borderRadius: 99,
          }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ color: "#16A34A", fontWeight: 900, fontSize: 18 }}>↓</span>
        <span style={{ fontFamily: FONT, fontSize: 21, fontWeight: 900, color: "#0F172A" }}>
          {plain}
        </span>
      </div>
    </div>
  );
};

/**
 * K06：二次贝塞尔抛物线跨区飞移元素
 */
export const ParabolicFlyTile: React.FC<{
  startFrame: number;
  durationFrames?: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  arcHeight?: number;
  children: React.ReactNode;
}> = ({
  startFrame,
  durationFrames = 18,
  fromX,
  fromY,
  toX,
  toY,
  arcHeight = 90,
  children,
}) => {
  const frame = useCurrentFrame();
  const lf = frame - startFrame;
  if (lf < 0 || lf > durationFrames) return null;

  const t = interpolate(lf, [0, durationFrames], [0, 1], { ...CL, easing: EASE_OUT });
  const x = fromX + (toX - fromX) * t;
  const y = fromY + (toY - fromY) * t - arcHeight * 4 * t * (1 - t);
  const scale = interpolate(t, [0, 0.45, 1], [0.85, 1.15, 0.72], CL);
  const opacity = interpolate(t, [0, 0.12, 0.84, 1], [0, 1, 1, 0], CL);
  const rot = interpolate(t, [0, 0.5, 1], [-8, 4, 10], CL);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`,
        zIndex: 35,
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  );
};

/**
 * K13：真实滑动蓝块双词切换胶囊（如 生图 ⇄ 改图）
 */
export const DualTogglePill: React.FC<{
  leftLabel: string;
  rightLabel: string;
  startFrame: number;
  switchAtFrame: number;
  style?: React.CSSProperties;
}> = ({ leftLabel, rightLabel, startFrame, switchAtFrame, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = useSnapPop(startFrame, { fromScale: 0.78, fromY: 12 });
  if (frame < startFrame) return null;

  const slide =
    frame < switchAtFrame
      ? 0
      : spring({
          frame: frame - switchAtFrame,
          fps,
          config: KINETIC_SPRING.snappy,
        });
  const clamped = Math.min(1.04, Math.max(0, slide));

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: 5,
        borderRadius: 999,
        background: "rgba(255,255,255,0.94)",
        boxShadow: "0 10px 28px rgba(0,0,0,0.28)",
        ...pop,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 5,
          bottom: 5,
          left: 5,
          width: "calc(50% - 5px)",
          borderRadius: 999,
          background: "#2563EB",
          transform: `translateX(${clamped * 100}%)`,
        }}
      />
      {[leftLabel, rightLabel].map((lbl, idx) => {
        const active = idx === 0 ? clamped < 0.5 : clamped >= 0.5;
        return (
          <div
            key={lbl}
            style={{
              position: "relative",
              zIndex: 2,
              width: 112,
              textAlign: "center",
              padding: "8px 0",
              fontFamily: FONT,
              fontSize: 21,
              fontWeight: 900,
              color: active ? "#FFFFFF" : "#334155",
            }}
          >
            {lbl}
          </div>
        );
      })}
    </div>
  );
};

/**
 * K10 / K16：高速滚计整数显示组件
 */
export const CountRoll: React.FC<{
  from?: number;
  to: number;
  startFrame: number;
  durationFrames?: number;
  prefix?: string;
  suffix?: string;
}> = ({ from = 0, to, startFrame, durationFrames = 14, prefix = "", suffix = "" }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    ...CL,
    easing: EASE_OUT,
  });
  const val = Math.round(from + (to - from) * p);
  return (
    <>
      {prefix}
      {val}
      {suffix}
    </>
  );
};
