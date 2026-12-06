import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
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

const INK = "#0F172A";
const SLATE = "#475569";
const PRIMARY = "#1D63ED";
const PRIMARY_SOFT = "#EFF6FF";
const WARN = "#DC2626";
const SUCCESS = "#059669";
const HIGHLIGHT_LIME = "#BEF264"; // 陈大事同款手绘荧光黄绿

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
// 1. 清透 3D 工作台底盘 + 顶部居中「熊猫怪兽AI日记」品牌水印微岛
// ---------------------------------------------------------------------------
const StudioBackdropAndWatermark: React.FC<{
  frame: number;
  stepIndex: number;
  stepLabel: string;
  dark?: boolean;
}> = ({ frame, stepIndex, stepLabel, dark = false }) => {
  const pulse = 0.85 + 0.22 * Math.sin(frame * 0.14);

  return (
    <>
      {!dark && (
        <>
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(160deg, #F2F6FB 0%, #FAFBFD 50%, #EEF3F9 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "radial-gradient(rgba(15,23,42,0.08) 1.2px, transparent 1.2px)",
              backgroundSize: "36px 36px",
              backgroundPosition: `${frame * 0.35}px ${Math.sin(frame * 0.03) * 8}px`,
            }}
          />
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
        </>
      )}

      {/* 顶部居中品牌水印微岛 */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 45,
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
            background: dark
              ? "rgba(15,23,42,0.72)"
              : "rgba(255,255,255,0.92)",
            border: dark
              ? "1px solid rgba(255,255,255,0.18)"
              : "1.5px solid rgba(15,23,42,0.09)",
            boxShadow: dark
              ? "0 10px 28px rgba(0,0,0,0.35)"
              : "0 10px 28px rgba(15,23,42,0.07), inset 0 1px 0 rgba(255,255,255,0.95)",
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: dark ? "#FFFFFF" : INK,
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
                background: PRIMARY,
                transform: `scale(${pulse})`,
              }}
            />
          </div>
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 19,
              fontWeight: 900,
              color: dark ? "#FFFFFF" : INK,
            }}
          >
            熊猫怪兽AI日记
          </span>
          <span style={{ color: dark ? "rgba(255,255,255,0.3)" : "#CBD5E1" }}>
            |
          </span>
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 18,
              fontWeight: 600,
              color: dark ? "#93C5FD" : SLATE,
            }}
          >
            {stepLabel}
          </span>
          <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: i === stepIndex ? 22 : 7,
                  height: 7,
                  borderRadius: 99,
                  background:
                    i === stepIndex
                      ? dark
                        ? "#60A5FA"
                        : PRIMARY
                      : dark
                      ? "rgba(255,255,255,0.28)"
                      : "#CBD5E1",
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
// 2. 呼吸动能大字（纯正高级实色 + 弹性挤压 + 连续呼吸）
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
        const yIn = interpolate(p, [0, 1], [58, 0]);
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
// 3. 偷师陈大事绝招 #1：底部低饱和彩色动态音频频谱柱
// ---------------------------------------------------------------------------
const AmbientAudioVisualizer: React.FC<{
  frame: number;
  palette?: string[];
  bottom?: number;
}> = ({
  frame,
  palette = ["#60A5FA", "#34D399", "#FBBF24", "#A78BFA"],
  bottom = 98,
}) => {
  const bars = 32;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        gap: 9,
        height: 44,
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      {Array.from({ length: bars }, (_, i) => {
        const distFromCenter = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
        const envelope = 1 - distFromCenter * 0.62;
        const wave =
          0.32 +
          0.68 *
            Math.abs(
              Math.sin(frame * 0.19 + i * 0.52) *
                Math.cos(frame * 0.09 - i * 0.31)
            );
        const h = Math.max(6, Math.round(42 * envelope * wave));
        const col = palette[i % palette.length];
        return (
          <div
            key={i}
            style={{
              width: 11,
              height: h,
              borderRadius: 6,
              background: `linear-gradient(180deg, ${col} 0%, ${col}55 100%)`,
              boxShadow: `0 0 12px ${col}55`,
            }}
          />
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. 偷师陈大事绝招 #2：ComfyUI 真实录屏「移轴浅景深虚化 + 手绘荧光笔划重点」
// ---------------------------------------------------------------------------
const TiltShiftHighlightScreen: React.FC<{
  frame: number;
  fps: number;
  startFrom: number;
  badgeText: string;
  accentColor: string;
  highlightColor?: string;
  highlightDelay?: number;
}> = ({
  frame,
  fps,
  startFrom,
  badgeText,
  accentColor,
  highlightColor = HIGHLIGHT_LIME,
  highlightDelay = 12,
}) => {
  const local = frame - startFrom;
  const enter = spring({
    frame: Math.max(0, local),
    fps,
    config: { damping: 16, stiffness: 185 },
  });
  // 手绘荧光笔划动进度（0 -> 1）
  const brushP = interpolate(local, [highlightDelay, highlightDelay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // 温和推进放大聚焦 UNet 加载器核心区域（让节点文字大到手机也能一眼看清！）
  const zoomScale = interpolate(local, [0, 75], [1.18, 1.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const videoStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "32% 40%",
    transformOrigin: "32% 42%",
    transform: `scale(${zoomScale})`,
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 22,
        perspective: 1600,
      }}
    >
      {/* 3D 舞台透视框（陈大事 04:20 舞台化包装） */}
      <div
        style={{
          width: 1520,
          height: 810,
          borderRadius: 28,
          background: "#0B1120",
          padding: 14,
          border: `2.5px solid ${accentColor}`,
          boxShadow:
            "0 38px 95px rgba(15,23,42,0.22), 0 12px 30px rgba(15,23,42,0.12)",
          position: "relative",
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])}) rotateX(${interpolate(enter, [0, 1], [5, 1.5])}deg)`,
          opacity: enter,
        }}
      >
        {/* 左上悬浮标签 */}
        <div
          style={{
            position: "absolute",
            top: -21,
            left: 34,
            padding: "8px 22px",
            borderRadius: 999,
            background: accentColor,
            color: "#FFFFFF",
            fontFamily: FONT_STACK,
            fontSize: 20,
            fontWeight: 800,
            boxShadow: `0 10px 26px ${accentColor}55`,
            zIndex: 20,
          }}
        >
          {badgeText}
        </div>

        {/* 录屏内视口 */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 18,
            overflow: "hidden",
          }}
        >
          {/* 底层：刀锋般清晰的 ComfyUI 真实录屏 */}
          <Sequence from={startFrom} layout="none">
            <Video
              src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
              startFrom={startFrom}
              muted
              style={videoStyle}
            />
          </Sequence>

          {/* 顶层：上下独立移轴浅景深虚化条（确保 UNet加载器 与模型名 100% 刀锋清晰！） */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "15%",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              background:
                "linear-gradient(180deg, rgba(11,17,32,0.62) 0%, rgba(11,17,32,0.16) 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "36%",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              background:
                "linear-gradient(0deg, rgba(11,17,32,0.68) 0%, rgba(11,17,32,0.16) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* 手绘感荧光笔刷 100% 精准划在模型文件名正下方（y=312） */}
          <svg
            width={1492}
            height={782}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <path
              d="M 88 314 Q 360 309, 640 315 T 975 310"
              fill="none"
              stroke={highlightColor}
              strokeWidth={15}
              strokeLinecap="round"
              opacity={0.72}
              strokeDasharray={920}
              strokeDashoffset={920 * (1 - brushP)}
              style={{
                filter: `drop-shadow(0 0 12px ${highlightColor})`,
              }}
            />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. 按逻辑出场的小圆形人物挂件（全程挂载保持 100% 唇音同步）
// ---------------------------------------------------------------------------
const LogicalMiniPresenter: React.FC<{ frame: number }> = ({ frame }) => {
  const seg1 =
    interpolate(frame, [148, 156], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [224, 232], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const seg2 =
    interpolate(frame, [514, 522], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [550, 558], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const opacity = Math.max(seg1, seg2);
  const scale =
    interpolate(opacity, [0, 1], [0.82, 1]) * (1 + Math.sin(frame * 0.06) * 0.012);

  return (
    <div
      style={{
        position: "absolute",
        right: 52,
        bottom: 38,
        width: 146,
        height: 146,
        borderRadius: "50%",
        padding: 4,
        background: `linear-gradient(135deg, ${PRIMARY}, ${INK})`,
        boxShadow: "0 16px 36px rgba(15,23,42,0.22)",
        transform: `scale(${scale})`,
        opacity,
        pointerEvents: "none",
        zIndex: 42,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          overflow: "hidden",
          border: "3px solid #FFFFFF",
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
// 6. 幕 1 (0–71f): 3D 毛绒小熊猫怪兽打招呼 + 纯正海蓝呼吸大字 + 3D 浮空实拍
// ---------------------------------------------------------------------------
const Scene1PlushOpen: React.FC<{ frame: number; fps: number }> = ({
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
    config: { damping: 15, stiffness: 165 },
  });
  const mascotP = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 11, stiffness: 190 },
  });
  const mascotBob = Math.sin(frame * 0.11) * 8;
  const mascotTilt = Math.sin(frame * 0.08) * 2.5;

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <StudioBackdropAndWatermark
        frame={frame}
        stepIndex={0}
        stepLabel="H3 导演台升级"
      />

      {/* Left: 极简高对比纯色呼吸大字 */}
      <div
        style={{
          position: "absolute",
          left: 112,
          top: 215,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            padding: "8px 18px",
            borderRadius: 999,
            background: PRIMARY_SOFT,
            border: "1px solid rgba(29,99,237,0.18)",
            alignSelf: "flex-start",
            marginBottom: 6,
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

      {/* Right: 3D 浮空实拍窗 */}
      <div
        style={{
          position: "absolute",
          right: 98,
          top: 190 + Math.sin(frame * 0.07) * 7,
          width: 820,
          height: 525,
          borderRadius: 28,
          background: "#FFFFFF",
          padding: 15,
          border: "1.5px solid rgba(15,23,42,0.10)",
          boxShadow: "0 30px 75px rgba(15,23,42,0.12)",
          transform: `translateY(${interpolate(videoP, [0, 1], [44, 0])}px) scale(${interpolate(videoP, [0, 1], [0.94, 1])})`,
          opacity: videoP,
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
      </div>

      {/* Google Flow 真实生成的 3D 毛绒小熊猫动态视频（会真实眨眼、挥手打招呼！multiply 完美融入瓷白底盘） */}
      <div
        style={{
          position: "absolute",
          left: 635,
          bottom: 72,
          width: 470,
          height: 310,
          transform: `scale(${mascotP})`,
          opacity: mascotP,
          mixBlendMode: "multiply",
          maskImage:
            "radial-gradient(ellipse 68% 82% at 50% 52%, black 60%, transparent 98%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 82% at 50% 52%, black 60%, transparent 98%)",
          zIndex: 30,
          pointerEvents: "none",
        }}
      >
        <Sequence from={0} layout="none">
          <Video
            src={staticFile("ep02_workbench_preview/flow_panda_30fps.mp4")}
            startFrom={24}
            muted
            loop
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(1.04) contrast(1.05)",
            }}
          />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7. 幕 2 (71–232f): 偷师陈大事「双圆环对比图」 -> 秒切「移轴虚化+手绘荧光笔」真实录屏
// ---------------------------------------------------------------------------
const Scene2RingsAndTiltShift: React.FC<{ frame: number; fps: number }> = ({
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

  // 双圆环弧线生长（71–148f）
  const ring1P = interpolate(local, [8, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ring2P = interpolate(local, [22, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ringsFade = interpolate(frame, [142, 150], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const circ = 2 * Math.PI * 145;

  return (
    <AbsoluteFill style={{ opacity: enterOp * exitOp }}>
      <StudioBackdropAndWatermark
        frame={frame}
        stepIndex={0}
        stepLabel="01 · 旧版底模溯源"
      />

      {/* Phase 2A (71–150f): 偷师陈大事 00:56 对称双圆环对比图 */}
      {frame < 152 && (
        <AbsoluteFill style={{ opacity: ringsFade }}>
          <div
            style={{
              position: "absolute",
              top: 126,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <BreathingKineticWord
              text="历史版本 ·"
              startFrame={76}
              frame={frame}
              fps={fps}
              fontSize={58}
              color={INK}
              breathAmp={2}
            />
            <BreathingKineticWord
              text="共用同一个底模"
              startFrame={90}
              frame={frame}
              fps={fps}
              fontSize={58}
              color={PRIMARY}
              breathAmp={3}
            />
          </div>

          {/* 左右双圆环 + 中间发光细线 */}
          <div
            style={{
              position: "absolute",
              top: 280,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 130,
            }}
          >
            {/* 左圆环：旧版导演台 ×3 */}
            <div style={{ position: "relative", width: 340, height: 340 }}>
              <svg width={340} height={340}>
                <circle
                  cx={170}
                  cy={170}
                  r={145}
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth={18}
                />
                <circle
                  cx={170}
                  cy={170}
                  r={145}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - ring1P)}
                  transform="rotate(-90 170 170)"
                />
              </svg>
              <AbsoluteFill
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 58,
                    fontWeight: 900,
                    color: "#D97706",
                  }}
                >
                  旧版 ×3
                </span>
                <span
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 23,
                    fontWeight: 700,
                    color: SLATE,
                  }}
                >
                  之前的全部导演台
                </span>
              </AbsoluteFill>
            </div>

            {/* 中间竖线 + 胶囊 */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 2,
                  height: 96,
                  background:
                    "linear-gradient(180deg, transparent, rgba(29,99,237,0.55))",
                }}
              />
              <div
                style={{
                  padding: "10px 24px",
                  borderRadius: 999,
                  background: PRIMARY_SOFT,
                  border: `1.5px solid ${PRIMARY}`,
                  fontFamily: FONT_STACK,
                  fontSize: 22,
                  fontWeight: 800,
                  color: PRIMARY,
                }}
              >
                全部指向
              </div>
              <div
                style={{
                  width: 2,
                  height: 96,
                  background:
                    "linear-gradient(180deg, rgba(29,99,237,0.55), transparent)",
                }}
              />
            </div>

            {/* 右圆环：单一旧底模 */}
            <div style={{ position: "relative", width: 340, height: 340 }}>
              <svg width={340} height={340}>
                <circle
                  cx={170}
                  cy={170}
                  r={145}
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth={18}
                />
                <circle
                  cx={170}
                  cy={170}
                  r={145}
                  fill="none"
                  stroke={PRIMARY}
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - ring2P)}
                  transform="rotate(-90 170 170)"
                />
              </svg>
              <AbsoluteFill
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 54,
                    fontWeight: 900,
                    color: PRIMARY,
                  }}
                >
                  同一个
                </span>
                <span
                  style={{
                    fontFamily: MONO_STACK,
                    fontSize: 21,
                    fontWeight: 800,
                    color: INK,
                  }}
                >
                  minimax_h3
                </span>
              </AbsoluteFill>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Phase 2B (148–232f): 移轴浅景深虚化 + 手绘荧光笔划重点（专治 ComfyUI 节点字太小！） */}
      {frame >= 148 && (
        <TiltShiftHighlightScreen
          frame={frame}
          fps={fps}
          startFrom={148}
          badgeText="实操特写 · 移轴聚焦旧底模节点"
          accentColor={PRIMARY}
          highlightColor={HIGHLIGHT_LIME}
          highlightDelay={10}
        />
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 8. 幕 3 (232–450f): 全屏起雾实拍 + 单焦点物理动能字 + 底部低饱和音频频谱
// ---------------------------------------------------------------------------
const Scene3PainPointsWithSpectrum: React.FC<{ frame: number; fps: number }> = ({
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

  const fogIn = spring({
    frame: Math.max(0, frame - 242),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const fogBlur = interpolate(frame, [264, 302], [0, 13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fogSpread = interpolate(frame, [258, 302], [24, 135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fogOp =
    interpolate(frame, [242, 252], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [292, 302], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const noisePop = spring({
    frame: Math.max(0, frame - 302),
    fps,
    config: { damping: 10, stiffness: 260 },
  });
  const noiseOut = interpolate(frame, [346, 356], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardP = spring({
    frame: Math.max(0, frame - 356),
    fps,
    config: { damping: 12, stiffness: 220 },
  });
  const slashP = interpolate(frame, [398, 412], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sameP = spring({
    frame: Math.max(0, frame - 404),
    fps,
    config: { damping: 12, stiffness: 230 },
  });

  return (
    <AbsoluteFill style={{ transform: `translate3d(${shakeX}px, ${shakeY}px, 0)` }}>
      <Video
        src={staticFile("ep02_workbench_preview/ranfu_10s_foggy.mp4")}
        muted
        loop
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${1.03 + local * 0.0004})`,
        }}
      />

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <radialGradient id="proFog" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#CBD5E1" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={460 + local * 1.8} cy={470} rx={700} ry={320} fill="url(#proFog)" />
        <ellipse cx={1460 - local * 1.6} cy={610} rx={720} ry={340} fill="url(#proFog)" />
      </svg>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(15,23,42,0.14) 0%, rgba(15,23,42,0.58) 100%)",
        }}
      />

      <StudioBackdropAndWatermark
        frame={frame}
        stepIndex={1}
        stepLabel="02 · 画面实测痛点"
        dark
      />

      {/* 底部彩色微频谱柱（陈大事 04:20 呼吸感氛围） */}
      <AmbientAudioVisualizer frame={frame} bottom={96} />

      {/* 焦点 1：雾气溶解 */}
      {frame >= 242 && frame <= 304 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fogOp }}>
          <div
            style={{
              display: "flex",
              gap: fogSpread,
              filter: `blur(${fogBlur}px)`,
              transform: `scale(${interpolate(fogIn, [0, 1], [0.88, 1.05])})`,
            }}
          >
            {["雾", "气"].map((ch, i) => (
              <span
                key={i}
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 235,
                  fontWeight: 900,
                  color: "rgba(255,255,255,0.95)",
                  textShadow:
                    "0 0 50px rgba(255,255,255,0.55), 0 20px 50px rgba(0,0,0,0.45)",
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

      {/* 焦点 3：单张干净 P卡 LoRA 红线划掉 */}
      {isPLora && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <div style={{ position: "relative", transform: `scale(${cardP})`, opacity: cardP }}>
            <div
              style={{
                width: 560,
                padding: "30px 44px",
                borderRadius: 26,
                background: "rgba(255,255,255,0.95)",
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

            {isSameHit && (
              <svg width={620} height={180} style={{ position: "absolute", left: -30, top: -15, pointerEvents: "none" }}>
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
// 9. 幕 4 (450–630f): 光幕破雾 → 新底模移轴荧光笔特写 → 刀光劈飞 P卡 → 3D 小熊猫欢呼收尾！
// ---------------------------------------------------------------------------
const Scene4RevealTiltShiftAndPlushFinale: React.FC<{
  frame: number;
  fps: number;
}> = ({ frame, fps }) => {
  const local = frame - 450;
  const wipeProgress = interpolate(local, [0, 26], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // 552f 刀光劈开 P卡 LoRA
  const pAppear = spring({
    frame: Math.max(0, frame - 552),
    fps,
    config: { damping: 13, stiffness: 240 },
  });
  const slashT = frame - 570;
  const isSlashed = slashT >= 0;
  const beamP = interpolate(frame, [568, 577], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const beamOp = interpolate(frame, [568, 572, 583], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const splitT = Math.max(0, slashT);
  const splitOp = interpolate(splitT, [12, 24], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 584f 丝滑收回到清透 3D 工作台 + 3D 毛绒小熊猫欢呼跳出！
  const settleP = spring({
    frame: Math.max(0, frame - 584),
    fps,
    config: { damping: 15, stiffness: 155 },
  });
  const plushP = spring({
    frame: Math.max(0, frame - 588),
    fps,
    config: { damping: 10, stiffness: 200 },
  });
  const plushJump = -Math.abs(Math.sin(frame * 0.24)) * 16;

  const cardLeft = interpolate(settleP, [0, 1], [0, 890]);
  const cardTop = interpolate(settleP, [0, 1], [0, 198]);
  const cardRight = interpolate(settleP, [0, 1], [0, 96]);
  const cardBottom = interpolate(settleP, [0, 1], [0, 212]);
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
      <StudioBackdropAndWatermark
        frame={frame}
        stepIndex={2}
        stepLabel="03 · 新底模通透直出"
      />

      {/* Left Finale Callout + 3D 毛绒小熊猫双手欢呼！ */}
      {frame >= 584 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 112,
              top: 224,
              width: 600,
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
              fontSize={128}
              color={SUCCESS}
              letterSpacing={8}
              shadow="0 14px 30px rgba(5,150,105,0.18)"
              breathAmp={4}
            />
            <div style={{ fontFamily: FONT_STACK, fontSize: 52, fontWeight: 900, color: INK, marginTop: 10 }}>
              原生通透直出
            </div>
            <div style={{ fontFamily: MONO_STACK, fontSize: 20, fontWeight: 700, color: SLATE, marginTop: 16 }}>
              Cobijada H3 · ZERO FOG · NO P-LORA
            </div>
          </div>

          {/* 结尾 Google Flow 真实动态小熊猫欢呼挥手（multiply 无缝融入瓷白底） */}
          <div
            style={{
              position: "absolute",
              left: 520,
              bottom: 84,
              width: 430,
              height: 290,
              transform: `scale(${plushP})`,
              opacity: plushP,
              mixBlendMode: "multiply",
              maskImage:
                "radial-gradient(ellipse 66% 80% at 50% 52%, black 60%, transparent 98%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 66% 80% at 50% 52%, black 60%, transparent 98%)",
              zIndex: 34,
              pointerEvents: "none",
            }}
          >
            <Sequence from={584} layout="none">
              <Video
                src={staticFile("ep02_workbench_preview/flow_panda_30fps.mp4")}
                startFrom={66}
                muted
                loop
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "brightness(1.04) contrast(1.05)",
                }}
              />
            </Sequence>
          </div>
        </>
      )}

      {/* Video Stage */}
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

      {/* 462–516f: 清澈实拍上方呼吸大字 */}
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
        </div>
      )}

      {/* 514–554f: 新底模移轴虚化 + 手绘荧光笔划重点！ */}
      {frame >= 514 && frame <= 554 && (
        <AbsoluteFill
          style={{
            background: "#F2F6FB",
            opacity:
              interpolate(frame, [514, 518], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }) *
              interpolate(frame, [550, 554], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
          }}
        >
          <TiltShiftHighlightScreen
            frame={frame}
            fps={fps}
            startFrom={514}
            badgeText="实操特写 · 已切换至新融合底模"
            accentColor={SUCCESS}
            highlightColor={HIGHLIGHT_LIME}
            highlightDelay={6}
          />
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
// 10. 干净克制字幕条
// ---------------------------------------------------------------------------
const CleanProSubtitles: React.FC<{ frame: number; fps: number }> = ({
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
        bottom: 32,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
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
// 11. Main 21s Pro Upgrade Composition
// ---------------------------------------------------------------------------
export const Ep02ProUpgrade20s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioOut = interpolate(frame, [620, 630], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F2F6FB", overflow: "hidden" }}>
      {frame < 72 && <Scene1PlushOpen frame={frame} fps={fps} />}
      {frame >= 70 && frame < 234 && (
        <Scene2RingsAndTiltShift frame={frame} fps={fps} />
      )}
      {frame >= 232 && frame < 452 && (
        <Scene3PainPointsWithSpectrum frame={frame} fps={fps} />
      )}
      {frame >= 450 && (
        <Scene4RevealTiltShiftAndPlushFinale frame={frame} fps={fps} />
      )}

      <LogicalMiniPresenter frame={frame} />
      <CleanProSubtitles frame={frame} fps={fps} />

      {/* Master Voiceover */}
      <Audio
        src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
        volume={0.88 * audioOut}
      />
      {/* Google Flow Music 真实生成的无版权商用配乐（Keynote Pulse + 雾气低通 + 人声侧链闪避） */}
      <Audio
        src={staticFile(
          "ep02_workbench_preview/sfx_pro/bgm_flowmusic_keynote_22s.m4a"
        )}
        volume={0.95 * audioOut}
      />

      {/* Beat-Synced Film-Grade SFX */}
      <Sequence from={6} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")} volume={0.24} />
      </Sequence>
      <Sequence from={69} durationInFrames={28}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")} volume={0.28} />
      </Sequence>
      <Sequence from={148} durationInFrames={24}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")} volume={0.28} />
      </Sequence>
      <Sequence from={160} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.26} />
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
      <Sequence from={522} durationInFrames={20}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")} volume={0.26} />
      </Sequence>
      <Sequence from={568} durationInFrames={26}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={572} durationInFrames={42}>
        <Audio src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")} volume={0.38} />
      </Sequence>
    </AbsoluteFill>
  );
};
