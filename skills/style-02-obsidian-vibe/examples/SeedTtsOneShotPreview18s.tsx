import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { OBSIDIAN_TOKENS, VibeSubtitle, WireframeFlashReveal } from "./ObsidianVibeKit";

// ══════════════════════════════════════════════════════════════════════════════
// SeedTtsOneShotPreview18s V2 · OCR 像素级精准框选 × 真 2.5× 贴脸放大 × 原片 01:20 暗黑大字节点
// 规格：18.00s（540 帧 @ 30fps），World 1350×1800 过采样 -> 14mm 轻鱼眼 -> 1080×1440
// 核心原则：
//   1) 所有实景截图一律按 1:1 原生像素容器挂载（禁用 objectFit:cover），OCR px 坐标零误差；
//   2) 讲到哪里，摄像机真实 2.4×~2.6× 推到那个具体按钮/输入框上放大特写；
//   3) AI 输出文案节点严格对齐原片 01:20 暗黑大字节点卡（顶栏图标 + 左右 + 端口 + 42px 巨型白字）。
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_SMOOTH = Easing.inOut(Easing.cubic);

// ──────────────────────────────────────────────────────────────────────────────
// Act I（f0–f102，0.0s–3.4s）：英文标签痛点 -> 3D 翻白卡片「开心点，用四川话讲」-> 掀飞坠入画布
// ──────────────────────────────────────────────────────────────────────────────
const ENGLISH_TAGS = [
  { text: "[whispering]", x: 110, y: 260, rot: -6, delay: 2, color: "#94A3B8" },
  { text: "[reassuring]", x: 640, y: 210, rot: 4, delay: 5, color: "#64748B" },
  { text: "[clears throat]", x: 260, y: 420, rot: 3, delay: 8, color: "#CBD5E1" },
  { text: "[hurried]", x: 840, y: 400, rot: -5, delay: 11, color: "#94A3B8" },
  { text: "[sighs]", x: 130, y: 610, rot: 5, delay: 14, color: "#F87171" },
  { text: "[serious]", x: 520, y: 580, rot: -3, delay: 17, color: "#E2E8F0" },
  { text: "[laughs]", x: 890, y: 640, rot: 7, delay: 20, color: "#FBBF24" },
  { text: "[happy]", x: 210, y: 820, rot: -4, delay: 23, color: "#2DD4BF" },
  { text: "zh-CN-x-sichuan", x: 580, y: 800, rot: 2, delay: 26, color: "#94A3B8" },
  { text: "<break time='400ms'/>", x: 180, y: 1020, rot: 4, delay: 29, color: "#F87171" },
  { text: "[soft] [excited]", x: 740, y: 1010, rot: -6, delay: 32, color: "#64748B" },
];

const ActOneSeedHook: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const isWhiteCard = frame >= 48;
  const cardIn = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 16, stiffness: 220, mass: 0.8 } });
  const cardRotY = interpolate(cardIn, [0, 1], [-26, 0], CL);
  const cardScale = interpolate(cardIn, [0, 1], [0.86, 1.0], CL);
  const flingP = interpolate(frame, [84, 102], [0, 1], { ...CL, easing: Easing.bezier(0.55, 0, 0.9, 0.3) });
  const tagShake = frame >= 38 && frame < 48 ? Math.sin(frame * 4.2) * 8 : 0;
  const tagFade = interpolate(frame, [42, 49], [1, 0], CL);

  return (
    <AbsoluteFill style={{ background: "#050608", display: "flex", alignItems: "center", justifyContent: "center", perspective: 1400 }}>
      <AbsoluteFill
        style={{
          background: isWhiteCard
            ? `radial-gradient(circle at 50% 48%, rgba(255,255,255,${0.09 * (1 - flingP)}) 0%, #050608 66%)`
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
                  padding: "16px 28px",
                  borderRadius: 16,
                  background: "rgba(22, 25, 34, 0.92)",
                  border: `1.5px solid ${tg.color}55`,
                  boxShadow: "0 18px 46px rgba(0,0,0,0.75)",
                  fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
                  fontSize: 38,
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
          {frame >= 24 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "47%",
                transform: `translate(-50%, -50%) scale(${0.88 + spring({ frame: frame - 24, fps, config: { damping: 14, stiffness: 260 } }) * 0.12})`,
                padding: "28px 54px",
                borderRadius: 24,
                background: "rgba(225, 29, 72, 0.94)",
                boxShadow: "0 28px 80px rgba(225,29,72,0.45)",
                fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
                fontSize: 56,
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
            width: 1060,
            height: 660,
            borderRadius: 44,
            background: "linear-gradient(165deg, #FFFFFF 0%, #F4F5F7 100%)",
            boxShadow: "0 50px 140px rgba(0,0,0,0.88), inset 0 2px 0 rgba(255,255,255,0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 30,
            transform: `translate(${-flingP * 1240}px, ${-flingP * 520}px) rotateY(${cardRotY + flingP * 36}deg) rotateZ(${-flingP * 20}deg) scale(${cardScale * (1 + flingP * 0.22)})`,
            transformStyle: "preserve-3d",
            padding: "0 56px",
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              background: "rgba(15, 23, 42, 0.08)",
              fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
              fontSize: 26,
              fontWeight: 700,
              color: "#0F172A",
              letterSpacing: 2,
            }}
          >
            SEED TTS 3.0 技能包 · 免背参数
          </div>
          <div
            style={{
              fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
              fontSize: 82,
              fontWeight: 900,
              color: "#0F172A",
              letterSpacing: 2,
              textAlign: "center",
              lineHeight: 1.25,
            }}
          >
            “<span style={{ color: "#D91E2A" }}>开心点</span>，用<span style={{ color: "#0284C7" }}>四川话</span>讲”
          </div>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 32, fontWeight: 700, color: "#64748B", letterSpacing: 4 }}>
            说一句大白话 → 自动生成全套配音标签
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 世界空间精确坐标体系（所有实景图片 1:1 原生像素挂载，零裁剪偏移！）
//   NODE 1（官网 + 标签）：left=640,  top=580,  header=56, pad=18 -> 图片宽 1024
//     · 01_site_hero.png (1024×499) at world (658, 654)
//     · 02_tags_bar.png  (1024×207) at world (658, 1167) -> 标签中心 world (1170, 1270)
//   NODE 2（豆包上传）：left=2120, top=620, header=56, pad=18 -> 04_doubao_upload.png (1024×547) 1:1 放在 world (2138, 694)
//     · OCR 实测：Seed TTS 3.0技能.zip/txt 胶囊在图片内 x=272..556, y=424..476
//       -> 世界坐标精准中心 = (2138 + 414, 694 + 458) = (2552, 1152)！镜头直接 2.45× 推进贴脸放大！
//   NODE 3（原片 01:20 同款黑底巨字节点卡）：left=3620, top=560, width=880, height=960 -> 中心 (4060, 1040)
//   NODE 4（Seed TTS 实测工作台）：left=2120, top=1860, header=56, pad=18 -> 06_workbench_sichuan.png (1024×634) 1:1 放在 world (2138, 1934)
//     · OCR 实测 1：[happy]今天我们去吃火锅 在图片内 px [90, 89, 241, 109]
//       -> 精准框 x=78, y=74, w=230, h=48 -> 世界坐标中心 = (2138 + 205, 1934 + 104) = (2343, 2038)！镜头 2.55× 贴脸放大！
//     · OCR 实测 2：四川话(zh-CN-x-sichuan) 在图片内 px [104, 434, 259, 452]（上方标签「语言或方言」在 y=401..419）
//       -> 精准框 x=86, y=422, w=380, h=42 -> 世界坐标中心 = (2138 + 265, 1934 + 432) = (2403, 2366)！镜头 2.55× 贴脸下摇！
//     · OCR 实测 3：右侧蓝色播放波形区在图片内 x=610..950, y=50..280 -> 下方紧接暖金动态声波条 (y=650..790)
//       -> 播放特写中心 = (2138 + 640, 1934 + 430) = (2778, 2364), zoom=1.42！
//   NODE 5（安全技能中心）：left=640, top=1860, width=1060, height=820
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

const SEED_MACRO_TRACK: CamWaypoint[] = [
  // f102–f122: 远景鸟瞰 5 节点暗黑实景星图
  { frame: 102, x: 2520, y: 1580, zoom: 0.34, rotX: 11, rotY: -6, rotZ: -1.2 },
  { frame: 120, x: 2200, y: 1440, zoom: 0.44, rotX: 8, rotY: -4, rotZ: -0.5 },

  // f134–f178: NODE 01 — 先扫一眼官网主标 -> 真正 1.95× 推近放大三组音频标签条！
  { frame: 136, x: 1170, y: 920, zoom: 1.12, rotX: 3, rotY: 2, rotZ: 0 },
  { frame: 152, x: 1170, y: 1270, zoom: 1.72, rotX: 2, rotY: 1, rotZ: 0 },
  { frame: 178, x: 1170, y: 1270, zoom: 1.82, rotX: 2, rotY: -1, rotZ: 0 },

  // f192–f256: 沿青绿连线右甩 -> NODE 02 豆包全景一眼 -> 真 2.45× 贴脸放大输入框里拖入的两个技能文件！
  { frame: 192, x: 1920, y: 1020, zoom: 0.72, rotX: 8, rotY: -7, rotZ: -1.0 },
  { frame: 206, x: 2650, y: 960, zoom: 1.08, rotX: 4, rotY: -3, rotZ: -0.3 },
  { frame: 222, x: 2575, y: 1090, zoom: 2.38, rotX: 2, rotY: -2, rotZ: 0 },
  { frame: 256, x: 2575, y: 1090, zoom: 2.50, rotX: 2, rotY: 1, rotZ: 0 },

  // f270–f336: 沿连线右甩 -> NODE 03（原片 01:20 同款黑底大字节点卡！3D 轻微立体透视 + 自上而下扫读）
  { frame: 270, x: 3360, y: 1020, zoom: 0.76, rotX: 9, rotY: -8, rotZ: -1.1 },
  { frame: 284, x: 4060, y: 980, zoom: 1.32, rotX: 8, rotY: -5, rotZ: -0.5 },
  { frame: 336, x: 4060, y: 1120, zoom: 1.38, rotX: 6, rotY: -3, rotZ: -0.2 },

  // f350–f472: 沿暖金连线斜插下行 -> NODE 04 真 2.5× 贴脸放大三连击！
  //   (a) f364–f382: 2.55× 贴脸特写「[happy] 今天我们去吃火锅」输入框！
  //   (b) f392–f412: 保持 2.50× 贴脸大特写丝滑下摇到「语言或方言 · 四川话 (zh-CN-x-sichuan)」！
  //   (c) f422–f474: 丝滑微拉移向右方播放区 + 暖金动态声波，原声清晰放出四川话！
  { frame: 350, x: 3320, y: 1680, zoom: 0.70, rotX: 8, rotY: 6, rotZ: 1.0 },
  { frame: 364, x: 2395, y: 2130, zoom: 2.52, rotX: 2, rotY: 2, rotZ: 0 },
  { frame: 382, x: 2395, y: 2130, zoom: 2.60, rotX: 2, rotY: 1, rotZ: 0 },
  { frame: 394, x: 2445, y: 2362, zoom: 2.48, rotX: 2, rotY: 1, rotZ: 0 },
  { frame: 410, x: 2445, y: 2362, zoom: 2.56, rotX: 2, rotY: 0, rotZ: 0 },
  { frame: 422, x: 2740, y: 2350, zoom: 1.24, rotX: 2, rotY: -1, rotZ: 0 },
  { frame: 474, x: 2710, y: 2350, zoom: 1.28, rotX: 2, rotY: 1, rotZ: 0 },

  // f486–f518: 震撼大拉远回望 5 节点星图 -> f504 暖白闪切溶入纯黑终幕
  { frame: 502, x: 2460, y: 1600, zoom: 0.36, rotX: 12, rotY: 5, rotZ: 1.0 },
  { frame: 518, x: 2460, y: 1600, zoom: 0.30, rotX: 14, rotY: 7, rotZ: 1.4 },
];

function evalMacroCamera(frame: number) {
  if (frame <= SEED_MACRO_TRACK[0].frame) return SEED_MACRO_TRACK[0];
  const last = SEED_MACRO_TRACK[SEED_MACRO_TRACK.length - 1];
  if (frame >= last.frame) return last;

  let i = 0;
  while (i < SEED_MACRO_TRACK.length - 2 && frame > SEED_MACRO_TRACK[i + 1].frame) i++;
  const a = SEED_MACRO_TRACK[i];
  const b = SEED_MACRO_TRACK[i + 1];
  const t = EASE_SMOOTH((frame - a.frame) / Math.max(1, b.frame - a.frame));

  // 贴脸 2.5× 放大时把云台呼吸微动减半，保持小字极稳不晃
  const breathAmp = a.zoom > 1.8 ? 1.4 : 3.5;
  return {
    x: a.x + (b.x - a.x) * t + Math.sin(frame / 25) * breathAmp,
    y: a.y + (b.y - a.y) * t + Math.cos(frame / 31) * breathAmp * 0.8,
    zoom: a.zoom + (b.zoom - a.zoom) * t,
    rotX: a.rotX + (b.rotX - a.rotX) * t,
    rotY: a.rotY + (b.rotY - a.rotY) * t,
    rotZ: a.rotZ + (b.rotZ - a.rotZ) * t + Math.sin(frame / 41) * 0.14,
  };
}

/** 1:1 像素对齐暗黑玻璃节点外壳（绝不拉伸裁切内部截图！） */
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
        ? `0 40px 100px rgba(0,0,0,0.88), 0 0 56px ${accent}28, inset 0 1px 0 rgba(255,255,255,0.16)`
        : "0 30px 75px rgba(0,0,0,0.80), inset 0 1px 0 rgba(255,255,255,0.08)",
      overflow: "hidden",
    }}
  >
    {/* 顶部 56px 固定标题条 */}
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
      <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 13, color: "rgba(255,255,255,0.35)" }}>● 1:1 PIXEL</span>
    </div>
    {/* 精确 padding: 18px，确保内部 1:1 原生像素图左上角 = (left + 18, top + 74) */}
    <div style={{ position: "relative", padding: 18 }}>{children}</div>
  </div>
);

/** 原片 01:20 同款暗黑大字节点卡（悬浮工具栏 + 左右 + 连接端口 + 42px 超清白字 + 实时荧光划亮） */
const NativeDarkTextNode: React.FC<{ frame: number; left: number; top: number }> = ({ frame, left, top }) => {
  const hl1 = interpolate(frame, [292, 304], [0, 1], { ...CL, easing: EASE_CINE });
  const hl2 = interpolate(frame, [308, 322], [0, 1], { ...CL, easing: EASE_CINE });
  const active = frame >= 276 && frame <= 344;

  return (
    <div style={{ position: "absolute", left, top, width: 880, height: 960, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* 仿原片 01:20 顶部居中悬浮微光小工具条 */}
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

      {/* 卡片上方极简标题行（仿 T 蝴蝶效应反差动效提示词） */}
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

      {/* 主卡片：极简深黑 + 1.5px 细亮边 + 左右圆形 + 端口 */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          borderRadius: 34,
          background: "linear-gradient(165deg, #111319 0%, #0A0B0F 100%)",
          border: active ? "2px solid rgba(226,232,240,0.52)" : "1.5px solid rgba(255,255,255,0.22)",
          boxShadow: "0 44px 110px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,255,255,0.16)",
          padding: "52px 54px",
          display: "flex",
          flexDirection: "column",
          gap: 34,
        }}
      >
        {/* 左/右小圆 + 连接端口（原片 01:20 标志细节！） */}
        {[-22, undefined].map((_, idx) => (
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

        {/* 你发的极简大白话输入 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 22, color: "#64748B", fontWeight: 700 }}>
            你只需要发一句：
          </div>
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

        {/* 豆包瞬间生成的超清巨字正文（42px 手机一眼秒看清！） */}
        <div
          style={{
            fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
            fontSize: 42,
            fontWeight: 700,
            color: "#F8FAFC",
            lineHeight: 1.62,
            letterSpacing: 0.5,
          }}
        >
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

/** 暖金动态声波播放条（与 14.00s–16.06s 真实四川话原声精准同步！） */
const LiveSichuanAudioWave: React.FC<{ frame: number }> = ({ frame }) => {
  const startF = 420; // 14.00s 镜头刚停稳在播放区瞬间开播原声！
  const endF = 486;   // 16.20s
  const isPlaying = frame >= startF && frame <= endF;
  const activeP = interpolate(frame, [startF, startF + 8, endF - 8, endF], [0, 1, 1, 0], CL);
  const bars = 26;
  const ringP1 = isPlaying ? ((frame - startF) % 24) / 24 : 0;
  const ringP2 = isPlaying ? ((frame - startF + 12) % 24) / 24 : 0;

  return (
    <div
      style={{
        position: "relative",
        marginTop: 14,
        width: 1024,
        height: 146,
        borderRadius: 16,
        background: isPlaying
          ? "linear-gradient(135deg, rgba(251,191,36,0.18) 0%, rgba(15,17,24,0.96) 60%, rgba(45,212,191,0.12) 100%)"
          : "rgba(15, 17, 24, 0.94)",
        border: isPlaying ? "2px solid rgba(251,191,36,0.82)" : "1.5px solid rgba(255,255,255,0.12)",
        boxShadow: isPlaying ? "0 0 40px rgba(251,191,36,0.30)" : "none",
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
      <div style={{ display: "flex", alignItems: "center", gap: 18, zIndex: 2 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: isPlaying ? "linear-gradient(135deg, #FDE68A, #D97706)" : "#334155",
            boxShadow: isPlaying ? "0 0 26px rgba(251,191,36,0.65)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#090A0D",
            fontSize: 24,
            fontWeight: 900,
          }}
        >
          {isPlaying ? "❚❚" : "▶"}
        </div>
        <div>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 24, fontWeight: 900, color: isPlaying ? "#FEF3C7" : "#94A3B8" }}>
            实测生成原声 · 四川话（开心）
          </div>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 18, color: isPlaying ? "#FBBF24" : "#64748B", fontWeight: 700, marginTop: 4 }}>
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
                height: isPlaying ? Math.max(14, wave * 84 * activeP) : 14,
                borderRadius: 4,
                background: isPlaying ? "linear-gradient(180deg, #FEF3C7 0%, #FBBF24 55%, #D97706 100%)" : "rgba(148,163,184,0.3)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const ActTwoSeedMacroCanvas: React.FC<{ frame: number }> = ({ frame }) => {
  const { width, height } = useVideoConfig(); // 1350 × 1800
  const cam = evalMacroCamera(frame);
  const pulseT = ((frame - 102) % 56) / 56;
  const enterOp = interpolate(frame, [100, 106], [0, 1], CL);
  const fadeToVoid = interpolate(frame, [506, 514], [1, 0], CL);

  const tagHl1 = interpolate(frame, [152, 160], [0, 1], { ...CL, easing: EASE_CINE });
  const tagHl2 = interpolate(frame, [160, 168], [0, 1], { ...CL, easing: EASE_CINE });
  const tagHl3 = interpolate(frame, [168, 176], [0, 1], { ...CL, easing: EASE_CINE });

  const doubaoBoxOp = interpolate(frame, [218, 228], [0, 1], CL);
  const happyBoxOp = interpolate(frame, [360, 368], [0, 1], CL);
  const sichuanBoxOp = interpolate(frame, [390, 398], [0, 1], CL);

  const wires = [
    { d: "M 1700 980 C 1900 980, 1920 980, 2120 980", color: "#2DD4BF" },
    { d: "M 3180 980 C 3380 980, 3400 1040, 3600 1040", color: "#2DD4BF" },
    { d: "M 3620 1320 C 3340 1520, 3360 2180, 3180 2260", color: "#FBBF24" },
    { d: "M 2120 2280 C 1910 2280, 1900 2280, 1700 2280", color: "#38BDF8" },
    { d: "M 1170 1400 C 1170 1620, 1170 1680, 1170 1860", color: "#64748B" },
  ];

  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden", opacity: enterOp * fadeToVoid }}>
      <div style={{ position: "absolute", inset: 0, perspective: 1200, perspectiveOrigin: "50% 50%", overflow: "hidden" }}>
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
              backgroundImage: "radial-gradient(rgba(255,255,255,0.11) 1.6px, transparent 1.6px)",
              backgroundSize: "38px 38px",
            }}
          />

          {/* 顶部导航栏 & 底部 Dock */}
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
                大白话配音技能实战 · OCR 精准放大一镜到底
              </span>
            </div>
            <div style={{ display: "flex", gap: 28 }}>
              <span>14mm MACRO-FISHEYE</span>
              <span style={{ color: "#FBBF24" }}>● LIVE AUDIO</span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: 1720,
              top: 2820,
              width: 1740,
              height: 86,
              borderRadius: 43,
              background: "rgba(18, 20, 28, 0.92)",
              border: "1.5px solid rgba(255,255,255,0.12)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.85)",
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
            <span>02 豆包装技能</span>
            <span>03 暗黑大字出稿</span>
            <span style={{ color: "#FBBF24" }}>04 贴脸放大 + 四川话原声</span>
            <span>05 技能库</span>
          </div>

          {/* 发光贝塞尔连线 */}
          <svg width={5400} height={3400} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="seedMacroGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {wires.map((w, wi) => (
              <g key={wi}>
                <path d={w.d} fill="none" stroke={w.color} strokeOpacity={0.24} strokeWidth={9} filter="url(#seedMacroGlow)" />
                <path d={w.d} fill="none" stroke={w.color} strokeOpacity={0.82} strokeWidth={3} strokeDasharray="16 12" strokeDashoffset={-pulseT * 140} />
              </g>
            ))}
          </svg>

          {/* ── NODE 01（1:1 像素挂载）：官网主标 1024×499 + 三组标签条 1024×207 ── */}
          <ExactPixelNode
            left={640}
            top={580}
            width={1060}
            height={820}
            badge="NODE 01"
            title="Seed TTS 3.0 · 官网与三组表演标签"
            accent="#2DD4BF"
            active={frame >= 130 && frame <= 186}
          >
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
                <div
                  key={hi}
                  style={{
                    position: "absolute",
                    left: 20,
                    top: hl.top,
                    height: 44,
                    width: `${hl.p * 96}%`,
                    background: hl.col,
                    borderRadius: 6,
                  }}
                />
              ))}
            </div>
          </ExactPixelNode>

          {/* ── NODE 02（1:1 像素 1024×547）：豆包实景 + OCR 像素精准框 + 镜头 2.5× 贴脸放大！ ── */}
          <ExactPixelNode
            left={2120}
            top={620}
            width={1060}
            height={650}
            badge="NODE 02"
            title="豆包 AI · 技能包 TXT 已拖入输入框"
            accent="#2DD4BF"
            active={frame >= 198 && frame <= 264}
          >
            <div style={{ position: "relative", width: 1024, height: 547, borderRadius: 12, overflow: "hidden" }}>
              <Img src={staticFile("seedtts_preview/04_doubao_upload.png")} style={{ width: 1024, height: 547, display: "block" }} />
              {/* OCR 100% 实测像素坐标：Seed TTS 3.0技能.zip (306..402) + Seed TTS 3.0技能.txt (443..538), y=438..456 */}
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
          </ExactPixelNode>

          {/* ── NODE 03（原片 01:20 同款黑底大字节点卡！彻底告别模糊白底小字） ── */}
          <NativeDarkTextNode frame={frame} left={3620} top={560} />

          {/* ── NODE 04（1:1 像素 1024×634）：OCR 精确锁死台词框 + 四川话下拉框 + 2.5× 贴脸两连拍 + 暖金原声波 ── */}
          <ExactPixelNode
            left={2120}
            top={1860}
            width={1060}
            height={888}
            badge="NODE 04 · 实测原声"
            title="Seed TTS 3.0 · 填入稿子选四川话直出原声"
            accent="#FBBF24"
            active={frame >= 354 && frame <= 480}
          >
            <div style={{ position: "relative", width: 1024, height: 634, borderRadius: 12, overflow: "hidden" }}>
              <Img src={staticFile("seedtts_preview/06_workbench_sichuan.png")} style={{ width: 1024, height: 634, display: "block" }} />
              {/* OCR 实测 px [90, 89, 241, 109]：[happy] 今天我们去吃火锅 精确框 */}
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
              {/* OCR 实测 px [104, 434, 259, 452]：四川话 (zh-CN-x-sichuan) 下拉框精确框 */}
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
            <LiveSichuanAudioWave frame={frame} />
          </ExactPixelNode>

          {/* ── NODE 05（安全无价格技能中心，远景星图实景构成） ── */}
          <ExactPixelNode
            left={640}
            top={1860}
            width={1060}
            height={888}
            badge="NODE 05"
            title="个人主页 · AI 应用技能库（安全裁切）"
            accent="#38BDF8"
            active={false}
          >
            <div style={{ width: 1024, height: 790, borderRadius: 12, overflow: "hidden" }}>
              <Img src={staticFile("seedtts_preview/07_skill_hub_safe.jpg")} style={{ width: 1024, height: 866, display: "block" }} />
            </div>
          </ExactPixelNode>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 导出组合 1：1350×1800 无字幕过采样母画面
// ──────────────────────────────────────────────────────────────────────────────
export const SeedTtsOneShotWorldV1: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050608" }}>
      {frame < 102 ? <ActOneSeedHook frame={frame} /> : <ActTwoSeedMacroCanvas frame={frame} />}
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 导出组合 2：1080×1440 无畸变锐利字幕 + 白闪 + 纯黑收尾
// ──────────────────────────────────────────────────────────────────────────────
const SEED_SUBTITLES: Array<{ from: number; to: number; text: string; accent?: boolean }> = [
  { from: 2, to: 46, text: "用 AI 配音还要背英文标签？" },
  { from: 48, to: 98, text: "丢进技能包，直接说大白话" },
  { from: 132, to: 184, text: "情绪 · 表达 · 声音，全都能精控" },
  { from: 204, to: 264, text: "把技能包丢进豆包输入框，回车装好" },
  { from: 280, to: 344, text: "说句大白话，秒出带标签规范稿" },
  { from: 360, to: 388, text: "放大看：直接粘进稿子框" },
  { from: 390, to: 418, text: "再把语言选成「四川话」" },
  { from: 420, to: 486, text: "🔊 「今天我们去吃火锅！」（实测原声）", accent: true },
];

export const SeedTtsOneShotHudV1: React.FC = () => {
  const frame = useCurrentFrame();
  const endOp1 = interpolate(frame, [510, 520], [0, 1], CL);
  const endOp2 = interpolate(frame, [520, 532], [0, 1], CL);

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      {SEED_SUBTITLES.map((c) => (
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

      <WireframeFlashReveal atFrame={504} />

      {frame >= 508 && (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 40, fontWeight: 700, color: "#CBD5E1", letterSpacing: 4, opacity: endOp1 }}>
            不用背一行英文标签
          </div>
          <div
            style={{
              fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
              fontSize: 62,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 4,
              opacity: endOp2,
              textShadow: "0 0 36px rgba(251,191,36,0.32)",
            }}
          >
            大白话直出高级配音
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
