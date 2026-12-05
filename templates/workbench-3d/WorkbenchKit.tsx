import React from "react";
import {
  interpolate,
  Video,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const WB_FONT =
  '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif';

export const WB_COLORS = {
  bg: "#EEF2F7",
  blue: "#2563EB",
  blueDark: "#1D4ED8",
  blueSoft: "#DBEAFE",
  blueBorder: "#93C5FD",
  orange: "#EA580C",
  orangeDark: "#C2410C",
  red: "#EF4444",
  redDark: "#DC2626",
  green: "#16A34A",
  greenDark: "#15803D",
  greenSoft: "#DCFCE7",
  ink: "#0F172A",
  subInk: "#475569",
  muted: "#94A3B8",
  border: "rgba(15, 23, 42, 0.12)",
  cardBg: "#FFFFFF",
};

// 真 3D 浮空立体阴影与清晰物理轮廓常量（彻底告别扁平白纸片感）
export const SHADOW_3D_CARD =
  "0 2px 6px rgba(15, 23, 42, 0.08), 0 18px 40px -6px rgba(15, 23, 42, 0.17), 0 38px 76px -14px rgba(15, 23, 42, 0.22), inset 0 1.5px 0 rgba(255, 255, 255, 0.96)";

export const SHADOW_3D_SUB =
  "0 2px 4px rgba(15, 23, 42, 0.06), 0 10px 24px -4px rgba(15, 23, 42, 0.13), inset 0 1px 0 rgba(255, 255, 255, 0.95)";

export const BORDER_3D = "1.5px solid rgba(15, 23, 42, 0.13)";

interface WorkbenchShellProps {
  channelName?: string;
  topicName?: string;
  chapterLabel: string;
  steps: string[];
  activeStep: number;
  presenterSrc: string;
  hideStepper?: boolean;
  children: React.ReactNode;
}

export const WorkbenchShell: React.FC<WorkbenchShellProps> = ({
  channelName = "熊猫怪兽AI日记",
  topicName = "H3 高质量导演台实操",
  chapterLabel,
  steps,
  activeStep,
  presenterSrc,
  hideStepper = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));
  const pulseScale = 1 + 0.18 * (0.5 + 0.5 * Math.sin(frame * 0.16));
  const pulseOpacity = 0.42 * (0.65 - 0.35 * Math.sin(frame * 0.16));

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background:
          "linear-gradient(155deg, #E8EEF6 0%, #F4F7FB 48%, #E4ECF5 100%)",
        fontFamily: WB_FONT,
        overflow: "hidden",
      }}
    >
      {/* 极细 36px 冷灰点阵纹理，让白色 3D 卡片轮廓一放上去立刻立现 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.065) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          pointerEvents: "none",
        }}
      />

      {/* 克制环境光斑 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 80% 18%, rgba(37, 99, 235, 0.075), transparent 52%), radial-gradient(circle at 18% 88%, rgba(37, 99, 235, 0.05), transparent 44%)",
          pointerEvents: "none",
        }}
      />

      {/* 顶部细导航栏 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 56,
          right: 56,
          height: 68,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1.5px solid rgba(15, 23, 42, 0.09)",
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 21,
            fontWeight: 600,
            color: WB_COLORS.subInk,
          }}
        >
          <span style={{ color: WB_COLORS.ink, fontWeight: 800 }}>
            {channelName}
          </span>
          <span style={{ color: "#94A3B8" }}>/</span>
          <span>{topicName}</span>
        </div>

        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: WB_COLORS.subInk,
            letterSpacing: "0.02em",
          }}
        >
          {chapterLabel}
        </div>

        {/* 顶部底边实时 2px 科技蓝播放进度细线 */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: -1.5,
            height: 2.5,
            width: `${progressPct}%`,
            backgroundColor: WB_COLORS.blue,
            borderRadius: 2,
            boxShadow: "0 0 10px rgba(37, 99, 235, 0.35)",
          }}
        />
      </div>

      {/* 左侧 6 步竖向进度条 */}
      {!hideStepper && (
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 128,
            width: 236,
            display: "flex",
            flexDirection: "column",
            zIndex: 10,
          }}
        >
          {steps.map((label, idx) => {
            const isDone = idx < activeStep;
            const isCurrent = idx === activeStep;
            return (
              <React.Fragment key={label}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      width: 34,
                      height: 34,
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {isCurrent && (
                      <div
                        style={{
                          position: "absolute",
                          inset: -4,
                          borderRadius: "50%",
                          border: `2px solid ${WB_COLORS.blue}`,
                          transform: `scale(${pulseScale})`,
                          opacity: pulseOpacity,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: isCurrent
                          ? WB_COLORS.blue
                          : isDone
                          ? WB_COLORS.blueSoft
                          : "#DCE3ED",
                        border: isDone
                          ? `1.5px solid ${WB_COLORS.blueBorder}`
                          : "1.5px solid transparent",
                        color: isCurrent
                          ? "#FFFFFF"
                          : isDone
                          ? WB_COLORS.blue
                          : "#64748B",
                        fontSize: 17,
                        fontWeight: 800,
                        boxShadow: isCurrent
                          ? "0 6px 18px rgba(37, 99, 235, 0.38)"
                          : "0 2px 6px rgba(15, 23, 42, 0.06)",
                      }}
                    >
                      {isDone ? (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                        >
                          <path
                            d="M3.2 8.2L6.5 11.4L12.8 4.8"
                            stroke={WB_COLORS.blue}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: isCurrent ? 800 : 600,
                      color: isCurrent
                        ? WB_COLORS.ink
                        : isDone
                        ? WB_COLORS.subInk
                        : "#7C8BA1",
                      letterSpacing: "0.01em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {label}
                  </span>
                </div>

                {idx < steps.length - 1 && (
                  <div
                    style={{
                      width: 2,
                      height: 30,
                      marginLeft: 16,
                      marginTop: 5,
                      marginBottom: 5,
                      backgroundColor: isDone
                        ? WB_COLORS.blueBorder
                        : "#CBD5E1",
                      borderRadius: 1,
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* 左下角圆形真人头像（实体 3D 环边阴影、不抖动） */}
      <div
        style={{
          position: "absolute",
          left: 44,
          bottom: 32,
          width: 212,
          height: 212,
          borderRadius: "50%",
          border: `4px solid ${WB_COLORS.blue}`,
          boxShadow:
            "0 4px 10px rgba(37, 99, 235, 0.2), 0 16px 36px rgba(15, 23, 42, 0.22)",
          overflow: "hidden",
          backgroundColor: "#E2E8F0",
          zIndex: 15,
        }}
      >
        <Video
          src={staticFile(presenterSrc)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 24%",
          }}
        />
      </div>

      {/* 右侧主舞台 */}
      <div
        style={{
          position: "absolute",
          left: hideStepper ? 56 : 318,
          right: 56,
          top: 94,
          bottom: 106,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: 1400,
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface Elevated3DCardProps {
  width: number;
  height?: number;
  borderRadius?: number;
  tiltRestX?: number;
  tiltRestY?: number;
  backgroundColor?: string;
  padding?: string | number;
  delayFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const Elevated3DCard: React.FC<Elevated3DCardProps> = ({
  width,
  height,
  borderRadius = 26,
  tiltRestX = 0.8,
  tiltRestY = -1.1,
  backgroundColor = "#FFFFFF",
  padding = 0,
  delayFrames = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const f = Math.max(0, frame - delayFrames);
  const spr = spring({
    frame: f,
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.72 },
  });

  // 轻微 3D 呼吸倾角（绝不过度晃动）
  const rx =
    interpolate(spr, [0, 1], [8, tiltRestX]) + Math.sin(frame * 0.05) * 0.45;
  const ry =
    interpolate(spr, [0, 1], [-5, tiltRestY]) + Math.cos(frame * 0.04) * 0.55;
  const ty = interpolate(spr, [0, 1], [30, 0]);
  const sc = interpolate(spr, [0, 1], [0.95, 1]);

  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        backgroundColor,
        border: BORDER_3D,
        boxShadow: SHADOW_3D_CARD,
        padding,
        position: "relative",
        overflow: "hidden",
        opacity: interpolate(spr, [0, 1], [0.15, 1]),
        transform: `perspective(1400px) translateY(${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`,
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {/* 顶部微高光轮廓边 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 16,
          right: 16,
          height: 2,
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.95) 50%, transparent)",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
      {children}
    </div>
  );
};

interface MacWindowFrameProps {
  title?: string;
  width: number;
  height?: number;
  tiltRestX?: number;
  tiltRestY?: number;
  delayFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const MacWindowFrame: React.FC<MacWindowFrameProps> = ({
  title,
  width,
  height,
  tiltRestX = 0.7,
  tiltRestY = -1.0,
  delayFrames = 0,
  style,
  children,
}) => {
  return (
    <Elevated3DCard
      width={width}
      height={height}
      borderRadius={22}
      tiltRestX={tiltRestX}
      tiltRestY={tiltRestY}
      delayFrames={delayFrames}
      style={style}
    >
      {/* macOS 极浅灰立体标题栏 */}
      <div
        style={{
          height: 42,
          backgroundColor: "#F1F5F9",
          borderBottom: "1px solid rgba(15, 23, 42, 0.09)",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          position: "relative",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#FF5F56",
              border: "1px solid rgba(0,0,0,0.08)",
            }}
          />
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#FFBD2E",
              border: "1px solid rgba(0,0,0,0.08)",
            }}
          />
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#27C93F",
              border: "1px solid rgba(0,0,0,0.08)",
            }}
          />
        </div>
        {title && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: 16,
              fontWeight: 700,
              color: "#64748B",
              pointerEvents: "none",
            }}
          >
            {title}
          </div>
        )}
      </div>

      {/* 窗口内嵌主内容 */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: height ? height - 42 : "auto",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </Elevated3DCard>
  );
};

interface AnimatedCursorProps {
  fromX: number; // 百分比 0~100
  fromY: number;
  toX: number;
  toY: number;
  moveStartFrame: number;
  moveDurationFrames: number;
  clickFrame?: number;
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  moveStartFrame,
  moveDurationFrames,
  clickFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < moveStartFrame - 4) return null;

  const moveSpr = spring({
    frame: Math.max(0, frame - moveStartFrame),
    fps,
    durationInFrames: Math.max(8, moveDurationFrames),
    config: { damping: 20, stiffness: 125, mass: 0.8 },
  });

  const cx = interpolate(moveSpr, [0, 1], [fromX, toX]);
  const cy = interpolate(moveSpr, [0, 1], [fromY, toY]);
  const fadeIn = interpolate(frame, [moveStartFrame - 2, moveStartFrame + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 按压弹性动画
  let pressScale = 1;
  let rippleRadius = 0;
  let rippleOpacity = 0;
  if (clickFrame !== undefined && frame >= clickFrame) {
    const dt = frame - clickFrame;
    if (dt <= 8) {
      pressScale = interpolate(dt, [0, 3, 8], [1, 0.82, 1]);
    }
    if (dt <= 20) {
      rippleRadius = interpolate(dt, [0, 20], [6, 40]);
      rippleOpacity = interpolate(dt, [0, 3, 20], [0, 0.78, 0]);
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        left: `${cx}%`,
        top: `${cy}%`,
        pointerEvents: "none",
        zIndex: 40,
        opacity: fadeIn,
      }}
    >
      {/* 点击波纹圆环（以指针尖端 (0,0) 为圆心） */}
      {rippleOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: -rippleRadius,
            top: -rippleRadius,
            width: rippleRadius * 2,
            height: rippleRadius * 2,
            borderRadius: "50%",
            border: "3px solid #2563EB",
            backgroundColor: "rgba(37, 99, 235, 0.14)",
            opacity: rippleOpacity,
          }}
        />
      )}

      {/* 拟物箭头指针（尖端对齐左上角 0,0） */}
      <svg
        width="36"
        height="42"
        viewBox="0 0 28 34"
        style={{
          transform: `scale(${pressScale})`,
          transformOrigin: "2px 2px",
          filter: "drop-shadow(0 6px 10px rgba(15, 23, 42, 0.36))",
        }}
      >
        <path
          d="M2.5 2.5 L2.5 26.5 L8.8 20.6 L13.4 30.2 L17.4 28.4 L12.8 18.8 L21.5 18.8 Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

interface CapsuleSubtitleProps {
  text: string | null;
}

export const CapsuleSubtitle: React.FC<CapsuleSubtitleProps> = ({ text }) => {
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 24,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        style={{
          maxWidth: 1120,
          backgroundColor: "rgba(18, 22, 30, 0.92)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: 14,
          padding: "10px 26px",
          fontFamily: WB_FONT,
          fontSize: 36,
          fontWeight: 800,
          color: "#FFFFFF",
          letterSpacing: "0.02em",
          lineHeight: 1.25,
          textAlign: "center",
          boxShadow: "0 10px 28px rgba(15, 23, 42, 0.28)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export interface SpotlightItem {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  label?: string;
  labelPos?: "top" | "bottom" | "left" | "right";
  tone?: "blue" | "red" | "orange" | "green";
  delayFrames?: number;
}

interface SpotlightWindowProps {
  src: string;
  spotlight?: SpotlightItem;
  spotlights?: SpotlightItem[];
  label?: string;
  labelPos?: "top" | "bottom" | "left" | "right";
  labelTone?: "blue" | "red" | "green" | "orange";
  secondaryTag?: {
    text: string;
    delayFrames: number;
    tone?: "green" | "blue" | "orange" | "red";
  };
  zoom?: {
    scale: number;
    originX: number;
    originY: number;
  };
  cursorClick?: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    startFrame: number;
    moveDurationFrames?: number;
    clickFrame: number;
  };
  maskId?: string;
}

const TONE_MAP = {
  blue: {
    bg: WB_COLORS.blue,
    stroke: WB_COLORS.blue,
    shadow: "rgba(37, 99, 235, 0.36)",
    bottom: WB_COLORS.blueDark,
  },
  red: {
    bg: WB_COLORS.red,
    stroke: WB_COLORS.red,
    shadow: "rgba(239, 68, 68, 0.36)",
    bottom: WB_COLORS.redDark,
  },
  green: {
    bg: WB_COLORS.green,
    stroke: WB_COLORS.green,
    shadow: "rgba(22, 163, 74, 0.36)",
    bottom: WB_COLORS.greenDark,
  },
  orange: {
    bg: WB_COLORS.orange,
    stroke: WB_COLORS.orange,
    shadow: "rgba(234, 88, 12, 0.36)",
    bottom: WB_COLORS.orangeDark,
  },
};

export const SpotlightWindow: React.FC<SpotlightWindowProps> = ({
  src,
  spotlight,
  spotlights,
  label,
  labelPos = "top",
  labelTone = "blue",
  secondaryTag,
  zoom,
  cursorClick,
  maskId = "wb-spot-mask",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items: SpotlightItem[] = React.useMemo(() => {
    if (spotlights && spotlights.length > 0) return spotlights;
    if (spotlight) {
      return [
        {
          ...spotlight,
          label: spotlight.label ?? label,
          labelPos: spotlight.labelPos ?? labelPos,
          tone: spotlight.tone ?? labelTone,
        },
      ];
    }
    return [];
  }, [spotlights, spotlight, label, labelPos, labelTone]);

  const enterSpr = spring({
    frame,
    fps,
    config: { damping: 17, stiffness: 145, mass: 0.72 },
  });
  const maskSpr = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 130, mass: 0.7 },
  });
  const secSpr = secondaryTag
    ? spring({
        frame: Math.max(0, frame - secondaryTag.delayFrames),
        fps,
        config: { damping: 14, stiffness: 170, mass: 0.65 },
      })
    : 0;

  const zoomScale = zoom
    ? interpolate(enterSpr, [0, 1], [1, zoom.scale])
    : 1;

  const winW = 1456;
  const winH = 819;

  const getTagPosStyle = (
    sp: SpotlightItem,
    pos: "top" | "bottom" | "left" | "right"
  ): React.CSSProperties => {
    if (pos === "top") {
      return { left: `${sp.x}%`, bottom: `${100 - sp.y + 1.8}%` };
    }
    if (pos === "bottom") {
      return { left: `${sp.x}%`, top: `${sp.y + sp.h + 1.8}%` };
    }
    if (pos === "left") {
      return { right: `${100 - sp.x + 1.6}%`, top: `${sp.y}%` };
    }
    return { left: `${sp.x + sp.w + 1.6}%`, top: `${sp.y}%` };
  };

  const rx3d = interpolate(enterSpr, [0, 1], [6, 0.5]);
  const ry3d = interpolate(enterSpr, [0, 1], [-4, -0.7]);
  const ty = interpolate(enterSpr, [0, 1], [24, 0]);

  return (
    <div
      style={{
        width: winW,
        height: winH,
        borderRadius: 22,
        border: BORDER_3D,
        boxShadow: SHADOW_3D_CARD,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#FFFFFF",
        opacity: interpolate(enterSpr, [0, 1], [0.2, 1]),
        transform: `perspective(1400px) translateY(${ty}px) rotateX(${rx3d}deg) rotateY(${ry3d}deg)`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transform: `scale(${zoomScale})`,
          transformOrigin: zoom
            ? `${zoom.originX}% ${zoom.originY}%`
            : "50% 50%",
        }}
      >
        <img
          src={staticFile(src)}
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />

        {items.length > 0 && (
          <>
            {/* SVG 暗罩与多区挖亮描边 */}
            <svg
              viewBox="0 0 1920 1080"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: maskSpr,
                pointerEvents: "none",
              }}
            >
              <defs>
                <mask id={maskId}>
                  <rect width="1920" height="1080" fill="white" />
                  {items.map((sp, idx) => {
                    const active = frame >= (sp.delayFrames ?? 0);
                    if (!active) return null;
                    return (
                      <rect
                        key={idx}
                        x={(sp.x / 100) * 1920}
                        y={(sp.y / 100) * 1080}
                        width={(sp.w / 100) * 1920}
                        height={(sp.h / 100) * 1080}
                        rx={sp.rx ?? 14}
                        fill="black"
                      />
                    );
                  })}
                </mask>
              </defs>
              <rect
                width="1920"
                height="1080"
                fill="rgba(15, 23, 42, 0.52)"
                mask={`url(#${maskId})`}
              />
              {items.map((sp, idx) => {
                const active = frame >= (sp.delayFrames ?? 0);
                if (!active) return null;
                const tone = TONE_MAP[sp.tone ?? "blue"];
                return (
                  <rect
                    key={idx}
                    x={(sp.x / 100) * 1920}
                    y={(sp.y / 100) * 1080}
                    width={(sp.w / 100) * 1920}
                    height={(sp.h / 100) * 1080}
                    rx={sp.rx ?? 14}
                    fill="none"
                    stroke={tone.stroke}
                    strokeWidth={5}
                  />
                );
              })}
            </svg>

            {/* 各区立体浮标标签 */}
            {items.map((sp, idx) => {
              if (!sp.label) return null;
              const d = sp.delayFrames ?? 0;
              if (frame < d) return null;
              const tagSpr = spring({
                frame: Math.max(0, frame - d - 3),
                fps,
                config: { damping: 14, stiffness: 170, mass: 0.65 },
              });
              const tone = TONE_MAP[sp.tone ?? "blue"];
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    ...getTagPosStyle(sp, sp.labelPos ?? "top"),
                    backgroundColor: tone.bg,
                    color: "#FFFFFF",
                    fontFamily: WB_FONT,
                    fontSize: 23,
                    fontWeight: 800,
                    padding: "8px 20px",
                    borderRadius: 11,
                    borderBottom: `3px solid ${tone.bottom}`,
                    boxShadow: `0 10px 26px ${tone.shadow}`,
                    whiteSpace: "nowrap",
                    opacity: tagSpr,
                    transform: `translateY(${interpolate(tagSpr, [0, 1], [10, 0])}px) scale(${interpolate(tagSpr, [0, 1], [0.9, 1])})`,
                  }}
                >
                  {sp.label}
                </div>
              );
            })}

            {/* 可选第二枚延迟弹出状态胶囊 */}
            {secondaryTag && items[0] && frame >= secondaryTag.delayFrames && (
              <div
                style={{
                  position: "absolute",
                  left: `${items[0].x}%`,
                  top: `${items[0].y + items[0].h + 2.2}%`,
                  backgroundColor: TONE_MAP[secondaryTag.tone ?? "green"].bg,
                  borderBottom: `3px solid ${TONE_MAP[secondaryTag.tone ?? "green"].bottom}`,
                  color: "#FFFFFF",
                  fontFamily: WB_FONT,
                  fontSize: 23,
                  fontWeight: 800,
                  padding: "8px 22px",
                  borderRadius: 11,
                  boxShadow: `0 10px 26px ${TONE_MAP[secondaryTag.tone ?? "green"].shadow}`,
                  whiteSpace: "nowrap",
                  opacity: secSpr,
                  transform: `scale(${interpolate(secSpr, [0, 1], [0.85, 1])})`,
                }}
              >
                {secondaryTag.text}
              </div>
            )}
          </>
        )}

        {/* 可选拟物鼠标点击 */}
        {cursorClick && (
          <AnimatedCursor
            fromX={cursorClick.fromX}
            fromY={cursorClick.fromY}
            toX={cursorClick.toX}
            toY={cursorClick.toY}
            moveStartFrame={cursorClick.startFrame}
            moveDurationFrames={cursorClick.moveDurationFrames ?? 22}
            clickFrame={cursorClick.clickFrame}
          />
        )}
      </div>
    </div>
  );
};

interface VideoWindowProps {
  src: string;
  startFromFrame: number;
  badge?: string;
  badgeDelayFrames?: number;
  badgeTone?: "blue" | "green";
}

export const VideoWindow: React.FC<VideoWindowProps> = ({
  src,
  startFromFrame,
  badge,
  badgeDelayFrames = 8,
  badgeTone = "blue",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpr = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.7 },
  });
  const badgeSpr = badge
    ? spring({
        frame: Math.max(0, frame - badgeDelayFrames),
        fps,
        config: { damping: 15, stiffness: 165, mass: 0.65 },
      })
    : 0;

  const tone = TONE_MAP[badgeTone];

  return (
    <div
      style={{
        width: 1456,
        height: 819,
        borderRadius: 22,
        border: BORDER_3D,
        boxShadow: SHADOW_3D_CARD,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#0F172A",
        opacity: interpolate(enterSpr, [0, 1], [0.3, 1]),
      }}
    >
      <Video
        src={staticFile(src)}
        startFrom={startFromFrame}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      {badge && frame >= badgeDelayFrames && (
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 26,
            backgroundColor: tone.bg,
            borderBottom: `3px solid ${tone.bottom}`,
            color: "#FFFFFF",
            fontFamily: WB_FONT,
            fontSize: 22,
            fontWeight: 800,
            padding: "9px 20px",
            borderRadius: 11,
            boxShadow: `0 10px 26px ${tone.shadow}`,
            opacity: badgeSpr,
            transform: `translateY(${interpolate(badgeSpr, [0, 1], [-10, 0])}px)`,
          }}
        >
          {badge}
        </div>
      )}
    </div>
  );
};

interface ChapterCardProps {
  num: string;
  kicker: string;
  titleDark: string;
  titleBlue: string;
  subtitle: string;
}

export const ChapterCard: React.FC<ChapterCardProps> = ({
  num,
  kicker,
  titleDark,
  titleBlue,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const numSpr = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.75 },
  });
  const textSpr = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 17, stiffness: 145, mass: 0.75 },
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 64,
        padding: "0 40px",
      }}
    >
      <div
        style={{
          fontSize: 232,
          fontWeight: 900,
          color: WB_COLORS.blue,
          lineHeight: 0.9,
          letterSpacing: "-0.04em",
          textShadow: "0 18px 40px rgba(37, 99, 235, 0.24)",
          opacity: numSpr,
          transform: `translateY(${interpolate(numSpr, [0, 1], [28, 0])}px)`,
        }}
      >
        {num}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          opacity: textSpr,
          transform: `translateX(${interpolate(textSpr, [0, 1], [30, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: WB_COLORS.subInk,
            marginBottom: 8,
            letterSpacing: "0.04em",
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: WB_COLORS.ink }}>{titleDark}</span>
          <span style={{ color: WB_COLORS.blue }}>{titleBlue}</span>
        </div>
        <div
          style={{
            width: 390,
            height: 4,
            backgroundColor: WB_COLORS.ink,
            borderRadius: 2,
            marginTop: 22,
            marginBottom: 20,
          }}
        />
        <div
          style={{
            fontSize: 27,
            fontWeight: 600,
            color: WB_COLORS.subInk,
            letterSpacing: "0.01em",
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};

interface FullStagePosterItem {
  text: string;
  sub?: string;
  done?: boolean;
}

interface FullStagePosterProps {
  channelName?: string;
  topicName?: string;
  rightLabel: string;
  kicker: string;
  accentColor?: string;
  headline: string;
  subline?: string;
  heroVideoSrc?: string;
  heroVideoCaption?: string;
  items: FullStagePosterItem[];
}

// 纯视觉 3D 大排版海报页（开场 / 中段过渡 / 总结专用：顶层不透明遮蔽，人物完全不出镜）
export const FullStagePoster: React.FC<FullStagePosterProps> = ({
  channelName = "熊猫怪兽AI日记",
  topicName = "H3 高质量导演台实操",
  rightLabel,
  kicker,
  accentColor = WB_COLORS.blue,
  headline,
  subline,
  heroVideoSrc,
  heroVideoCaption = "5070Ti · 1.5MP 实拍原片",
  items,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpr = spring({
    frame,
    fps,
    config: { damping: 17, stiffness: 150, mass: 0.72 },
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 25,
        background:
          "linear-gradient(155deg, #E8EEF6 0%, #F4F7FB 48%, #E4ECF5 100%)",
        fontFamily: WB_FONT,
        overflow: "hidden",
      }}
    >
      {/* 极细 36px 冷灰点阵纹理 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.065) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          pointerEvents: "none",
        }}
      />

      {/* 克制环境光斑 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 80% 18%, rgba(37, 99, 235, 0.085), transparent 52%), radial-gradient(circle at 20% 84%, rgba(37, 99, 235, 0.055), transparent 46%)",
          pointerEvents: "none",
        }}
      />

      {/* 顶部细导航栏 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 56,
          right: 56,
          height: 68,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1.5px solid rgba(15, 23, 42, 0.09)",
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 21,
            fontWeight: 600,
            color: WB_COLORS.subInk,
          }}
        >
          <span style={{ color: WB_COLORS.ink, fontWeight: 800 }}>
            {channelName}
          </span>
          <span style={{ color: "#94A3B8" }}>/</span>
          <span>{topicName}</span>
        </div>

        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: WB_COLORS.subInk,
            letterSpacing: "0.02em",
          }}
        >
          {rightLabel}
        </div>
      </div>

      {/* 居中宽幅 3D 立体大排版卡片 */}
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: 94,
          bottom: 106,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: 1400,
        }}
      >
        <Elevated3DCard
          width={1560}
          height={740}
          borderRadius={28}
          tiltRestX={0.8}
          tiltRestY={-0.9}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              backgroundColor: "#FFFFFF",
            }}
          >
            {/* 左栏：5px 彩线 + 眉标 + 大标题 + 可选实拍样片窗 */}
            <div
              style={{
                width: 670,
                backgroundColor: "#F4F7FB",
                borderRight: "1.5px solid rgba(15, 23, 42, 0.09)",
                padding: heroVideoSrc ? "44px 50px" : "68px 56px",
                display: "flex",
                flexDirection: "column",
                justifyContent: heroVideoSrc ? "space-between" : "center",
                opacity: headerSpr,
                transform: `translateX(${interpolate(headerSpr, [0, 1], [-22, 0])}px)`,
              }}
            >
              <div
                style={{
                  borderLeft: `6px solid ${accentColor}`,
                  paddingLeft: 24,
                }}
              >
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 800,
                    color: accentColor,
                    letterSpacing: "0.07em",
                    marginBottom: 10,
                  }}
                >
                  {kicker}
                </div>
                <div
                  style={{
                    fontSize: heroVideoSrc ? 56 : 64,
                    fontWeight: 900,
                    color: WB_COLORS.ink,
                    lineHeight: 1.14,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {headline}
                </div>
                {subline && (
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 600,
                      color: WB_COLORS.subInk,
                      lineHeight: 1.45,
                      marginTop: 14,
                    }}
                  >
                    {subline}
                  </div>
                )}
              </div>

              {heroVideoSrc ? (
                <div
                  style={{
                    width: "100%",
                    height: 312,
                    borderRadius: 20,
                    overflow: "hidden",
                    border: BORDER_3D,
                    boxShadow: SHADOW_3D_SUB,
                    position: "relative",
                    backgroundColor: "#0F172A",
                  }}
                >
                  <Video
                    src={staticFile(heroVideoSrc)}
                    muted
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: 14,
                      right: 14,
                      backgroundColor: "rgba(22, 163, 74, 0.92)",
                      color: "#FFFFFF",
                      fontSize: 17,
                      fontWeight: 800,
                      padding: "6px 14px",
                      borderRadius: 999,
                      boxShadow: "0 6px 16px rgba(0,0,0,0.28)",
                    }}
                  >
                    ✓ {heroVideoCaption}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 48,
                    display: "inline-flex",
                    alignSelf: "flex-start",
                    alignItems: "center",
                    gap: 10,
                    backgroundColor: "#FFFFFF",
                    border: BORDER_3D,
                    boxShadow: SHADOW_3D_SUB,
                    padding: "10px 22px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 800,
                    color: WB_COLORS.ink,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: accentColor,
                    }}
                  />
                  <span>{rightLabel}</span>
                </div>
              )}
            </div>

            {/* 右栏：实心灰托盘 + 独立 3D 立体要点小卡 */}
            <div
              style={{
                flex: 1,
                padding: "48px 52px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  backgroundColor: "#EEF2F7",
                  borderRadius: 24,
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  boxShadow: "inset 0 3px 8px rgba(15, 23, 42, 0.06)",
                  padding: 22,
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                {items.map((item, idx) => {
                  const itemSpr = spring({
                    frame: Math.max(0, frame - 4 - idx * 4),
                    fps,
                    config: { damping: 15, stiffness: 170, mass: 0.68 },
                  });
                  return (
                    <div
                      key={item.text}
                      style={{
                        backgroundColor: item.done ? "#F0FDF4" : "#FFFFFF",
                        borderRadius: 18,
                        border: item.done
                          ? `2px solid ${WB_COLORS.green}`
                          : BORDER_3D,
                        boxShadow: SHADOW_3D_SUB,
                        padding: "22px 26px",
                        display: "flex",
                        alignItems: "center",
                        gap: 20,
                        opacity: itemSpr,
                        transform: `translateY(${interpolate(itemSpr, [0, 1], [14, 0])}px)`,
                      }}
                    >
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          backgroundColor: item.done
                            ? WB_COLORS.green
                            : WB_COLORS.blueSoft,
                          border: item.done
                            ? "none"
                            : `1.5px solid ${WB_COLORS.blueBorder}`,
                          color: item.done ? "#FFFFFF" : WB_COLORS.blue,
                          fontSize: 21,
                          fontWeight: 900,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          boxShadow: item.done
                            ? "0 6px 14px rgba(22, 163, 74, 0.28)"
                            : "none",
                        }}
                      >
                        {item.done ? "✓" : `0${idx + 1}`}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: 28,
                            fontWeight: 900,
                            color: item.done ? WB_COLORS.greenDark : WB_COLORS.ink,
                            lineHeight: 1.25,
                          }}
                        >
                          {item.text}
                        </div>
                        {item.sub && (
                          <div
                            style={{
                              fontSize: 20,
                              fontWeight: 600,
                              color: WB_COLORS.subInk,
                              marginTop: 4,
                            }}
                          >
                            {item.sub}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Elevated3DCard>
      </div>
    </div>
  );
};

interface BeforeAfterWipeCardProps {
  videoSrc: string;
  foggyVideoSrc: string;
  startFromFrame?: number;
  windowTitle?: string;
  leftLabel?: string;
  rightLabel?: string;
  bottomBadge?: string;
}

// 动态实拍左右滑杆对比组件（左侧旧底模雾气偏噪 vs 右侧新融合底模高清通透）
export const BeforeAfterWipeCard: React.FC<BeforeAfterWipeCardProps> = ({
  videoSrc,
  foggyVideoSrc,
  startFromFrame = 30,
  windowTitle = "实拍成片画质对比 · 旧底模起雾 vs 新底模通透",
  leftLabel = "旧底模 · 发灰起雾偏噪",
  rightLabel = "新融合底模 · 通透锐利",
  bottomBadge = "✓ 已移除 P 卡 LoRA · 15 步直出",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 第 8~68 帧滑杆从 76% 平滑拉向 22%，揭开整幅高清实拍
  const wipeSpr = spring({
    frame: Math.max(0, frame - 8),
    fps,
    durationInFrames: 56,
    config: { damping: 22, stiffness: 80, mass: 1.0 },
  });
  const splitPct = interpolate(wipeSpr, [0, 1], [76, 22]);

  const badgeSpr = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.65 },
  });

  return (
    <MacWindowFrame
      title={windowTitle}
      width={1420}
      height={804}
      tiltRestX={0.6}
      tiltRestY={-0.8}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          backgroundColor: "#0F172A",
          overflow: "hidden",
        }}
      >
        {/* 底层：右侧新融合底模超清通透实拍 */}
        <Video
          src={staticFile(videoSrc)}
          startFrom={startFromFrame}
          muted
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.06) saturate(1.08)",
          }}
        />

        {/* 上层裁切：左侧独立旧底模发灰起雾 + 动态噪点视频源 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
          }}
        >
          <Video
            src={staticFile(foggyVideoSrc)}
            startFrom={startFromFrame}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>

        {/* 左上角旧底模橘红标签 */}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 24,
            backgroundColor: WB_COLORS.orange,
            borderBottom: `3px solid ${WB_COLORS.orangeDark}`,
            color: "#FFFFFF",
            fontSize: 22,
            fontWeight: 800,
            padding: "8px 20px",
            borderRadius: 11,
            boxShadow: "0 10px 24px rgba(234, 88, 12, 0.36)",
            zIndex: 10,
          }}
        >
          {leftLabel}
        </div>

        {/* 右上角新底模翠绿标签 */}
        <div
          style={{
            position: "absolute",
            top: 22,
            right: 24,
            backgroundColor: WB_COLORS.green,
            borderBottom: `3px solid ${WB_COLORS.greenDark}`,
            color: "#FFFFFF",
            fontSize: 22,
            fontWeight: 800,
            padding: "8px 20px",
            borderRadius: 11,
            boxShadow: "0 10px 24px rgba(22, 163, 74, 0.38)",
            zIndex: 10,
          }}
        >
          {rightLabel}
        </div>

        {/* 右下角移除 P 卡 LoRA 绿胶囊 */}
        {frame >= 18 && (
          <div
            style={{
              position: "absolute",
              bottom: 24,
              right: 24,
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: `2px solid ${WB_COLORS.green}`,
              color: "#FFFFFF",
              fontSize: 22,
              fontWeight: 800,
              padding: "10px 22px",
              borderRadius: 999,
              boxShadow: "0 12px 28px rgba(0, 0, 0, 0.36)",
              opacity: badgeSpr,
              transform: `scale(${interpolate(badgeSpr, [0, 1], [0.88, 1])})`,
              zIndex: 10,
            }}
          >
            <span style={{ color: "#4ADE80" }}>{bottomBadge}</span>
          </div>
        )}

        {/* 中央立体白色分隔滑杆 + 圆形双向箭头手柄 */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${splitPct}%`,
            width: 4,
            marginLeft: -2,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 18px rgba(15, 23, 42, 0.55)",
            zIndex: 12,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "52%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 56,
              height: 56,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              border: `3px solid ${WB_COLORS.blue}`,
              boxShadow: "0 10px 28px rgba(15, 23, 42, 0.38)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: WB_COLORS.blue,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: "-2px",
            }}
          >
            ◀▶
          </div>
        </div>

        {/* 拟物光标跟随手柄拖动 */}
        <AnimatedCursor
          fromX={76}
          fromY={55}
          toX={22}
          toY={55}
          moveStartFrame={8}
          moveDurationFrames={56}
          clickFrame={8}
        />
      </div>
    </MacWindowFrame>
  );
};
