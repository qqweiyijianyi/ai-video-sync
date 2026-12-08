import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT_MONO, FONT_SANS } from "../ep04_vibe_remake/VibeMotion";

const BAR_HEIGHTS = [
  0.22, 0.35, 0.52, 0.78, 0.62, 0.94, 0.84, 0.48, 0.68, 0.98, 0.88, 0.56,
  0.76, 1.0, 0.82, 0.64, 0.92, 0.72, 0.44, 0.86, 0.96, 0.70, 0.50, 0.80,
  0.60, 0.38, 0.26,
];

const CoverWave: React.FC<{
  leftColor: string;
  rightColor: string;
  width: number;
  height: number;
}> = ({ leftColor, rightColor, width, height }) => {
  const n = BAR_HEIGHTS.length;
  const gap = 8;
  const bw = Math.floor((width - gap * (n - 1)) / n);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, width, height }}>
      {BAR_HEIGHTS.map((v, i) => {
        const isRight = i >= Math.floor(n / 2);
        const c = isRight ? rightColor : leftColor;
        return (
          <div
            key={i}
            style={{
              width: bw,
              height: Math.max(14, Math.round(v * height)),
              borderRadius: bw,
              background: `linear-gradient(180deg, #FFFFFF 0%, ${c} 65%, ${c}44 100%)`,
              boxShadow: `0 0 18px ${c}88`,
            }}
          />
        );
      })}
    </div>
  );
};

const BrandHeader: React.FC<{ dark: boolean; badge: string }> = ({ dark, badge }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "10px 26px 10px 12px",
        borderRadius: 999,
        backgroundColor: dark ? "rgba(15, 23, 42, 0.82)" : "rgba(9, 13, 24, 0.92)",
        border: dark ? "1.5px solid rgba(255,255,255,0.22)" : "1.5px solid rgba(15,23,42,0.12)",
        boxShadow: "0 10px 28px rgba(0,0,0,0.28)",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          overflow: "hidden",
          border: "2px solid #38BDF8",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Img src={staticFile("ep04_oneshot/panda_avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: "#FFFFFF", letterSpacing: 1.5 }}>
        熊猫怪兽AI日记
      </span>
    </div>

    <div
      style={{
        padding: "12px 26px",
        borderRadius: 999,
        backgroundColor: dark ? "rgba(239,68,68,0.18)" : "rgba(37,99,235,0.12)",
        border: dark ? "2px solid #FB7185" : "2px solid #2563EB",
        fontFamily: FONT_MONO,
        fontSize: 24,
        fontWeight: 900,
        color: dark ? "#FDA4AF" : "#1D4ED8",
        letterSpacing: 1.2,
      }}
    >
      {badge}
    </div>
  </div>
);

// ============================================================================
// 1. 抖音专属封面 (3:4 · 1080x1440) — 暗黑红蓝强冲击爆发风
// ============================================================================
export const Ep04CoverDouyin: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(160deg, #060812 0%, #110B1B 48%, #070B16 100%)",
      padding: "56px 64px 62px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      overflow: "hidden",
    }}
  >
    {/* Subtle grid + crimson/cyan radial ambient energy */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: -180,
        top: 180,
        width: 760,
        height: 760,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(56,189,248,0.28) 0%, transparent 68%)",
        filter: "blur(30px)",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: -180,
        top: 420,
        width: 820,
        height: 820,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(239,68,68,0.34) 0%, transparent 68%)",
        filter: "blur(36px)",
      }}
    />

    <div style={{ position: "relative", zIndex: 2 }}>
      <BrandHeader dark badge="SEED TTS 3.0 实测" />

      {/* Giant 2-Line Click-Magnet Headline */}
      <div style={{ marginTop: 46, textAlign: "center" }}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 138,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.06,
            letterSpacing: -2,
            textShadow: "0 14px 44px rgba(0,0,0,0.7)",
          }}
        >
          AI 配音
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 134,
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: -2,
            marginTop: 8,
            background: "linear-gradient(90deg, #FDE047 0%, #FB7185 52%, #EF4444 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 12px 36px rgba(239,68,68,0.5))",
          }}
        >
          竟然会变脸？
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 36,
            fontWeight: 800,
            color: "#E2E8F0",
            marginTop: 22,
            letterSpacing: 1,
          }}
        >
          一句话里小声说话 · 突然笑出声 · 秒切多国方言
        </div>
      </div>
    </div>

    {/* Center Floating Audio-Theater Showcase Card */}
    <div
      style={{
        position: "relative",
        zIndex: 2,
        borderRadius: 34,
        background: "linear-gradient(160deg, rgba(12,18,34,0.92), rgba(26,11,18,0.94))",
        border: "3px solid rgba(251,113,133,0.55)",
        boxShadow: "0 30px 90px rgba(0,0,0,0.78), 0 0 60px rgba(239,68,68,0.28)",
        padding: "34px 36px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 26,
      }}
    >
      {/* Inline Tag Pills */}
      <div style={{ display: "flex", gap: 16 }}>
        {[
          { t: "[whispering] 小声说话", c: "#34D399" },
          { t: "[laughs] 自然笑声", c: "#FBBF24" },
          { t: "[excited] 秒变脸", c: "#FB7185" },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: `${p.c}22`,
              border: `2px solid ${p.c}`,
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 900,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            {p.t}
          </div>
        ))}
      </div>

      {/* Dual-Emotion Contrast Strip */}
      <div style={{ display: "flex", gap: 20, width: "100%" }}>
        <div
          style={{
            flex: 1,
            padding: "22px 24px",
            borderRadius: 20,
            backgroundColor: "rgba(56,189,248,0.14)",
            border: "2px solid #38BDF8",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#38BDF8" }}>[soft] 前半句温柔</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 8 }}>
            今天的火锅真好吃～
          </div>
        </div>
        <div
          style={{
            flex: 1,
            padding: "22px 24px",
            borderRadius: 20,
            backgroundColor: "rgba(239,68,68,0.2)",
            border: "2px solid #EF4444",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#FCA5A5" }}>[excited] 瞬间爆裂</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 8 }}>
            但是实在太辣了！！
          </div>
        </div>
      </div>

      <CoverWave leftColor="#38BDF8" rightColor="#EF4444" width={840} height={126} />
    </div>

    {/* Bottom 3 High-Impact Pillars */}
    <div style={{ position: "relative", zIndex: 2, display: "flex", gap: 20 }}>
      {[
        { big: "500+", sub: "内置预设音色", c: "#38BDF8" },
        { big: "100+", sub: "四川话/粤语/日语", c: "#FBBF24" },
        { big: "技能包", sub: "丢进 AI 直接写词", c: "#34D399" },
      ].map((m, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            padding: "24px 18px",
            borderRadius: 22,
            backgroundColor: "rgba(15,23,42,0.88)",
            border: `2px solid ${m.c}88`,
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 52, fontWeight: 900, color: m.c, lineHeight: 1.05 }}>{m.big}</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800, color: "#E2E8F0", marginTop: 8 }}>{m.sub}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ============================================================================
// 2. 小红书专属封面 (3:4 · 1080x1440) — 亮白高级大字报 + 真实工作台卡片
// ============================================================================
export const Ep04CoverXiaohongshu: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(160deg, #FAFBFD 0%, #EEF3FA 55%, #E4ECF8 100%)",
      padding: "56px 64px 62px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.05) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
      }}
    />

    <div style={{ position: "relative", zIndex: 2 }}>
      <BrandHeader dark={false} badge="保姆级实操 · 建议收藏" />

      {/* Crisp Editorial Giant Title */}
      <div style={{ marginTop: 44, textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: FONT_SANS, fontSize: 118, fontWeight: 900, color: "#0B1120", letterSpacing: -3 }}>
            Seed TTS
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 126, fontWeight: 900, color: "#2563EB", letterSpacing: -4 }}>
            3.0
          </span>
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 14,
            padding: "16px 42px",
            borderRadius: 22,
            backgroundColor: "#0B1120",
            color: "#FFFFFF",
            fontFamily: FONT_SANS,
            fontSize: 74,
            fontWeight: 900,
            letterSpacing: 1,
            boxShadow: "0 18px 46px rgba(11,17,32,0.28)",
          }}
        >
          情绪配音 + AI 技能
        </div>
      </div>

      {/* Vivid Multi-Color Feature Chips */}
      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 30 }}>
        {[
          { t: "四川话 · 粤语 · 日语", bg: "#FEF3C7", bd: "#D97706", fg: "#92400E" },
          { t: "小声说话 · 笑声 · 叹息", bg: "#D1FAE5", bd: "#059669", fg: "#065F46" },
          { t: "一句内瞬间变脸", bg: "#FFE4E6", bd: "#E11D48", fg: "#9F1239" },
        ].map((ch, i) => (
          <div
            key={i}
            style={{
              padding: "10px 20px",
              borderRadius: 12,
              backgroundColor: ch.bg,
              border: `2px solid ${ch.bd}`,
              fontFamily: FONT_SANS,
              fontSize: 24,
              fontWeight: 900,
              color: ch.fg,
            }}
          >
            {ch.t}
          </div>
        ))}
      </div>
    </div>

    {/* Elevated Real Workbench + Doubao Skill Proof Card */}
    <div
      style={{
        position: "relative",
        zIndex: 2,
        borderRadius: 30,
        backgroundColor: "#FFFFFF",
        border: "3px solid #FFFFFF",
        boxShadow: "0 28px 76px rgba(15,23,42,0.20), 0 0 0 1px rgba(15,23,42,0.08)",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: 470, overflow: "hidden" }}>
        <Img
          src={staticFile("ep04_full/real_ws_sichuan.png")}
          style={{
            width: "112%",
            height: "auto",
            position: "absolute",
            left: -20,
            top: -12,
          }}
        />
        {/* Floating Dark Skill Shortcut Badge */}
        <div
          style={{
            position: "absolute",
            right: 22,
            bottom: 22,
            width: 440,
            padding: "20px 24px",
            borderRadius: 20,
            backgroundColor: "rgba(9,13,24,0.94)",
            border: "2.5px solid #FBBF24",
            boxShadow: "0 18px 46px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 900, color: "#FBBF24" }}>
            🤖 AI 配音技能一键出词
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
            输入「A2 B2 C1 + 台词」
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, color: "#34D399", marginTop: 6 }}>
            自动生成 [happy] / [soft] 提示词
          </div>
        </div>
      </div>
    </div>

    {/* Bottom Clean 3-Card Summary */}
    <div style={{ position: "relative", zIndex: 2, display: "flex", gap: 20 }}>
      {[
        { big: "500+ 音色", sub: "内置预设直接用", c: "#2563EB" },
        { big: "100+ 方言", sub: "自动识别 / 手动指定", c: "#D97706" },
        { big: "零门槛", sub: "资源库直达 + 技能包", c: "#059669" },
      ].map((m, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            padding: "24px 18px",
            borderRadius: 22,
            backgroundColor: "#FFFFFF",
            border: "1.5px solid rgba(15,23,42,0.10)",
            boxShadow: "0 12px 30px rgba(15,23,42,0.08)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 40, fontWeight: 900, color: m.c }}>{m.big}</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: "#334155", marginTop: 6 }}>{m.sub}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ============================================================================
// 3. B站专属横屏封面 (16:9 · 1920x1080) — 暗黑极客双栏 + 右下角时长安全留白
// ============================================================================
export const Ep04CoverBilibili: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(135deg, #050814 0%, #0D1428 52%, #140B1A 100%)",
      padding: "54px 72px",
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 120,
        width: 820,
        height: 820,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 68%)",
        filter: "blur(32px)",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: -80,
        top: 80,
        width: 900,
        height: 900,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(239,68,68,0.28) 0%, transparent 68%)",
        filter: "blur(40px)",
      }}
    />

    {/* LEFT COLUMN: High-Impact Typography & Metrics */}
    <div
      style={{
        position: "relative",
        zIndex: 2,
        width: 960,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top Brand Pill */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 24px 8px 10px",
            borderRadius: 999,
            backgroundColor: "rgba(15,23,42,0.88)",
            border: "1.5px solid rgba(255,255,255,0.22)",
          }}
        >
          <div style={{ width: 42, height: 42, borderRadius: "50%", overflow: "hidden", border: "2px solid #38BDF8" }}>
            <Img src={staticFile("ep04_oneshot/panda_avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, color: "#FFFFFF", letterSpacing: 1.2 }}>
            熊猫怪兽AI日记
          </span>
        </div>
        <div
          style={{
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(56,189,248,0.16)",
            border: "2px solid #38BDF8",
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 900,
            color: "#7DD3FC",
          }}
        >
          SEED TTS 3.0 保姆级实测
        </div>
      </div>

      {/* Giant 3-Line Bilibili Click Title */}
      <div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 112,
            fontWeight: 900,
            lineHeight: 1.08,
            color: "#FFFFFF",
            letterSpacing: -2,
          }}
        >
          一句话<span style={{ color: "#FB7185" }}>秒变脸</span>！
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 108,
            fontWeight: 900,
            lineHeight: 1.12,
            color: "#38BDF8",
            letterSpacing: -2,
            marginTop: 6,
          }}
        >
          AI 情绪配音实战
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 64,
            fontWeight: 900,
            color: "#FBBF24",
            marginTop: 18,
          }}
        >
          附自动写提示词 AI 技能包
        </div>

        {/* 3 Glowing Inline Tags */}
        <div style={{ display: "flex", gap: 16, marginTop: 34 }}>
          {[
            { t: "[whispering] 小声说话", c: "#34D399" },
            { t: "[laughs] 笑声叹息", c: "#FBBF24" },
            { t: "四川话 · 日语实测", c: "#FB7185" },
          ].map((tag, i) => (
            <div
              key={i}
              style={{
                padding: "12px 22px",
                borderRadius: 14,
                backgroundColor: `${tag.c}20`,
                border: `2px solid ${tag.c}`,
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 900,
                color: "#FFFFFF",
              }}
            >
              {tag.t}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom-Left 3 Crisp Specs */}
      <div style={{ display: "flex", gap: 22 }}>
        {[
          { big: "500+", sub: "预设音色", c: "#38BDF8" },
          { big: "100+", sub: "方言口音", c: "#FBBF24" },
          { big: "SSML", sub: "毫秒精准停顿", c: "#34D399" },
        ].map((m, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              padding: "18px 20px",
              borderRadius: 18,
              backgroundColor: "rgba(15,23,42,0.86)",
              border: `2px solid ${m.c}77`,
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 12,
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 44, fontWeight: 900, color: m.c }}>{m.big}</span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800, color: "#E2E8F0" }}>{m.sub}</span>
          </div>
        ))}
      </div>
    </div>

    {/* RIGHT COLUMN: Layered Real Seed TTS + Real Doubao + Live Dual-Emotion Spectrum (Leaves bottom-right clear for Bilibili duration pill!) */}
    <div
      style={{
        position: "relative",
        zIndex: 2,
        width: 780,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        gap: 24,
        paddingTop: 10,
      }}
    >
      {/* Card 1: Real Seed TTS Workbench */}
      <div
        style={{
          borderRadius: 22,
          overflow: "hidden",
          border: "2.5px solid rgba(56,189,248,0.65)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
          height: 360,
          position: "relative",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Img src={staticFile("ep04_full/real_ws_sichuan.png")} style={{ width: "100%", height: "auto", display: "block" }} />
        <div
          style={{
            position: "absolute",
            right: 16,
            top: 16,
            padding: "8px 18px",
            borderRadius: 10,
            backgroundColor: "rgba(9,13,24,0.92)",
            border: "2px solid #38BDF8",
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 900,
            color: "#38BDF8",
          }}
        >
          Seed TTS 3.0 真实工作台
        </div>
      </div>

      {/* Card 2: Real Doubao Skill Auto-Prompt */}
      <div
        style={{
          borderRadius: 22,
          overflow: "hidden",
          border: "2.5px solid rgba(251,191,36,0.7)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
          height: 320,
          position: "relative",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Img
          src={staticFile("ep04_oneshot/real_db_sc_out.png")}
          style={{ width: "126%", height: "auto", position: "absolute", left: -170, top: -180 }}
        />
        <div
          style={{
            position: "absolute",
            right: 16,
            top: 16,
            padding: "8px 18px",
            borderRadius: 10,
            backgroundColor: "rgba(9,13,24,0.92)",
            border: "2px solid #FBBF24",
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 900,
            color: "#FBBF24",
          }}
        >
          AI 技能 · 输入编号直出提示词
        </div>
      </div>

      {/* Card 3: Compact Dual-Emotion Spectrum Bar (Positioned left-aligned to keep bottom-right corner 100% clear for Bilibili 04:56 badge!) */}
      <div
        style={{
          width: 600,
          padding: "20px 28px",
          borderRadius: 20,
          background: "linear-gradient(135deg, rgba(12,18,34,0.95), rgba(40,12,20,0.92))",
          border: "2.5px solid rgba(251,113,133,0.65)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
          <span style={{ color: "#38BDF8" }}>[soft] 温柔</span> ➔ <span style={{ color: "#EF4444" }}>[excited] 秒变脸</span>
        </div>
        <CoverWave leftColor="#38BDF8" rightColor="#EF4444" width={540} height={82} />
      </div>
    </div>
  </AbsoluteFill>
);
