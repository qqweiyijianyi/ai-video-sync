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

// 严格收口的高级克制色板（彻底告别杂乱渐变）
const INK = "#0F172A"; // 主墨黑
const SLATE = "#475569"; // 次灰
const PRIMARY = "#1D63ED"; // 唯一主色：纯正海蓝
const PRIMARY_SOFT = "#EFF6FF";
const WARN = "#DC2626"; // 仅用于避坑/划掉
const SUCCESS = "#059669"; // 仅用于最终通透直出

const SUB_KEYWORDS = [
  "高质量",
  "导演台",
  "同一个底模",
  "这个底模",
  "雾气",
  "比较噪",
  "P卡",
  "LoRA",
  "还是一样的",
  "换了一个底模",
  "移除掉了",
];

// ---------------------------------------------------------------------------
// 1. 清透 3D 工作台底盘 + 顶部居中「熊猫怪兽AI日记」专属水印微岛
// ---------------------------------------------------------------------------
const LivingWorkbenchShell: React.FC<{
  frame: number;
  stepIndex: number;
  stepLabel: string;
}> = ({ frame, stepIndex, stepLabel }) => {
  const pulse = 0.85 + 0.22 * Math.sin(frame * 0.14);
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(160deg, #F1F5FA 0%, #F9FBFE 50%, #EDF2F8 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(15,23,42,0.09) 1.2px, transparent 1.2px)",
          backgroundSize: "36px 36px",
          backgroundPosition: `${frame * 0.35}px ${Math.sin(frame * 0.03) * 8}px`,
        }}
      />
      {/* 柔和单色环境光晕 */}
      <div
        style={{
          position: "absolute",
          top: -180,
          right: -120,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(29,99,237,0.07) 0%, transparent 68%)",
          pointerEvents: "none",
        }}
      />

      {/* 顶部居中品牌水印微岛：熊猫怪兽AI日记 */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 35,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "9px 22px 9px 12px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.92)",
            border: "1.5px solid rgba(15,23,42,0.09)",
            boxShadow:
              "0 10px 28px rgba(15,23,42,0.07), inset 0 1px 0 rgba(255,255,255,0.95)",
          }}
        >
          {/* 极简墨黑熊猫圆核 */}
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: INK,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#60A5FA",
                transform: `scale(${pulse})`,
              }}
            />
          </div>

          {/* 专属水印名称 */}
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 19,
              fontWeight: 900,
              color: INK,
              letterSpacing: "0.02em",
            }}
          >
            熊猫怪兽AI日记
          </span>

          <span style={{ color: "#CBD5E1", fontWeight: 400 }}>|</span>

          {/* 当前段落短标 */}
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 18,
              fontWeight: 600,
              color: SLATE,
            }}
          >
            {stepLabel}
          </span>

          {/* 极简三段进度点 */}
          <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: i === stepIndex ? 22 : 7,
                  height: 7,
                  borderRadius: 99,
                  background: i === stepIndex ? PRIMARY : "#CBD5E1",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// 1.5 按逻辑出场的小圆形人物挂件（全程挂载保持 100% 唇音同步，仅在讲解卡片 & 录屏指点时显形）
// ---------------------------------------------------------------------------
const LogicalMiniPresenter: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const seg1Op =
    interpolate(frame, [72, 82], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [224, 232], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const seg2Op = interpolate(frame, [514, 524], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.max(seg1Op, seg2Op);
  const scale =
    interpolate(opacity, [0, 1], [0.82, 1]) * (1 + Math.sin(frame * 0.06) * 0.012);

  return (
    <div
      style={{
        position: "absolute",
        right: 54,
        bottom: 40,
        width: 146,
        height: 146,
        borderRadius: "50%",
        padding: 4,
        background: `linear-gradient(135deg, ${PRIMARY}, ${INK})`,
        boxShadow: "0 16px 36px rgba(15,23,42,0.18)",
        transform: `scale(${scale})`,
        opacity,
        pointerEvents: "none",
        zIndex: 38,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          overflow: "hidden",
          border: "3px solid #FFFFFF",
          backgroundColor: "#E2E8F0",
        }}
      >
        <Video
          src={staticFile("ep02_workbench_preview/presenter_55s_intra.mp4")}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 22%",
            transform: "scale(1.18)",
          }}
        />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. 图1 同款呼吸动能字（纯正高级实色，不再使用脏渐变）
// ---------------------------------------------------------------------------
const BreathingKineticWord: React.FC<{
  text: string;
  startFrame: number;
  frame: number;
  fps: number;
  fontSize: number;
  color?: string;
  stagger?: number;
  letterSpacing?: number;
  shadow?: string;
  breathAmp?: number;
}> = ({
  text,
  startFrame,
  frame,
  fps,
  fontSize,
  color = INK,
  stagger = 3,
  letterSpacing = 0,
  shadow = "0 12px 26px rgba(15,23,42,0.10)",
  breathAmp = 4,
}) => {
  const chars = Array.from(text);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: letterSpacing,
        fontFamily: FONT_STACK,
        fontWeight: 900,
        fontSize,
        lineHeight: 1.04,
      }}
    >
      {chars.map((ch, idx) => {
        const local = frame - (startFrame + idx * stagger);
        const p = spring({
          frame: Math.max(0, local),
          fps,
          config: { damping: 12, stiffness: 220, mass: 0.72 },
        });
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const yIn = interpolate(p, [0, 1], [60, 0]);
        const scaleY = interpolate(p, [0, 0.55, 1], [1.22, 0.95, 1]);
        const scaleX = interpolate(p, [0, 0.55, 1], [0.86, 1.04, 1]);
        const breathY =
          local > 8 ? Math.sin((frame + idx * 8) * 0.09) * breathAmp : 0;

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              color,
              opacity,
              transform: `translate3d(0, ${yIn + breathY}px, 0) scale(${scaleX}, ${scaleY})`,
              textShadow: shadow,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. Elevated 3D Workbench Card (干净 3 层物理投影)
// ---------------------------------------------------------------------------
const Workbench3DCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  highlightColor?: string;
}> = ({ children, style, highlightColor }) => (
  <div
    style={{
      borderRadius: 26,
      background: "rgba(255,255,255,0.96)",
      border: highlightColor
        ? `2px solid ${highlightColor}`
        : "1.5px solid rgba(15,23,42,0.10)",
      boxShadow: highlightColor
        ? `0 26px 60px rgba(15,23,42,0.10), 0 8px 24px ${highlightColor}22, inset 0 1px 0 rgba(255,255,255,0.95)`
        : "0 26px 60px rgba(15,23,42,0.08), 0 6px 16px rgba(15,23,42,0.04), inset 0 1px 0 rgba(255,255,255,0.95)",
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------------------------------------------------------------------------
// 4. 幕 1 (0–71f): 清爽开场 — 纯海蓝「高质量」+ 极深墨黑「导演台」+ 单色细线
// ---------------------------------------------------------------------------
const Scene1CleanOpen: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const fadeOut = interpolate(frame, [62, 71], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const videoP = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 15, stiffness: 160 },
  });
  const floatY = Math.sin(frame * 0.07) * 7;

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <LivingWorkbenchShell
        frame={frame}
        stepIndex={0}
        stepLabel="H3 导演台升级"
      />

      {/* Left: 极简高对比双色排版（纯海蓝 + 深墨黑，彻底去杂色） */}
      <div
        style={{
          position: "absolute",
          left: 112,
          top: 220,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "8px 18px",
            borderRadius: 999,
            background: PRIMARY_SOFT,
            border: "1px solid rgba(29,99,237,0.18)",
            alignSelf: "flex-start",
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontFamily: MONO_STACK,
              fontSize: 18,
              fontWeight: 800,
              color: PRIMARY,
              letterSpacing: "0.14em",
            }}
          >
            COMFYUI · H3 DIRECTOR CONSOLE
          </span>
        </div>

        <BreathingKineticWord
          text="高质量"
          startFrame={6}
          frame={frame}
          fps={fps}
          fontSize={146}
          color={PRIMARY}
          letterSpacing={10}
          shadow="0 14px 30px rgba(29,99,237,0.18)"
          breathAmp={4.5}
        />

        <div style={{ position: "relative", marginTop: -4 }}>
          <BreathingKineticWord
            text="导演台"
            startFrame={18}
            frame={frame}
            fps={fps}
            fontSize={160}
            color={INK}
            letterSpacing={14}
            shadow="0 16px 32px rgba(15,23,42,0.12)"
            breathAmp={5}
          />
          {/* 干净的单色主蓝底线 */}
          <div
            style={{
              height: 7,
              marginTop: 14,
              borderRadius: 999,
              background: PRIMARY,
              width: `${interpolate(frame, [22, 44], [0, 100], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              })}%`,
            }}
          />
        </div>
      </div>

      {/* Right: 3D 浮空实拍预览 */}
      <div
        style={{
          position: "absolute",
          right: 100,
          top: 196 + floatY,
          width: 840,
          height: 545,
          perspective: 1400,
          opacity: videoP,
          transform: `translateY(${interpolate(videoP, [0, 1], [44, 0])}px) scale(${interpolate(videoP, [0, 1], [0.94, 1])})`,
        }}
      >
        <Workbench3DCard
          style={{
            width: "100%",
            height: "100%",
            padding: 16,
            transform: `rotateY(-5deg) rotateX(${Math.sin(frame * 0.055) * 1.2}deg)`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 18,
              overflow: "hidden",
              background: "#0F172A",
            }}
          >
            <Video
              src={staticFile("ep02_workbench_preview/ranfu_10s_intra.mp4")}
              muted
              loop
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </Workbench3DCard>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. 幕 2 (71–232f): 稳定停留 5.3 秒 — 清透 3D 汇聚，去掉多余乱飘印章，一眼看清
// ---------------------------------------------------------------------------
const Scene2CleanConvergence: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 71;
  const enterOp = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOp = interpolate(frame, [224, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const chipHighlight = local >= 77; // frame 148 "这个底模"
  const rippleLocal = local - 106; // frame 177 "都是用了这个底模"
  const chipBreath = 1 + Math.sin(local * 0.12) * 0.014;

  const nodes = [
    { label: "旧导演台 · 01", sub: "历史工作流 A", y: 325, delay: 6 },
    { label: "旧导演台 · 02", sub: "历史工作流 B", y: 525, delay: 14 },
    { label: "旧导演台 · 03", sub: "历史工作流 C", y: 725, delay: 22 },
  ];
  const chipX = 1310;
  const chipY = 525;

  return (
    <AbsoluteFill style={{ opacity: enterOp * exitOp }}>
      <LivingWorkbenchShell
        frame={frame}
        stepIndex={0}
        stepLabel="01 · 旧版底模溯源"
      />

      {/* 顶部清晰双色呼吸标题 */}
      <div
        style={{
          position: "absolute",
          top: 118,
          left: 140,
          display: "flex",
          alignItems: "baseline",
          gap: 16,
        }}
      >
        <BreathingKineticWord
          text="之前全部共用"
          startFrame={78}
          frame={frame}
          fps={fps}
          fontSize={54}
          color={INK}
          letterSpacing={4}
          breathAmp={2}
        />
        <BreathingKineticWord
          text="同一个底模"
          startFrame={102}
          frame={frame}
          fps={fps}
          fontSize={74}
          color={PRIMARY}
          letterSpacing={5}
          shadow="0 10px 24px rgba(29,99,237,0.18)"
          breathAmp={3.5}
        />
      </div>

      {/* 干净的流动贝塞尔连线 */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {nodes.map((n, i) => {
          const pathP = interpolate(local, [n.delay + 8, n.delay + 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const d = `M 540 ${n.y} C 780 ${n.y}, 860 ${chipY}, ${chipX - 250} ${chipY}`;
          const len = 680;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="rgba(15,23,42,0.09)" strokeWidth={3.5} />
              <path
                d={d}
                fill="none"
                stroke={PRIMARY}
                strokeWidth={4.5}
                strokeDasharray={len}
                strokeDashoffset={len * (1 - pathP)}
                strokeLinecap="round"
              />
              {pathP > 0.9 && (
                <path
                  d={d}
                  fill="none"
                  stroke="#93C5FD"
                  strokeWidth={4.5}
                  strokeDasharray="12 52"
                  strokeDashoffset={-local * 7 - i * 28}
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}

        {/* 克制的单色声呐波纹 */}
        {rippleLocal > 0 &&
          [0, 1].map((r) => {
            const rp = interpolate(rippleLocal - r * 10, [0, 34], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <circle
                key={r}
                cx={chipX}
                cy={chipY}
                r={125 + rp * 240}
                fill="none"
                stroke={PRIMARY}
                strokeWidth={3.5 * (1 - rp)}
                opacity={(1 - rp) * 0.5}
              />
            );
          })}
      </svg>

      {/* 左侧 3 张清透白卡 */}
      {nodes.map((n, idx) => {
        const p = spring({
          frame: Math.max(0, local - n.delay),
          fps,
          config: { damping: 14, stiffness: 190 },
        });
        const floatY = Math.sin(local * 0.07 + idx * 1.8) * 5;
        return (
          <Workbench3DCard
            key={idx}
            highlightColor={chipHighlight ? PRIMARY : undefined}
            style={{
              position: "absolute",
              left: 140,
              top: n.y - 50 + floatY,
              width: 400,
              height: 100,
              padding: "0 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transform: `translate3d(${interpolate(p, [0, 1], [-80, 0])}px, 0, 0)`,
              opacity: p,
            }}
          >
            <div>
              <div style={{ fontFamily: FONT_STACK, fontSize: 27, fontWeight: 900, color: INK }}>
                {n.label}
              </div>
              <div style={{ fontFamily: FONT_STACK, fontSize: 17, color: SLATE, marginTop: 3 }}>
                {n.sub}
              </div>
            </div>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: PRIMARY,
              }}
            />
          </Workbench3DCard>
        );
      })}

      {/* 右侧核心 UNet 芯片卡（稳定清晰，不再加多余斜贴红框干扰） */}
      {(() => {
        const chipIn = spring({
          frame: Math.max(0, local - 16),
          fps,
          config: { damping: 15, stiffness: 170 },
        });
        const floatY = Math.sin(local * 0.06) * 7;
        return (
          <Workbench3DCard
            highlightColor={PRIMARY}
            style={{
              position: "absolute",
              left: chipX - 250,
              top: chipY - 148 + floatY,
              width: 500,
              height: 296,
              padding: "32px 36px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `scale(${chipIn * chipBreath * (chipHighlight ? 1.04 : 1)})`,
              opacity: chipIn,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 17,
                  fontWeight: 800,
                  color: PRIMARY,
                  padding: "6px 14px",
                  borderRadius: 10,
                  background: PRIMARY_SOFT,
                }}
              >
                SHARED BASE · 共用旧底模
              </span>
              <span style={{ fontFamily: MONO_STACK, fontSize: 22, fontWeight: 900, color: PRIMARY }}>
                ×3 复用
              </span>
            </div>

            <div>
              <div style={{ fontFamily: MONO_STACK, fontSize: 31, fontWeight: 900, color: INK }}>
                minimax_h3_hybrid
              </div>
              <div style={{ fontFamily: FONT_STACK, fontSize: 19, color: SLATE, marginTop: 10 }}>
                所有旧版工作流都挂在这一个底模上
              </div>
            </div>

            <div style={{ height: 9, borderRadius: 99, background: "#E2E8F0", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${68 + Math.sin(local * 0.16) * 16}%`,
                  borderRadius: 99,
                  background: PRIMARY,
                }}
              />
            </div>
          </Workbench3DCard>
        );
      })()}

      {/* 逻辑混剪：5.0s–7.7s（说到“这个底模 / 都是用了这个底模”）秒切真实 ComfyUI 录屏浮空 3D 窗！ */}
      {frame >= 148 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 44,
            background: "rgba(241,245,250,0.82)",
            opacity: interpolate(frame, [148, 156], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <Workbench3DCard
            highlightColor={PRIMARY}
            style={{
              width: 1460,
              height: 800,
              padding: 16,
              position: "relative",
              transform: `scale(${interpolate(
                spring({ frame: Math.max(0, frame - 148), fps, config: { damping: 16, stiffness: 180 } }),
                [0, 1],
                [0.93, 1]
              )})`,
            }}
          >
            {/* 顶部真实录屏标识胶囊 */}
            <div
              style={{
                position: "absolute",
                top: -20,
                left: 32,
                padding: "8px 20px",
                borderRadius: 999,
                background: PRIMARY,
                color: "#FFFFFF",
                fontFamily: FONT_STACK,
                fontSize: 20,
                fontWeight: 800,
                boxShadow: "0 10px 24px rgba(29,99,237,0.28)",
                zIndex: 10,
              }}
            >
              实操录屏 · 之前一直共用的旧底模节点
            </div>

            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 18,
                overflow: "hidden",
                background: "#0F172A",
              }}
            >
              <Sequence from={148} layout="none">
                <Video
                  src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
                  startFrom={148}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${interpolate(frame, [148, 224], [1.02, 1.09], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })})`,
                  }}
                />
              </Sequence>
            </div>
          </Workbench3DCard>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6. 幕 3 (232–450f): 一次只看一个焦点！
//    232–302f (2.3s): 「雾 气」溶解大字
//    302–356f (1.8s): 「比较噪」RGB 抖动
//    356–450f (3.1s): 只贴一张干净的「P卡 LoRA」→ 红线划掉「还是一样的」（彻底不乱叠！）
// ---------------------------------------------------------------------------
const Scene3FocusedPainPoints: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 232;
  const isNoisy = frame >= 302 && frame < 356;
  const isPLora = frame >= 356;
  const isSameHit = frame >= 400;

  const shakeAmp = isNoisy
    ? interpolate(frame, [302, 310, 346, 356], [14, 8, 6, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const shakeX = Math.sin(frame * 47.3) * shakeAmp;
  const shakeY = Math.cos(frame * 39.1) * shakeAmp;

  // 雾气（242–302f，完整看清 2 秒）
  const fogIn = spring({ frame: Math.max(0, frame - 242), fps, config: { damping: 14, stiffness: 150 } });
  const fogBlur = interpolate(frame, [264, 302], [0, 13], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fogSpread = interpolate(frame, [258, 302], [24, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fogOp =
    interpolate(frame, [242, 252], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    interpolate(frame, [292, 302], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 比较噪（302–356f）
  const noisePop = spring({ frame: Math.max(0, frame - 302), fps, config: { damping: 10, stiffness: 260 } });
  const noiseOut = interpolate(frame, [346, 356], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 单张干净 P卡 LoRA（356–450f）+ 400f 划掉 + 还是一样的
  const cardP = spring({ frame: Math.max(0, frame - 356), fps, config: { damping: 12, stiffness: 220 } });
  const slashP = interpolate(frame, [398, 412], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const sameP = spring({ frame: Math.max(0, frame - 404), fps, config: { damping: 12, stiffness: 230 } });

  return (
    <AbsoluteFill style={{ transform: `translate3d(${shakeX}px, ${shakeY}px, 0)` }}>
      <Video
        src={staticFile("ep02_workbench_preview/ranfu_10s_foggy.mp4")}
        muted
        loop
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.03 + local * 0.0004})` }}
      />

      {/* 柔和雾云 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <defs>
          <radialGradient id="cleanFog" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#CBD5E1" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={460 + local * 1.8} cy={470} rx={700} ry={320} fill="url(#cleanFog)" />
        <ellipse cx={1460 - local * 1.6} cy={610} rx={720} ry={340} fill="url(#cleanFog)" />
      </svg>

      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 48%, rgba(15,23,42,0.14) 0%, rgba(15,23,42,0.58) 100%)",
        }}
      />

      {/* 顶部品牌水印保持在场 */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 35,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "9px 22px",
            borderRadius: 999,
            background: "rgba(15,23,42,0.68)",
            border: "1px solid rgba(255,255,255,0.18)",
            color: "#FFFFFF",
            fontFamily: FONT_STACK,
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          <span>熊猫怪兽AI日记</span>
          <span style={{ opacity: 0.4 }}>|</span>
          <span style={{ color: "#93C5FD" }}>02 · 画面实测痛点</span>
        </div>
      </div>

      {/* 焦点 1：雾气溶解 */}
      {frame >= 242 && frame <= 304 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fogOp }}>
          <div style={{ display: "flex", gap: fogSpread, filter: `blur(${fogBlur}px)`, transform: `scale(${interpolate(fogIn, [0, 1], [0.88, 1.05])})` }}>
            {["雾", "气"].map((ch, i) => (
              <span
                key={i}
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 235,
                  fontWeight: 900,
                  color: "rgba(255,255,255,0.95)",
                  textShadow: "0 0 50px rgba(255,255,255,0.55), 0 20px 50px rgba(0,0,0,0.45)",
                  transform: `translateY(${Math.sin(frame * 0.1 + i * 2) * 10}px)`,
                }}
              >
                {ch}
              </span>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* 焦点 2：比较噪 RGB 色差 */}
      {isNoisy && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: noiseOut }}>
          <div style={{ position: "relative", transform: `scale(${interpolate(noisePop, [0, 1], [1.45, 1])})` }}>
            <div style={{ position: "absolute", inset: 0, fontFamily: FONT_STACK, fontSize: 210, fontWeight: 900, letterSpacing: 16, color: "#38BDF8", opacity: 0.78, transform: `translate3d(${-7 + Math.sin(frame * 2.1) * 3}px, 0, 0)` }}>
              比较噪
            </div>
            <div style={{ position: "absolute", inset: 0, fontFamily: FONT_STACK, fontSize: 210, fontWeight: 900, letterSpacing: 16, color: "#F43F5E", opacity: 0.78, transform: `translate3d(${7 - Math.sin(frame * 2.5) * 3}px, 0, 0)` }}>
              比较噪
            </div>
            <div style={{ position: "relative", fontFamily: FONT_STACK, fontSize: 210, fontWeight: 900, letterSpacing: 16, color: "#FFFFFF", textShadow: "0 16px 44px rgba(0,0,0,0.7)" }}>
              比较噪
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* 焦点 3：只贴一张干净的 P卡 LoRA → 红线划掉 → 下方稳稳浮现「还是一样的」（不再叠乱七八糟两张！） */}
      {isPLora && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <div
            style={{
              position: "relative",
              transform: `scale(${cardP})`,
              opacity: cardP,
            }}
          >
            <div
              style={{
                width: 560,
                padding: "30px 44px",
                borderRadius: 26,
                background: "rgba(255,255,255,0.94)",
                border: isSameHit ? `3px solid ${WARN}` : `3px solid ${PRIMARY}`,
                boxShadow: "0 26px 70px rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontFamily: MONO_STACK, fontSize: 17, fontWeight: 800, color: SLATE, letterSpacing: "0.14em" }}>
                  LORA PATCH
                </div>
                <div style={{ fontFamily: FONT_STACK, fontSize: 54, fontWeight: 900, color: INK, marginTop: 4 }}>
                  换了 P卡 LoRA
                </div>
              </div>
              <span style={{ fontFamily: MONO_STACK, fontSize: 32, fontWeight: 900, color: isSameHit ? WARN : PRIMARY }}>
                0.80
              </span>
            </div>

            {/* 干净利落的单一红线划过 */}
            {isSameHit && (
              <svg
                width={620}
                height={180}
                style={{ position: "absolute", left: -30, top: -15, pointerEvents: "none" }}
              >
                <line
                  x1={30}
                  y1={145}
                  x2={30 + 560 * slashP}
                  y2={145 - 115 * slashP}
                  stroke={WARN}
                  strokeWidth={14}
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>

          {isSameHit && (
            <div
              style={{
                transform: `translateY(${interpolate(sameP, [0, 1], [24, 0])}px) scale(${sameP})`,
                opacity: sameP,
                padding: "14px 44px",
                borderRadius: 20,
                background: WARN,
                color: "#FFFFFF",
                fontFamily: FONT_STACK,
                fontSize: 54,
                fontWeight: 900,
                letterSpacing: 6,
                boxShadow: "0 20px 50px rgba(220,38,38,0.45)",
              }}
            >
              画面还是一样的
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7. 幕 4 (450–630f): 干脆利落 2 拍，绝不堆砌！
//    450–552f (3.4s): 光幕破雾直接露出清澈实拍 + 干净大字「换了全新底模」（砍掉遮画面的3D大芯片）
//    552–630f (2.6s): 刀光劈飞 P卡 LoRA → 丝滑收回到清透 3D 工作台定格「新底模 · 原生通透直出」
// ---------------------------------------------------------------------------
const Scene4CleanRevealAndFinish: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 450;
  const wipeProgress = interpolate(local, [0, 26], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // 462–548f 干净的呼吸标题提示，不挡主角画面
  const newTitleOut = interpolate(frame, [536, 550], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 552f 出现 P卡 -> 570f 刀光劈开
  const pAppear = spring({ frame: Math.max(0, frame - 552), fps, config: { damping: 13, stiffness: 240 } });
  const slashT = frame - 570;
  const isSlashed = slashT >= 0;
  const beamP = interpolate(frame, [568, 577], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beamOp = interpolate(frame, [568, 572, 583], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const splitT = Math.max(0, slashT);
  const splitOp = interpolate(splitT, [12, 24], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 584f 丝滑收回到清透 3D 工作台定格（稳稳留出 1.5 秒看清）
  const settleP = spring({ frame: Math.max(0, frame - 584), fps, config: { damping: 16, stiffness: 155 } });
  const cardLeft = interpolate(settleP, [0, 1], [0, 860]);
  const cardTop = interpolate(settleP, [0, 1], [0, 198]);
  const cardRight = interpolate(settleP, [0, 1], [0, 100]);
  const cardBottom = interpolate(settleP, [0, 1], [0, 206]);
  const cardRadius = interpolate(settleP, [0, 1], [0, 26]);

  const PCardBody = () => (
    <div
      style={{
        width: 500,
        height: 178,
        borderRadius: 24,
        background: "linear-gradient(135deg, #DC2626, #991B1B)",
        border: "3px solid #FCA5A5",
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ fontFamily: MONO_STACK, fontSize: 17, fontWeight: 700, color: "#FCA5A5", letterSpacing: "0.18em" }}>
        EXTRA LORA
      </div>
      <div style={{ fontFamily: FONT_STACK, fontSize: 58, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
        P卡 LoRA
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <LivingWorkbenchShell
        frame={frame}
        stepIndex={2}
        stepLabel="03 · 新底模通透直出"
      />

      {/* Left Finale Callout (clean Emerald + Ink, zero visual clutter) */}
      {frame >= 584 && (
        <div
          style={{
            position: "absolute",
            left: 112,
            top: 238,
            width: 680,
            opacity: settleP,
            transform: `translateY(${interpolate(settleP, [0, 1], [30, 0])}px)`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "9px 20px",
              borderRadius: 999,
              background: "#ECFDF5",
              border: "1.5px solid #6EE7B7",
              color: SUCCESS,
              fontFamily: FONT_STACK,
              fontSize: 21,
              fontWeight: 800,
              marginBottom: 18,
            }}
          >
            ✓ P卡已彻底移除 · 无需外挂补丁
          </div>
          <BreathingKineticWord
            text="新底模"
            startFrame={584}
            frame={frame}
            fps={fps}
            fontSize={132}
            color={SUCCESS}
            letterSpacing={8}
            shadow="0 14px 30px rgba(5,150,105,0.18)"
            breathAmp={4}
          />
          <div style={{ fontFamily: FONT_STACK, fontSize: 54, fontWeight: 900, color: INK, marginTop: 10 }}>
            原生通透直出
          </div>
          <div style={{ fontFamily: MONO_STACK, fontSize: 21, fontWeight: 700, color: SLATE, marginTop: 16 }}>
            Cobijada H3 · ZERO FOG · NO P-LORA
          </div>
        </div>
      )}

      {/* Main Crisp Video Stage */}
      <div
        style={{
          position: "absolute",
          left: cardLeft,
          top: cardTop,
          right: cardRight,
          bottom: cardBottom,
          borderRadius: cardRadius,
          overflow: "hidden",
          border: settleP > 0.1 ? "8px solid #FFFFFF" : "none",
          boxShadow: settleP > 0.1 ? "0 30px 76px rgba(15,23,42,0.14)" : "none",
        }}
      >
        {wipeProgress < 100 && (
          <AbsoluteFill>
            <Video
              src={staticFile("ep02_workbench_preview/ranfu_10s_foggy.mp4")}
              muted
              loop
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>
        )}

        <AbsoluteFill
          style={{
            clipPath: `polygon(0% 0%, ${Math.min(130, wipeProgress * 1.3)}% 0%, ${Math.max(0, wipeProgress * 1.3 - 26)}% 100%, 0% 100%)`,
          }}
        >
          <Video
            src={staticFile("ep02_workbench_preview/ranfu_10s_intra.mp4")}
            muted
            loop
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>

        {wipeProgress > 0 && wipeProgress < 100 && (
          <div
            style={{
              position: "absolute",
              top: -160,
              left: `${wipeProgress * 1.15 - 12}%`,
              width: 32,
              height: 1450,
              transform: "rotate(14deg)",
              background: "linear-gradient(90deg, transparent, #FFFFFF, #60A5FA, transparent)",
              boxShadow: "0 0 64px 20px rgba(59,130,246,0.8)",
            }}
          />
        )}
      </div>

      {/* 462–516f: 干净呼吸大字悬浮在通透实拍上方 */}
      {frame >= 460 && frame <= 516 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            opacity: interpolate(frame, [506, 516], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            pointerEvents: "none",
          }}
        >
          <BreathingKineticWord
            text="换了全新底模"
            startFrame={462}
            frame={frame}
            fps={fps}
            fontSize={88}
            color="#FFFFFF"
            letterSpacing={10}
            shadow="0 14px 36px rgba(0,0,0,0.65)"
            breathAmp={3.5}
          />
          <div
            style={{
              padding: "8px 24px",
              borderRadius: 999,
              background: "rgba(15,23,42,0.72)",
              border: "1px solid rgba(255,255,255,0.22)",
              fontFamily: MONO_STACK,
              fontSize: 22,
              fontWeight: 700,
              color: "#A7F3D0",
            }}
          >
            Cobijada H3 · 融合底模直出
          </div>
        </div>
      )}

      {/* 逻辑混剪：17.1s–18.4s（说到“用了这个底模”）秒切真实 ComfyUI 新底模录屏！ */}
      {frame >= 514 && frame <= 554 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 40,
            background: "rgba(241,245,250,0.86)",
            opacity:
              interpolate(frame, [514, 520], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }) *
              interpolate(frame, [548, 554], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
          }}
        >
          <Workbench3DCard
            highlightColor={SUCCESS}
            style={{
              width: 1460,
              height: 800,
              padding: 16,
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -20,
                left: 32,
                padding: "8px 20px",
                borderRadius: 999,
                background: SUCCESS,
                color: "#FFFFFF",
                fontFamily: FONT_STACK,
                fontSize: 20,
                fontWeight: 800,
                boxShadow: "0 10px 24px rgba(5,150,105,0.28)",
                zIndex: 10,
              }}
            >
              实操录屏 · 已切换至新融合底模
            </div>
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 18,
                overflow: "hidden",
                background: "#0F172A",
              }}
            >
              <Sequence from={514} layout="none">
                <Video
                  src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
                  startFrom={514}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: "scale(1.05)",
                  }}
                />
              </Sequence>
            </div>
          </Workbench3DCard>
        </AbsoluteFill>
      )}

      {/* 552–598f: 刀光一分为二劈飞 P卡 LoRA */}
      {frame >= 552 && frame <= 598 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
          {!isSlashed ? (
            <div style={{ transform: `scale(${pAppear})`, opacity: pAppear }}>
              <PCardBody />
            </div>
          ) : (
            <div style={{ position: "relative", width: 500, height: 178, opacity: splitOp }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  clipPath: "polygon(0% 0%, 100% 0%, 0% 100%)",
                  transform: `translate3d(${-splitT * 18}px, ${-splitT * 11 + 0.5 * 1.45 * splitT * splitT}px, 0) rotate(${-splitT * 3.8}deg)`,
                }}
              >
                <PCardBody />
              </div>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  clipPath: "polygon(100% 0%, 100% 100%, 0% 100%)",
                  transform: `translate3d(${splitT * 20}px, ${splitT * 8 + 0.5 * 1.65 * splitT * splitT}px, 0) rotate(${splitT * 4.4}deg)`,
                }}
              >
                <PCardBody />
              </div>
            </div>
          )}

          {frame >= 568 && frame <= 583 && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: beamOp }}>
              <line
                x1={560}
                y1={760}
                x2={560 + 820 * beamP}
                y2={760 - 440 * beamP}
                stroke="#FFFFFF"
                strokeWidth={14}
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 26px #38BDF8) drop-shadow(0 0 10px #FFFFFF)" }}
              />
            </svg>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 8. 干净克制字幕条
// ---------------------------------------------------------------------------
const HybridSubtitles: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const t = frame / fps;
  const active = EP02_FULL_SUBTITLES.find(
    (c) => t >= c.start && t <= c.end && c.start < 21
  );
  if (!active) return null;

  const localF = Math.max(0, Math.round((t - active.start) * fps));
  const pop = spring({ frame: localF, fps, config: { damping: 16, stiffness: 260 } });

  const parts: Array<{ text: string; hit: boolean }> = [];
  let cursor = active.text;
  while (cursor.length > 0) {
    let earliest = -1;
    let kw = "";
    for (const k of SUB_KEYWORDS) {
      const i = cursor.indexOf(k);
      if (i !== -1 && (earliest === -1 || i < earliest)) {
        earliest = i;
        kw = k;
      }
    }
    if (earliest === -1) {
      parts.push({ text: cursor, hit: false });
      break;
    }
    if (earliest > 0) parts.push({ text: cursor.slice(0, earliest), hit: false });
    parts.push({ text: kw, hit: true });
    cursor = cursor.slice(earliest + kw.length);
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 34,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          padding: "10px 28px",
          borderRadius: 999,
          background: "rgba(15,23,42,0.86)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 12px 28px rgba(15,23,42,0.20)",
          transform: `translateY(${interpolate(pop, [0, 1], [10, 0])}px)`,
          opacity: pop,
        }}
      >
        <span style={{ fontFamily: FONT_STACK, fontSize: 30, fontWeight: 700, color: "#F8FAFC" }}>
          {parts.map((p, i) => (
            <span key={i} style={p.hit ? { color: "#60A5FA", fontWeight: 900 } : undefined}>
              {p.text}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 9. Main 21s Refined Hybrid Composition
// ---------------------------------------------------------------------------
export const Ep02HybridShowcase20s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioOut = interpolate(frame, [620, 630], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F1F5FA", overflow: "hidden" }}>
      {frame < 72 && <Scene1CleanOpen frame={frame} fps={fps} />}
      {frame >= 70 && frame < 234 && (
        <Scene2CleanConvergence frame={frame} fps={fps} />
      )}
      {frame >= 232 && frame < 452 && (
        <Scene3FocusedPainPoints frame={frame} fps={fps} />
      )}
      {frame >= 450 && <Scene4CleanRevealAndFinish frame={frame} fps={fps} />}

      {/* 按逻辑出场的小圆形人物（讲解卡片与指点录屏时出现，看全屏画质时自动退场） */}
      <LogicalMiniPresenter frame={frame} fps={fps} />

      <HybridSubtitles frame={frame} fps={fps} />

      {/* Master Voiceover */}
      <Audio
        src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
        volume={0.88 * audioOut}
      />
      {/* Emotional BGM */}
      <Audio
        src={staticFile("ep02_workbench_preview/sfx_pro/bgm_v3_scored_55s.m4a")}
        volume={0.86 * audioOut}
      />

      {/* Clean Beat-Synced SFX (matched to simplified beats) */}
      <Sequence from={6} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")} volume={0.24} />
      </Sequence>
      <Sequence from={69} durationInFrames={28}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")} volume={0.28} />
      </Sequence>
      <Sequence from={176} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.28} />
      </Sequence>
      <Sequence from={230} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/transition-snap.mp3")} volume={0.3} />
      </Sequence>
      <Sequence from={300} durationInFrames={36}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/impact-cine.mp3")} volume={0.34} />
      </Sequence>
      <Sequence from={355} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.34} />
      </Sequence>
      <Sequence from={398} durationInFrames={36}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/impact-cine.mp3")} volume={0.32} />
      </Sequence>
      <Sequence from={448} durationInFrames={40}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-big.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={568} durationInFrames={26}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={572} durationInFrames={42}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")} volume={0.36} />
      </Sequence>
    </AbsoluteFill>
  );
};
