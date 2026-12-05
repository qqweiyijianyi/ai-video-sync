import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Video,
} from "remotion";
import { EP02_FULL_SUBTITLES } from "../data/ep02FullSubtitles";

const FONT_STACK =
  '"HarmonyOS Sans SC", "MiSans", "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
const MONO_STACK =
  '"JetBrains Mono", "Cascadia Code", Consolas, monospace';

// 奶油软萌潮玩配色（高级低饱和，不幼稚不刺眼）
const CREAM_BG = "#FFFDF7";
const INK = "#1F2937";
const PEACH = "#FF7E5F";
const PEACH_SOFT = "#FFF1EC";
const MINT = "#10B981";
const MINT_SOFT = "#ECFDF5";
const BUTTER = "#F59E0B";
const BUTTER_SOFT = "#FEF3C7";
const LAVENDER_SOFT = "#F3E8FF";

// ---------------------------------------------------------------------------
// 1. 原创动态吉祥物：小熊猫怪兽（会呼吸、定时眨眼、4 种情绪实时切换）
// ---------------------------------------------------------------------------
type PandaMood = "happy" | "confused" | "dizzy" | "star";

const PandaMonsterMascot: React.FC<{
  frame: number;
  mood: PandaMood;
  size?: number;
}> = ({ frame, mood, size = 220 }) => {
  // 自然呼吸 + 开心时 Q 弹跳动
  const bounceY =
    mood === "star"
      ? -Math.abs(Math.sin(frame * 0.24)) * 24
      : mood === "happy"
      ? Math.sin(frame * 0.14) * 9
      : Math.sin(frame * 0.08) * 4;

  const tilt =
    mood === "confused"
      ? -8 + Math.sin(frame * 0.1) * 4
      : mood === "dizzy"
      ? Math.sin(frame * 0.25) * 7
      : mood === "star"
      ? Math.sin(frame * 0.24) * 6
      : Math.sin(frame * 0.09) * 3;

  // 定时自然眨眼（每 75 帧眨 4 帧）
  const isBlinking = frame % 75 >= 70 && frame % 75 <= 73;

  return (
    <div
      style={{
        width: size,
        height: size,
        transform: `translate3d(0, ${bounceY}px, 0) rotate(${tilt}deg)`,
        position: "relative",
      }}
    >
      <svg viewBox="0 0 220 220" width={size} height={size}>
        {/* 柔和脚底投影 */}
        <ellipse
          cx="110"
          cy="204"
          rx={mood === "star" ? 42 : 56}
          ry="10"
          fill="rgba(31,41,55,0.12)"
        />

        {/* 两只萌萌奶黄小怪兽软角 */}
        <path
          d="M78 52 Q68 20 88 26 Q94 38 92 50 Z"
          fill="#FBBF24"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M142 52 Q152 20 132 26 Q126 38 128 50 Z"
          fill="#FBBF24"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* 圆圆黑熊猫耳朵 */}
        <circle cx="58" cy="64" r="24" fill={INK} />
        <circle cx="162" cy="64" r="24" fill={INK} />

        {/* 圆滚滚身体（奶油白 + 粗墨线） */}
        <rect
          x="44"
          y="48"
          width="132"
          height="142"
          rx="62"
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth="6"
        />

        {/* 萌萌黑小短手 */}
        <ellipse
          cx="46"
          cy="144"
          rx="16"
          ry="22"
          fill={INK}
          transform={
            mood === "happy" || mood === "star"
              ? `rotate(${-35 + Math.sin(frame * 0.25) * 14} 46 144)`
              : "rotate(18 46 144)"
          }
        />
        <ellipse
          cx="174"
          cy="144"
          rx="16"
          ry="22"
          fill={INK}
          transform={
            mood === "star"
              ? `rotate(${35 - Math.sin(frame * 0.25) * 14} 174 144)`
              : "rotate(-18 174 144)"
          }
        />

        {/* 小圆脚丫 */}
        <ellipse cx="82" cy="188" rx="18" ry="12" fill={INK} />
        <ellipse cx="138" cy="188" rx="18" ry="12" fill={INK} />

        {/* 经典熊猫黑眼圈 */}
        <ellipse
          cx="82"
          cy="108"
          rx="20"
          ry="17"
          fill={INK}
          transform="rotate(-12 82 108)"
        />
        <ellipse
          cx="138"
          cy="108"
          rx="20"
          ry="17"
          fill={INK}
          transform="rotate(12 138 108)"
        />

        {/* 表情眼睛 */}
        {mood === "dizzy" ? (
          <>
            <path
              d="M74 104 L88 112 M88 104 L74 112"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M132 104 L146 112 M146 104 L132 112"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        ) : mood === "star" ? (
          <>
            <text
              x="71"
              y="117"
              fontSize="24"
              fill="#FDE047"
              fontWeight="900"
            >
              ★
            </text>
            <text
              x="127"
              y="117"
              fontSize="24"
              fill="#FDE047"
              fontWeight="900"
            >
              ★
            </text>
          </>
        ) : isBlinking ? (
          <>
            <path
              d="M73 108 Q82 115 91 108"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M129 108 Q138 115 147 108"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="84" cy="105" r="6.5" fill="#FFFFFF" />
            <circle cx="87" cy="102" r="2.2" fill="#FFFFFF" opacity="0.8" />
            <circle cx="136" cy="105" r="6.5" fill="#FFFFFF" />
            <circle cx="139" cy="102" r="2.2" fill="#FFFFFF" opacity="0.8" />
          </>
        )}

        {/* 粉嫩腮红 */}
        <ellipse cx="64" cy="126" rx="11" ry="6.5" fill="#FDA4AF" opacity="0.78" />
        <ellipse cx="156" cy="126" rx="11" ry="6.5" fill="#FDA4AF" opacity="0.78" />

        {/* 小鼻子 + 情绪嘴巴 */}
        <ellipse cx="110" cy="118" rx="6" ry="4" fill={INK} />
        {mood === "dizzy" ? (
          <path
            d="M100 132 Q110 124 120 132"
            fill="none"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ) : mood === "confused" ? (
          <circle cx="110" cy="131" r="5" fill={PEACH} stroke={INK} strokeWidth="3.5" />
        ) : (
          <path
            d="M98 126 Q110 139 122 126"
            fill="none"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}

        {/* 情绪头顶小挂件 */}
        {mood === "confused" && (
          <text
            x="174"
            y="46"
            fontSize="42"
            fontWeight="900"
            fill={PEACH}
            fontFamily={FONT_STACK}
          >
            ?
          </text>
        )}
        {mood === "star" && (
          <>
            <circle cx="34" cy="40" r="7" fill="#FBBF24" />
            <circle cx="188" cy="36" r="9" fill="#34D399" />
            <circle cx="196" cy="72" r="5" fill="#FB7185" />
          </>
        )}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. 奶油波点微呼吸底盘 + 顶部软糖进度胶囊
// ---------------------------------------------------------------------------
const CuteBackdrop: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ backgroundColor: CREAM_BG }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "radial-gradient(rgba(245,158,11,0.14) 2.5px, transparent 2.5px)",
        backgroundSize: "52px 52px",
        backgroundPosition: `${frame * 0.4}px ${Math.sin(frame * 0.03) * 10}px`,
      }}
    />
    {/* 柔和马卡龙柔光晕 */}
    <div
      style={{
        position: "absolute",
        top: -120,
        left: -80,
        width: 520,
        height: 520,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(254,215,170,0.42) 0%, transparent 70%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: -140,
        right: -60,
        width: 560,
        height: 560,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(167,243,208,0.38) 0%, transparent 70%)",
      }}
    />
  </AbsoluteFill>
);

const CuteTopPill: React.FC<{ step: number; text: string }> = ({
  step,
  text,
}) => (
  <div
    style={{
      position: "absolute",
      top: 28,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      zIndex: 25,
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "10px 24px",
        borderRadius: 999,
        background: "#FFFFFF",
        border: `3px solid ${INK}`,
        boxShadow: `0 6px 0 ${INK}`,
      }}
    >
      <span
        style={{
          fontFamily: FONT_STACK,
          fontSize: 20,
          fontWeight: 900,
          color: INK,
        }}
      >
        🐾 {text}
      </span>
      <div style={{ display: "flex", gap: 6 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: i === step ? 24 : 10,
              height: 10,
              borderRadius: 99,
              background: i === step ? PEACH : "#E5E7EB",
              border: `2px solid ${INK}`,
            }}
          />
        ))}
      </div>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// 3. Q 弹果冻动画卡片容器（Squash & Stretch + 潮玩积木厚度）
// ---------------------------------------------------------------------------
const JellyCard: React.FC<{
  children: React.ReactNode;
  frame: number;
  fps: number;
  delay?: number;
  bg?: string;
  shadowColor?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  frame,
  fps,
  delay = 0,
  bg = "#FFFFFF",
  shadowColor = INK,
  style,
}) => {
  const local = Math.max(0, frame - delay);
  const p = spring({
    frame: local,
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.75 },
  });
  const scaleX = interpolate(p, [0, 0.5, 1], [0.75, 1.07, 1]);
  const scaleY = interpolate(p, [0, 0.5, 1], [1.22, 0.94, 1]);

  return (
    <div
      style={{
        background: bg,
        borderRadius: 32,
        border: `3.5px solid ${INK}`,
        boxShadow: `0 10px 0 ${shadowColor}`,
        transform: `scale(${scaleX}, ${scaleY})`,
        opacity: interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. Scene 1 (0–71f): 软萌开场 — "那么今天我们来说这个高质量的导演台"
// ---------------------------------------------------------------------------
const Scene1CuteOpen: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const exitOpacity = interpolate(frame, [62, 71], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleP = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 10, stiffness: 200 },
  });

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <CuteBackdrop frame={frame} />
      <CuteTopPill step={0} text="熊猫怪兽 · H3 导演台" />

      {/* 左侧小熊猫怪兽 + Q弹标题 */}
      <div
        style={{
          position: "absolute",
          left: 108,
          top: 168,
          width: 780,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <PandaMonsterMascot frame={frame} mood="happy" size={196} />
          <div
            style={{
              padding: "14px 26px",
              borderRadius: 24,
              background: BUTTER_SOFT,
              border: `3px solid ${INK}`,
              boxShadow: `0 6px 0 ${INK}`,
              fontFamily: FONT_STACK,
              fontSize: 26,
              fontWeight: 900,
              color: INK,
              transform: `rotate(-2deg) scale(${titleP})`,
            }}
          >
            今天画质升级啦！✨
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            transform: `scale(${interpolate(titleP, [0, 1], [0.85, 1])})`,
            opacity: titleP,
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 104,
              fontWeight: 900,
              color: INK,
              lineHeight: 1.08,
            }}
          >
            高质量{" "}
            <span
              style={{
                color: PEACH,
                textShadow: `4px 4px 0 ${INK}`,
              }}
            >
              H3
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 66,
              fontWeight: 900,
              color: INK,
              marginTop: 8,
            }}
          >
            导演台实战教学
          </div>
        </div>

        {/* 3 颗软糖小标签 */}
        <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
          {[
            { t: "通透不发灰", bg: MINT_SOFT },
            { t: "一采直接出", bg: BUTTER_SOFT },
            { t: "节点更清爽", bg: LAVENDER_SOFT },
          ].map((item, idx) => (
            <JellyCard
              key={item.t}
              frame={frame}
              fps={fps}
              delay={18 + idx * 6}
              bg={item.bg}
              style={{
                padding: "12px 24px",
                borderRadius: 20,
                boxShadow: `0 6px 0 ${INK}`,
                fontFamily: FONT_STACK,
                fontSize: 24,
                fontWeight: 900,
                color: INK,
              }}
            >
              {item.t}
            </JellyCard>
          ))}
        </div>
      </div>

      {/* 右侧圆润软糖框实拍成片 */}
      <JellyCard
        frame={frame}
        fps={fps}
        delay={10}
        bg="#FFFFFF"
        style={{
          position: "absolute",
          right: 100,
          top: 190 + Math.sin(frame * 0.08) * 8,
          width: 820,
          height: 550,
          padding: 16,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 22,
            overflow: "hidden",
            border: `2.5px solid ${INK}`,
          }}
        >
          <Video
            src={staticFile("ep02_workbench_preview/ranfu_10s_intra.mp4")}
            muted
            loop
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        {/* 俏皮小贴纸 */}
        <div
          style={{
            position: "absolute",
            top: -26,
            right: -18,
            padding: "10px 22px",
            borderRadius: 18,
            background: MINT,
            color: "#FFFFFF",
            border: `3px solid ${INK}`,
            boxShadow: `0 5px 0 ${INK}`,
            fontFamily: FONT_STACK,
            fontSize: 22,
            fontWeight: 900,
            transform: "rotate(6deg)",
          }}
        >
          高清实拍预览 🎬
        </div>
      </JellyCard>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. Scene 2 (71–232f): 积木汇聚 + 小熊猫歪头思考 — "之前都是用了同一个底模"
// ---------------------------------------------------------------------------
const Scene2CuteSameBase: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 71;
  const enter = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exit = interpolate(frame, [224, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const focusHit = local >= 77; // frame 148 "这个底模"
  const stampHit = local >= 106; // frame 177 "都是用了这个底模"
  const stampP = spring({
    frame: Math.max(0, local - 106),
    fps,
    config: { damping: 9, stiffness: 260 },
  });

  const blocks = [
    { label: "旧导演台 A", bg: PEACH_SOFT, y: 270, delay: 8 },
    { label: "旧导演台 B", bg: BUTTER_SOFT, y: 450, delay: 16 },
    { label: "旧导演台 C", bg: LAVENDER_SOFT, y: 630, delay: 24 },
  ];

  return (
    <AbsoluteFill style={{ opacity: enter * exit }}>
      <CuteBackdrop frame={frame} />
      <CuteTopPill step={0} text="01 · 为什么之前都一样？" />

      {/* 虚线波浪连线 */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {blocks.map((b, i) => (
          <path
            key={i}
            d={`M 540 ${b.y + 52} C 760 ${b.y + 52}, 840 500, 1020 500`}
            fill="none"
            stroke={focusHit ? PEACH : INK}
            strokeWidth={5}
            strokeDasharray="14 12"
            strokeDashoffset={-local * 3.5}
            strokeLinecap="round"
          />
        ))}
      </svg>

      {/* 左侧 3 块 Q 弹积木 */}
      {blocks.map((b, i) => (
        <JellyCard
          key={b.label}
          frame={local}
          fps={fps}
          delay={b.delay}
          bg={b.bg}
          style={{
            position: "absolute",
            left: 160,
            top: b.y + Math.sin(local * 0.09 + i) * 6,
            width: 380,
            height: 104,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_STACK,
            fontSize: 34,
            fontWeight: 900,
            color: INK,
          }}
        >
          {b.label}
        </JellyCard>
      ))}

      {/* 右侧大积木：同一个旧底模 */}
      <JellyCard
        frame={local}
        fps={fps}
        delay={20}
        bg={focusHit ? BUTTER_SOFT : "#FFFFFF"}
        style={{
          position: "absolute",
          left: 1020,
          top: 325,
          width: 640,
          height: 350,
          padding: "42px 44px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `scale(${focusHit ? 1.05 : 1})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: 14,
              background: PEACH,
              color: "#FFFFFF",
              border: `2.5px solid ${INK}`,
              fontFamily: FONT_STACK,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            共用底模
          </span>
          <span style={{ fontFamily: MONO_STACK, fontSize: 26, fontWeight: 900, color: PEACH }}>
            ×3 复用
          </span>
        </div>

        <div>
          <div style={{ fontFamily: FONT_STACK, fontSize: 56, fontWeight: 900, color: INK }}>
            都是同一个底模
          </div>
          <div
            style={{
              marginTop: 14,
              display: "inline-block",
              padding: "8px 18px",
              borderRadius: 12,
              background: "#FFFFFF",
              border: `2px solid ${INK}`,
              fontFamily: MONO_STACK,
              fontSize: 24,
              fontWeight: 800,
              color: INK,
            }}
          >
            minimax_h3_hybrid
          </div>
        </div>

        {stampHit && (
          <div
            style={{
              position: "absolute",
              right: -24,
              bottom: -24,
              padding: "12px 28px",
              borderRadius: 20,
              background: PEACH,
              color: "#FFFFFF",
              border: `3.5px solid ${INK}`,
              boxShadow: `0 6px 0 ${INK}`,
              fontFamily: FONT_STACK,
              fontSize: 32,
              fontWeight: 900,
              transform: `rotate(-6deg) scale(${stampP})`,
            }}
          >
            就是它！👇
          </div>
        )}
      </JellyCard>

      {/* 右下角小熊猫怪兽歪头冒问号 */}
      <div style={{ position: "absolute", right: 72, bottom: 38, zIndex: 28 }}>
        <PandaMonsterMascot frame={frame} mood="confused" size={186} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6. Scene 3 (232–450f): 起雾发噪 + 换 P卡 LoRA 还是一样的（小熊猫变圈圈眼！）
// ---------------------------------------------------------------------------
const Scene3CuteFogModal: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const blurVal = interpolate(frame, [312, 334], [0, 20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const veil = interpolate(frame, [312, 334], [0, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sameHit = frame >= 404;
  const stampP = spring({
    frame: Math.max(0, frame - 404),
    fps,
    config: { damping: 9, stiffness: 260 },
  });
  const exit = interpolate(frame, [442, 450], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* 起雾实拍底图，中段柔化为奶油毛玻璃 */}
      <AbsoluteFill
        style={{
          filter: `blur(${blurVal}px) brightness(${1 + veil * 0.16})`,
          transform: "scale(1.04)",
        }}
      >
        <Video
          src={staticFile("ep02_workbench_preview/ranfu_10s_foggy.mp4")}
          muted
          loop
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: `rgba(255,253,247,${veil})` }} />
      <CuteTopPill step={1} text="02 · 画面起雾又发噪" />

      {/* 前 2 秒：实拍起雾画面 + 可爱痛点小云朵标签 */}
      {frame < 320 && (
        <JellyCard
          frame={frame}
          fps={fps}
          delay={240}
          bg={BUTTER_SOFT}
          style={{
            position: "absolute",
            top: 118,
            left: 88,
            padding: "16px 32px",
            borderRadius: 24,
            boxShadow: `0 7px 0 ${INK}`,
            fontFamily: FONT_STACK,
            fontSize: 30,
            fontWeight: 900,
            color: INK,
          }}
        >
          ☁️ 实测画面：雾蒙蒙 + 噪点多
        </JellyCard>
      )}

      {/* 后段：软萌奶油双卡避坑弹窗 */}
      {frame >= 322 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 24,
          }}
        >
          <JellyCard
            frame={frame}
            fps={fps}
            delay={324}
            bg="#FFFFFF"
            style={{
              width: 1180,
              padding: "46px 52px",
            }}
          >
            <div
              style={{
                fontFamily: FONT_STACK,
                fontSize: 44,
                fontWeight: 900,
                color: INK,
                textAlign: "center",
              }}
            >
              光贴「P卡 LoRA」补丁，雾气散不掉呀！
            </div>

            <div
              style={{
                marginTop: 36,
                display: "flex",
                alignItems: "center",
                gap: 26,
              }}
            >
              <div
                style={{
                  flex: 1,
                  borderRadius: 24,
                  background: "#F3F4F6",
                  border: `3px solid ${INK}`,
                  padding: "30px 32px",
                }}
              >
                <div style={{ fontFamily: FONT_STACK, fontSize: 22, fontWeight: 800, color: "#6B7280" }}>
                  旧底模直出
                </div>
                <div style={{ fontFamily: FONT_STACK, fontSize: 40, fontWeight: 900, color: INK, marginTop: 8 }}>
                  有雾气 · 比较噪
                </div>
              </div>

              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  background: BUTTER_SOFT,
                  border: `3px solid ${INK}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: MONO_STACK,
                  fontSize: 42,
                  fontWeight: 900,
                  color: PEACH,
                }}
              >
                =
              </div>

              <div
                style={{
                  flex: 1,
                  borderRadius: 24,
                  background: PEACH_SOFT,
                  border: `3px solid ${INK}`,
                  padding: "30px 32px",
                  position: "relative",
                }}
              >
                <div style={{ fontFamily: FONT_STACK, fontSize: 22, fontWeight: 800, color: PEACH }}>
                  外挂贴纸补救
                </div>
                <div style={{ fontFamily: FONT_STACK, fontSize: 40, fontWeight: 900, color: INK, marginTop: 8 }}>
                  换了 P卡 LoRA
                </div>

                {sameHit && (
                  <div
                    style={{
                      position: "absolute",
                      top: -22,
                      right: 18,
                      padding: "8px 22px",
                      borderRadius: 16,
                      background: PEACH,
                      color: "#FFFFFF",
                      border: `3px solid ${INK}`,
                      boxShadow: `0 5px 0 ${INK}`,
                      fontFamily: FONT_STACK,
                      fontSize: 24,
                      fontWeight: 900,
                      transform: `rotate(4deg) scale(${stampP})`,
                    }}
                  >
                    还是一样的 T_T
                  </div>
                )}
              </div>
            </div>
          </JellyCard>
        </AbsoluteFill>
      )}

      {/* 右下角小熊猫变成圈圈眼委屈摇晃 */}
      <div style={{ position: "absolute", right: 64, bottom: 38, zIndex: 28 }}>
        <PandaMonsterMascot frame={frame} mood="dizzy" size={190} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7. Scene 4 (450–630f): 薄荷新底模 + 一脚踢飞 P卡 LoRA + 小熊猫双眼冒星星！
// ---------------------------------------------------------------------------
const Scene4CuteUpgrade: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 450;
  const enter = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 566f 一脚踢飞 P卡 LoRA！
  const kickT = Math.max(0, frame - 566);
  const isKicked = kickT > 0;
  const kickX = kickT * 24;
  const kickY = -kickT * 26 + 0.5 * 2.1 * kickT * kickT;
  const kickRot = kickT * 11;
  const kickOpacity = interpolate(kickT, [14, 28], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badgeP = spring({
    frame: Math.max(0, frame - 576),
    fps,
    config: { damping: 9, stiffness: 240 },
  });

  return (
    <AbsoluteFill style={{ opacity: enter }}>
      <CuteBackdrop frame={frame} />
      <CuteTopPill step={2} text="03 · 换新底模，通透直出！" />

      {/* 左侧大字 + 踢飞互动区 */}
      <div style={{ position: "absolute", left: 108, top: 162, width: 680 }}>
        <div
          style={{
            display: "inline-block",
            padding: "8px 20px",
            borderRadius: 14,
            background: MINT_SOFT,
            border: `2.5px solid ${INK}`,
            fontFamily: FONT_STACK,
            fontSize: 22,
            fontWeight: 900,
            color: MINT,
          }}
        >
          🎉 搞定雾气终极方案
        </div>

        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 118,
            fontWeight: 900,
            color: MINT,
            textShadow: `5px 5px 0 ${INK}`,
            lineHeight: 1.08,
            marginTop: 18,
          }}
        >
          换新底模
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 30,
            fontWeight: 800,
            color: INK,
            marginTop: 14,
          }}
        >
          Cobijada H3 融合底模 · 原生通透直出
        </div>

        {/* 互动区：P卡 LoRA 被一脚踢飞 → 弹出薄荷青勋章 */}
        <div style={{ marginTop: 48, height: 110, position: "relative" }}>
          {kickOpacity > 0 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                padding: "16px 32px",
                borderRadius: 22,
                background: PEACH_SOFT,
                border: `3.5px solid ${INK}`,
                boxShadow: `0 7px 0 ${INK}`,
                fontFamily: FONT_STACK,
                fontSize: 30,
                fontWeight: 900,
                color: PEACH,
                transform: isKicked
                  ? `translate3d(${kickX}px, ${kickY}px, 0) rotate(${kickRot}deg)`
                  : `rotate(${Math.sin(frame * 0.2) * 2}deg)`,
                opacity: kickOpacity,
                zIndex: 20,
              }}
            >
              👋 P卡 LoRA
            </div>
          )}

          {frame >= 576 && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "16px 32px",
                borderRadius: 22,
                background: MINT,
                color: "#FFFFFF",
                border: `3.5px solid ${INK}`,
                boxShadow: `0 7px 0 ${INK}`,
                fontFamily: FONT_STACK,
                fontSize: 30,
                fontWeight: 900,
                transform: `scale(${badgeP})`,
              }}
            >
              ✓ P卡已踢飞 · 通透直出啦！
            </div>
          )}
        </div>
      </div>

      {/* 右侧清澈高清实拍软糖框 */}
      <JellyCard
        frame={local}
        fps={fps}
        delay={8}
        bg="#FFFFFF"
        style={{
          position: "absolute",
          right: 108,
          top: 190 + Math.sin(local * 0.08) * 7,
          width: 860,
          padding: 18,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -26,
            right: 22,
            padding: "10px 24px",
            borderRadius: 18,
            background: BUTTER_SOFT,
            border: `3px solid ${INK}`,
            boxShadow: `0 5px 0 ${INK}`,
            fontFamily: FONT_STACK,
            fontSize: 22,
            fontWeight: 900,
            color: INK,
            zIndex: 5,
          }}
        >
          ✨ Cobijada H3 高清实测
        </div>

        <div
          style={{
            width: "100%",
            height: 470,
            borderRadius: 20,
            overflow: "hidden",
            border: `2.5px solid ${INK}`,
          }}
        >
          <Video
            src={staticFile("ep02_workbench_preview/ranfu_10s_intra.mp4")}
            muted
            loop
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </JellyCard>

      {/* 左下角开心冒星星蹦跳的小熊猫怪兽！ */}
      <div style={{ position: "absolute", left: 90, bottom: 32, zIndex: 28 }}>
        <PandaMonsterMascot frame={frame} mood="star" size={206} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 8. 软萌圆润字幕条
// ---------------------------------------------------------------------------
const CuteSubtitle: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const t = frame / fps;
  const active = EP02_FULL_SUBTITLES.find(
    (c) => t >= c.start && t <= c.end && c.start < 21
  );
  if (!active) return null;

  const localF = Math.max(0, Math.round((t - active.start) * fps));
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 14, stiffness: 260 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 38,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 35,
      }}
    >
      <div
        style={{
          background: INK,
          color: "#FFFFFF",
          padding: "12px 30px",
          borderRadius: 999,
          border: "3px solid #FFFFFF",
          boxShadow: "0 10px 26px rgba(31,41,55,0.22)",
          fontFamily: FONT_STACK,
          fontSize: 30,
          fontWeight: 800,
          transform: `translateY(${interpolate(pop, [0, 1], [12, 0])}px) scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
          opacity: pop,
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 9. Main 21s Composition
// ---------------------------------------------------------------------------
export const Ep02CuteSample20s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const audioOut = interpolate(frame, [620, 630], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: CREAM_BG, overflow: "hidden" }}>
      {frame < 72 && <Scene1CuteOpen frame={frame} fps={fps} />}
      {frame >= 70 && frame < 234 && (
        <Scene2CuteSameBase frame={frame} fps={fps} />
      )}
      {frame >= 232 && frame < 452 && (
        <Scene3CuteFogModal frame={frame} fps={fps} />
      )}
      {frame >= 450 && <Scene4CuteUpgrade frame={frame} fps={fps} />}

      <CuteSubtitle frame={frame} fps={fps} />

      {/* 人声原音 */}
      <Audio
        src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
        volume={0.88 * audioOut}
      />

      {/* 轻松活泼配乐（cat-walk，自带人声闪避） */}
      <Audio
        src={staticFile("ep02_workbench_preview/sfx_pro/bgm_v4_scored_55s.m4a")}
        volume={0.82 * audioOut}
      />

      {/* Q 弹俏皮音效卡点 */}
      <Sequence from={6} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.3} />
      </Sequence>
      <Sequence from={70} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")} volume={0.28} />
      </Sequence>
      <Sequence from={148} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.32} />
      </Sequence>
      <Sequence from={176} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.34} />
      </Sequence>
      <Sequence from={232} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")} volume={0.28} />
      </Sequence>
      <Sequence from={324} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.32} />
      </Sequence>
      <Sequence from={403} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.34} />
      </Sequence>
      <Sequence from={448} durationInFrames={30}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")} volume={0.34} />
      </Sequence>
      <Sequence from={565} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")} volume={0.38} />
      </Sequence>
      <Sequence from={575} durationInFrames={36}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")} volume={0.36} />
      </Sequence>
    </AbsoluteFill>
  );
};
