import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// ══════════════════════════════════════════════════════════════════════════════
// ObsidianVibeKit · Style 02 暗调无限画布 × 电影视觉散文动效引擎（V01–V16）
// 源自 30fps 全片逐帧拆解；与冻结的 Style 01 (KineticKit) 彻底独立隔离
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

export const OBSIDIAN_TOKENS = {
  voidBlack: "#060608",
  canvasDark: "#0B0B0E",
  surfaceCard: "#14151A",
  warmDark: "#16110C",
  dotGrid: "rgba(255,255,255,0.065)",
  inkPure: "#F8FAFC",
  inkMuted: "#94A3B8",
  inkDim: "#64748B",
  amberGold: "#FBBF24",
  amberDeep: "#D97706",
  cyanHighlight: "rgba(45, 212, 191, 0.34)",
  cyanStroke: "#2DD4BF",
  selectBlue: "rgba(59, 130, 246, 0.44)",
  crimsonPop: "#E11D48",
  barGrey: "#6B7280",
  FONT_SANS: '"Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", sans-serif',
  FONT_SERIF: '"Source Han Serif CN", "Noto Serif SC", "Songti SC", "SimSun", serif',
  FONT_MONO: '"Cascadia Code", "JetBrains Mono", Consolas, monospace',
} as const;

/**
 * 暗调无限微点阵底板（支持冷炭黑 / 暖褐暗室 / 纯黑虚空三档情绪）
 */
export const ObsidianBackdrop: React.FC<{
  mood?: "obsidian" | "warm" | "void";
  dotGrid?: boolean;
  topLabel?: string;
}> = ({ mood = "obsidian", dotGrid = true, topLabel }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 90) * 6;
  const driftY = Math.cos(frame / 110) * 5;

  const bg =
    mood === "void"
      ? OBSIDIAN_TOKENS.voidBlack
      : mood === "warm"
      ? "radial-gradient(circle at 50% 34%, #261A0E 0%, #120D0A 46%, #070606 100%)"
      : "radial-gradient(circle at 50% 42%, #14161D 0%, #0B0B0E 55%, #060608 100%)";

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {dotGrid && mood !== "void" && (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${OBSIDIAN_TOKENS.dotGrid} 1.2px, transparent 1.2px)`,
            backgroundSize: "30px 30px",
            transform: `translate(${driftX}px, ${driftY}px)`,
          }}
        />
      )}
      {/* 四周克制暗角 */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.68) 100%)",
          pointerEvents: "none",
        }}
      />
      {topLabel && (
        <div
          style={{
            position: "absolute",
            top: 72,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: 3,
            color: "rgba(248,250,252,0.42)",
          }}
        >
          {topLabel}
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * V03a：暗调双球体极简人形 + 顶部冷白 Rim Light + 8 帧暖金点亮 + 16 帧双圈声波光环扩散
 */
export const RimLightOrbs: React.FC<{
  glowStartFrame?: number;
  ringStartFrame?: number;
}> = ({ glowStartFrame = 18, ringStartFrame = 26 }) => {
  const frame = useCurrentFrame();
  const glowP = interpolate(frame, [glowStartFrame, glowStartFrame + 8], [0, 1], { ...CL, easing: EASE_CINE });

  const renderRing = (delay: number) => {
    const p = interpolate(frame, [ringStartFrame + delay, ringStartFrame + delay + 22], [0, 1], {
      ...CL,
      easing: EASE_CINE,
    });
    if (p <= 0 || p >= 1) return null;
    const size = 104 + p * 420;
    const op = interpolate(p, [0, 0.15, 1], [0, 0.85, 0], CL);
    return (
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 52,
          width: size,
          height: size,
          borderRadius: "50%",
          transform: "translate(-50%, -50%)",
          border: "1.8px solid rgba(251,191,36,0.75)",
          background: "rgba(251,191,36,0.05)",
          boxShadow: "0 0 24px rgba(251,191,36,0.22)",
          opacity: op,
          pointerEvents: "none",
        }}
      />
    );
  };

  const renderPerson = (idx: number) => (
    <div key={idx} style={{ position: "relative", width: 290, height: 340, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {renderRing(0)}
      {renderRing(8)}
      {/* 头部球体：冷灰 Rim Light -> 暖金发光内核 */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: 104,
          height: 104,
          borderRadius: "50%",
          background:
            glowP > 0.02
              ? `radial-gradient(circle at 50% 44%, rgba(254,243,199,${0.95 * glowP}) 0%, rgba(245,158,11,${0.85 * glowP}) 48%, rgba(44,36,30,0.92) 100%)`
              : "radial-gradient(circle at 50% 18%, rgba(160,165,175,0.45) 0%, rgba(36,34,36,0.94) 55%, rgba(14,13,15,0.98) 100%)",
          boxShadow:
            glowP > 0.02
              ? `inset 0 2px 4px rgba(255,255,255,0.85), 0 0 ${46 * glowP}px rgba(251,191,36,${0.65 * glowP})`
              : "inset 0 2px 3px rgba(255,255,255,0.72), 0 -4px 16px rgba(255,255,255,0.12)",
        }}
      />
      {/* 身体半球体：顶部冷白边缘高光，底部自然融入暗黑 */}
      <div
        style={{
          marginTop: 14,
          width: 274,
          height: 220,
          borderRadius: "137px 137px 0 0",
          background:
            "linear-gradient(180deg, rgba(130,130,136,0.42) 0%, rgba(42,38,38,0.78) 28%, rgba(12,11,12,0.08) 88%, transparent 100%)",
          boxShadow: "inset 0 2.5px 4px rgba(255,255,255,0.68)",
        }}
      />
    </div>
  );

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 42 }}>
      {renderPerson(0)}
      {renderPerson(1)}
    </div>
  );
};

/**
 * V05：信息熵「竖向老虎机反差滚轮字 + 实时冷蓝等宽 bit 角标」
 */
export const EntropySlotText: React.FC<{
  prefix: string;
  words: string[];
  bits: string[];
  startFrame?: number;
  framesPerWord?: number;
}> = ({ prefix, words, bits, startFrame = 10, framesPerWord = 5 }) => {
  const frame = useCurrentFrame();
  const lf = Math.max(0, frame - startFrame);
  const idx = Math.min(words.length - 1, Math.floor(lf / framesPerWord));
  const subP = (lf % framesPerWord) / framesPerWord;
  const slideY = idx === words.length - 1 ? 0 : interpolate(subP, [0.55, 1], [0, -68], CL);
  const nextWord = words[Math.min(words.length - 1, idx + 1)];
  const curBit = bits[Math.min(bits.length - 1, idx)] ?? "+25.5 bit";

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
      <span
        style={{
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 54,
          fontWeight: 800,
          color: OBSIDIAN_TOKENS.inkPure,
          letterSpacing: 1,
        }}
      >
        {prefix}
      </span>

      {/* 垂直滚轮视口 */}
      <div
        style={{
          position: "relative",
          height: 70,
          minWidth: 132,
          overflow: "hidden",
          borderBottom: `2.5px solid ${OBSIDIAN_TOKENS.cyanStroke}`,
        }}
      >
        <div style={{ transform: `translateY(${slideY}px)` }}>
          <div
            style={{
              height: 70,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
              fontSize: 54,
              fontWeight: 900,
              color: OBSIDIAN_TOKENS.amberGold,
            }}
          >
            {words[idx]}
          </div>
          <div
            style={{
              height: 70,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
              fontSize: 54,
              fontWeight: 900,
              color: OBSIDIAN_TOKENS.amberGold,
            }}
          >
            {nextWord}
          </div>
        </div>
      </div>

      {/* 右侧微型冷蓝等宽熵值角标 */}
      <span
        style={{
          fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
          fontSize: 22,
          fontWeight: 700,
          color: OBSIDIAN_TOKENS.cyanStroke,
          textShadow: "0 0 12px rgba(45,212,191,0.45)",
          marginLeft: 6,
          alignSelf: "flex-end",
          marginBottom: 8,
        }}
      >
        {curBit}
      </span>
    </div>
  );
};

/**
 * V06：3D 倾斜空间摄影 + 上下浅景深 + 青绿/系统蓝逐行扫亮选区卡片
 */
export const Tilt3DHighlightCard: React.FC<{
  title: string;
  lines: Array<{ text: string; highlight?: boolean; startFrame?: number }>;
  tone?: "cyan" | "blue";
  rotateX?: number;
  rotateY?: number;
}> = ({ title, lines, tone = "cyan", rotateX = 11, rotateY = -5 }) => {
  const frame = useCurrentFrame();
  const pushScale = interpolate(frame, [0, 90], [0.98, 1.04], CL);
  const hlBg = tone === "cyan" ? OBSIDIAN_TOKENS.cyanHighlight : OBSIDIAN_TOKENS.selectBlue;
  const hlBorder = tone === "cyan" ? "#2DD4BF" : "#60A5FA";

  return (
    <div style={{ position: "relative", width: 920, perspective: 1100 }}>
      <div
        style={{
          background: "linear-gradient(160deg, #171921 0%, #0F1015 100%)",
          borderRadius: 24,
          padding: "42px 46px",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 34px 80px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.14)",
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${pushScale})`,
          transformOrigin: "center center",
        }}
      >
        <div
          style={{
            fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
            fontSize: 34,
            fontWeight: 900,
            color: OBSIDIAN_TOKENS.inkPure,
            marginBottom: 26,
            paddingBottom: 16,
            borderBottom: "1px solid rgba(255,255,255,0.10)",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {lines.map((ln, idx) => {
            const st = ln.startFrame ?? 8 + idx * 4;
            const sweep = ln.highlight
              ? interpolate(frame, [st, st + 8], [0, 100], { ...CL, easing: EASE_CINE })
              : 0;
            return (
              <div key={idx} style={{ position: "relative", display: "inline-block", alignSelf: "flex-start" }}>
                {ln.highlight && sweep > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: -8,
                      top: -3,
                      bottom: -3,
                      width: `calc(${sweep}% + 16px)`,
                      background: hlBg,
                      borderLeft: `3px solid ${hlBorder}`,
                      borderRadius: 6,
                    }}
                  />
                )}
                <span
                  style={{
                    position: "relative",
                    zIndex: 2,
                    fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
                    fontSize: 28,
                    fontWeight: ln.highlight ? 800 : 500,
                    color: ln.highlight ? "#FFFFFF" : OBSIDIAN_TOKENS.inkMuted,
                    lineHeight: 1.55,
                  }}
                >
                  {ln.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 顶部/底部浅景深暗角遮罩 */}
      <div
        style={{
          position: "absolute",
          inset: -20,
          background:
            "linear-gradient(180deg, rgba(6,6,8,0.68) 0%, transparent 24%, transparent 76%, rgba(6,6,8,0.72) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

/**
 * V07：情绪峰谷发光 SVG 折线图（秩序白波 -> 灰虚线预期 -> 金色高尖峰突破 -> 认知闭合）
 */
export const EmotionPeakCurve: React.FC<{
  startFrame?: number;
  width?: number;
  height?: number;
  peakLabel?: string;
}> = ({ startFrame = 4, width = 880, height = 420, peakLabel = "打破预期 · 失控释放" }) => {
  const frame = useCurrentFrame();
  const lf = Math.max(0, frame - startFrame);

  // 路径总长约 1350px：0-22f 画秩序白波，22-46f 骤然冲上金色尖峰并回落闭合
  const pOrder = interpolate(lf, [0, 22], [0, 1], { ...CL, easing: EASE_IN_OUT });
  const pDash = interpolate(lf, [18, 26], [0, 1], CL);
  const pPeak = interpolate(lf, [22, 46], [0, 1], { ...CL, easing: EASE_CINE });

  // 3 段平稳小波 path
  const orderD = "M 60 320 L 140 320 Q 170 280 200 320 Q 230 335 260 320 Q 290 280 320 320 Q 350 335 380 320 Q 410 280 440 320 L 470 320";
  // 观众预期的灰虚线平波
  const expectedD = "M 470 320 Q 500 280 530 320 Q 560 335 590 320 Q 620 280 650 320 L 740 320";
  // 打破预期冲天金色高峰 + 回落平稳闭合
  const peakD = "M 470 320 C 495 318 520 75 565 78 C 605 80 622 205 668 205 C 712 205 740 185 815 188";

  const orderLen = 520;
  const peakLen = 680;
  const lblOp = interpolate(lf, [32, 42], [0, 1], CL);

  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. 预期灰虚线 */}
        <path
          d={expectedD}
          fill="none"
          stroke="rgba(148,163,184,0.34)"
          strokeWidth={2}
          strokeDasharray="6 6"
          opacity={pDash}
        />

        {/* 2. 建立秩序白波 */}
        <path
          d={orderD}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={orderLen}
          strokeDashoffset={orderLen * (1 - pOrder)}
        />

        {/* 3. 金色飙升尖峰与闭合 */}
        {pPeak > 0 && (
          <path
            d={peakD}
            fill="none"
            stroke={OBSIDIAN_TOKENS.amberGold}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray={peakLen}
            strokeDashoffset={peakLen * (1 - pPeak)}
            filter="url(#goldGlow)"
          />
        )}

        {/* 终点暖金发光游标点 */}
        {pPeak > 0.92 && (
          <g filter="url(#goldGlow)">
            <circle cx={815} cy={188} r={16} fill="rgba(251,191,36,0.28)" />
            <circle cx={815} cy={188} r={6} fill="#FEF3C7" />
          </g>
        )}
      </svg>

      {/* 尖峰注释 */}
      <div
        style={{
          position: "absolute",
          left: 486,
          top: 24,
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 26,
          fontWeight: 800,
          color: OBSIDIAN_TOKENS.amberGold,
          opacity: lblOp,
          textShadow: "0 0 18px rgba(251,191,36,0.45)",
        }}
      >
        {peakLabel}
      </div>
      <div
        style={{
          position: "absolute",
          left: 165,
          top: 356,
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 22,
          fontWeight: 600,
          color: OBSIDIAN_TOKENS.inkMuted,
          opacity: pOrder,
        }}
      >
        建立秩序
      </div>
      <div
        style={{
          position: "absolute",
          left: 525,
          top: 356,
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 20,
          color: OBSIDIAN_TOKENS.inkDim,
          opacity: pDash * 0.85,
        }}
      >
        惯性预期（虚线）
      </div>
    </div>
  );
};

/**
 * V10：极简学术论文级暖金/灰双色柱状滚数对比图
 */
export const AcademicBarChart: React.FC<{
  citation: string;
  groups: Array<{
    title: string;
    unit: string;
    winLabel: string;
    winValue: number;
    baseLabel: string;
    baseValue: number;
    maxValue: number;
    decimals?: number;
    startFrame?: number;
  }>;
}> = ({ citation, groups }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 48 }}>
      <div
        style={{
          fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
          fontSize: 20,
          color: OBSIDIAN_TOKENS.inkDim,
          letterSpacing: 0.5,
        }}
      >
        {citation}
      </div>

      {groups.map((g, gi) => {
        const st = g.startFrame ?? 6 + gi * 22;
        const p = interpolate(frame, [st, st + 18], [0, 1], { ...CL, easing: EASE_CINE });
        const dec = g.decimals ?? 0;
        const winCur = (g.winValue * p).toFixed(dec);
        const baseCur = (g.baseValue * p).toFixed(dec);
        const winPct = (g.winValue / g.maxValue) * 100 * p;
        const basePct = (g.baseValue / g.maxValue) * 100 * p;

        return (
          <div key={gi} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>
                {g.title}
              </span>
              <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 22, color: OBSIDIAN_TOKENS.inkDim }}>
                {g.unit}
              </span>
            </div>

            {/* 胜出暖金条 */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span style={{ width: 80, fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 26, fontWeight: 800, color: "#FFFFFF" }}>
                {g.winLabel}
              </span>
              <div style={{ flex: 1, height: 34, display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: `${winPct}%`,
                    height: "100%",
                    borderRadius: 6,
                    background: "linear-gradient(90deg, #D97706 0%, #FBBF24 100%)",
                    boxShadow: "0 0 24px rgba(251,191,36,0.28)",
                  }}
                />
                <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 30, fontWeight: 900, color: OBSIDIAN_TOKENS.amberGold }}>
                  {winCur}
                </span>
              </div>
            </div>

            {/* 对照灰条 */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span style={{ width: 80, fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 26, fontWeight: 700, color: OBSIDIAN_TOKENS.inkMuted }}>
                {g.baseLabel}
              </span>
              <div style={{ flex: 1, height: 34, display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: `${basePct}%`,
                    height: "100%",
                    borderRadius: 6,
                    background: OBSIDIAN_TOKENS.barGrey,
                  }}
                />
                <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 30, fontWeight: 700, color: OBSIDIAN_TOKENS.inkMuted }}>
                  {baseCur}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * V12 / V13：9 帧生长金色工程尺寸标尺（`<-- 标注 -->`）
 */
export const BlueprintCalloutLine: React.FC<{
  label: string;
  width?: number;
  startFrame?: number;
  style?: React.CSSProperties;
}> = ({ label, width = 340, startFrame = 6, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 9], [0, 1], { ...CL, easing: EASE_CINE });
  if (p <= 0) return null;

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: p, ...style }}>
      <span
        style={{
          fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
          fontSize: 24,
          fontWeight: 700,
          color: OBSIDIAN_TOKENS.amberGold,
          letterSpacing: 2,
        }}
      >
        {label}
      </span>
      <div style={{ display: "flex", alignItems: "center", width: width * p }}>
        <div style={{ width: 2, height: 14, background: OBSIDIAN_TOKENS.amberGold }} />
        <div style={{ flex: 1, height: 2, background: OBSIDIAN_TOKENS.amberGold }} />
        <div style={{ width: 2, height: 14, background: OBSIDIAN_TOKENS.amberGold }} />
      </div>
    </div>
  );
};

/**
 * V14：S 曲线中轴锁死纪年高速滚数
 */
export const RollingEpochCounter: React.FC<{
  fromYear: number;
  toYear: number;
  startFrame?: number;
  durationFrames?: number;
  prefix?: string;
  suffix?: string;
}> = ({ fromYear, toYear, startFrame = 0, durationFrames = 75, prefix = "公元", suffix = "年" }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], { ...CL, easing: EASE_IN_OUT });
  const year = Math.round(fromYear + (toYear - fromYear) * p);
  return (
    <div style={{ display: "inline-flex", alignItems: "baseline", gap: 14, color: "#FFFFFF", textShadow: "0 6px 24px rgba(0,0,0,0.65)" }}>
      <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SERIF, fontSize: 34, fontWeight: 600, opacity: 0.9 }}>{prefix}</span>
      <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 96, fontWeight: 900, letterSpacing: -2, fontVariantNumeric: "tabular-nums" }}>
        {year}
      </span>
      <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SERIF, fontSize: 34, fontWeight: 600, opacity: 0.9 }}>{suffix}</span>
    </div>
  );
};

/**
 * V15：12 帧柔和暖白晨雾闪切层（用于线稿溶入电影级实景）
 */
export const WireframeFlashReveal: React.FC<{ atFrame: number }> = ({ atFrame }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [atFrame - 2, atFrame, atFrame + 12], [0, 0.88, 0], CL);
  if (op <= 0.005) return null;
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #FFFBEB 0%, #FDE68A 48%, #FFFFFF 100%)",
        opacity: op,
        zIndex: 55,
        pointerEvents: "none",
      }}
    />
  );
};

/**
 * V16：端庄宋体主标题 + 优雅斜体副注（电影高潮升维 / 同构图锁死标题专用）
 */
export const PoeticSerifTitle: React.FC<{
  title: string;
  footnote?: string;
  startFrame?: number;
  bottom?: number;
}> = ({ title, footnote, startFrame = 4, bottom = 158 }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [startFrame, startFrame + 12], [0, 1], { ...CL, easing: EASE_CINE });
  const ty = interpolate(frame, [startFrame, startFrame + 12], [14, 0], { ...CL, easing: EASE_CINE });

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        bottom,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        opacity: op,
        transform: `translateY(${ty}px)`,
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
          fontSize: 60,
          fontWeight: 700,
          color: "#FFFFFF",
          letterSpacing: 4,
          textShadow: "0 6px 26px rgba(0,0,0,0.78)",
        }}
      >
        {title}
      </div>
      {footnote && (
        <div
          style={{
            fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
            fontSize: 25,
            fontStyle: "italic",
            color: "rgba(254,243,199,0.88)",
            letterSpacing: 1,
            textShadow: "0 4px 16px rgba(0,0,0,0.82)",
          }}
        >
          {footnote}
        </div>
      )}
    </div>
  );
};

/**
 * Style 02 极简无底框居中白字字幕（支持斜体英文重音顿点模式）
 */
export const VibeSubtitle: React.FC<{
  text: string;
  italicAccent?: boolean;
  bottom?: number;
}> = ({ text, italicAccent = false, bottom = 148 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spr = spring({ frame, fps, config: { damping: 22, stiffness: 260, mass: 0.7 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom,
        textAlign: "center",
        fontFamily: italicAccent ? '"Georgia", serif' : OBSIDIAN_TOKENS.FONT_SANS,
        fontSize: italicAccent ? 56 : 42,
        fontStyle: italicAccent ? "italic" : "normal",
        fontWeight: italicAccent ? 700 : 800,
        color: "#FFFFFF",
        letterSpacing: italicAccent ? 1 : 1.5,
        textShadow: "0 4px 18px rgba(0,0,0,0.92), 0 1px 4px rgba(0,0,0,0.85)",
        opacity: Math.min(1, spr * 1.4),
        transform: `translateY(${(1 - spr) * 8}px)`,
        zIndex: 70,
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// Style 02 v2.2 三拍慢节奏交互组件包（配合 pace_audio_gaps.py 呼吸空隙使用）
//   1) CardDropIntoBox     — 实体卡片抛物线丢入输入框 + 磁吸落锁光晕
//   2) SlowTypewriterStage — 慢速逐字清晰输入 + 闪烁光标 + 末尾阅读停顿
//   3) CursorClickButton   — 光标滑向按钮真实按压回弹 + 水波点击反馈
// ══════════════════════════════════════════════════════════════════════════════

/**
 * V17：实体卡片抛物线丢入输入框（带 3D 旋转惯性 + 弹簧落锁 + 磁吸光圈）
 */
export const CardDropIntoBox: React.FC<{
  title: string;
  subtitle?: string;
  badge?: string;
  startFrame?: number;
  accent?: string;
  width?: number;
}> = ({
  title,
  subtitle = "拖入对话框 · 自动装载",
  badge = "SKILL",
  startFrame = 0,
  accent = "#2DD4BF",
  width = 460,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lf = frame - startFrame;
  if (lf < 0) return null;

  // 0..16f 抛物线飞落，14..26f 弹簧落锁定型
  const flyP = interpolate(lf, [0, 16], [0, 1], { ...CL, easing: EASE_CINE });
  const settle = spring({ frame: Math.max(0, lf - 12), fps, config: { damping: 14, stiffness: 240, mass: 0.7 } });
  const tx = interpolate(flyP, [0, 1], [190, 0], CL);
  // 二次抛物线拱起感
  const ty = interpolate(flyP, [0, 1], [-170, 0], CL) - Math.sin(flyP * Math.PI) * 54;
  const rot = interpolate(flyP, [0, 1], [-14, 0], CL);
  const scale = interpolate(flyP, [0, 0.85, 1], [1.14, 0.96, 1.0], CL) * (0.96 + settle * 0.04);

  // 落地磁吸光环（lf = 14..30）
  const ringP = interpolate(lf, [14, 30], [0, 1], { ...CL, easing: EASE_CINE });
  const ringOp = interpolate(ringP, [0, 0.2, 1], [0, 0.85, 0], CL);

  return (
    <div style={{ position: "relative", width, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      {ringP > 0 && ringP < 1 && (
        <div
          style={{
            position: "absolute",
            inset: -10 - ringP * 28,
            borderRadius: 24 + ringP * 12,
            border: `2px solid ${accent}`,
            opacity: ringOp,
            boxShadow: `0 0 28px ${accent}66`,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          width: "100%",
          padding: "18px 24px",
          borderRadius: 18,
          background: "linear-gradient(155deg, #181C26 0%, #0E1016 100%)",
          border: `2px solid ${accent}BB`,
          boxShadow: `0 22px 54px rgba(0,0,0,0.75), 0 0 26px ${accent}33`,
          display: "flex",
          alignItems: "center",
          gap: 16,
          transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale})`,
          opacity: interpolate(lf, [0, 4], [0, 1], CL),
        }}
      >
        <div
          style={{
            padding: "8px 14px",
            borderRadius: 10,
            background: `${accent}24`,
            border: `1px solid ${accent}88`,
            fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
            fontSize: 18,
            fontWeight: 900,
            color: accent,
            letterSpacing: 1,
          }}
        >
          {badge}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>{title}</div>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 18, color: OBSIDIAN_TOKENS.inkMuted }}>{subtitle}</div>
        </div>
      </div>
    </div>
  );
};

/**
 * V18：慢速逐字清晰输入区（每字 3-4 帧，打完刻意停顿让手机观众读完每个字）
 */
export const SlowTypewriterStage: React.FC<{
  text: string;
  label?: string;
  startFrame?: number;
  framesPerChar?: number;
  accent?: string;
  width?: number;
}> = ({
  text,
  label = "输入大白话要求",
  startFrame = 0,
  framesPerChar = 3,
  accent = "#2DD4BF",
  width = 760,
}) => {
  const frame = useCurrentFrame();
  const lf = Math.max(0, frame - startFrame);
  const chars = Array.from(text);
  const shownCount = Math.min(chars.length, Math.floor(lf / Math.max(1, framesPerChar)));
  const visible = chars.slice(0, shownCount).join("");
  const isDone = shownCount >= chars.length;
  const cursorVisible = Math.floor(frame / 10) % 2 === 0 || !isDone;

  return (
    <div
      style={{
        width,
        padding: "24px 30px",
        borderRadius: 20,
        background: "linear-gradient(160deg, #131620 0%, #0A0C12 100%)",
        border: `2px solid ${isDone ? accent : "rgba(255,255,255,0.18)"}`,
        boxShadow: isDone ? `0 24px 60px rgba(0,0,0,0.82), 0 0 32px ${accent}2A` : "0 20px 50px rgba(0,0,0,0.75)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 18, color: OBSIDIAN_TOKENS.inkDim, letterSpacing: 1 }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 38,
          fontWeight: 800,
          color: "#F8FAFC",
          lineHeight: 1.5,
          minHeight: 58,
        }}
      >
        {visible}
        <span
          style={{
            display: "inline-block",
            width: 3.5,
            height: 38,
            background: accent,
            marginLeft: 5,
            verticalAlign: "middle",
            opacity: cursorVisible ? 1 : 0,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
      </div>
    </div>
  );
};

/**
 * V19：光标滑向「生成」按钮真实按压回弹 + 水波扩散反馈
 */
export const CursorClickButton: React.FC<{
  label?: string;
  activeLabel?: string;
  glideStartFrame?: number;
  clickFrame?: number;
  accent?: string;
}> = ({
  label = "点击生成",
  activeLabel = "已开始生成",
  glideStartFrame = 0,
  clickFrame = 14,
  accent = "#FBBF24",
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
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 30,
          fontWeight: 900,
          color: clicked ? "#090A0D" : "#FFFFFF",
          letterSpacing: 2,
          transform: `scale(${pressScale})`,
        }}
      >
        {clicked ? activeLabel : label}
      </div>

      {/* 精致白色矢量指针 */}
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
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.75))",
          pointerEvents: "none",
        }}
      >
        <path d="M4 2 L20 12 L13 14 L10 21 Z" fill="#FFFFFF" stroke="#0B0B0E" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
