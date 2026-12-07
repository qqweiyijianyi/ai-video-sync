import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AcademicBarChart,
  EmotionPeakCurve,
  EntropySlotText,
  OBSIDIAN_TOKENS,
  RimLightOrbs,
  VibeSubtitle,
  WireframeFlashReveal,
} from "./ObsidianVibeKit";

// ══════════════════════════════════════════════════════════════════════════════
// Style02OneShotFisheyeV2 · 真·一镜到底无限画布 × 14mm 光学鱼眼镜头（V2 推翻重写版）
// 渲染管线：
//   1) Style02OneShotWorldV2  -> 过采样 1350×1800 渲染无字幕纯画面
//   2) FFmpeg 14mm Optical Rig -> f124 起无缝切入正桶形鱼眼 + 边缘色散 + 周边微虚化 + 暗角 -> 1080×1440
//   3) Style02OneShotHudV2    -> 1080×1440 透明通道锐利无畸变字幕 + 晨雾白闪 + 纯黑收尾
// ══════════════════════════════════════════════════════════════════════════════

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_WHIP = Easing.bezier(0.65, 0, 0.25, 1);
const EASE_SMOOTH = Easing.inOut(Easing.cubic);

// ──────────────────────────────────────────────────────────────────────────────
// 1. 真·四阶龙格-库塔（RK4）双摆混沌物理引擎（模块加载预计算，多核渲染 100% 确定性）
// ──────────────────────────────────────────────────────────────────────────────
interface PendulumState {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function rk4Step(s: [number, number, number, number], dt: number): [number, number, number, number] {
  const g = 9.81;
  const deriv = (st: [number, number, number, number]): [number, number, number, number] => {
    const [t1, w1, t2, w2] = st;
    const d = t1 - t2;
    const den1 = 3 - Math.cos(2 * d);
    const a1 =
      (-g * 3 * Math.sin(t1) - g * Math.sin(t1 - 2 * t2) - 2 * Math.sin(d) * (w2 * w2 + w1 * w1 * Math.cos(d))) /
      den1;
    const a2 =
      (2 * Math.sin(d) * (2 * w1 * w1 + 2 * g * Math.cos(t1) + w2 * w2 * Math.cos(d))) / den1;
    return [w1, a1, w2, a2];
  };
  const k1 = deriv(s);
  const k2 = deriv([s[0] + 0.5 * dt * k1[0], s[1] + 0.5 * dt * k1[1], s[2] + 0.5 * dt * k1[2], s[3] + 0.5 * dt * k1[3]]);
  const k3 = deriv([s[0] + 0.5 * dt * k2[0], s[1] + 0.5 * dt * k2[1], s[2] + 0.5 * dt * k2[2], s[3] + 0.5 * dt * k2[3]]);
  const k4 = deriv([s[0] + dt * k3[0], s[1] + dt * k3[1], s[2] + dt * k3[2], s[3] + dt * k3[3]]);
  return [
    s[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    s[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    s[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    s[3] + (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
  ];
}

function precomputeDoublePendulums(totalFrames: number) {
  // 初始夹角约 142°，两摆相差微小扰动：前 0.8s 完全重合，进入特写后骤然爆裂成冰蓝/暖金双轨混沌！
  let sA: [number, number, number, number] = [2.46, 0, 2.46, 0];
  let sB: [number, number, number, number] = [2.46 + 0.0048, 0, 2.46, 0];
  const substeps = 12;
  const dt = 0.056 / substeps;
  const framesA: PendulumState[] = [];
  const framesB: PendulumState[] = [];

  for (let f = 0; f < totalFrames; f++) {
    framesA.push({
      x1: Math.sin(sA[0]),
      y1: Math.cos(sA[0]),
      x2: Math.sin(sA[0]) + Math.sin(sA[2]),
      y2: Math.cos(sA[0]) + Math.cos(sA[2]),
    });
    framesB.push({
      x1: Math.sin(sB[0]),
      y1: Math.cos(sB[0]),
      x2: Math.sin(sB[0]) + Math.sin(sB[2]),
      y2: Math.cos(sB[0]) + Math.cos(sB[2]),
    });
    for (let k = 0; k < substeps; k++) {
      sA = rk4Step(sA, dt);
      sB = rk4Step(sB, dt);
    }
  }
  return { framesA, framesB };
}

const CHAOS_SIM = precomputeDoublePendulums(180);

const ChaoticDoublePendulumView: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const idx = Math.max(0, Math.min(CHAOS_SIM.framesA.length - 1, Math.floor(localFrame)));
  const cx = 360;
  const cy = 205;
  const arm = 105;

  const pA = CHAOS_SIM.framesA[idx];
  const pB = CHAOS_SIM.framesB[idx];

  const trailStart = Math.max(0, idx - 34);
  const pathA = CHAOS_SIM.framesA
    .slice(trailStart, idx + 1)
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(cx + p.x2 * arm).toFixed(1)} ${(cy + p.y2 * arm).toFixed(1)}`)
    .join(" ");
  const pathB = CHAOS_SIM.framesB
    .slice(trailStart, idx + 1)
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(cx + p.x2 * arm).toFixed(1)} ${(cy + p.y2 * arm).toFixed(1)}`)
    .join(" ");

  const sepDeg = Math.min(
    180,
    Math.hypot(pA.x2 - pB.x2, pA.y2 - pB.y2) * 57.3
  );
  const isSplit = sepDeg > 4.5;

  return (
    <div style={{ position: "relative", width: 720, height: 470, background: "#06070A", borderRadius: 16, overflow: "hidden" }}>
      <svg width={720} height={470} viewBox="0 0 720 470">
        <defs>
          <filter id="pendGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 极细轨道坐标参考圆 */}
        <circle cx={cx} cy={cy} r={arm * 2} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1} strokeDasharray="4 6" />
        <line x1={cx - 230} y1={cy} x2={cx + 230} y2={cy} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        <line x1={cx} y1={24} x2={cx} y2={420} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />

        {/* 轨迹拖尾：冷青蓝 vs 暖琥珀金 */}
        {pathA && (
          <path d={pathA} fill="none" stroke="#38BDF8" strokeWidth={2.8} strokeOpacity={0.78} strokeLinecap="round" filter="url(#pendGlow)" />
        )}
        {pathB && (
          <path d={pathB} fill="none" stroke="#FBBF24" strokeWidth={3.0} strokeOpacity={0.86} strokeLinecap="round" filter="url(#pendGlow)" />
        )}

        {/* 摆杆 A（冰蓝） */}
        <line x1={cx} y1={cy} x2={cx + pA.x1 * arm} y2={cy + pA.y1 * arm} stroke="rgba(125,211,252,0.75)" strokeWidth={2.5} />
        <line x1={cx + pA.x1 * arm} y1={cy + pA.y1 * arm} x2={cx + pA.x2 * arm} y2={cy + pA.y2 * arm} stroke="#38BDF8" strokeWidth={2.5} />
        <circle cx={cx + pA.x1 * arm} cy={cy + pA.y1 * arm} r={5} fill="#BAE6FD" />
        <circle cx={cx + pA.x2 * arm} cy={cy + pA.y2 * arm} r={8} fill="#38BDF8" filter="url(#pendGlow)" />

        {/* 摆杆 B（暖金） */}
        <line x1={cx} y1={cy} x2={cx + pB.x1 * arm} y2={cy + pB.y1 * arm} stroke="rgba(253,230,138,0.85)" strokeWidth={2.5} />
        <line x1={cx + pB.x1 * arm} y1={cy + pB.y1 * arm} x2={cx + pB.x2 * arm} y2={cy + pB.y2 * arm} stroke="#FBBF24" strokeWidth={2.5} />
        <circle cx={cx + pB.x1 * arm} cy={cy + pB.y1 * arm} r={5} fill="#FEF3C7" />
        <circle cx={cx + pB.x2 * arm} cy={cy + pB.y2 * arm} r={8.5} fill="#FBBF24" filter="url(#pendGlow)" />

        {/* 中心支点 */}
        <circle cx={cx} cy={cy} r={6} fill="#FFFFFF" />
      </svg>

      {/* 底部实时物理遥测参数栏 */}
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
          fontSize: 17,
        }}
      >
        <div style={{ display: "flex", gap: 18 }}>
          <span style={{ color: "#38BDF8" }}>● A · 140.940°</span>
          <span style={{ color: "#FBBF24" }}>● B · 140.941°</span>
        </div>
        <div
          style={{
            padding: "4px 12px",
            borderRadius: 6,
            background: isSplit ? "rgba(251,191,36,0.18)" : "rgba(56,189,248,0.14)",
            border: `1px solid ${isSplit ? "rgba(251,191,36,0.55)" : "rgba(56,189,248,0.35)"}`,
            color: isSplit ? "#FDE68A" : "#BAE6FD",
            fontWeight: 700,
          }}
        >
          {isSplit ? `Δ 偏离 ${sepDeg.toFixed(1)}° · 混沌失控` : "Δ 初始仅差 0.001°"}
        </div>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 2. Act I · 前 4.13 秒（f0–f124）：3D 手机刷赞 -> 侧翻变纯白 emotion -> 抽走 e 变 motion -> 掀卡坠入暗黑工作台
// ──────────────────────────────────────────────────────────────────────────────
const ActOneOpening: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();

  // Phase A: f0–f48 3D 暗黑手机刷爆款视频；f42–f62 绕 Y 轴 + Z 轴 90° 侧翻横屏并闪变纯白卡片
  const scrollP = interpolate(frame, [4, 42], [0, 2], { ...CL, easing: EASE_SMOOTH });
  const phoneFlipP = interpolate(frame, [40, 60], [0, 1], { ...CL, easing: EASE_WHIP });
  const isWhiteCard = frame >= 56;

  // Phase B: f56–f106 纯白卡片 emotion -> 物理 3D 抽离字母 e -> motion / 动效
  const wordIn = spring({ frame: Math.max(0, frame - 56), fps, config: { damping: 18, stiffness: 260, mass: 0.7 } });
  const peelE = interpolate(frame, [74, 94], [0, 1], { ...CL, easing: Easing.bezier(0.32, 0, 0.2, 1) });
  const recenterP = interpolate(frame, [80, 96], [0, 1], { ...CL, easing: EASE_CINE });
  const subFlipP = interpolate(frame, [82, 94], [0, 1], { ...CL, easing: EASE_CINE });

  // Phase C: f104–f124 白卡 3D 猛掀甩向左上角出画，随后 4 帧暗黑推进转场无缝接入鱼眼世界
  const flingP = interpolate(frame, [104, 122], [0, 1], { ...CL, easing: Easing.bezier(0.55, 0, 0.9, 0.3) });
  const cardExitX = -flingP * 1180;
  const cardExitY = -flingP * 520;
  const cardExitRotZ = -flingP * 22;
  const cardExitRotY = flingP * 38;
  const cardExitScale = 1 + flingP * 0.28;

  // 3 条爆款视频滑屏卡片
  const feedItems = [
    { tag: "@Nico", title: "18岁，那年盛夏", likes: "88.2万", grad: "linear-gradient(160deg, #2C1215 0%, #0D090A 65%, #050507 100%)", accent: "#F87171" },
    { tag: "@电子智人", title: "信息论 · 打破预期", likes: "144.0万", grad: "linear-gradient(160deg, #0D2026 0%, #070D11 65%, #040507 100%)", accent: "#2DD4BF" },
    { tag: "@Iwanau", title: "假如你是传国玉玺", likes: "98.6万", grad: "linear-gradient(160deg, #2E1F0F 0%, #110C08 65%, #060505 100%)", accent: "#FBBF24" },
  ];

  // 手机 3D 变换
  const phoneRotY = interpolate(phoneFlipP, [0, 0.5, 1], [-10, 82, 0], CL);
  const phoneRotZ = interpolate(phoneFlipP, [0, 1], [0, -90], CL);
  const phoneScale = interpolate(phoneFlipP, [0, 0.5, 1], [1.0, 0.92, 1.15], CL);

  // 白卡进场弹跳
  const cardPopScale = interpolate(frame, [56, 65], [0.92, 1.0], { ...CL, easing: EASE_CINE });

  return (
    <AbsoluteFill style={{ background: "#040406", display: "flex", alignItems: "center", justifyContent: "center", perspective: 1400 }}>
      {/* 背景极克制中心深暗辉光 */}
      <AbsoluteFill
        style={{
          background: isWhiteCard
            ? `radial-gradient(circle at 50% 48%, rgba(255,255,255,${0.08 * (1 - flingP)}) 0%, #040406 66%)`
            : "radial-gradient(circle at 50% 48%, rgba(251,191,36,0.06) 0%, #040406 62%)",
        }}
      />

      {!isWhiteCard ? (
        /* 3D 实体暗黑智能手机框架 */
        <div
          style={{
            position: "relative",
            width: 500,
            height: 920,
            borderRadius: 62,
            background: "linear-gradient(145deg, #27272E 0%, #101014 48%, #1C1C22 100%)",
            padding: 16,
            boxShadow: "0 45px 120px rgba(0,0,0,0.92), inset 0 1px 2px rgba(255,255,255,0.28), 0 0 0 2px rgba(255,255,255,0.08)",
            transform: `rotateX(6deg) rotateY(${phoneRotY}deg) rotateZ(${phoneRotZ}deg) scale(${phoneScale})`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* 灵动岛 */}
          <div
            style={{
              position: "absolute",
              top: 30,
              left: "50%",
              transform: "translateX(-50%)",
              width: 130,
              height: 30,
              borderRadius: 20,
              background: "#020203",
              zIndex: 10,
            }}
          />

          {/* 屏幕视口 */}
          <div style={{ width: "100%", height: "100%", borderRadius: 48, overflow: "hidden", position: "relative", background: "#050507" }}>
            <div style={{ transform: `translateY(${-scrollP * 888}px)` }}>
              {feedItems.map((it, idx) => (
                <div
                  key={idx}
                  style={{
                    width: "100%",
                    height: 888,
                    background: it.grad,
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* 画面中央抽象戏剧光影 */}
                  <div
                    style={{
                      width: 240,
                      height: 240,
                      borderRadius: "50%",
                      background: `radial-gradient(circle, ${it.accent}44 0%, transparent 72%)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
                        fontSize: 44,
                        fontWeight: 800,
                        color: "#F8FAFC",
                        letterSpacing: 3,
                        textShadow: `0 0 32px ${it.accent}88`,
                        textAlign: "center",
                        padding: "0 24px",
                      }}
                    >
                      {it.title}
                    </div>
                  </div>

                  {/* 右下角红心爆赞角标 */}
                  <div
                    style={{
                      position: "absolute",
                      right: 30,
                      bottom: 130,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <svg width={52} height={52} viewBox="0 0 24 24" fill="#F43F5E">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>
                      {it.likes}
                    </span>
                  </div>

                  {/* 左下角作者信息 */}
                  <div style={{ position: "absolute", left: 32, bottom: 54 }}>
                    <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 26, fontWeight: 800, color: "#FFFFFF" }}>{it.tag}</div>
                    <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 19, color: "rgba(255,255,255,0.62)", marginTop: 4 }}>
                      爆款情绪钩子 · 原声复盘
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* 极简苹果白卡片：emotion -> 物理 3D 抽走字母 e -> motion / 动效 -> 掀飞出画 */
        <div
          style={{
            position: "relative",
            width: 1020,
            height: 640,
            borderRadius: 44,
            background: "linear-gradient(165deg, #FFFFFF 0%, #F4F4F1 100%)",
            boxShadow: "0 50px 140px rgba(0,0,0,0.85), inset 0 2px 0 rgba(255,255,255,0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${cardExitX}px, ${cardExitY}px) rotateY(${cardExitRotY}deg) rotateZ(${cardExitRotZ}deg) scale(${cardPopScale * cardExitScale})`,
            transformStyle: "preserve-3d",
            overflow: "visible",
          }}
        >
          {/* emotion -> motion 3D 字母抽离双关 */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: '"Arial Black", "Helvetica Neue", "Microsoft YaHei UI", sans-serif',
              fontSize: 158,
              fontWeight: 900,
              letterSpacing: -5,
              color: "#D91E2A",
              transform: `scale(${0.92 + wordIn * 0.08})`,
              opacity: 1,
              lineHeight: 1,
            }}
          >
            {/* 字母 e：被隐形物理重力向上 3D 撕起甩飞 + 纸面投射分离阴影 */}
            <span
              style={{
                display: "inline-block",
                position: "relative",
                transform: `translate(${-peelE * 90}px, ${-peelE * 460}px) rotateZ(${-peelE * 34}deg) rotateX(${peelE * 42}deg) scale(${1 + peelE * 0.35})`,
                opacity: interpolate(peelE, [0.72, 1], [1, 0], CL),
                filter: peelE > 0.04 ? `drop-shadow(0px ${12 + peelE * 46}px ${16 + peelE * 28}px rgba(15,15,20,${0.32 * (1 - peelE * 0.6)}))` : "none",
                marginRight: interpolate(recenterP, [0, 1], [0, -96], CL),
              }}
            >
              e
            </span>
            <span style={{ display: "inline-block" }}>motion</span>
          </div>

          {/* 副标中文同步翻转：情绪 -> 动效 */}
          <div style={{ position: "relative", height: 56, marginTop: 28, overflow: "hidden", width: 320, textAlign: "center" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
                fontSize: 40,
                fontWeight: 700,
                color: "#94A3B8",
                letterSpacing: 10,
                transform: `translateY(${-subFlipP * 60}px)`,
                opacity: 1 - subFlipP,
              }}
            >
              情绪
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
                fontSize: 42,
                fontWeight: 800,
                color: "#1E293B",
                letterSpacing: 10,
                transform: `translateY(${(1 - subFlipP) * 60}px)`,
                opacity: subFlipP,
              }}
            >
              动效
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 3. Act II · 后 10.8 秒（f124–f450）：真·一镜到底 5200×3400 暗黑无限节点画布 + 单台 3D 连续摄像机
// ──────────────────────────────────────────────────────────────────────────────

interface CamWaypoint {
  frame: number;
  x: number; // 世界坐标中心点 X（画布范围 0..5200）
  y: number; // 世界坐标中心点 Y（画布范围 0..3400）
  zoom: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

// 所有 6 大节点坐标布局在 5200×3400 世界空间里：
//   Node 0 (情绪共鸣双球)      center = (1080, 920)
//   Node 1 (信息论滚轮)        center = (2240, 920)
//   Node 2 (3D 荧光扫读长文)   center = (3680, 1080)  -- 高卡片，镜头贴面从 y=820 滑扫至 y=1320
//   Node 3 (情绪峰谷曲线)      center = (2240, 2180)
//   Node 4 (混沌双摆物理模拟)  center = (3680, 2240)
//   Node 5 (学术暖金柱图)      center = (1080, 2180)
const CAMERA_TRACK: CamWaypoint[] = [
  // f124: 俯冲落进整个 6 节点暗黑宇宙（开场远景建立空间坐标）
  { frame: 124, x: 2420, y: 1560, zoom: 0.36, rotX: 12, rotY: -6, rotZ: -1.5 },
  { frame: 142, x: 2360, y: 1380, zoom: 0.48, rotX: 8, rotY: -4, rotZ: -0.6 },
  // f156–f194: Z 轴猛冲直钻 Node 1（信息论滚轮）全屏特写
  { frame: 158, x: 2240, y: 920, zoom: 1.54, rotX: 3, rotY: 2, rotZ: 0 },
  { frame: 194, x: 2240, y: 920, zoom: 1.62, rotX: 2, rotY: 3, rotZ: 0.4 },
  // f208: Z 轴微拉回抽 -> 沿发光贝塞尔连线向右甩镜飞向 Node 2（长文剖析）
  { frame: 208, x: 2960, y: 900, zoom: 0.86, rotX: 9, rotY: -8, rotZ: -1.4 },
  // f220–f268: 陡峭 3D 俯仰贴地扫读 Node 2 长文（从上向下滑行同时逐行荧光扫亮！）
  { frame: 222, x: 3680, y: 830, zoom: 1.44, rotX: 18, rotY: -11, rotZ: -2.0 },
  { frame: 268, x: 3680, y: 1300, zoom: 1.48, rotX: 15, rotY: -8, rotZ: -1.2 },
  // f284: 沿暖金斜线从右上斜插回拉滑向下中 Node 3（情绪峰谷曲线）
  { frame: 282, x: 2960, y: 1750, zoom: 0.82, rotX: 8, rotY: 6, rotZ: 1.0 },
  { frame: 296, x: 2240, y: 2180, zoom: 1.48, rotX: 4, rotY: 4, rotZ: 0.5 },
  { frame: 330, x: 2240, y: 2180, zoom: 1.56, rotX: 3, rotY: 2, rotZ: 0 },
  // f344: 沿底部发光主线向右猛推横移 -> 钻进 Node 4（真·RK4 混沌双摆实验）
  { frame: 344, x: 2960, y: 2210, zoom: 0.90, rotX: 7, rotY: -7, rotZ: -1.0 },
  { frame: 356, x: 3680, y: 2240, zoom: 1.56, rotX: 2, rotY: -2, rotZ: 0 },
  { frame: 398, x: 3680, y: 2240, zoom: 1.62, rotX: 1, rotY: 1, rotZ: 0 },
  // f406–f432: 震撼大拉远回望整片发光 6 节点暗黑星图 -> f418 晨雾白闪融出纯黑
  { frame: 416, x: 2420, y: 1580, zoom: 0.42, rotX: 13, rotY: 5, rotZ: 1.2 },
  { frame: 434, x: 2420, y: 1580, zoom: 0.34, rotX: 15, rotY: 7, rotZ: 1.6 },
];

function evalCamera(frame: number): { x: number; y: number; zoom: number; rotX: number; rotY: number; rotZ: number } {
  if (frame <= CAMERA_TRACK[0].frame) return CAMERA_TRACK[0];
  const last = CAMERA_TRACK[CAMERA_TRACK.length - 1];
  if (frame >= last.frame) return last;

  let i = 0;
  while (i < CAMERA_TRACK.length - 2 && frame > CAMERA_TRACK[i + 1].frame) i++;
  const a = CAMERA_TRACK[i];
  const b = CAMERA_TRACK[i + 1];
  const rawT = (frame - a.frame) / Math.max(1, b.frame - a.frame);
  const t = EASE_SMOOTH(rawT);

  // 极其克制的手持电影呼吸微动，让镜头像实拍云台而不是死板直线
  const breathX = Math.sin(frame / 23) * 5;
  const breathY = Math.cos(frame / 29) * 4;
  const breathZ = Math.sin(frame / 37) * 0.25;

  return {
    x: a.x + (b.x - a.x) * t + breathX,
    y: a.y + (b.y - a.y) * t + breathY,
    zoom: a.zoom + (b.zoom - a.zoom) * t,
    rotX: a.rotX + (b.rotX - a.rotX) * t,
    rotY: a.rotY + (b.rotY - a.rotY) * t,
    rotZ: a.rotZ + (b.rotZ - a.rotZ) * t + breathZ,
  };
}

/** 无限画布里的统一暗黑玻璃节点外壳（仿剪映 Hub 电影感暗调节点） */
const CanvasNodeShell: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  badge: string;
  title: string;
  accent?: string;
  active?: boolean;
  children: React.ReactNode;
}> = ({ left, top, width, height, badge, title, accent = "#2DD4BF", active = false, children }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      borderRadius: 24,
      background: "linear-gradient(160deg, #13151B 0%, #0A0B0F 100%)",
      border: active ? `2px solid ${accent}88` : "1.5px solid rgba(255,255,255,0.12)",
      boxShadow: active
        ? `0 36px 90px rgba(0,0,0,0.85), 0 0 46px ${accent}22, inset 0 1px 0 rgba(255,255,255,0.14)`
        : "0 30px 75px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,255,255,0.08)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }}
  >
    {/* 节点顶部工具条 */}
    <div
      style={{
        height: 54,
        padding: "0 24px",
        background: "rgba(255,255,255,0.025)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 16, fontWeight: 700, color: accent, letterSpacing: 1 }}>
          {badge}
        </span>
        <span style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 20, fontWeight: 700, color: "#E2E8F0" }}>{title}</span>
      </div>
      <div style={{ display: "flex", gap: 10, fontFamily: OBSIDIAN_TOKENS.FONT_MONO, fontSize: 14, color: "rgba(255,255,255,0.35)" }}>
        <span>● LIVE</span>
        <span>30 FPS</span>
      </div>
    </div>

    {/* 节点内容视口 */}
    <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      {children}
    </div>
  </div>
);

/** Node 2 内部：仿原片 3D 贴地扫读的密集分析长文卡片（带逐行实时青绿/琥珀荧光划亮！） */
const LongAnalysisTextCard: React.FC<{ frame: number }> = ({ frame }) => {
  const paragraphs = [
    {
      heading: "1. 建立秩序，再骤然打破它（好奇心的来源）",
      segments: [
        { t: "前两拍用极克制、节奏均匀的画面培养观众的心理惯性，一旦预期建立，注意力就变成了“待命”。在第三拍突然换轨，", hl: null },
        { t: "打破预期", hl: "cyan", at: 226 },
        { t: "的那一瞬间，信息熵瞬间飙升，大脑被迫进入高耗能解码状态。", hl: null },
      ],
    },
    {
      heading: "2. 制造强烈前后反差（情绪张力放大）",
      segments: [
        { t: "不要平铺直叙讲道理。先用极白极简的画面锁住视线，再一瞬间掀牌坠入深邃暗黑工作台；", hl: null },
        { t: "前后对比反差", hl: "cyan", at: 238 },
        { t: "越极端，观众的", hl: null },
        { t: "好奇心", hl: "amber", at: 244 },
        { t: "就越容易在 3 秒内被彻底勾起来。", hl: null },
      ],
    },
    {
      heading: "3. 一镜到底空间穿梭 + 广角镜头物理感",
      segments: [
        { t: "拒绝生硬的 PPT 切页。所有案例都铺在同一张无限暗黑画布上，镜头沿着发光连线钻入、回抽、俯冲扫读，配合 ", hl: null },
        { t: "14mm 鱼眼广角光学畸变", hl: "cyan", at: 252 },
        { t: "，让扁平界面瞬间拥有电影实拍的空间纵深与速度感。", hl: null },
      ],
    },
    {
      heading: "4. 失控释放 → 认知闭合",
      segments: [
        { t: "整条结构：建立秩序 → 打破预期 → 悬念张力 → 失控释放 → 认知闭合。", hl: null },
        { t: "you get it!", hl: "amber", at: 260 },
        { t: " 把全部注意力死死按在节奏、光影与情绪曲线上。", hl: null },
      ],
    },
  ];

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 28, padding: "12px 18px" }}>
      {paragraphs.map((p, pi) => (
        <div key={pi} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 24, fontWeight: 800, color: "#F8FAFC" }}>{p.heading}</div>
          <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 22, lineHeight: 1.72, color: "#94A3B8" }}>
            {p.segments.map((seg, si) => {
              if (!seg.hl) return <span key={si}>{seg.t}</span>;
              const sw = interpolate(frame, [seg.at ?? 226, (seg.at ?? 226) + 9], [0, 1], { ...CL, easing: EASE_CINE });
              const bg = seg.hl === "cyan" ? "rgba(45,212,191,0.36)" : "rgba(251,191,36,0.34)";
              const bd = seg.hl === "cyan" ? "#2DD4BF" : "#FBBF24";
              return (
                <span
                  key={si}
                  style={{
                    position: "relative",
                    display: "inline",
                    padding: "2px 8px",
                    margin: "0 2px",
                    borderRadius: 6,
                    color: sw > 0.2 ? "#FFFFFF" : "#CBD5E1",
                    fontWeight: 800,
                    background: `linear-gradient(90deg, ${bg} ${sw * 100}%, transparent ${sw * 100}%)`,
                    borderBottom: sw > 0.15 ? `2px solid ${bd}` : "none",
                  }}
                >
                  {seg.t}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

const ActTwoInfiniteCanvas: React.FC<{ frame: number }> = ({ frame }) => {
  const { width, height } = useVideoConfig(); // 1350 × 1800 过采样母画布
  const cam = evalCamera(frame);

  // 发光连线上的光子脉冲进度（0..1 循环流动）
  const pulseT = ((frame - 124) % 60) / 60;

  // 进入画布前 6 帧极速清晰淡入，消除冷硬跳切
  const enterOp = interpolate(frame, [122, 128], [0, 1], CL);
  // 结尾白闪后切纯黑虚空（f424 以后由纯黑底承载终幕提问）
  const fadeToVoid = interpolate(frame, [420, 428], [1, 0], CL);

  const wires = [
    { d: "M 1490 920 C 1650 920, 1670 920, 1830 920", color: "#FBBF24" }, // Node 0 -> Node 1
    { d: "M 2650 920 C 2920 920, 2940 980, 3230 980", color: "#2DD4BF" }, // Node 1 -> Node 2
    { d: "M 3230 1320 C 2900 1360, 2940 2120, 2650 2180", color: "#FBBF24" }, // Node 2 -> Node 3
    { d: "M 2650 2180 C 2940 2180, 2960 2240, 3270 2240", color: "#38BDF8" }, // Node 3 -> Node 4
    { d: "M 1830 2180 C 1650 2180, 1650 2180, 1490 2180", color: "#94A3B8" }, // Node 3 -> Node 5
    { d: "M 1080 1240 C 1080 1520, 1080 1620, 1080 1850", color: "#64748B" }, // Node 0 -> Node 5
  ];

  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden", opacity: enterOp * fadeToVoid }}>
      {/* 3D 摄像机视口：单台连续摄像机驱动整张 5200×3400 无限画布 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 1150,
          perspectiveOrigin: "50% 50%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 5200,
            height: 3400,
            transformOrigin: "0 0",
            transform: `translate(${width / 2}px, ${height / 2}px) rotateX(${cam.rotX}deg) rotateY(${cam.rotY}deg) rotateZ(${cam.rotZ}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
            background: "radial-gradient(circle at 48% 46%, #131620 0%, #090A0E 48%, #040507 100%)",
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

          {/* 世界空间大坐标水印标签 + 顶部真实感工作台导航条 + 底部悬浮工具栏 */}
          <div
            style={{
              position: "absolute",
              left: 670,
              top: 390,
              width: 3460,
              height: 92,
              borderRadius: 20,
              background: "rgba(18, 20, 27, 0.88)",
              border: "1.5px solid rgba(255,255,255,0.10)",
              padding: "0 40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: OBSIDIAN_TOKENS.FONT_MONO,
              fontSize: 24,
              color: "rgba(255,255,255,0.48)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <span style={{ color: "#2DD4BF", fontWeight: 900, fontSize: 28 }}>◇ VIBE HUB</span>
              <span>/</span>
              <span style={{ color: "#E2E8F0", fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontWeight: 700 }}>情绪钩子一镜到底工程 · 6 节点实时联动</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <span>14mm FISHEYE CAM</span>
              <span style={{ color: "#FBBF24" }}>● REC 30FPS</span>
            </div>
          </div>

          {/* 底部悬浮暗黑创意工作台 Dock 条（远景大拉远时构成完整专业工作台边界） */}
          <div
            style={{
              position: "absolute",
              left: 1620,
              top: 2670,
              width: 1560,
              height: 86,
              borderRadius: 43,
              background: "rgba(18, 20, 27, 0.90)",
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
            <span style={{ color: "#2DD4BF" }}>✦ 动画动效节点</span>
            <span>◈ 提示词拆解</span>
            <span>∿ 情绪曲线引擎</span>
            <span style={{ color: "#FBBF24" }}>◎ 混沌物理模拟</span>
            <span>▶ 合成渲染</span>
          </div>

          {/* 节点间发光贝塞尔连接线 SVG 层 */}
          <svg width={5200} height={3400} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="wireGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {wires.map((w, wi) => (
              <g key={wi}>
                <path d={w.d} fill="none" stroke={w.color} strokeOpacity={0.22} strokeWidth={8} filter="url(#wireGlow)" />
                <path d={w.d} fill="none" stroke={w.color} strokeOpacity={0.78} strokeWidth={2.8} strokeDasharray="16 12" strokeDashoffset={-pulseT * 140} />
              </g>
            ))}
          </svg>

          {/* ── NODE 0: 暖金轮廓光双球（左上常驻脉动） ── */}
          <CanvasNodeShell left={670} top={600} width={820} height={640} badge="NODE 01" title="情绪共鸣 · 双球轮廓光" accent="#FBBF24">
            <div style={{ transform: "scale(0.95)" }}>
              <RimLightOrbs glowStartFrame={126} ringStartFrame={136} />
            </div>
          </CanvasNodeShell>

          {/* ── NODE 1: 信息论反差滚轮字（中上，f158–f194 钻入全屏） ── */}
          <CanvasNodeShell
            left={1830}
            top={600}
            width={820}
            height={640}
            badge="NODE 02"
            title="信息论 · 打破预期"
            accent="#2DD4BF"
            active={frame >= 150 && frame <= 204}
          >
            <div style={{ transform: "scale(0.95)" }}>
              <EntropySlotText
                prefix="今天又在"
                words={["蹭课", "睡觉", "偷吃", "求摸"]}
                bits={["+0.0 bit", "+6.5 bit", "+14.2 bit", "+25.5 bit"]}
                startFrame={156}
                framesPerWord={9}
              />
            </div>
          </CanvasNodeShell>

          {/* ── NODE 2: 3D 俯仰贴地扫读长文剖析（右上，f220–f272 俯冲扫亮） ── */}
          <CanvasNodeShell
            left={3230}
            top={560}
            width={900}
            height={1020}
            badge="NODE 03"
            title="剪映助手 · 情绪脚本逆向拆解"
            accent="#2DD4BF"
            active={frame >= 214 && frame <= 278}
          >
            <LongAnalysisTextCard frame={frame} />
          </CanvasNodeShell>

          {/* ── NODE 3: 情绪峰谷发光折线图（中下，f294–f336 钻入高亮；远景自带微光底线不留黑洞） ── */}
          <CanvasNodeShell
            left={1830}
            top={1860}
            width={820}
            height={640}
            badge="NODE 04"
            title="情绪节奏 · 视觉曲线"
            accent="#FBBF24"
            active={frame >= 288 && frame <= 340}
          >
            {frame < 292 && (
              <svg width={720} height={360} viewBox="0 0 880 420" style={{ position: "absolute", opacity: 0.28 }}>
                <path
                  d="M 60 320 L 140 320 Q 170 280 200 320 Q 230 335 260 320 Q 290 280 320 320 Q 350 335 380 320 Q 410 280 440 320 L 470 320 C 495 318 520 75 565 78 C 605 80 622 205 668 205 C 712 205 740 185 815 188"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth={2.5}
                  strokeDasharray="6 8"
                />
              </svg>
            )}
            <div style={{ transform: "scale(0.86)" }}>
              <EmotionPeakCurve startFrame={292} peakLabel="打破预期 · 失控释放" />
            </div>
          </CanvasNodeShell>

          {/* ── NODE 4: 真·RK4 物理混沌双摆实验（右下，f354–f402 钻入分裂） ── */}
          <CanvasNodeShell
            left={3270}
            top={1920}
            width={820}
            height={640}
            badge="NODE 05"
            title="蝴蝶效应 · RK4 混沌双摆"
            accent="#38BDF8"
            active={frame >= 348 && frame <= 406}
          >
            <ChaoticDoublePendulumView localFrame={Math.max(0, frame - 322)} />
          </CanvasNodeShell>

          {/* ── NODE 5: 学术论文级对比柱图（左下，大远景星图实景构成） ── */}
          <CanvasNodeShell left={670} top={1860} width={820} height={640} badge="NODE 06" title="ACM TOCHI · 实证数据" accent="#FBBF24">
            <div style={{ transform: "scale(0.82)" }}>
              <AcademicBarChart
                citation="Dow et al., ACM TOCHI 17(4), 2010"
                groups={[
                  { title: "点击率", unit: "每百万展示", winLabel: "并行", winValue: 445, baseLabel: "串行", baseValue: 398, maxValue: 500, startFrame: 130 },
                  { title: "专家评分", unit: "满分 50", winLabel: "并行", winValue: 24.4, baseLabel: "串行", baseValue: 21.7, maxValue: 35, decimals: 1, startFrame: 145 },
                ]}
              />
            </div>
          </CanvasNodeShell>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 导出组合 1：无字幕 1350×1800 过采样母画面（送 FFmpeg 14mm 鱼眼光学管线）
// ──────────────────────────────────────────────────────────────────────────────
export const Style02OneShotWorldV2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#040406" }}>
      {frame < 124 ? <ActOneOpening frame={frame} /> : <ActTwoInfiniteCanvas frame={frame} />}
    </AbsoluteFill>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// 导出组合 2：1080×1440 透明通道无畸变锐利字幕 + 晨雾白闪 + 纯黑收尾提问层
// ──────────────────────────────────────────────────────────────────────────────
const SUBTITLE_CUES: Array<{ from: number; to: number; text: string; italic?: boolean }> = [
  { from: 2, to: 42, text: "所有爆款短视频" },
  { from: 44, to: 73, text: "都有一个共同点" },
  { from: 74, to: 118, text: "如果拼的仅仅是动效" },
  { from: 132, to: 196, text: "剖析爆款的底层情绪钩子" },
  { from: 216, to: 254, text: "好奇心 · 反差 · 打破预期" },
  { from: 255, to: 278, text: "you get it!", italic: true },
  { from: 290, to: 338, text: "用一条曲线拉满观众情绪" },
  { from: 352, to: 406, text: "开头差 0.001°，结局天差地别" },
];

export const Style02OneShotHudV2: React.FC = () => {
  const frame = useCurrentFrame();

  // 结尾纯黑提问（f424–f450）
  const endOp1 = interpolate(frame, [424, 434], [0, 1], CL);
  const endOp2 = interpolate(frame, [433, 444], [0, 1], CL);

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      {/* 无畸变居中锐利白字字幕（每条独立 Sequence 触发原生弹簧入场） */}
      {SUBTITLE_CUES.map((c) => (
        <Sequence key={`${c.from}-${c.text}`} from={c.from} durationInFrames={c.to - c.from + 1}>
          <VibeSubtitle text={c.text} italicAccent={c.italic} bottom={138} />
        </Sequence>
      ))}

      {/* f418 晨雾暖金白闪升维（盖在鱼眼大远景与纯黑结尾之间） */}
      <WireframeFlashReveal atFrame={418} />

      {/* 终幕纯黑极简留白发问 */}
      {frame >= 422 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              fontFamily: OBSIDIAN_TOKENS.FONT_SANS,
              fontSize: 42,
              fontWeight: 700,
              color: "#CBD5E1",
              letterSpacing: 5,
              opacity: endOp1,
            }}
          >
            这才是
          </div>
          <div
            style={{
              fontFamily: OBSIDIAN_TOKENS.FONT_SERIF,
              fontSize: 64,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 4,
              opacity: endOp2,
              textShadow: "0 0 36px rgba(251,191,36,0.28)",
            }}
          >
            一镜到底的 Vibe
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
