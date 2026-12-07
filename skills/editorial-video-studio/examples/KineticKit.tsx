import React from "react";
import { Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// ══════════════════════════════════════════════════════════════════════════════
// KineticKit · 高动感交互与文字排版动效原语库（源自 30fps 逐帧拆解 K01–K21）
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const FONT = '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif';
const NUM = '"Segoe UI", "Microsoft YaHei UI", sans-serif';
const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

/**
 * 手机 + 电脑双端可读性字号与安全区硬红线（1920×1080 横屏标准，全局默认执行）
 * - 手机竖屏刷到横屏视频时会缩小约 4.5–5×，16–20px 小字会缩成 4px 彻底不可见
 * - 任何需要观众看懂的中文信息严禁低于 MIN_READABLE_ZH (30px)
 * - 底部 SAFE_BOTTOM_PX (160px) 内除主字幕外禁放任何角标/胶囊
 */
export const MOBILE_TYPE = {
  HERO_TITLE: 76,        // 主视觉冲击大标题（56–88px）
  SUBTITLE: 44,          // 底部口播主字幕（特粗，对标手机一秒扫清）
  SUBTITLE_BOTTOM: 36,   // 主字幕距底像素（留足 ScreenCard 下沿呼吸距且避开底边）
  ANCHOR_TITLE: 38,      // 全屏状态大标牌主字（36–44px）
  CARD_BODY: 34,         // 让位分屏 / 要点卡正文（32–38px）
  FOCUS_TAG: 32,         // OCR 高亮框悬浮标注字（30–34px）
  MIN_READABLE_ZH: 30,   // 可读中文硬下限（彻底淘汰 16–20px 小胶囊）
  SAFE_BOTTOM_PX: 160,   // 底部播放器/抖音文案禁区高度
  MIN_SCREENSHOT_W: 640, // 带文字软件截图最小展示宽度（严禁缩成 <600px 小卡）
} as const;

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
  size?: "mobile" | "compact";
  style?: React.CSSProperties;
}> = ({
  jargon,
  plain,
  eyebrow = "大白话翻译",
  startFrame,
  strikeDelay = 5,
  size = "mobile",
  style,
}) => {
  const frame = useCurrentFrame();
  const pop = useSnapPop(startFrame, { fromScale: 0.78, fromY: 14 });
  if (frame < startFrame) return null;

  const strikeP = interpolate(frame - startFrame - strikeDelay, [0, 7], [0, 100], {
    ...CL,
    easing: EASE_OUT,
  });
  const isMobile = size === "mobile";

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.97)",
        borderRadius: isMobile ? 20 : 16,
        padding: isMobile ? "18px 26px" : "14px 20px",
        border: "1.5px solid rgba(15,23,42,0.12)",
        boxShadow: "0 16px 38px rgba(15,23,42,0.22)",
        display: "inline-flex",
        flexDirection: "column",
        gap: isMobile ? 8 : 6,
        ...pop,
        ...style,
      }}
    >
      <span style={{ fontFamily: FONT, fontSize: isMobile ? 18 : 13, fontWeight: 800, color: "#64748B", letterSpacing: 0.6 }}>
        {eyebrow}
      </span>
      <div style={{ position: "relative", display: "inline-block", alignSelf: "flex-start" }}>
        <span style={{ fontFamily: MONO, fontSize: isMobile ? 20 : 16, fontWeight: 700, color: "#94A3B8" }}>
          {jargon}
        </span>
        <div
          style={{
            position: "absolute",
            left: -3,
            top: "52%",
            height: isMobile ? 3 : 2.5,
            width: `calc(${strikeP}% + 6px)`,
            background: "#EF4444",
            borderRadius: 99,
          }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color: "#16A34A", fontWeight: 900, fontSize: isMobile ? 26 : 18 }}>↓</span>
        <span style={{ fontFamily: FONT, fontSize: isMobile ? 30 : 21, fontWeight: 900, color: "#0F172A" }}>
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
  size?: "mobile" | "compact";
  style?: React.CSSProperties;
}> = ({ leftLabel, rightLabel, startFrame, switchAtFrame, size = "mobile", style }) => {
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
  const isMobile = size === "mobile";

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignSelf: "flex-start",
        width: "fit-content",
        alignItems: "center",
        padding: isMobile ? 7 : 5,
        borderRadius: 999,
        background: "rgba(255,255,255,0.96)",
        boxShadow: "0 12px 32px rgba(0,0,0,0.32)",
        ...pop,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: isMobile ? 7 : 5,
          bottom: isMobile ? 7 : 5,
          left: isMobile ? 7 : 5,
          width: isMobile ? 176 : 112,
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
              flex: "0 0 auto",
              width: isMobile ? 176 : 112,
              textAlign: "center",
              padding: isMobile ? "12px 0" : "8px 0",
              fontFamily: FONT,
              fontSize: isMobile ? 32 : 21,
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
 * K21：录屏框选让位分屏（Split-Stage Zoom-Aside，全局默认标配）
 * - 阶段 1（splitStartFrame 前）：16:9 录屏全幅居中（1472×828），先清晰框选目标参数/按钮
 * - 阶段 2（splitStartFrame ~ splitEndFrame）：整块录屏带框选丝滑缩小靠边（默认左移缩至 58% = 854×480），
 *   另一侧纯净冰白舞台按口播逐条弹出 34–38px 超大号粗体说明卡，零遮挡软件画面、手机电脑一秒看清
 * - 阶段 3（splitEndFrame 后）：说明卡利落退场，录屏丝滑回弹复原 100% 全幅，无缝衔接下一步实操
 */
export interface SplitAsideItem {
  num: string;
  title: string;
  detail?: string;
  startFrame: number;
  accent?: "blue" | "green" | "orange";
}

export const SplitStageZoomAside: React.FC<{
  splitStartFrame: number;
  splitEndFrame: number;
  stageWidth?: number;
  stageHeight?: number;
  shrinkScale?: number;
  screenSide?: "left" | "right";
  eyebrow?: string;
  heading?: string;
  items: SplitAsideItem[];
  children: React.ReactNode;
}> = ({
  splitStartFrame,
  splitEndFrame,
  stageWidth = 1472,
  stageHeight = 828,
  shrinkScale = 0.58,
  screenSide = "left",
  eyebrow,
  heading,
  items,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpr =
    frame < splitStartFrame
      ? 0
      : spring({ frame: frame - splitStartFrame, fps, config: { damping: 20, stiffness: 220, mass: 0.85 } });
  const exitSpr =
    frame < splitEndFrame
      ? 0
      : spring({ frame: frame - splitEndFrame, fps, config: { damping: 20, stiffness: 220, mass: 0.85 } });

  const splitP = Math.max(0, Math.min(1, enterSpr - exitSpr));
  const curScale = 1 - (1 - shrinkScale) * splitP;
  const shrunkW = stageWidth * shrinkScale;
  const maxShiftX = (stageWidth - shrunkW) / 2;
  const shiftX = (screenSide === "left" ? -maxShiftX : maxShiftX) * splitP;

  const panelW = Math.round(stageWidth - shrunkW - 36);
  const panelFadeOut =
    frame >= splitEndFrame - 4 ? interpolate(frame, [splitEndFrame - 4, splitEndFrame + 3], [1, 0], CL) : 1;
  const panelOp = interpolate(splitP, [0.15, 0.75], [0, 1], CL) * panelFadeOut;

  const accentMap = {
    blue: { bg: "#2563EB", soft: "#EFF4FF", border: "rgba(37,99,235,0.28)" },
    green: { bg: "#16A34A", soft: "#ECFDF3", border: "rgba(22,163,74,0.32)" },
    orange: { bg: "#EA580C", soft: "#FFF7ED", border: "rgba(234,88,12,0.32)" },
  } as const;

  return (
    <div style={{ position: "relative", width: stageWidth, height: stageHeight }}>
      {/* 16:9 录屏本体（带内部 Focus 框选同步缩放让位与回弹） */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${shiftX}px) scale(${curScale})`,
          transformOrigin: "center center",
          zIndex: 5,
        }}
      >
        {children}
      </div>

      {/* 让位后露出的纯净冰白区大字逐条解说栏 */}
      {panelOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            ...(screenSide === "left" ? { right: 0 } : { left: 0 }),
            width: panelW,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 20,
            opacity: panelOp,
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          {(eyebrow || heading) && (
            <div style={{ marginBottom: 4 }}>
              {eyebrow && (
                <div
                  style={{
                    fontFamily: FONT,
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#2563EB",
                    letterSpacing: 1,
                    marginBottom: 6,
                  }}
                >
                  {eyebrow}
                </div>
              )}
              {heading && (
                <div
                  style={{
                    fontFamily: FONT,
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#0F172A",
                    lineHeight: 1.18,
                  }}
                >
                  {heading}
                </div>
              )}
            </div>
          )}

          {items.map((it, idx) => {
            const sp =
              frame < it.startFrame
                ? 0
                : spring({ frame: frame - it.startFrame, fps, config: KINETIC_SPRING.snappy });
            const op = frame < it.startFrame ? 0 : Math.min(1, sp * 1.45);
            const sc = 0.78 + 0.22 * sp;
            const ty = (1 - sp) * 16;
            const ac = accentMap[it.accent ?? "blue"];

            return (
              <div
                key={`${it.num}-${idx}`}
                style={{
                  background: "#FFFFFF",
                  borderRadius: 22,
                  padding: "22px 26px",
                  border: `2px solid ${ac.border}`,
                  boxShadow:
                    "0 4px 12px rgba(15,23,42,0.06), 0 18px 40px -10px rgba(15,23,42,0.14), inset 0 2px 0 rgba(255,255,255,1)",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  opacity: op,
                  transform: `translateY(${ty}px) scale(${sc})`,
                  transformOrigin: screenSide === "left" ? "left center" : "right center",
                }}
              >
                <div
                  style={{
                    minWidth: 58,
                    height: 58,
                    borderRadius: 16,
                    background: ac.bg,
                    color: "#FFFFFF",
                    fontFamily: NUM,
                    fontSize: 28,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {it.num}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div
                    style={{
                      fontFamily: FONT,
                      fontSize: MOBILE_TYPE.CARD_BODY,
                      fontWeight: 900,
                      color: "#0F172A",
                      lineHeight: 1.24,
                    }}
                  >
                    {it.title}
                  </div>
                  {it.detail && (
                    <div
                      style={{
                        fontFamily: FONT,
                        fontSize: 24,
                        fontWeight: 700,
                        color: "#475569",
                        lineHeight: 1.3,
                      }}
                    >
                      {it.detail}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * 手机端大字收口锚点卡（MobileAnchorCard）
 * - 彻底取代全屏画面角落散落的 16–20px 蚂蚁小胶囊
 * - 同一画面只收口为 1 处高对比度大号视觉块，强制位于上半安全区（严禁踩底部 160px 播放器/抖音禁区）
 */
export const MobileAnchorCard: React.FC<{
  title: string;
  bullets?: Array<{ text: string; startFrame?: number }>;
  tone?: "green" | "blue" | "orange" | "dark";
  position?: "top-right" | "top-left";
  startFrame?: number;
  endFrame?: number;
  style?: React.CSSProperties;
}> = ({
  title,
  bullets = [],
  tone = "green",
  position = "top-right",
  startFrame = 4,
  endFrame,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardPop = useSnapPop(startFrame, { fromScale: 0.76, fromY: 14, endFrame });
  if (frame < startFrame || (endFrame !== undefined && frame > endFrame)) return null;

  const badgeColors = {
    green: "#16A34A",
    blue: "#2563EB",
    orange: "#EA580C",
    dark: "#334155",
  } as const;

  return (
    <div
      style={{
        position: "absolute",
        top: 104,
        ...(position === "top-right" ? { right: 56 } : { left: 56 }),
        zIndex: 30,
        background: "rgba(15,23,42,0.88)",
        backdropFilter: "blur(14px)",
        borderRadius: 24,
        padding: "20px 28px",
        border: "1.5px solid rgba(255,255,255,0.22)",
        boxShadow: "0 20px 48px rgba(0,0,0,0.42)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        pointerEvents: "none",
        ...cardPop,
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 10,
            height: 36,
            borderRadius: 99,
            background: badgeColors[tone],
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: FONT,
            fontSize: MOBILE_TYPE.ANCHOR_TITLE,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </span>
      </div>

      {bullets.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingLeft: 24 }}>
          {bullets.map((b, i) => {
            const st = b.startFrame ?? startFrame + 8 + i * 6;
            const sp = frame < st ? 0 : spring({ frame: frame - st, fps, config: KINETIC_SPRING.bounce });
            const op = frame < st ? 0 : Math.min(1, sp * 1.45);
            const tx = (1 - sp) * 14;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  opacity: op,
                  transform: `translateX(${tx}px)`,
                }}
              >
                <span style={{ color: "#4ADE80", fontWeight: 900, fontSize: 30, lineHeight: 1 }}>✓</span>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 32,
                    fontWeight: 800,
                    color: "#F1F5F9",
                    lineHeight: 1.2,
                    whiteSpace: "nowrap",
                  }}
                >
                  {b.text}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * K22：双原图丝滑前后对比滑块 + 可选无级放大推镜（ImageCompareSlider · 全局默认首选）
 * - 彻底取代手拖软件对比滑块录屏（零手抖、零掉帧、无软件缩放黑条、精准卡口播）
 * - 支持多段滑动关键帧（如先看全图扫一遍 -> 丝滑推进放大 2.8x 到眼睛/局部再扫一遍）
 */
export const ImageCompareSlider: React.FC<{
  beforeSrc: string;
  afterSrc: string;
  /** 滑块分割线 X 位置关键帧（0~100%）：默认 beforeSide="left"，分割线左侧为原图 before、右侧为精修 after */
  wipeFrames?: number[];
  wipeValues?: number[];
  /** 原图放左侧还是右侧（默认 "left"：左原图 | 右精修，pct 从 85 扫到 8 即把精修全屏揭开） */
  beforeSide?: "left" | "right";
  /** 静图裁切位置（1:1 肖像进 16:9 推荐 "50% 48%" 居中锁定五官） */
  objectPosition?: string;
  /** 初始倍率（默认 1，特写镜头可直接设 2.75 起步） */
  initialZoom?: number;
  /** 可选无级放大推镜（如从全脸丝滑推近到眼睛细节） */
  zoomStartFrame?: number;
  zoomEndFrame?: number;
  zoomScale?: number;
  /** 放大锚点百分比，如 "59% 47%" 对准眼睛 */
  zoomOrigin?: string;
  /** 是否显示中间圆形 ⇄ 拖动把手 */
  showHandle?: boolean;
  /** 可选左右角标（>=30px 手机可读） */
  leftTag?: string;
  rightTag?: string;
  style?: React.CSSProperties;
}> = ({
  beforeSrc,
  afterSrc,
  wipeFrames = [8, 56],
  wipeValues = [84, 12],
  beforeSide = "left",
  objectPosition = "50% 48%",
  initialZoom = 1,
  zoomStartFrame,
  zoomEndFrame,
  zoomScale = initialZoom,
  zoomOrigin = "50% 48%",
  showHandle = true,
  leftTag,
  rightTag,
  style,
}) => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, wipeFrames, wipeValues, {
    ...CL,
    easing: Easing.inOut(Easing.cubic),
  });

  const curZoom =
    zoomStartFrame !== undefined && zoomEndFrame !== undefined && zoomScale !== initialZoom
      ? interpolate(frame, [zoomStartFrame, zoomEndFrame], [initialZoom, zoomScale], {
          ...CL,
          easing: Easing.inOut(Easing.cubic),
        })
      : initialZoom;

  const leftSrc = beforeSide === "left" ? beforeSrc : afterSrc;
  const rightSrc = beforeSide === "left" ? afterSrc : beforeSrc;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#0B1120",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${curZoom})`,
          transformOrigin: zoomOrigin,
        }}
      >
        <Img
          src={rightSrc}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition }}
        />
        <Img
          src={leftSrc}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
            clipPath: `inset(0 ${100 - pct}% 0 0)`,
          }}
        />
      </div>

      {/* 高亮丝滑分割线 + 极简圆形手柄 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${pct}%`,
          width: 4,
          marginLeft: -2,
          background: "#FFFFFF",
          boxShadow: "0 0 22px rgba(255,255,255,0.95), 0 0 8px rgba(15,23,42,0.55)",
          pointerEvents: "none",
        }}
      >
        {showHandle && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 54,
              height: 54,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.96)",
              boxShadow: "0 8px 24px rgba(15,23,42,0.38)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: NUM,
              fontSize: 22,
              fontWeight: 900,
              color: "#0F172A",
            }}
          >
            ⇄
          </div>
        )}
      </div>

      {leftTag && (
        <div
          style={{
            position: "absolute",
            left: 36,
            top: 104,
            background: "rgba(37,99,235,0.92)",
            color: "#FFFFFF",
            padding: "10px 24px",
            borderRadius: 999,
            fontFamily: FONT,
            fontSize: 32,
            fontWeight: 900,
            boxShadow: "0 10px 28px rgba(0,0,0,0.32)",
          }}
        >
          {leftTag}
        </div>
      )}
      {rightTag && (
        <div
          style={{
            position: "absolute",
            right: 36,
            top: 104,
            background: "rgba(15,23,42,0.88)",
            color: "#FFFFFF",
            padding: "10px 24px",
            borderRadius: 999,
            border: "1.5px solid rgba(255,255,255,0.24)",
            fontFamily: FONT,
            fontSize: 32,
            fontWeight: 900,
            boxShadow: "0 10px 28px rgba(0,0,0,0.32)",
          }}
        >
          {rightTag}
        </div>
      )}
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
