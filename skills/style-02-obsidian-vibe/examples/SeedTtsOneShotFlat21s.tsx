import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CardDropIntoBox,
  CursorClickButton,
  OBSIDIAN_TOKENS,
  SlowTypewriterStage,
  VibeSubtitle,
  WireframeFlashReveal,
} from "./ObsidianVibeKit";

// ══════════════════════════════════════════════════════════════════════════════
// SeedTtsOneShotFlat21s · Style 02 v2.2 旗舰示范（零鱼眼纯平超清真·一镜到底）
// 规格：1080 × 1440（3:4 黄金竖屏原生直出，零畸变零边缘模糊） / 30fps / 630 帧（21.00s）
// 核心升级：
//   1) 彻底关闭鱼眼畸变，保留最丝滑的单一 3D 摄像机无限画布一镜到底；
//   2) 全程采用「呼吸空隙慢节奏」，绝不赶场；
//   3) NODE 02 完整演示三拍慢交互：卡片抛物线丢入 -> 慢速逐字清晰输入（停顿读完）-> 光标点击发送；
//   4) NODE 03 保持原片 01:20 暗黑巨字节点卡；
//   5) NODE 04 保持 1:1 像素 OCR 零歪框 + 2.5× 贴脸放大 -> 光标点击「生成语音」-> 真实四川话原声！
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_SMOOTH = Easing.inOut(Easing.cubic);

// ── Act I（f0–f96，0.0s–3.2s）：英文标签痛点 -> 极白大白话反差卡片 -> 掀飞进入纯平无限画布 ──
const ENGLISH_TAGS = [
  { text: "[whispering]", x: 80, y: 210, rot: -6, delay: 2, color: "#94A3B8" },
  { text: "[reassuring]", x: 510, y: 170, rot: 4, delay: 5, color: "#64748B" },
  { text: "[clears throat]", x: 200, y: 340, rot: 3, delay: 8, color: "#CBD5E1" },
  { text: "[hurried]", x: 670, y: 325, rot: -5, delay: 11, color: "#94A3B8" },
  { text: "[sighs]", x: 100, y: 495, rot: 5, delay: 14, color: "#F87171" },
  { text: "[serious]", x: 420, y: 470, rot: -3, delay: 17, color: "#E2E8F0" },
  { text: "[laughs]", x: 710, y: 520, rot: 7, delay: 20, color: "#FBBF24" },
  { text: "[happy]", x: 165, y: 670, rot: -4, delay: 23, color: "#2DD4BF" },
  { text: "zh-CN-x-sichuan", x: 465, y: 650, rot: 2, delay: 26, color: "#94A3B8" },
  { text: "<break time='400ms'/>", x: 140, y: 830, rot: 4, delay: 29, color: "#F87171" },
];

const ActOneSeedHookFlat: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const isWhiteCard = frame >= 44;
  const cardIn = spring({ frame: Math.max(0, frame - 44), fps, config: { damping: 16, stiffness: 220, mass: 0.8 } });
  const cardRotY = interpolate(cardIn, [0, 1], [-24, 0], CL);
  const cardScale = interpolate(cardIn, [0, 1], [0.88, 1.0], CL);
  const flingP = interpolate(frame, [78, 96], [0, 1], { ...CL, easing: Easing.bezier(0.55, 0, 0.9, 0.3) });
  const tagShake = frame >= 34 && frame < 44 ? Math.sin(frame * 4.2) * 7 : 0;
  const tagFade = interpolate(frame, [38, 45], [1, 0], CL);

  return (
    <AbsoluteFill style={{ background: "#050608", display: "flex", alignItems: "center", justifyContent: "center", perspective: 1300 }}>
      <AbsoluteFill
        style={{
          background: isWhiteCard
            ? `radial-gradient(circle at 50% 48%, rgba(255,255,255,${0.09 * (1 - flingP)}) 0%, #050608 68%)`
            : "radial-gradient(circle at 50% 46%, rgba(244,63,94,0.10) 0%, #050608 64%)",
        }}
      />
      {!isWhiteCard ? (
        <AbsoluteFill style={{ opacity: tagFade, transform: `translateX(${tagShake}px)` }}>
          {ENGLISH_TAGS.map((tg, idx) => {
            const p = spring({ frame: Math.max(0, frame - tg.delay), fps, config: { damping: 18, stiffness: 300, mass: 0.6 } });
            if (frame < tg.delay) return null;
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: tg.x,
                  top: tg.y,
                  padding: "13px 22px",
                  borderRadius: 14,
                  background: "rgba(22, 25, 34, 0.94)",
                  border: `1.5px solid ${tg.color}55`,
                  boxShadow: "0 14px 38px rgba(0,0,0,0.75)",
                  fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
                  fontSize: 31,
                  fontWeight: 800,
                  color: tg.color,
                  transform: `rotate(${tg.rot}deg) scale(${0.65 + p * 0.35})`,
                  opacity: Math.min(1, p * 1.4),
                }}
              >
                {tg.text}
              </div>
            );
          })}
          {frame >= 22 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "46%",
                transform: `translate(-50%, -50%) scale(${0.88 + spring({ frame: frame - 22, fps, config: { damping: 14, stiffness: 260 } }) * 0.12})`,
                padding: "24px 46px",
                borderRadius: 22,
                background: "rgba(225, 29, 72, 0.95)",
                boxShadow: "0 24px 70px rgba(225,29,72,0.45)",
                fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
                fontSize: 48,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 3,
                whiteSpace: "nowrap",
              }}
            >
              背英文标签太劝退？
            </div>
          )}
        </AbsoluteFill>
      ) : (
        <div
          style={{
            position: "relative",
            width: 880,
            height: 540,
            borderRadius: 38,
            background: "linear-gradient(165deg, #FFFFFF 0%, #F4F5F7 100%)",
            boxShadow: "0 45px 120px rgba(0,0,0,0.88), inset 0 2px 0 rgba(255,255,255,0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            transform: `translate(${-flingP * 1020}px, ${-flingP * 420}px) rotateY(${cardRotY + flingP * 32}deg) rotateZ(${-flingP * 18}deg) scale(${cardScale * (1 + flingP * 0.18)})`,
            padding: "0 48px",
          }}
        >
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              background: "rgba(15, 23, 42, 0.08)",
              fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: "#0F172A",
              letterSpacing: 2,
            }}
          >
            SEED TTS 3.0 技能包 · 慢节奏实操
          </div>
          <div
            style={{
              fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
              fontSize: 68,
              fontWeight: 900,
              color: "#0F172A",
              letterSpacing: 2,
              textAlign: "center",
              lineHeight: 1.25,
            }}
          >
            “<span style={{ color: "#D91E2A" }}>开心点</span>，用<span style={{ color: "#0284C7" }}>四川话</span>讲”
          </div>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 28, fontWeight: 700, color: "#64748B", letterSpacing: 3 }}>
            卡片一丢 · 慢慢输字 · 一键生成
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// Act II（f96–f630，3.2s–21.0s）：零鱼眼纯平超清 5400×3400 无限画布一镜到底
//   每个节点都留出从容呼吸空隙，绝不赶火车！
//   NODE 1 (640, 580)   ：官网主标 + 三组音频标签条（1:1 像素）
//   NODE 2 (2120, 560)  ：豆包实操台（上方 1:1 真实豆包截图 OCR 框，下方大号清晰三拍交互舞台：
//                         f192 卡片抛物线丢入 -> f222 慢速逐字输入「A2 B2 C1 今天我们去吃火锅」停顿读完 -> f286 光标点击「发送」！）
//   NODE 3 (3620, 560)  ：原片 01:20 同款暗黑巨字节点卡（从容阅读 + 青绿/暖金荧光划亮）
//   NODE 4 (2120, 1860) ：Seed TTS 工作台（1:1 像素 OCR 框 -> 2.1× 贴脸看清 [happy] 稿子 -> 贴脸下摇看清四川话
//                         -> 光标真实点击「生成语音」-> 16.00s 原声放出四川话「今天我们去吃火锅！」）
//   NODE 5 (640, 1860)  ：合规安全版技能库（用于开合大远景星图）
// ──────────────────────────────────────────────────────────────────────────────

interface CamWaypoint {
  frame: number;
  x: number;
  y: number;
  zoom: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

const FLAT_ONESHOT_TRACK: CamWaypoint[] = [
  // f96–f114: 远景建立 5 节点发光暗黑工作台空间方位（纯平零畸变，一眼看清全局布局）
  { frame: 96, x: 2520, y: 1580, zoom: 0.28, rotX: 9, rotY: -5, rotZ: -0.8 },
  { frame: 114, x: 2220, y: 1420, zoom: 0.36, rotX: 6, rotY: -3, rotZ: -0.3 },

  // f128–f168: NODE 01 — 官网一眼 -> 放大看清三组表演标签（情绪/表达/声音）
  { frame: 128, x: 1170, y: 920, zoom: 0.96, rotX: 2, rotY: 1, rotZ: 0 },
  { frame: 144, x: 1170, y: 1270, zoom: 1.24, rotX: 1, rotY: 0, rotZ: 0 },
  { frame: 168, x: 1170, y: 1270, zoom: 1.28, rotX: 1, rotY: 0, rotZ: 0 },

  // f182–f312（整整 4.3 秒慢节奏核心示范！）: 沿青绿连线滑入 NODE 02
  //   · f194–f222: 卡片抛物线丢入输入框（CardDropIntoBox 落锁光晕）
  //   · f222–f284: 镜头微微推近至 1.16×，慢速逐字清晰输入「A2 B2 C1 今天我们去吃火锅」并刻意停顿让观众读完！
  //   · f284–f312: 光标丝滑移到「发送」按钮真实按压点击！
  { frame: 182, x: 1920, y: 1020, zoom: 0.62, rotX: 6, rotY: -6, rotZ: -0.8 },
  { frame: 196, x: 2650, y: 1030, zoom: 0.94, rotX: 2, rotY: -2, rotZ: 0 },
  { frame: 224, x: 2650, y: 1090, zoom: 0.98, rotX: 1, rotY: -1, rotZ: 0 },
  { frame: 312, x: 2650, y: 1110, zoom: 1.00, rotX: 1, rotY: 0, rotZ: 0 },

  // f328–f390: 沿连线右滑 -> NODE 03 原片 01:20 暗黑巨字节点卡（轻松读清每行大字 + 荧光扫亮）
  { frame: 328, x: 3360, y: 1060, zoom: 0.64, rotX: 6, rotY: -6, rotZ: -0.8 },
  { frame: 342, x: 4060, y: 1010, zoom: 1.06, rotX: 5, rotY: -3, rotZ: -0.3 },
  { frame: 390, x: 4060, y: 1090, zoom: 1.10, rotX: 3, rotY: -2, rotZ: 0 },

  // f406–f566: 沿暖金连线斜插下行 -> NODE 04 三步慢节奏贴脸放大 + 点生成 + 原声实测！
  //   · f420–f444: 2.05× 贴脸看清「[happy] 今天我们去吃火锅」稿子框（OCR 零偏移）
  //   · f456–f480: 保持 2.00× 贴脸丝滑下摇看清「四川话 (zh-CN-x-sichuan)」下拉框（OCR 零偏移）
  //   · f490–f566: 平滑拉回完整视图，f496 光标点击「生成语音」-> f500 (16.67s) 暖金声波炸开，原声放出四川话！
  { frame: 406, x: 3340, y: 1680, zoom: 0.58, rotX: 6, rotY: 5, rotZ: 0.7 },
  { frame: 420, x: 2395, y: 2115, zoom: 2.05, rotX: 1, rotY: 1, rotZ: 0 },
  { frame: 444, x: 2395, y: 2115, zoom: 2.10, rotX: 1, rotY: 0, rotZ: 0 },
  { frame: 456, x: 2445, y: 2362, zoom: 2.00, rotX: 1, rotY: 0, rotZ: 0 },
  { frame: 480, x: 2445, y: 2362, zoom: 2.04, rotX: 1, rotY: 0, rotZ: 0 },
  { frame: 492, x: 2650, y: 2335, zoom: 0.96, rotX: 1, rotY: 0, rotZ: 0 },
  { frame: 568, x: 2650, y: 2335, zoom: 0.99, rotX: 1, rotY: 0, rotZ: 0 },

  // f582–f608: 震撼大拉远回望 5 节点星图 -> f594 暖白晨雾闪切溶入纯黑收尾
  { frame: 594, x: 2460, y: 1600, zoom: 0.30, rotX: 9, rotY: 4, rotZ: 0.6 },
  { frame: 612, x: 2460, y: 1600, zoom: 0.25, rotX: 11, rotY: 5, rotZ: 0.9 },
];

function evalFlatCamera(frame: number) {
  if (frame <= FLAT_ONESHOT_TRACK[0].frame) return FLAT_ONESHOT_TRACK[0];
  const last = FLAT_ONESHOT_TRACK[FLAT_ONESHOT_TRACK.length - 1];
  if (frame >= last.frame) return last;

  let i = 0;
  while (i < FLAT_ONESHOT_TRACK.length - 2 && frame > FLAT_ONESHOT_TRACK[i + 1].frame) i++;
  const a = FLAT_ONESHOT_TRACK[i];
  const b = FLAT_ONESHOT_TRACK[i + 1];
  const t = EASE_SMOOTH((frame - a.frame) / Math.max(1, b.frame - a.frame));
  const breath = a.zoom > 1.5 ? 1.0 : 2.6;

  return {
    x: a.x + (b.x - a.x) * t + Math.sin(frame / 28) * breath,
    y: a.y + (b.y - a.y) * t + Math.cos(frame / 34) * breath * 0.8,
    zoom: a.zoom + (b.zoom - a.zoom) * t,
    rotX: a.rotX + (b.rotX - a.rotX) * t,
    rotY: a.rotY + (b.rotY - a.rotY) * t,
    rotZ: a.rotZ + (b.rotZ - a.rotZ) * t + Math.sin(frame / 45) * 0.1,
  };
}

/** 1:1 像素对齐暗黑玻璃节点外壳（绝不拉伸裁切内部截图） */
const ExactPixelNode: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  badge: string;
  title: string;
  accent: string;
  active: boolean;
  children: React.ReactNode;
}> = ({ left, top, width, height, badge, title, accent, active, children }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      borderRadius: 24,
      background: "linear-gradient(160deg, #141720 0%, #0A0B0F 100%)",
      border: active ? `2.5px solid ${accent}99` : "1.5px solid rgba(255,255,255,0.12)",
      boxShadow: active
        ? `0 38px 96px rgba(0,0,0,0.88), 0 0 54px ${accent}26, inset 0 1px 0 rgba(255,255,255,0.16)`
        : "0 28px 72px rgba(0,0,0,0.80), inset 0 1px 0 rgba(255,255,255,0.08)",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        height: 56,
        padding: "0 24px",
        background: "rgba(255,255,255,0.03)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", background: accent, boxShadow: `0 0 12px ${accent}` }} />
        <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 16, fontWeight: 800, color: accent, letterSpacing: 1 }}>
          {badge}
        </span>
        <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 21, fontWeight: 800, color: "#F1F5F9" }}>{title}</span>
      </div>
      <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 13, color: "rgba(255,255,255,0.35)" }}>● ONE-SHOT HD</span>
    </div>
    <div style={{ position: "relative", padding: 18 }}>{children}</div>
  </div>
);

/** 原片 01:20 同款暗黑巨字节点卡 */
const NativeDarkTextNodeFlat: React.FC<{ frame: number; left: number; top: number }> = ({ frame, left, top }) => {
  const hl1 = interpolate(frame, [348, 360], [0, 1], { ...CL, easing: EASE_CINE });
  const hl2 = interpolate(frame, [364, 378], [0, 1], { ...CL, easing: EASE_CINE });
  const active = frame >= 334 && frame <= 398;

  return (
    <div style={{ position: "absolute", left, top, width: 880, height: 960, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          marginBottom: 18,
          height: 54,
          padding: "0 26px",
          borderRadius: 16,
          background: "rgba(24, 26, 34, 0.94)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 18px 46px rgba(0,0,0,0.72)",
          display: "flex",
          alignItems: "center",
          gap: 24,
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 20,
          color: "#CBD5E1",
        }}
      >
        <span>▤ 复制</span>
        <span>✎ 润色</span>
        <span style={{ width: 1, height: 22, background: "rgba(255,255,255,0.14)" }} />
        <span style={{ color: "#2DD4BF", fontWeight: 700 }}>一键填入工作台 →</span>
      </div>

      <div
        style={{
          width: "100%",
          paddingLeft: 14,
          marginBottom: 12,
          fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
          fontSize: 24,
          fontWeight: 600,
          color: "rgba(226,232,240,0.62)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SERIF, fontSize: 28, fontWeight: 800, color: "#94A3B8" }}>T</span>
        <span>豆包技能 · 大白话秒出配音稿</span>
      </div>

      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          borderRadius: 34,
          background: "linear-gradient(165deg, #111319 0%, #0A0B0F 100%)",
          border: active ? "2px solid rgba(226,232,240,0.55)" : "1.5px solid rgba(255,255,255,0.22)",
          boxShadow: "0 44px 110px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,255,255,0.16)",
          padding: "52px 54px",
          display: "flex",
          flexDirection: "column",
          gap: 34,
        }}
      >
        {[-24, undefined].map((_, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: idx === 0 ? -24 : undefined,
              right: idx === 1 ? -24 : undefined,
              top: "50%",
              transform: "translateY(-50%)",
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "#161922",
              border: "1.5px solid rgba(255,255,255,0.34)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#CBD5E1",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            +
          </div>
        ))}

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 22, color: "#64748B", fontWeight: 700 }}>你刚发的大白话：</div>
          <div
            style={{
              alignSelf: "flex-start",
              padding: "14px 26px",
              borderRadius: 16,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
              fontSize: 38,
              fontWeight: 800,
              color: "#E2E8F0",
            }}
          >
            A2 B2 C1 今天我们去吃火锅
          </div>
        </div>

        <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 42, fontWeight: 700, color: "#F8FAFC", lineHeight: 1.62 }}>
          <div style={{ fontSize: 24, color: "#94A3B8", marginBottom: 14 }}>① 稿子 · 一次生成（直接复制）</div>
          <div style={{ marginBottom: 32 }}>
            <span
              style={{
                padding: "6px 16px",
                borderRadius: 12,
                fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                background: `linear-gradient(90deg, rgba(45,212,191,0.42) ${hl1 * 100}%, transparent ${hl1 * 100}%)`,
                borderLeft: "4px solid #2DD4BF",
              }}
            >
              [happy] 今天我们去吃火锅
            </span>
          </div>

          <div style={{ fontSize: 24, color: "#94A3B8", marginBottom: 14 }}>② 块外设置（同步写明怎么点）</div>
          <div style={{ fontSize: 38, lineHeight: 1.65, color: "#E2E8F0" }}>
            在「高级设置」的「语言」里选{" "}
            <span
              style={{
                padding: "4px 14px",
                borderRadius: 10,
                color: "#FEF3C7",
                fontWeight: 900,
                background: `linear-gradient(90deg, rgba(251,191,36,0.38) ${hl2 * 100}%, transparent ${hl2 * 100}%)`,
                borderBottom: "3px solid #FBBF24",
              }}
            >
              四川话 (zh-CN-x-sichuan)
            </span>
            ，音色与语速沿用当前值，自然断句不用再加标记。
          </div>
        </div>
      </div>
    </div>
  );
};

/** 暖金声波实测播放栏（f502 = 16.73s 点击「生成语音」后立刻点亮，同步播放 2.06s 真实四川话原声！） */
const LiveSichuanAudioWaveFlat: React.FC<{ frame: number }> = ({ frame }) => {
  const startF = 502;
  const endF = 568;
  const isPlaying = frame >= startF && frame <= endF;
  const activeP = interpolate(frame, [startF, startF + 8, endF - 8, endF], [0, 1, 1, 0], CL);
  const bars = 26;
  const ringP1 = isPlaying ? ((frame - startF) % 24) / 24 : 0;
  const ringP2 = isPlaying ? ((frame - startF + 12) % 24) / 24 : 0;

  return (
    <div
      style={{
        position: "relative",
        marginTop: 16,
        width: 1024,
        height: 152,
        borderRadius: 16,
        background: isPlaying
          ? "linear-gradient(135deg, rgba(251,191,36,0.18) 0%, rgba(15,17,24,0.96) 60%, rgba(45,212,191,0.12) 100%)"
          : "rgba(15, 17, 24, 0.94)",
        border: isPlaying ? "2px solid rgba(251,191,36,0.85)" : "1.5px solid rgba(255,255,255,0.12)",
        boxShadow: isPlaying ? "0 0 42px rgba(251,191,36,0.32)" : "none",
        padding: "14px 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {isPlaying &&
        [ringP1, ringP2].map((rp, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: 62,
              top: "50%",
              width: 44 + rp * 210,
              height: 44 + rp * 210,
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              border: "2px solid rgba(251,191,36,0.75)",
              opacity: (1 - rp) * 0.75,
              pointerEvents: "none",
            }}
          />
        ))}

      {!isPlaying && frame < startF ? (
        <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 25, fontWeight: 900, color: "#E2E8F0" }}>
              台词与四川话已就位，准备点生成
            </div>
            <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 18, color: "#94A3B8", marginTop: 4 }}>
              [happy] 今天我们去吃火锅 · zh-CN-x-sichuan
            </div>
          </div>
          <CursorClickButton label="生成语音" activeLabel="正在播放原声" glideStartFrame={486} clickFrame={500} accent="#FBBF24" />
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 18, zIndex: 2 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #FDE68A, #D97706)",
                boxShadow: "0 0 26px rgba(251,191,36,0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#090A0D",
                fontSize: 24,
                fontWeight: 900,
              }}
            >
              ❚❚
            </div>
            <div>
              <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 24, fontWeight: 900, color: "#FEF3C7" }}>
                实测生成原声 · 四川话（开心）
              </div>
              <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 18, color: "#FBBF24", fontWeight: 700, marginTop: 4 }}>
                [happy] 今天我们去吃火锅！
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6, height: 92, zIndex: 2 }}>
            {Array.from({ length: bars }).map((_, bi) => {
              const wave = 0.22 + 0.78 * Math.abs(Math.sin(frame * 0.56 + bi * 0.65) * 0.6 + Math.cos(frame * 0.37 - bi * 0.42) * 0.4);
              return (
                <div
                  key={bi}
                  style={{
                    width: 8,
                    height: Math.max(14, wave * 84 * activeP),
                    borderRadius: 4,
                    background: "linear-gradient(180deg, #FEF3C7 0%, #FBBF24 55%, #D97706 100%)",
                  }}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

const SEED_FLAT_SUBS: Array<{ from: number; to: number; text: string; accent?: boolean }> = [
  { from: 2, to: 42, text: "用 AI 配音还要背英文标签？" },
  { from: 44, to: 90, text: "卡片一丢，慢慢输字再点生成" },
  { from: 124, to: 172, text: "情绪 · 表达 · 声音，全都能精控" },
  { from: 194, to: 224, text: "第一步：把技能卡片丢进豆包" },
  { from: 225, to: 282, text: "慢慢打出大白话，看清楚再发送" },
  { from: 283, to: 316, text: "点击发送，交给技能自动转译" },
  { from: 338, to: 394, text: "秒出带完整标签的规范配音稿" },
  { from: 416, to: 448, text: "放大看：粘进 Seed TTS 稿子框" },
  { from: 452, to: 484, text: "再把语言选成「四川话」" },
  { from: 486, to: 501, text: "点击「生成语音」——" },
  { from: 502, to: 568, text: "🔊 「今天我们去吃火锅！」（实测原声）", accent: true },
];

export const SeedTtsOneShotFlat21s: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig(); // 原生 1080 × 1440，零畸变超清直出！
  const cam = evalFlatCamera(frame);
  const pulseT = ((frame - 96) % 56) / 56;
  const enterOp = interpolate(frame, [94, 100], [0, 1], CL);
  const fadeToVoid = interpolate(frame, [596, 604], [1, 0], CL);

  const tagHl1 = interpolate(frame, [142, 150], [0, 1], { ...CL, easing: EASE_CINE });
  const tagHl2 = interpolate(frame, [150, 158], [0, 1], { ...CL, easing: EASE_CINE });
  const tagHl3 = interpolate(frame, [158, 166], [0, 1], { ...CL, easing: EASE_CINE });

  const doubaoBoxOp = interpolate(frame, [206, 214], [0, 1], CL);
  const happyBoxOp = interpolate(frame, [416, 424], [0, 1], CL);
  const sichuanBoxOp = interpolate(frame, [452, 460], [0, 1], CL);

  const endOp1 = interpolate(frame, [600, 610], [0, 1], CL);
  const endOp2 = interpolate(frame, [610, 622], [0, 1], CL);

  const wires = [
    { d: "M 1700 980 C 1900 980, 1920 980, 2120 980", color: "#2DD4BF" },
    { d: "M 3180 1020 C 3380 1020, 3400 1040, 3600 1040", color: "#2DD4BF" },
    { d: "M 3620 1320 C 3340 1520, 3360 2180, 3180 2260", color: "#FBBF24" },
    { d: "M 2120 2280 C 1910 2280, 1900 2280, 1700 2280", color: "#38BDF8" },
    { d: "M 1170 1400 C 1170 1620, 1170 1680, 1170 1860", color: "#64748B" },
  ];

  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden" }}>
      {frame < 96 ? (
        <ActOneSeedHookFlat frame={frame} />
      ) : (
        <AbsoluteFill style={{ background: "#050608", overflow: "hidden", opacity: enterOp * fadeToVoid }}>
          <div style={{ position: "absolute", inset: 0, perspective: 1350, perspectiveOrigin: "50% 50%", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 5400,
                height: 3400,
                transformOrigin: "0 0",
                transform: `translate(${width / 2}px, ${height / 2}px) rotateX(${cam.rotX}deg) rotateY(${cam.rotY}deg) rotateZ(${cam.rotZ}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
                background: "radial-gradient(circle at 48% 48%, #131622 0%, #090A0E 48%, #040507 100%)",
              }}
            >
              {/* 无限微点阵坐标网格 */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1.5px, transparent 1.5px)",
                  backgroundSize: "38px 38px",
                }}
              />

              {/* 顶部工作台栏 + 底部悬浮 Dock */}
              <div
                style={{
                  position: "absolute",
                  left: 640,
                  top: 390,
                  width: 3860,
                  height: 92,
                  borderRadius: 20,
                  background: "rgba(18, 20, 28, 0.90)",
                  border: "1.5px solid rgba(255,255,255,0.10)",
                  padding: "0 42px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
                  fontSize: 24,
                  color: "rgba(255,255,255,0.50)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <span style={{ color: "#2DD4BF", fontWeight: 900, fontSize: 28 }}>◇ SEED TTS 3.0</span>
                  <span>/</span>
                  <span style={{ color: "#F1F5F9", fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontWeight: 800 }}>
                    纯平高清一镜到底 · 卡片丢入 + 慢打字 + 点击生成
                  </span>
                </div>
                <div style={{ display: "flex", gap: 28 }}>
                  <span>ONE-SHOT 3:4 HD</span>
                  <span style={{ color: "#FBBF24" }}>● NO FISHEYE</span>
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  left: 1720,
                  top: 2830,
                  width: 1740,
                  height: 86,
                  borderRadius: 43,
                  background: "rgba(18, 20, 28, 0.92)",
                  border: "1.5px solid rgba(255,255,255,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  padding: "0 48px",
                  fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#94A3B8",
                }}
              >
                <span style={{ color: "#2DD4BF" }}>01 官网与标签</span>
                <span>02 丢卡片·慢打字·点发送</span>
                <span>03 暗黑巨字出稿</span>
                <span style={{ color: "#FBBF24" }}>04 点生成·四川话原声</span>
                <span>05 技能库</span>
              </div>

              {/* 发光贝塞尔连线 */}
              <svg width={5400} height={3400} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                <defs>
                  <filter id="flatWireGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="6" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {wires.map((w, wi) => (
                  <g key={wi}>
                    <path d={w.d} fill="none" stroke={w.color} strokeOpacity={0.24} strokeWidth={9} filter="url(#flatWireGlow)" />
                    <path d={w.d} fill="none" stroke={w.color} strokeOpacity={0.82} strokeWidth={3} strokeDasharray="16 12" strokeDashoffset={-pulseT * 140} />
                  </g>
                ))}
              </svg>

              {/* ── NODE 01（1:1 像素挂载）：官网主标 + 三组标签 ── */}
              <ExactPixelNode left={640} top={580} width={1060} height={820} badge="NODE 01" title="Seed TTS 3.0 · 官网与三组表演标签" accent="#2DD4BF" active={frame >= 122 && frame <= 176}>
                <div style={{ width: 1024, height: 499, borderRadius: 12, overflow: "hidden" }}>
                  <Img src={staticFile("seedtts_preview/01_site_hero.png")} style={{ width: 1024, height: 499, display: "block" }} />
                </div>
                <div style={{ position: "relative", marginTop: 14, width: 1024, height: 207, borderRadius: 12, overflow: "hidden", border: "2px solid rgba(45,212,191,0.55)" }}>
                  <Img src={staticFile("seedtts_preview/02_tags_bar.png")} style={{ width: 1024, height: 207, display: "block" }} />
                  {[
                    { p: tagHl1, top: 36, col: "rgba(45,212,191,0.28)" },
                    { p: tagHl2, top: 88, col: "rgba(56,189,248,0.28)" },
                    { p: tagHl3, top: 140, col: "rgba(251,191,36,0.30)" },
                  ].map((hl, hi) => (
                    <div key={hi} style={{ position: "absolute", left: 20, top: hl.top, height: 44, width: `${hl.p * 96}%`, background: hl.col, borderRadius: 6 }} />
                  ))}
                </div>
              </ExactPixelNode>

              {/* ── NODE 02（核心三拍慢节奏交互！）：豆包 1:1 实景 + 卡片抛物线丢入 -> 慢速逐字清晰打字 -> 光标点发送 ── */}
              <ExactPixelNode
                left={2120}
                top={560}
                width={1060}
                height={950}
                badge="NODE 02 · 三拍慢节奏"
                title="丢入技能卡片 → 慢速输字看清 → 点击发送"
                accent="#2DD4BF"
                active={frame >= 188 && frame <= 320}
              >
                {/* 上半部分：1:1 真实豆包界面 + OCR 精确蓝框锁定已拖入的文件 */}
                <div style={{ position: "relative", width: 1024, height: 547, borderRadius: 12, overflow: "hidden" }}>
                  <Img src={staticFile("seedtts_preview/04_doubao_upload.png")} style={{ width: 1024, height: 547, display: "block" }} />
                  <div
                    style={{
                      position: "absolute",
                      left: 274,
                      top: 422,
                      width: 282,
                      height: 56,
                      borderRadius: 10,
                      border: "3px solid #0EA5E9",
                      background: "rgba(14, 165, 233, 0.10)",
                      boxShadow: "0 0 22px rgba(14,165,233,0.45)",
                      opacity: doubaoBoxOp,
                    }}
                  />
                </div>

                {/* 下半部分：宽敞清晰三拍慢交互实景操作栏（卡片丢入 -> 慢打字 -> 点发送） */}
                <div
                  style={{
                    marginTop: 18,
                    width: 1024,
                    height: 292,
                    borderRadius: 18,
                    background: "rgba(10, 12, 18, 0.96)",
                    border: "1.5px solid rgba(45,212,191,0.35)",
                    padding: "20px 26px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  {/* 顶排：实体技能卡片抛物线丢入落锁 */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <CardDropIntoBox
                      title="Seed TTS 3.0 技能.txt"
                      subtitle="实体卡片已装入对话 · 直接说大白话即可"
                      badge="TXT 技能卡"
                      startFrame={196}
                      accent="#2DD4BF"
                      width={600}
                    />
                    <CursorClickButton
                      label="发送生成"
                      activeLabel="已发送 ✓"
                      glideStartFrame={276}
                      clickFrame={294}
                      accent="#2DD4BF"
                    />
                  </div>

                  {/* 底排：慢速逐字清晰输入（每字 3 帧 + 打完刻意停顿 18 帧让观众彻底读完！） */}
                  <SlowTypewriterStage
                    label="大白话输入（慢速清晰敲出，留足阅读停顿）"
                    text="A2 B2 C1 今天我们去吃火锅"
                    startFrame={224}
                    framesPerChar={3}
                    accent="#2DD4BF"
                    width={970}
                  />
                </div>
              </ExactPixelNode>

              {/* ── NODE 03：原片 01:20 同款暗黑巨字节点卡 ── */}
              <NativeDarkTextNodeFlat frame={frame} left={3620} top={560} />

              {/* ── NODE 04（1:1 像素 1024×634）：OCR 精确锁死台词框 & 四川话下拉框 + 点击生成 + 四川话原声 ── */}
              <ExactPixelNode
                left={2120}
                top={1860}
                width={1060}
                height={894}
                badge="NODE 04 · 实测原声"
                title="Seed TTS 3.0 · 放大核对 → 点击生成 → 听原声"
                accent="#FBBF24"
                active={frame >= 412 && frame <= 574}
              >
                <div style={{ position: "relative", width: 1024, height: 634, borderRadius: 12, overflow: "hidden" }}>
                  <Img src={staticFile("seedtts_preview/06_workbench_sichuan.png")} style={{ width: 1024, height: 634, display: "block" }} />
                  <div
                    style={{
                      position: "absolute",
                      left: 78,
                      top: 76,
                      width: 225,
                      height: 46,
                      borderRadius: 8,
                      border: "3px solid #14B8A6",
                      background: "rgba(20, 184, 166, 0.10)",
                      boxShadow: "0 0 18px rgba(20,184,166,0.45)",
                      opacity: happyBoxOp,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: 86,
                      top: 422,
                      width: 468,
                      height: 42,
                      borderRadius: 8,
                      border: "3px solid #F59E0B",
                      background: "rgba(245, 158, 11, 0.12)",
                      boxShadow: "0 0 20px rgba(245,158,11,0.50)",
                      opacity: sichuanBoxOp,
                    }}
                  />
                </div>
                <LiveSichuanAudioWaveFlat frame={frame} />
              </ExactPixelNode>

              {/* ── NODE 05（安全无价格技能中心） ── */}
              <ExactPixelNode left={640} top={1860} width={1060} height={894} badge="NODE 05" title="个人主页 · AI 应用技能库（安全裁切）" accent="#38BDF8" active={false}>
                <div style={{ width: 1024, height: 794, borderRadius: 12, overflow: "hidden" }}>
                  <Img src={staticFile("seedtts_preview/07_skill_hub_safe.jpg")} style={{ width: 1024, height: 866, display: "block" }} />
                </div>
              </ExactPixelNode>
            </div>
          </div>

          {/* 极克制暗角压边（无鱼眼畸变，仅增加暗房层次感） */}
          <AbsoluteFill
            style={{
              background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.46) 100%)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      )}

      {/* 原生超清水平字幕（零畸变、每条独立弹簧入场） */}
      {SEED_FLAT_SUBS.map((c) => (
        <Sequence key={`${c.from}-${c.text}`} from={c.from} durationInFrames={c.to - c.from + 1}>
          {c.accent ? (
            <div
              style={{
                position: "absolute",
                left: 56,
                right: 56,
                bottom: 138,
                textAlign: "center",
                fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
                fontSize: 42,
                fontWeight: 900,
                color: "#FDE68A",
                letterSpacing: 1.5,
                textShadow: "0 4px 20px rgba(0,0,0,0.95), 0 0 26px rgba(251,191,36,0.45)",
              }}
            >
              {c.text}
            </div>
          ) : (
            <VibeSubtitle text={c.text} bottom={138} />
          )}
        </Sequence>
      ))}

      {/* f594 暖白晨雾闪切 */}
      <WireframeFlashReveal atFrame={594} />

      {/* 纯黑极简收尾大字 */}
      {frame >= 598 && (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 40, fontWeight: 700, color: "#CBD5E1", letterSpacing: 4, opacity: endOp1 }}>
            留出呼吸空隙 · 慢看清再生成
          </div>
          <div
            style={{
              fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
              fontSize: 60,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 4,
              opacity: endOp2,
              textShadow: "0 0 36px rgba(251,191,36,0.32)",
            }}
          >
            纯平超清一镜到底
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
