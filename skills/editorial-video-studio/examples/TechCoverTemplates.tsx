import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// ══════════════════════════════════════════════════════════════════════════════
// TechCoverTemplates · 高级留白科技风封面生成器（抖音/小红书 3:4 & B站 16:9）
// 构图严格遵循：四周精致留白 + 顶部双色冲击主标题 + 中间悬浮高清对比视窗 + 底部卖点收口
// ══════════════════════════════════════════════════════════════════════════════

const FONT = '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif';
const NUM = '"Segoe UI", "Microsoft YaHei UI", sans-serif';

export interface TechCoverProps {
  theme: "dark" | "light";
  channel: string;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  subtitle: string;
  beforePath: string;
  afterPath: string;
  leftTag: string;
  rightTag: string;
  modelNote: string;
  pillars: Array<{ big: string; small: string }>;
}

export const EP03_COVER_DARK: TechCoverProps = {
  theme: "dark",
  channel: "熊猫怪兽AI日记",
  eyebrow: "COMFYUI 实测工作流",
  titlePrefix: "糊图一键",
  titleAccent: "高清修复",
  subtitle: "连提示词都不用写 · 细节清晰不走样",
  beforePath: "ep03_covers/compare_before.jpg",
  afterPath: "ep03_covers/compare_after.jpg",
  leftTag: "压缩糊图",
  rightTag: "高清精修",
  modelNote: "MiniMax H3 Image + 照片修复 LoRA",
  pillars: [
    { big: "0 提示词", small: "留空点运行" },
    { big: "6 步出图", small: "最高 1440×1440" },
    { big: "云端即用", small: "零门槛一键跑" },
  ],
};

export const EP03_COVER_LIGHT: TechCoverProps = {
  ...EP03_COVER_DARK,
  theme: "light",
};

const getPalette = (theme: "dark" | "light") =>
  theme === "dark"
    ? {
        bg: "linear-gradient(155deg, #050814 0%, #0B1325 48%, #060B18 100%)",
        grid: "rgba(148,163,184,0.065)",
        glowA: "rgba(56,189,248,0.16)",
        glowB: "rgba(37,99,235,0.22)",
        ink: "#FFFFFF",
        sub: "#CBD5E1",
        muted: "#94A3B8",
        accent: "linear-gradient(135deg, #38BDF8 0%, #3B82F6 60%, #60A5FA 100%)",
        accentSolid: "#38BDF8",
        pillBg: "rgba(15,23,42,0.72)",
        pillBorder: "rgba(148,163,184,0.24)",
        cardBg: "rgba(15,23,42,0.72)",
        cardBorder: "rgba(148,163,184,0.20)",
        frameBorder: "rgba(148,163,184,0.34)",
        frameShadow:
          "0 30px 90px rgba(0,0,0,0.68), 0 0 0 1px rgba(56,189,248,0.20), inset 0 1px 0 rgba(255,255,255,0.25)",
        dividerLine: "rgba(148,163,184,0.20)",
      }
    : {
        bg: "linear-gradient(155deg, #F8FAFD 0%, #EEF3F9 52%, #E3ECF6 100%)",
        grid: "rgba(15,23,42,0.055)",
        glowA: "rgba(37,99,235,0.11)",
        glowB: "rgba(16,185,129,0.08)",
        ink: "#0F172A",
        sub: "#334155",
        muted: "#64748B",
        accent: "linear-gradient(135deg, #2563EB 0%, #0284C7 100%)",
        accentSolid: "#2563EB",
        pillBg: "rgba(255,255,255,0.94)",
        pillBorder: "rgba(15,23,42,0.12)",
        cardBg: "rgba(255,255,255,0.92)",
        cardBorder: "rgba(15,23,42,0.10)",
        frameBorder: "rgba(255,255,255,0.95)",
        frameShadow:
          "0 28px 72px -12px rgba(15,23,42,0.24), 0 8px 22px rgba(37,99,235,0.12), inset 0 2px 0 rgba(255,255,255,1)",
        dividerLine: "rgba(15,23,42,0.10)",
      };

const SplitShowcase: React.FC<{
  beforeSrc: string;
  afterSrc: string;
  splitPct: number;
  zoom?: number;
  zoomOrigin?: string;
  leftTag?: string;
  rightTag?: string;
  bottomNote?: string;
  compactTag?: boolean;
}> = ({
  beforeSrc,
  afterSrc,
  splitPct,
  zoom = 1,
  zoomOrigin = "50% 48%",
  leftTag,
  rightTag,
  bottomNote,
  compactTag = false,
}) => (
  <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#060913" }}>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: zoomOrigin }}>
      <Img
        src={afterSrc}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 48%" }}
      />
      <Img
        src={beforeSrc}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 48%",
          clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
        }}
      />
    </div>

    {/* 发光对比中线 + 科技感圆形把手 */}
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: `${splitPct}%`,
        width: 4,
        marginLeft: -2,
        background: "#FFFFFF",
        boxShadow: "0 0 24px rgba(255,255,255,0.95), 0 0 10px rgba(56,189,248,0.65)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: compactTag ? 48 : 58,
          height: compactTag ? 48 : 58,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.96)",
          boxShadow: "0 8px 26px rgba(15,23,42,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: NUM,
          fontSize: compactTag ? 20 : 24,
          fontWeight: 900,
          color: "#0F172A",
        }}
      >
        ⇄
      </div>
    </div>

    {leftTag && (
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 22,
          background: "rgba(15,23,42,0.84)",
          backdropFilter: "blur(10px)",
          color: "#E2E8F0",
          border: "1.5px solid rgba(255,255,255,0.22)",
          borderRadius: 999,
          padding: compactTag ? "8px 18px" : "10px 24px",
          fontFamily: FONT,
          fontSize: compactTag ? 24 : 28,
          fontWeight: 900,
          boxShadow: "0 10px 24px rgba(0,0,0,0.34)",
        }}
      >
        {leftTag}
      </div>
    )}

    {rightTag && (
      <div
        style={{
          position: "absolute",
          right: 22,
          top: 22,
          background: "linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)",
          color: "#FFFFFF",
          border: "1.5px solid rgba(255,255,255,0.32)",
          borderRadius: 999,
          padding: compactTag ? "8px 18px" : "10px 24px",
          fontFamily: FONT,
          fontSize: compactTag ? 24 : 28,
          fontWeight: 900,
          boxShadow: "0 10px 28px rgba(37,99,235,0.42)",
        }}
      >
        {rightTag}
      </div>
    )}

    {bottomNote && (
      <div
        style={{
          position: "absolute",
          right: 22,
          bottom: 20,
          background: "rgba(15,23,42,0.82)",
          backdropFilter: "blur(10px)",
          color: "#F1F5F9",
          border: "1px solid rgba(255,255,255,0.20)",
          borderRadius: 14,
          padding: "8px 18px",
          fontFamily: NUM,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 0.4,
        }}
      >
        {bottomNote}
      </div>
    )}
  </div>
);

// ══════════════════════════════════════════════════════════════════════════════
// 1. 抖音 / 小红书 3:4 竖版科技风封面（1080 × 1440）
// 严格遵循草图：上留白+标题 ｜ 中四周微留白重点对比视窗 ｜ 下留白+卖点条
// ══════════════════════════════════════════════════════════════════════════════
export const TechCover3x4: React.FC<TechCoverProps> = (props) => {
  const p = getPalette(props.theme);
  const isDark = props.theme === "dark";

  return (
    <AbsoluteFill style={{ background: p.bg, fontFamily: FONT }}>
      {/* 极细建筑科技网格 + 柔和环境辉光 */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${p.grid} 1px, transparent 1px), linear-gradient(90deg, ${p.grid} 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 22% 18%, ${p.glowA}, transparent 42%), radial-gradient(circle at 78% 58%, ${p.glowB}, transparent 48%)`,
        }}
      />

      {/* 四周呼吸留白容器（左右 56px，上下留白充裕） */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100%",
          padding: "82px 56px 96px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* 顶部蓝框区：频道眉标 + 超粗科技双色主标题 + 副标题 */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "10px 26px",
              borderRadius: 999,
              background: p.pillBg,
              border: `1.5px solid ${p.pillBorder}`,
              boxShadow: isDark ? "0 10px 26px rgba(0,0,0,0.34)" : "0 8px 20px rgba(15,23,42,0.08)",
            }}
          >
            <div style={{ width: 11, height: 11, borderRadius: "50%", background: p.accentSolid, boxShadow: `0 0 12px ${p.accentSolid}` }} />
            <span style={{ fontSize: 26, fontWeight: 900, color: p.ink, letterSpacing: 0.5 }}>{props.channel}</span>
            <span style={{ color: p.muted, fontSize: 22 }}>｜</span>
            <span style={{ fontSize: 24, fontWeight: 800, color: p.accentSolid, letterSpacing: 1 }}>{props.eyebrow}</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 14,
              lineHeight: 1.05,
              letterSpacing: -2,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ fontSize: 98, fontWeight: 900, color: p.ink }}>{props.titlePrefix}</span>
            <span
              style={{
                fontFamily: FONT,
                fontSize: 102,
                fontWeight: 900,
                background: p.accent,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: isDark ? "drop-shadow(0 8px 26px rgba(56,189,248,0.38))" : "none",
              }}
            >
              {props.titleAccent}
            </span>
          </div>

          <div style={{ fontSize: 42, fontWeight: 800, color: p.sub, letterSpacing: 0.8 }}>
            {props.subtitle}
          </div>
        </div>

        {/* 中间红框核心区：四周留白的 16:9 高级悬浮对比视窗（968 × 596） */}
        <div
          style={{
            width: "100%",
            height: 604,
            borderRadius: 30,
            padding: 6,
            background: isDark
              ? "linear-gradient(135deg, rgba(56,189,248,0.45), rgba(148,163,184,0.16) 50%, rgba(37,99,235,0.42))"
              : "linear-gradient(135deg, rgba(255,255,255,1), rgba(37,99,235,0.22))",
            boxShadow: p.frameShadow,
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 25, overflow: "hidden" }}>
            <SplitShowcase
              beforeSrc={staticFile(props.beforePath)}
              afterSrc={staticFile(props.afterPath)}
              splitPct={48}
              leftTag={props.leftTag}
              rightTag={props.rightTag}
              bottomNote={props.modelNote}
            />
          </div>
        </div>

        {/* 底部蓝框区：3 栏极简高对比科技规格条（清爽留白，避开底部平台图标） */}
        <div
          style={{
            width: "100%",
            borderRadius: 26,
            background: p.cardBg,
            border: `1.5px solid ${p.cardBorder}`,
            boxShadow: isDark ? "0 18px 46px rgba(0,0,0,0.42)" : "0 16px 38px rgba(15,23,42,0.10)",
            padding: "26px 20px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            alignItems: "center",
          }}
        >
          {props.pillars.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                borderLeft: idx === 0 ? "none" : `1.5px solid ${p.dividerLine}`,
              }}
            >
              <span style={{ fontSize: 40, fontWeight: 900, color: idx === 1 ? p.accentSolid : p.ink, lineHeight: 1.1 }}>
                {item.big}
              </span>
              <span style={{ fontSize: 25, fontWeight: 700, color: p.sub }}>{item.small}</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// 2. B站 16:9 横屏科技风封面（1920 × 1080）
// 同样严格保持「四周微留白 + 上标题 + 中双视窗（全脸滑块 + 2.6x 眼部放大镜）+ 下卖点条」
// ══════════════════════════════════════════════════════════════════════════════
export const TechCover16x9: React.FC<TechCoverProps> = (props) => {
  const p = getPalette(props.theme);
  const isDark = props.theme === "dark";

  return (
    <AbsoluteFill style={{ background: p.bg, fontFamily: FONT }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${p.grid} 1px, transparent 1px), linear-gradient(90deg, ${p.grid} 1px, transparent 1px)`,
          backgroundSize: "44px 44px",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 18% 16%, ${p.glowA}, transparent 42%), radial-gradient(circle at 82% 72%, ${p.glowB}, transparent 48%)`,
        }}
      />

      {/* 四周呼吸留白容器（左右 96px，上下 48px） */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100%",
          padding: "46px 96px 50px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* 顶部栏：超大双色主标题 + 右侧极简频道与技术徽标 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <span style={{ fontSize: 84, fontWeight: 900, color: p.ink, letterSpacing: -2, lineHeight: 1.0 }}>
              {props.titlePrefix}
            </span>
            <span
              style={{
                fontFamily: FONT,
                fontSize: 88,
                fontWeight: 900,
                background: p.accent,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                lineHeight: 0.98,
                filter: isDark ? "drop-shadow(0 8px 24px rgba(56,189,248,0.40))" : "none",
              }}
            >
              {props.titleAccent}
            </span>
            <div
              style={{
                marginLeft: 14,
                alignSelf: "center",
                padding: "10px 26px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #16A34A 0%, #10B981 100%)",
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: 900,
                boxShadow: "0 12px 28px rgba(22,163,74,0.34)",
              }}
            >
              0 提示词直出
            </div>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 26px",
              borderRadius: 999,
              background: p.pillBg,
              border: `1.5px solid ${p.pillBorder}`,
            }}
          >
            <div style={{ width: 11, height: 11, borderRadius: "50%", background: p.accentSolid }} />
            <span style={{ fontSize: 26, fontWeight: 900, color: p.ink }}>{props.channel}</span>
          </div>
        </div>

        {/* 中间红框核心区：双悬浮视窗（左 62% 全脸滑块对比 + 右 38% 2.6× 眼部发丝放大特写） */}
        <div
          style={{
            width: "100%",
            height: 676,
            display: "grid",
            gridTemplateColumns: "1.55fr 1fr",
            gap: 28,
          }}
        >
          <div
            style={{
              borderRadius: 28,
              padding: 5,
              background: isDark
                ? "linear-gradient(135deg, rgba(56,189,248,0.45), rgba(148,163,184,0.16) 50%, rgba(37,99,235,0.42))"
                : "linear-gradient(135deg, rgba(255,255,255,1), rgba(37,99,235,0.22))",
              boxShadow: p.frameShadow,
            }}
          >
            <div style={{ width: "100%", height: "100%", borderRadius: 24, overflow: "hidden" }}>
              <SplitShowcase
                beforeSrc={staticFile(props.beforePath)}
                afterSrc={staticFile(props.afterPath)}
                splitPct={48}
                leftTag={props.leftTag}
                rightTag={props.rightTag}
                bottomNote={props.modelNote}
              />
            </div>
          </div>

          <div
            style={{
              borderRadius: 28,
              padding: 5,
              background: isDark
                ? "linear-gradient(135deg, rgba(16,185,129,0.45), rgba(148,163,184,0.14) 55%, rgba(56,189,248,0.38))"
                : "linear-gradient(135deg, rgba(255,255,255,1), rgba(22,163,74,0.25))",
              boxShadow: p.frameShadow,
            }}
          >
            <div style={{ width: "100%", height: "100%", borderRadius: 24, overflow: "hidden" }}>
              <SplitShowcase
                beforeSrc={staticFile(props.beforePath)}
                afterSrc={staticFile(props.afterPath)}
                splitPct={44}
                zoom={2.65}
                zoomOrigin="59% 47%"
                rightTag="放大细节实拍"
                compactTag
              />
            </div>
          </div>
        </div>

        {/* 底部蓝框区：大字三段卖点科技条 */}
        <div
          style={{
            width: "100%",
            borderRadius: 22,
            background: p.cardBg,
            border: `1.5px solid ${p.cardBorder}`,
            boxShadow: isDark ? "0 16px 40px rgba(0,0,0,0.42)" : "0 12px 32px rgba(15,23,42,0.09)",
            padding: "20px 36px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            alignItems: "center",
          }}
        >
          {props.pillars.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                borderLeft: idx === 0 ? "none" : `1.5px solid ${p.dividerLine}`,
              }}
            >
              <span style={{ color: "#22C55E", fontSize: 34, fontWeight: 900 }}>✓</span>
              <span style={{ fontSize: 36, fontWeight: 900, color: idx === 1 ? p.accentSolid : p.ink }}>
                {item.big}
              </span>
              <span style={{ fontSize: 28, fontWeight: 700, color: p.sub }}>· {item.small}</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
