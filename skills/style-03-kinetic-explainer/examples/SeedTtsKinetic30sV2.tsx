import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CursorClickButton } from "./KineticExplainerKit";

// ══════════════════════════════════════════════════════════════════════════════
// SeedTtsKinetic30sV2 · 空间极简（单焦点）× 时间极活（3 秒一视觉刷新小剧场）
// 规格：1920 × 1080 / 30fps / 900 帧（30.00s）
// 杜绝静态 PPT 僵硬感：每 0.8s–1.5s 必有物理状态翻转 / 色彩情绪撞击 / 因果演戏，
// 同时严守单焦点 70% 留白、3-7 字极短胶囊与 OCR 精准坐标，既 100% 看得懂又让人划不走！
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_SMOOTH = Easing.inOut(Easing.cubic);

const FONT_SANS = '"Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", sans-serif';
const FONT_MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

const NAV_STEPS = [
  { id: 1, label: "痛点反杀" },
  { id: 2, label: "技能合成" },
  { id: 3, label: "豆包实操" },
  { id: 4, label: "配音直出" },
];

// ── 左侧常驻极淡目录导航条 + 左下主讲徽章 ──
const LeftTocRail: React.FC<{ activeStep: number; doneUntil: number }> = ({ activeStep, doneUntil }) => (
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
      <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, color: "#94A3B8", letterSpacing: 1 }}>
        SEED TTS 3.0
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 24, paddingLeft: 6 }}>
        <div style={{ position: "absolute", left: 12, top: 10, bottom: 10, width: 2, background: "#E2E8F0" }} />
        {NAV_STEPS.map((st) => {
          const isActive = st.id === activeStep;
          const isDone = st.id <= doneUntil;
          return (
            <div key={st.id} style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: isActive ? "#2563EB" : isDone ? "#10B981" : "#CBD5E1",
                  boxShadow: isActive ? "0 0 0 5px rgba(37,99,235,0.18)" : "none",
                  zIndex: 2,
                }}
              />
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isActive ? 20 : 17,
                  fontWeight: isActive ? 900 : 600,
                  color: isActive ? "#0F172A" : isDone ? "#64748B" : "#94A3B8",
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
          fontFamily: FONT_SANS,
          fontSize: 22,
          fontWeight: 900,
          color: "#F8FAFC",
        }}
      >
        熊
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: FONT_SANS, fontSize: 15, fontWeight: 800, color: "#334155" }}>熊猫怪兽</span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: "#94A3B8" }}>AI 实操日记</span>
      </div>
    </div>
  </div>
);

const ShortPill: React.FC<{ text: string; bg?: string; color?: string; style?: React.CSSProperties }> = ({
  text,
  bg = "#2563EB",
  color = "#FFFFFF",
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "8px 18px",
      borderRadius: 10,
      background: bg,
      color,
      fontFamily: FONT_SANS,
      fontSize: 22,
      fontWeight: 800,
      letterSpacing: 0.5,
      boxShadow: "0 10px 26px rgba(15,23,42,0.20)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {text}
  </div>
);

const KineticCaption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spr = spring({ frame, fps, config: { damping: 20, stiffness: 280, mass: 0.6 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 220,
        right: 80,
        bottom: 40,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
        opacity: Math.min(1, spr * 1.4),
        transform: `translateY(${(1 - spr) * 10}px)`,
      }}
    >
      <div
        style={{
          padding: "11px 28px",
          borderRadius: 14,
          background: "rgba(15, 23, 42, 0.90)",
          color: "#FFFFFF",
          fontFamily: FONT_SANS,
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 1,
          boxShadow: "0 14px 32px rgba(15,23,42,0.22)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ── 剧场 1（f0–f84，0.0–2.8s）：橙红斜印章暴击砸下（微震屏！）-> 毛玻璃闪切「给我 30 秒」 ──
const Scene1StampSlamAndPromise: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // f10 砸章冲击弹簧 + 4 帧微震屏
  const stampSpr = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 11, stiffness: 320, mass: 0.7 } });
  const stampScale = interpolate(stampSpr, [0, 1], [2.4, 1.0], CL);
  const shakeX = frame >= 12 && frame <= 18 ? Math.sin(frame * 9) * (18 - frame) * 1.4 : 0;
  const shakeY = frame >= 12 && frame <= 18 ? Math.cos(frame * 11) * (18 - frame) * 1.1 : 0;

  // f44 切换「给我 30 秒」毛玻璃弹框
  const modalP = spring({ frame: Math.max(0, frame - 44), fps, config: { damping: 15, stiffness: 260 } });
  const isModal = frame >= 44;

  return (
    <div
      style={{
        position: "absolute",
        left: 210,
        right: 60,
        top: 44,
        bottom: 114,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      {/* 底板：清晰呈现英文标签痛点页（在弹框出现时柔化退虚） */}
      <div
        style={{
          position: "relative",
          width: 1220,
          height: 680,
          borderRadius: 28,
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 28px 78px rgba(15,23,42,0.10)",
          padding: 44,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
          filter: isModal ? "blur(7px)" : "none",
          opacity: isModal ? 0.52 : 1,
          transform: `scale(${interpolate(frame, [0, 44], [0.97, 1.02], CL)})`,
        }}
      >
        <Img src={staticFile("seedtts_preview/02_tags_bar.png")} style={{ width: "100%", borderRadius: 14, border: "1px solid #E2E8F0" }} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {["[whispering]", "[reassuring]", "[clears throat]", "[hurried]", "[sighs]", "zh-CN-x-sichuan", "<break time='400ms'/>"].map((t, i) => (
            <div
              key={i}
              style={{
                padding: "12px 22px",
                borderRadius: 12,
                background: "#F8FAFC",
                border: "1.5px solid #CBD5E1",
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 700,
                color: "#475569",
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>

      {/* 橙红高饱和斜砸章：满屏英文标签？ */}
      {frame >= 10 && !isModal && (
        <div
          style={{
            position: "absolute",
            padding: "28px 66px",
            borderRadius: 24,
            background: "linear-gradient(135deg, #F97316 0%, #EA580C 100%)",
            color: "#FFFFFF",
            fontFamily: FONT_SANS,
            fontSize: 82,
            fontWeight: 900,
            letterSpacing: 3,
            boxShadow: "0 30px 75px rgba(234,88,12,0.42)",
            transform: `rotate(-3.5deg) scale(${stampScale})`,
            opacity: Math.min(1, stampSpr * 2),
          }}
        >
          满屏英文标签？
        </div>
      )}

      {/* 毛玻璃极简承诺卡：给我 30 秒 */}
      {isModal && (
        <div
          style={{
            position: "absolute",
            padding: "54px 96px",
            borderRadius: 30,
            background: "rgba(255, 255, 255, 0.96)",
            border: "2px solid #E2E8F0",
            boxShadow: "0 34px 90px rgba(15,23,42,0.16)",
            transform: `scale(${0.84 + modalP * 0.16})`,
            opacity: Math.min(1, modalP * 1.6),
            fontFamily: FONT_SANS,
            fontSize: 84,
            fontWeight: 900,
            color: "#0F172A",
            display: "flex",
            alignItems: "baseline",
            gap: 14,
          }}
        >
          <span>给我</span>
          <span style={{ color: "#2563EB", fontSize: 108, fontFamily: '"Arial Black", sans-serif' }}>30</span>
          <span>秒</span>
        </div>
      )}
    </div>
  );
};

// ── 剧场 2（f84–f222，2.8s–7.4s）：松松同款「圆环飙红警报 -> 开关咔哒拨蓝反杀归绿 + 返工×3 划叉变 ×1」 ──
const Scene2SwitchReversalDrama: React.FC = () => {
  const frame = useCurrentFrame(); // 0..138 (4.6s)
  const { fps } = useVideoConfig();

  // f0–f48: 手写标签翻车率一路飙升 15% -> 88%（变警戒橙红！）
  // f52: 右侧开关咔哒拨成电光蓝 ON！
  // f52–f86: 左侧圆环剧烈反杀回落 88% -> 0%（变爽感翠绿！）
  // f84–f120: 开关下方 3 张返工单跳出，前 2 张瞬间被红叉划掉，第 3 张亮绿勾！
  const isOn = frame >= 52;
  const switchP = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 14, stiffness: 300 } });

  const pct = !isOn
    ? Math.round(interpolate(frame, [4, 46], [15, 88], { ...CL, easing: EASE_CINE }))
    : Math.round(interpolate(frame, [52, 82], [88, 0], { ...CL, easing: EASE_CINE }));

  const ringColor = !isOn ? (pct > 55 ? "#EF4444" : "#F97316") : pct < 25 ? "#10B981" : "#2563EB";
  const circ = 2 * Math.PI * 108;
  const dashOffset = circ * (1 - (isOn && pct === 0 ? 1 : Math.max(0.06, pct / 100)));

  const slashP = interpolate(frame, [96, 112], [0, 1], { ...CL, easing: EASE_CINE });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 44, bottom: 114, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 1220,
          height: 620,
          borderRadius: 32,
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 28px 80px rgba(15,23,42,0.09)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* 左半舞台：动态圆环仪表（红警报 -> 绿反杀） */}
        <div style={{ width: 520, borderRight: "1.5px solid #F1F5F9", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: "#64748B" }}>
            {isOn ? "开技能后 · 出错率" : "手写英文标签 · 翻车率"}
          </div>

          <div style={{ position: "relative", width: 260, height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={260} height={260} style={{ transform: "rotate(-90deg)" }}>
              <circle cx={130} cy={130} r={108} fill="none" stroke="#F1F5F9" strokeWidth={22} />
              <circle
                cx={130}
                cy={130}
                r={108}
                fill="none"
                stroke={ringColor}
                strokeWidth={22}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div style={{ position: "absolute", fontFamily: '"Arial Black", sans-serif', fontSize: 74, fontWeight: 900, color: ringColor }}>
              {isOn && pct === 0 ? "0%" : `${pct}%`}
            </div>
          </div>

          <ShortPill
            text={isOn && pct < 15 ? "大白话一次直出 ✓" : "背错一个就废掉"}
            bg={isOn && pct < 15 ? "#10B981" : "#EF4444"}
            style={{ boxShadow: "none" }}
          />
        </div>

        {/* 右半舞台：物理拨动开关 + 3 张返工单划叉爽感演化 */}
        <div style={{ flex: 1, padding: "54px 62px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* 顶部大标题 + 咔哒拨蓝开关 */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 48, fontWeight: 900, color: "#0F172A" }}>Seed TTS 技能</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: "#64748B", marginTop: 6 }}>
                {isOn ? "AI 自动补齐标签 + 方言设置" : "未启用 · 自己手动查文档写标签"}
              </div>
            </div>

            {/* 物理感大开关 */}
            <div
              style={{
                position: "relative",
                width: 132,
                height: 68,
                borderRadius: 999,
                background: isOn ? "#2563EB" : "#CBD5E1",
                boxShadow: isOn ? "0 10px 30px rgba(37,99,235,0.42)" : "inset 0 2px 6px rgba(0,0,0,0.12)",
                padding: 7,
              }}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.22)",
                  transform: `translateX(${switchP * 64}px)`,
                }}
              />
            </div>
          </div>

          {/* 底部返工单演化：3 张单子跳出 -> 前 2 张红叉划掉 -> 第 3 张亮绿勾 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", gap: 22 }}>
              {["第 1 版", "第 2 版", "1 步成品"].map((lbl, idx) => {
                const pop = spring({ frame: Math.max(0, frame - (78 + idx * 6)), fps, config: { damping: 15, stiffness: 260 } });
                const isBad = idx < 2;
                const isGood = idx === 2 && frame >= 106;
                return (
                  <div
                    key={idx}
                    style={{
                      position: "relative",
                      flex: 1,
                      height: 158,
                      borderRadius: 18,
                      background: isGood ? "#ECFDF5" : "#F8FAFC",
                      border: isGood ? "2.5px solid #10B981" : "1.5px solid #CBD5E1",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      opacity: frame >= 78 ? Math.min(1, pop * 1.5) : 0,
                      transform: `scale(${0.84 + pop * 0.16})`,
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800, color: isGood ? "#047857" : "#475569" }}>{lbl}</span>
                    {isGood && <span style={{ fontSize: 42, color: "#10B981", fontWeight: 900 }}>✓</span>}
                    {isBad && slashP > 0 && (
                      <svg width={120} height={100} style={{ position: "absolute", pointerEvents: "none" }}>
                        <line x1={20} y1={16} x2={20 + 80 * slashP} y2={16 + 68 * slashP} stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
                        <line x1={100} y1={16} x2={100 - 80 * slashP} y2={16 + 68 * slashP} stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, color: frame >= 106 ? "#047857" : "#64748B" }}>
                {frame >= 106 ? "试错 ×3  →  1 次直接出稿 ✓" : "以前经常反复试错返工"}
              </span>
              {frame >= 106 && <ShortPill text="省 80% 折腾" bg="#10B981" style={{ boxShadow: "none" }} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 剧场 3（f222–f342，7.4s–11.4s）：松松同款「3 块彩色积木依次飞进蓝色技能大脑被吞掉 -> 吐出翠绿成品」 ──
const Scene3BlocksIntoBrain: React.FC = () => {
  const frame = useCurrentFrame(); // 0..120 (4.0s)
  const { fps } = useVideoConfig();

  const blocks = [
    { label: "语气 · 开心", color: "#F97316", bg: "#FFF7ED", popAt: 2, start: 14, arrive: 30, y0: -146 },
    { label: "方言 · 四川话", color: "#2563EB", bg: "#EFF6FF", popAt: 5, start: 28, arrive: 44, y0: 0 },
    { label: "台词 · 吃火锅", color: "#7C3AED", bg: "#F5F3FF", popAt: 8, start: 42, arrive: 58, y0: 146 },
  ];

  // 大脑每次吞下积木就脉冲弹跳一次！
  let brainBump = 0;
  blocks.forEach((b) => {
    const dt = frame - b.arrive;
    if (dt >= 0 && dt <= 14) {
      brainBump += Math.sin((dt / 14) * Math.PI) * 0.13;
    }
  });
  const countAbsorbed = blocks.filter((b) => frame >= b.arrive).length;
  const outPop = spring({ frame: Math.max(0, frame - 64), fps, config: { damping: 14, stiffness: 240 } });
  const brainShiftX = interpolate(frame, [58, 72], [40, -250], { ...CL, easing: EASE_SMOOTH });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 44, bottom: 114, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 1380, height: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* 左侧先亮齐 3 块彩色大白话积木 -> 依次沿抛物线被吸入大脑！ */}
        {blocks.map((b, idx) => {
          const introPop = spring({ frame: Math.max(0, frame - b.popAt), fps, config: { damping: 15, stiffness: 260 } });
          const flyP = interpolate(frame, [b.start, b.arrive], [0, 1], { ...CL, easing: EASE_CINE });
          const x = interpolate(flyP, [0, 1], [-390, 40], CL);
          const y = interpolate(flyP, [0, 1], [b.y0, 0], CL) - Math.sin(flyP * Math.PI) * 48;
          const sc = (0.78 + introPop * 0.22) * interpolate(flyP, [0, 0.72, 1], [1.0, 0.94, 0.22], CL);
          const op = frame < b.popAt ? 0 : Math.min(1, introPop * 1.6) * interpolate(flyP, [0, 0.82, 1], [1, 1, 0], CL);
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${sc})`,
                opacity: op,
                padding: "18px 32px",
                borderRadius: 16,
                background: b.bg,
                border: `2.5px solid ${b.color}`,
                boxShadow: `0 16px 36px ${b.color}28`,
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 900,
                color: b.color,
                whiteSpace: "nowrap",
                zIndex: 10,
              }}
            >
              {b.label}
            </div>
          );
        })}

        {/* 中央电光蓝「技能大脑」核心（每次吞积木就跳动 + 计数器飙升） */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) translateX(${brainShiftX}px) scale(${1 + brainBump})`,
            width: 220,
            height: 220,
            borderRadius: 48,
            background: countAbsorbed === 3 ? "linear-gradient(135deg, #2563EB 0%, #10B981 100%)" : "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)",
            boxShadow: "0 26px 70px rgba(37,99,235,0.34)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            color: "#FFFFFF",
            zIndex: 15,
          }}
        >
          <span style={{ fontFamily: FONT_SANS, fontSize: 38, fontWeight: 900 }}>技能大脑</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, opacity: 0.9 }}>
            {countAbsorbed === 3 ? "合成完成 ✓" : `装入 ${countAbsorbed} / 3`}
          </span>
        </div>

        {/* 右侧喷涌吐出的翠绿规范配音稿成品块（f64 弹出！） */}
        {frame >= 62 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(-50%, -50%) translateX(${interpolate(outPop, [0, 1], [-80, 230], CL)}px) scale(${0.75 + outPop * 0.25})`,
              opacity: Math.min(1, outPop * 1.6),
              width: 620,
              padding: "36px 42px",
              borderRadius: 26,
              background: "#FFFFFF",
              border: "2.5px solid #10B981",
              boxShadow: "0 26px 72px rgba(16,185,129,0.18)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              zIndex: 12,
            }}
          >
            <ShortPill text="自动合成规范稿 ✓" bg="#10B981" style={{ alignSelf: "flex-start", boxShadow: "none" }} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 36, fontWeight: 900, color: "#0F172A", background: "#ECFDF5", padding: "14px 20px", borderRadius: 12 }}>
              [happy] 今天我们去吃火锅
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <ShortPill text="方言提示" bg="#FEF3C7" color="#B45309" style={{ fontSize: 18, padding: "5px 12px", boxShadow: "none" }} />
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, color: "#334155" }}>高级设置 → 选「四川话」</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── 视觉刷新：空心线稿数字 -> 第 12 帧瞬间注满电光蓝实心体冲击（松松 `hf1` Row 6 同款！） ──
const HollowToSolidChapter: React.FC<{ num: string; sub: string; title: string; desc: string }> = ({ num, sub, title, desc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isFilled = frame >= 12;
  const fillPunch = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 12, stiffness: 320 } });
  const textIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 18, stiffness: 240 } });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
        <div
          style={{
            fontFamily: '"Arial Black", "Helvetica Neue", sans-serif',
            fontSize: 186,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: -6,
            color: isFilled ? "#2563EB" : "transparent",
            WebkitTextStroke: isFilled ? "0px transparent" : "4px #2563EB",
            transform: `scale(${isFilled ? 1 + (1 - fillPunch) * 0.16 : interpolate(frame, [0, 12], [0.88, 1.0], CL)})`,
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
          <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: "#64748B", letterSpacing: 2 }}>{sub}</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 74, fontWeight: 900, color: "#0F172A", paddingBottom: 14, borderBottom: "5px solid #2563EB", lineHeight: 1.1 }}>
            {title}
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: "#64748B", marginTop: 4 }}>{desc}</div>
        </div>
      </div>
    </div>
  );
};

// ── 实景活操作 #1（f390–f525，13.0–17.5s）：豆包推进 -> 柔和聚光灯聚焦文件 -> 实地慢敲大白话 + 绿勾已装载！ ──
const Scene5LiveDoubaoAction: React.FC = () => {
  const frame = useCurrentFrame(); // 0..135 (4.5s)
  const VW = 1580;
  const VH = 840;
  const spotP = interpolate(frame, [34, 52], [0, 1], { ...CL, easing: EASE_SMOOTH });
  const scale = interpolate(spotP, [0, 1], [1.56, 2.28], CL);
  const fx = interpolate(spotP, [0, 1], [512, 428], CL);
  const fy = interpolate(spotP, [0, 1], [274, 444], CL);
  const maskAlpha = interpolate(spotP, [0.15, 1], [0, 0.56], CL);

  // 严格钳位镜头边界：满画幅铺满圆角视口，彻底杜绝任何白边露底！
  const tx = Math.min(0, Math.max(VW - 1024 * scale, VW / 2 - fx * scale));
  const ty = Math.min(0, Math.max(VH - 547 * scale, VH / 2 - fy * scale));

  // f56–f96 在真实输入框下方行原地打字！
  const fullTxt = "A2 B2 C1 今天我们去吃火锅";
  const chars = Array.from(fullTxt);
  const shown = Math.min(chars.length, Math.floor(Math.max(0, frame - 56) / 2.2));
  const typed = chars.slice(0, shown).join("");
  const isSent = frame >= 104;

  return (
    <div style={{ position: "absolute", left: 220, right: 60, top: 42, bottom: 114, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          width: VW,
          height: VH,
          borderRadius: 24,
          overflow: "hidden",
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 26px 74px rgba(15,23,42,0.10)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1024,
            height: 547,
            transformOrigin: "0 0",
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          }}
        >
          <Img src={staticFile("seedtts_preview/04_doubao_upload.png")} style={{ width: 1024, height: 547, display: "block" }} />

          {/* 原地真实敲字盖在占位符位置（OCR 实测 y=482..497, x=287..494！） */}
          {frame >= 54 && (
            <div
              style={{
                position: "absolute",
                left: 282,
                top: 479,
                width: 270,
                height: 22,
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                fontFamily: FONT_SANS,
                fontSize: 13,
                fontWeight: 700,
                color: "#0F172A",
              }}
            >
              <span>{typed}</span>
              {!isSent && <span style={{ display: "inline-block", width: 2, height: 14, background: "#2563EB", marginLeft: 1 }} />}
            </div>
          )}

          {maskAlpha > 0.01 && (
            <svg width={1024} height={547} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <defs>
                <mask id="dbLiveMask">
                  <rect x={0} y={0} width={1024} height={547} fill="white" />
                  <rect x={270} y={420} width={290} height={86} rx={10} fill="black" />
                </mask>
              </defs>
              <rect x={0} y={0} width={1024} height={547} fill={`rgba(15, 23, 42, ${maskAlpha})`} mask="url(#dbLiveMask)" />
              <rect x={270} y={420} width={290} height={86} rx={10} fill="none" stroke={isSent ? "#10B981" : "#2563EB"} strokeWidth={3} opacity={spotP} />
            </svg>
          )}
        </div>

        {spotP < 0.35 && <ShortPill text="打开豆包工作台" bg="#0F172A" style={{ position: "absolute", top: 28, right: 32 }} />}
        {spotP >= 0.7 && (
          <ShortPill
            text={isSent ? "已发送 · 秒出稿 ✓" : "拖进技能 + 敲大白话"}
            bg={isSent ? "#10B981" : "#2563EB"}
            style={{ position: "absolute", left: 1126, top: 618 }}
          />
        )}
      </div>
    </div>
  );
};

// ── 实景活操作 #2（f570–f705，19.0–23.5s）：工作台推进 -> 聚光灯切稿子/四川话 -> 点击 + 实时 0->100% 进度条亮绿完成！ ──
const Scene7LiveWorkbenchProgress: React.FC = () => {
  const frame = useCurrentFrame(); // 0..135 (4.5s)
  const VW = 1580;
  const VH = 840;
  const spotIn = interpolate(frame, [26, 40], [0, 1], { ...CL, easing: EASE_SMOOTH });
  const step2P = interpolate(frame, [66, 80], [0, 1], { ...CL, easing: EASE_SMOOTH });

  const scale = spotIn < 0.99 ? interpolate(spotIn, [0, 1], [1.56, 1.98], CL) : interpolate(step2P, [0, 1], [1.98, 1.92], CL);
  const fx = spotIn < 0.99 ? interpolate(spotIn, [0, 1], [512, 310], CL) : interpolate(step2P, [0, 1], [310, 392], CL);
  const fy = spotIn < 0.99 ? interpolate(spotIn, [0, 1], [317, 112], CL) : interpolate(step2P, [0, 1], [112, 434], CL);

  const tx = Math.min(0, Math.max(VW - 1024 * scale, 760 - fx * scale));
  const ty = Math.min(0, Math.max(VH - 634 * scale, VH / 2 - fy * scale));

  const maskAlpha = interpolate(spotIn, [0.1, 1], [0, 0.60], CL);
  const holeX = interpolate(step2P, [0, 1], [70, 82], CL);
  const holeY = interpolate(step2P, [0, 1], [46, 396], CL);
  const holeW = interpolate(step2P, [0, 1], [460, 480], CL);
  const holeH = interpolate(step2P, [0, 1], [86, 74], CL);

  // 点击后真实极速加载进度条 f98 -> f124 (0% -> 100% 绿灯完成!)
  const isGenerating = frame >= 98;
  const genPct = Math.round(interpolate(frame, [98, 122], [0, 100], { ...CL, easing: EASE_CINE }));
  const isDone = genPct >= 100;

  return (
    <div style={{ position: "absolute", left: 220, right: 60, top: 42, bottom: 114, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          width: VW,
          height: VH,
          borderRadius: 24,
          overflow: "hidden",
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 26px 74px rgba(15,23,42,0.10)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1024,
            height: 634,
            transformOrigin: "0 0",
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          }}
        >
          <Img src={staticFile("seedtts_preview/06_workbench_sichuan.png")} style={{ width: 1024, height: 634, display: "block" }} />

          {maskAlpha > 0.01 && (
            <svg width={1024} height={634} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <defs>
                <mask id="wbLiveMask">
                  <rect x={0} y={0} width={1024} height={634} fill="white" />
                  <rect x={holeX} y={holeY} width={holeW} height={holeH} rx={10} fill="black" />
                </mask>
              </defs>
              <rect x={0} y={0} width={1024} height={634} fill={`rgba(15, 23, 42, ${maskAlpha})`} mask="url(#wbLiveMask)" />
              <rect x={holeX} y={holeY} width={holeW} height={holeH} rx={10} fill="none" stroke={step2P > 0.5 ? "#F59E0B" : "#2563EB"} strokeWidth={3.2} opacity={spotIn} />
            </svg>
          )}
        </div>

        {spotIn < 0.35 && <ShortPill text="粘回配音工作台" bg="#0F172A" style={{ position: "absolute", top: 28, right: 32 }} />}
        {spotIn >= 0.65 && step2P < 0.35 && <ShortPill text="稿子粘进这里 ✓" bg="#2563EB" style={{ position: "absolute", left: 1096, top: 152 }} />}

        {step2P >= 0.65 && (
          <div style={{ position: "absolute", right: 68, top: 454, transform: "translateY(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: 320 }}>
            <ShortPill text="选四川话 ✓" bg="#D97706" />
            {!isGenerating ? (
              <CursorClickButton label="点击生成" activeLabel="正在生成..." glideStartFrame={84} clickFrame={98} accent="#F59E0B" />
            ) : (
              <div
                style={{
                  width: 310,
                  padding: "18px 22px",
                  borderRadius: 16,
                  background: isDone ? "#10B981" : "#0F172A",
                  color: "#FFFFFF",
                  boxShadow: isDone ? "0 16px 40px rgba(16,185,129,0.45)" : "0 14px 36px rgba(0,0,0,0.40)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 22, fontWeight: 900 }}>
                  <span>{isDone ? "合成完成 ✓" : "生成语音中..."}</span>
                  <span style={{ fontFamily: FONT_MONO }}>{genPct}%</span>
                </div>
                <div style={{ width: "100%", height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
                  <div style={{ width: `${genPct}%`, height: "100%", background: isDone ? "#FFFFFF" : "#FBBF24", borderRadius: 4 }} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ── 剧场 8（f705–f828，23.5–27.6s）：剧烈明暗反转 -> 深炭黑单焦点听真实四川话原声！ ──
const Scene8DarkClimaxVoice: React.FC = () => {
  const frame = useCurrentFrame(); // 0..123 (24.00s = 局部 f15 起播真实四川话 -> f77 结束)
  const inOp = interpolate(frame, [0, 8], [0, 1], CL);
  const outOp = interpolate(frame, [114, 123], [1, 0], CL);

  const isPlaying = frame >= 14 && frame <= 82;
  const activeWave = interpolate(frame, [14, 20, 74, 82], [0, 1, 1, 0], CL);
  const line1Bright = interpolate(frame, [12, 18, 42, 48], [0.35, 1, 1, 0.28], CL);
  const line2Bright = interpolate(frame, [40, 48, 84, 92], [0.22, 1, 1, 0.94], CL);
  const line1Bg = interpolate(frame, [14, 20, 42, 48], [0, 1, 1, 0], CL);
  const line2Bg = interpolate(frame, [42, 48], [0, 1], CL);
  const bars = 36;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 44%, #151926 0%, #090B10 60%, #050608 100%)",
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
            <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, color: "#FEF3C7" }}>
              实测生成原声 · 四川话（开心）
            </span>
          </div>
          <ShortPill text="[happy]" bg="rgba(251,191,36,0.18)" color="#FBBF24" style={{ fontFamily: FONT_MONO, boxShadow: "none", border: "1px solid rgba(251,191,36,0.45)" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              padding: "20px 30px",
              borderRadius: 18,
              background: `rgba(45, 212, 191, ${0.15 * line1Bg})`,
              borderLeft: `5px solid rgba(45, 212, 191, ${line1Bg})`,
              opacity: line1Bright,
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontFamily: FONT_SANS,
              fontSize: 58,
              fontWeight: 900,
              color: "#F8FAFC",
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 42, color: "#5EEAD4" }}>[happy]</span>
            <span>今天我们</span>
          </div>

          <div
            style={{
              padding: "20px 30px",
              borderRadius: 18,
              background: `rgba(251, 191, 36, ${0.16 * line2Bg})`,
              borderLeft: `5px solid rgba(251, 191, 36, ${line2Bg})`,
              opacity: line2Bright,
              fontFamily: FONT_SANS,
              fontSize: 66,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 3,
              textShadow: line2Bg > 0.5 ? "0 0 28px rgba(251,191,36,0.40)" : "none",
            }}
          >
            去吃火锅！
          </div>
        </div>

        <div
          style={{
            height: 74,
            borderRadius: 16,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            padding: "0 32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 11,
          }}
        >
          {Array.from({ length: bars }).map((_, bi) => {
            const centerBoost = 1 - (Math.abs(bi - bars / 2) / (bars / 2)) * 0.45;
            const wave = 0.18 + 0.82 * Math.abs(Math.sin(frame * 0.52 + bi * 0.58) * 0.6 + Math.cos(frame * 0.34 - bi * 0.38) * 0.4);
            return (
              <div
                key={bi}
                style={{
                  width: 10,
                  height: isPlaying ? Math.max(8, wave * 52 * centerBoost * activeWave) : 8,
                  borderRadius: 5,
                  background: isPlaying ? "linear-gradient(180deg, #FEF3C7 0%, #FBBF24 55%, #D97706 100%)" : "rgba(148,163,184,0.25)",
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── 剧场 9（f828–f900，27.6–30.0s）：松松同款「空心星炸开橙红实心星 + 12 道放射线烟花 已收藏！」 ──
const Scene9StarBurstOutro: React.FC = () => {
  const frame = useCurrentFrame(); // 0..72 (f22 瞬间炸开！)
  const { fps } = useVideoConfig();
  const isBurst = frame >= 22;
  const burstSpr = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 10, stiffness: 280 } });
  const rayP = interpolate(frame, [22, 44], [0, 1], { ...CL, easing: EASE_CINE });

  return (
    <div style={{ position: "absolute", left: 210, right: 60, top: 0, bottom: 80, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
      <div style={{ position: "relative", width: 280, height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* 12 道橙红放射烟花射线 */}
        {isBurst && (
          <svg width={280} height={280} viewBox="0 0 280 280" style={{ position: "absolute", pointerEvents: "none" }}>
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i * 30 * Math.PI) / 180;
              const r1 = 76 + rayP * 28;
              const r2 = 96 + rayP * 40;
              return (
                <line
                  key={i}
                  x1={140 + Math.cos(ang) * r1}
                  y1={140 + Math.sin(ang) * r1}
                  x2={140 + Math.cos(ang) * r2}
                  y2={140 + Math.sin(ang) * r2}
                  stroke="#F97316"
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={1 - rayP * 0.85}
                />
              );
            })}
          </svg>
        )}

        {/* 空心星 -> 炸成实心橙红星！ */}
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
            stroke={isBurst ? "#EA580C" : "#94A3B8"}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 52,
          fontWeight: 900,
          color: isBurst ? "#EA580C" : "#475569",
          letterSpacing: 3,
        }}
      >
        {isBurst ? "已收藏 · 随时照着调 ✓" : "点个收藏"}
      </div>
    </div>
  );
};

const KINETIC_CAPTIONS: Array<{ from: number; to: number; text: string }> = [
  { from: 4, to: 42, text: "第一眼就被满屏英文标签劝退？" },
  { from: 45, to: 82, text: "给我 30 秒，教你用大白话直接搞定" },
  { from: 86, to: 136, text: "以前自己手写英文标签，错一个全废掉" },
  { from: 138, to: 220, text: "打开技能包开关，试错 3 次变 1 次直出" },
  { from: 224, to: 282, text: "把语气、方言、台词直接丢给技能大脑" },
  { from: 284, to: 340, text: "它直接帮你合成规范标签，还标好方言" },
  { from: 392, to: 444, text: "打开豆包，把技能文件拖进输入框" },
  { from: 446, to: 522, text: "敲一句大白话发送，秒出规范配音稿" },
  { from: 572, to: 634, text: "粘回工作台，选好「四川话」" },
  { from: 636, to: 702, text: "点一下生成，马上听地道原声" },
];

export const SeedTtsKinetic30sV2: React.FC = () => {
  const frame = useCurrentFrame();
  const activeStep = frame < 222 ? 1 : frame < 342 ? 2 : frame < 525 ? 3 : 4;
  const doneUntil = frame < 222 ? 0 : frame < 342 ? 1 : frame < 525 ? 2 : frame < 828 ? 3 : 4;
  const isDarkClimax = frame >= 705 && frame < 828;

  return (
    <AbsoluteFill style={{ background: "#F4F7FB", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(15,23,42,0.06) 1.3px, transparent 1.3px)",
          backgroundSize: "30px 30px",
        }}
      />

      {!isDarkClimax && <LeftTocRail activeStep={activeStep} doneUntil={doneUntil} />}

      <Sequence from={0} durationInFrames={84}><Scene1StampSlamAndPromise /></Sequence>
      <Sequence from={84} durationInFrames={138}><Scene2SwitchReversalDrama /></Sequence>
      <Sequence from={222} durationInFrames={120}><Scene3BlocksIntoBrain /></Sequence>
      <Sequence from={342} durationInFrames={48}><HollowToSolidChapter num="01" sub="第一步" title="豆包装技能" desc="拖进文件，直接用大白话出规范稿" /></Sequence>
      <Sequence from={390} durationInFrames={135}><Scene5LiveDoubaoAction /></Sequence>
      <Sequence from={525} durationInFrames={45}><HollowToSolidChapter num="02" sub="第二步" title="粘回工作台" desc="选好「四川话」，一键直出地道原声" /></Sequence>
      <Sequence from={570} durationInFrames={135}><Scene7LiveWorkbenchProgress /></Sequence>
      <Sequence from={705} durationInFrames={123}><Scene8DarkClimaxVoice /></Sequence>
      <Sequence from={828} durationInFrames={72}><Scene9StarBurstOutro /></Sequence>

      {KINETIC_CAPTIONS.map((c) => (
        <Sequence key={`${c.from}-${c.text}`} from={c.from} durationInFrames={c.to - c.from + 1}>
          <KineticCaption text={c.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
