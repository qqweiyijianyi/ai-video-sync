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
  '"JetBrains Mono", "Cascadia Code", "Fira Code", Consolas, monospace';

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
// 1. Living Ambient Backdrop (breathing perspective grid + drifting light dust)
// ---------------------------------------------------------------------------
const AmbientParticles: React.FC<{
  frame: number;
  color: string;
  count?: number;
  speed?: number;
}> = ({ frame, color, count = 24, speed = 1 }) => {
  const dots = Array.from({ length: count }, (_, i) => {
    const seed = (i + 1) * 137.5;
    const baseX = (Math.sin(seed) * 0.5 + 0.5) * 1920;
    const baseY = (Math.cos(seed * 1.3) * 0.5 + 0.5) * 1080;
    const driftY = ((baseY - frame * (0.6 + (i % 5) * 0.25) * speed) % 1140 + 1140) % 1140 - 30;
    const driftX = baseX + Math.sin(frame * 0.035 + i) * 28;
    const size = 2.5 + (i % 4) * 1.8;
    const alpha = 0.16 + 0.25 * (0.5 + 0.5 * Math.sin(frame * 0.07 + i * 1.7));
    return { x: driftX, y: driftY, size, alpha };
  });

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {dots.map((d, idx) => (
        <circle
          key={idx}
          cx={d.x}
          cy={d.y}
          r={d.size}
          fill={color}
          opacity={d.alpha}
        />
      ))}
    </svg>
  );
};

// ---------------------------------------------------------------------------
// 2. Kinetic Text Helper (per-character elastic pop + continuous breathing)
// ---------------------------------------------------------------------------
const KineticWord: React.FC<{
  text: string;
  startFrame: number;
  frame: number;
  fps: number;
  fontSize: number;
  color?: string;
  gradient?: string;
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
  color = "#FFFFFF",
  gradient,
  stagger = 3,
  letterSpacing = 0,
  shadow = "0 18px 48px rgba(0,0,0,0.55)",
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
        lineHeight: 1.02,
      }}
    >
      {chars.map((ch, idx) => {
        const local = frame - (startFrame + idx * stagger);
        const p = spring({
          frame: Math.max(0, local),
          fps,
          config: { damping: 12, stiffness: 230, mass: 0.7 },
        });
        const opacity = interpolate(local, [0, 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const yIn = interpolate(p, [0, 1], [76, 0]);
        const scaleY = interpolate(p, [0, 0.55, 1], [1.28, 0.94, 1]);
        const scaleX = interpolate(p, [0, 0.55, 1], [0.82, 1.05, 1]);
        const breathY =
          local > 10 ? Math.sin((frame + idx * 8) * 0.09) * breathAmp : 0;

        const styleBase: React.CSSProperties = {
          display: "inline-block",
          opacity,
          transform: `translate3d(0, ${yIn + breathY}px, 0) scale(${scaleX}, ${scaleY})`,
          textShadow: gradient ? undefined : shadow,
          filter: gradient ? `drop-shadow(${shadow})` : undefined,
        };

        if (gradient) {
          return (
            <span
              key={idx}
              style={{
                ...styleBase,
                backgroundImage: gradient,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {ch}
            </span>
          );
        }
        return (
          <span key={idx} style={{ ...styleBase, color }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. Beat 1 (0–71f): Kinetic Hero Opening — "那么今天我们来说这个高质量的导演台"
// ---------------------------------------------------------------------------
const Beat1HeroOpen: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  // Subtle push-in + whip exit into Beat 2
  const camScale = interpolate(frame, [0, 58, 71], [1.08, 1.0, 1.32], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const camX = interpolate(frame, [58, 71], [0, -240], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const fadeOut = interpolate(frame, [62, 71], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Living breathing tilt on background video stage
  const videoTilt = Math.sin(frame * 0.06) * 1.4;
  const sweepX = interpolate(frame, [6, 52], [-420, 2100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Top badge entrance
  const badgeP = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: fadeOut,
        transform: `translate3d(${camX}px, 0, 0) scale(${camScale})`,
      }}
    >
      {/* Full-bleed darkened live hero video breathing in background */}
      <AbsoluteFill
        style={{
          transform: `scale(1.06) rotate(${videoTilt * 0.25}deg)`,
          filter: "brightness(0.42) contrast(1.12) saturate(1.15)",
        }}
      >
        <Video
          src={staticFile("ep02_workbench_preview/ranfu_10s_intra.mp4")}
          muted
          loop
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Atmospheric vignette + radial cinema glow */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(56,189,248,0.16) 0%, rgba(8,12,22,0.72) 58%, rgba(4,6,12,0.94) 100%)",
        }}
      />

      {/* Breathing perspective grid floor */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `${frame * 0.8}px ${frame * 0.5}px`,
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 100%)",
        }}
      />

      {/* Diagonal light sweep */}
      <div
        style={{
          position: "absolute",
          top: -200,
          left: sweepX,
          width: 260,
          height: 1500,
          transform: "rotate(22deg)",
          background:
            "linear-gradient(90deg, transparent, rgba(125,211,252,0.18), transparent)",
          pointerEvents: "none",
        }}
      />

      <AmbientParticles frame={frame} color="#7DD3FC" count={26} speed={1.2} />

      {/* Center Kinetic Typography Stage */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 18,
          paddingBottom: 42,
        }}
      >
        {/* Eyebrow pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 24px",
            borderRadius: 999,
            background: "rgba(15,23,42,0.72)",
            border: "1px solid rgba(125,211,252,0.38)",
            boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            transform: `translateY(${interpolate(badgeP, [0, 1], [-24, 0])}px) scale(${badgeP})`,
            opacity: badgeP,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#38BDF8",
              boxShadow: "0 0 14px #38BDF8",
              transform: `scale(${0.85 + 0.3 * Math.sin(frame * 0.25)})`,
            }}
          />
          <span
            style={{
              fontFamily: MONO_STACK,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: "#BAE6FD",
            }}
          >
            COMFYUI · H3 DIRECTOR CONSOLE
          </span>
        </div>

        {/* Line 1: 高质量 */}
        <div style={{ marginTop: 8 }}>
          <KineticWord
            text="高质量"
            startFrame={10}
            frame={frame}
            fps={fps}
            fontSize={164}
            gradient="linear-gradient(180deg, #FFFFFF 15%, #BAE6FD 72%, #38BDF8 100%)"
            letterSpacing={14}
            shadow="0 16px 40px rgba(56,189,248,0.35)"
            breathAmp={5}
          />
        </div>

        {/* Line 2: 导演台 with dynamic underline bar */}
        <div style={{ position: "relative", marginTop: -10 }}>
          <KineticWord
            text="导演台"
            startFrame={24}
            frame={frame}
            fps={fps}
            fontSize={188}
            color="#FFFFFF"
            letterSpacing={24}
            shadow="0 22px 60px rgba(0,0,0,0.75)"
            breathAmp={6}
          />
          {/* Animated accent underline */}
          <div
            style={{
              height: 8,
              marginTop: 14,
              borderRadius: 999,
              background:
                "linear-gradient(90deg, #38BDF8 0%, #818CF8 55%, #F59E0B 100%)",
              width: `${interpolate(frame, [28, 48], [0, 100], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              })}%`,
              boxShadow: "0 0 24px rgba(56,189,248,0.65)",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4. Beat 2 (71–232f): Spatial Convergence — "我们之前的导演台都是用了同一个底模"
// ---------------------------------------------------------------------------
const Beat2SameBaseModel: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 71;

  // Slide in from right, then punch-zoom at "这个底模" (frame 150 -> local 79)
  const enterX = interpolate(local, [0, 14], [180, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const enterOpacity = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dynamic camera zoom on "这个底模" (150f => local 79) and hold pulse on "都是用了这个底模" (179f => local 108)
  const zoomP = spring({
    frame: Math.max(0, local - 77),
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const camScale =
    1 +
    interpolate(zoomP, [0, 1], [0, 0.16]) +
    Math.sin(local * 0.06) * 0.008;
  const camShiftX = interpolate(zoomP, [0, 1], [0, -110]);

  // Exit glitch/snap fade at 228–232
  const exitOpacity = interpolate(frame, [224, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Ripple on "都是用了这个底模" (local 106)
  const rippleLocal = local - 106;
  const rippleProgress = interpolate(rippleLocal, [0, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const nodes = [
    { label: "导演台 · 01", sub: "旧版工作流 A", y: 260, delay: 6 },
    { label: "导演台 · 02", sub: "旧版工作流 B", y: 500, delay: 14 },
    { label: "导演台 · 03", sub: "旧版工作流 C", y: 740, delay: 22 },
  ];

  // Center of the single UNet chip on right
  const chipX = 1280;
  const chipY = 500;
  const chipHeartbeat = 1 + Math.sin(local * 0.18) * 0.025;
  const chipHighlight = local >= 77;

  return (
    <AbsoluteFill
      style={{
        opacity: enterOpacity * exitOpacity,
        background:
          "radial-gradient(circle at 68% 50%, #172033 0%, #0A0E17 58%, #05070C 100%)",
        transform: `translate3d(${enterX + camShiftX}px, 0, 0) scale(${camScale})`,
      }}
    >
      {/* Subtle drifting grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(148,163,184,0.18) 1.5px, transparent 1.5px)",
          backgroundSize: "44px 44px",
          backgroundPosition: `${-local * 0.7}px ${Math.sin(local * 0.04) * 12}px`,
        }}
      />

      <AmbientParticles frame={frame} color="#94A3B8" count={20} speed={0.8} />

      {/* Top Kinetic Headline */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 110,
          display: "flex",
          alignItems: "baseline",
          gap: 22,
        }}
      >
        <KineticWord
          text="之前全部共用"
          startFrame={78}
          frame={frame}
          fps={fps}
          fontSize={58}
          color="#CBD5E1"
          letterSpacing={4}
          breathAmp={2}
        />
        <KineticWord
          text="同一个底模"
          startFrame={106}
          frame={frame}
          fps={fps}
          fontSize={86}
          gradient="linear-gradient(90deg, #FBBF24 0%, #F97316 100%)"
          letterSpacing={6}
          shadow="0 10px 30px rgba(249,115,22,0.45)"
          breathAmp={4}
        />
      </div>

      {/* Animated SVG Bezier Energy Lines converging into ONE UNet */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="convergeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748B" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="1" />
          </linearGradient>
        </defs>

        {nodes.map((n, i) => {
          const pathProgress = interpolate(local, [n.delay + 8, n.delay + 34], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const d = `M 510 ${n.y} C 760 ${n.y}, 860 ${chipY}, ${chipX - 240} ${chipY}`;
          const pathLen = 680;
          return (
            <g key={i}>
              {/* Base dim track */}
              <path
                d={d}
                fill="none"
                stroke="rgba(148,163,184,0.16)"
                strokeWidth={4}
              />
              {/* Animated energy flow */}
              <path
                d={d}
                fill="none"
                stroke="url(#convergeGrad)"
                strokeWidth={5}
                strokeDasharray={pathLen}
                strokeDashoffset={pathLen * (1 - pathProgress)}
                strokeLinecap="round"
              />
              {/* Moving pulse dots along curve */}
              {pathProgress > 0.9 && (
                <path
                  d={d}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={6}
                  strokeDasharray="16 64"
                  strokeDashoffset={-local * 10 - i * 35}
                  strokeLinecap="round"
                  opacity={0.9}
                />
              )}
            </g>
          );
        })}

        {/* Sonar Ripples when "都是用了这个底模" hits */}
        {rippleLocal > 0 && (
          <>
            {[0, 1, 2].map((ring) => {
              const rProg = interpolate(rippleLocal - ring * 7, [0, 32], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <circle
                  key={ring}
                  cx={chipX}
                  cy={chipY}
                  r={120 + rProg * 320}
                  fill="none"
                  stroke="#F97316"
                  strokeWidth={4 * (1 - rProg)}
                  opacity={(1 - rProg) * 0.75}
                />
              );
            })}
          </>
        )}
      </svg>

      {/* Left 3 Floating Breathing Console Cards */}
      {nodes.map((n, idx) => {
        const p = spring({
          frame: Math.max(0, local - n.delay),
          fps,
          config: { damping: 13, stiffness: 200 },
        });
        const floatY = Math.sin(local * 0.08 + idx * 1.9) * 8;
        const locked = rippleLocal > 4;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: 130,
              top: n.y - 54 + floatY,
              width: 380,
              height: 108,
              borderRadius: 22,
              background: locked
                ? "linear-gradient(135deg, rgba(249,115,22,0.22), rgba(15,23,42,0.88))"
                : "rgba(15,23,42,0.78)",
              border: locked
                ? "2px solid rgba(251,146,60,0.85)"
                : "1px solid rgba(148,163,184,0.28)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
              padding: "0 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transform: `translate3d(${interpolate(p, [0, 1], [-120, 0])}px, 0, 0) scale(${p})`,
              opacity: p,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 30,
                  fontWeight: 800,
                  color: "#F8FAFC",
                }}
              >
                {n.label}
              </div>
              <div
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 18,
                  color: "#94A3B8",
                  marginTop: 4,
                }}
              >
                {n.sub}
              </div>
            </div>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: locked ? "#F97316" : "#64748B",
                boxShadow: locked ? "0 0 18px #F97316" : "none",
              }}
            />
          </div>
        );
      })}

      {/* Right Pulsing Single UNet Chip */}
      {(() => {
        const chipIn = spring({
          frame: Math.max(0, local - 18),
          fps,
          config: { damping: 14, stiffness: 170 },
        });
        const floatY = Math.sin(local * 0.07) * 10;
        return (
          <div
            style={{
              position: "absolute",
              left: chipX - 240,
              top: chipY - 150 + floatY,
              width: 480,
              height: 300,
              borderRadius: 32,
              background:
                "linear-gradient(155deg, rgba(30,41,59,0.92) 0%, rgba(15,23,42,0.96) 100%)",
              border: chipHighlight
                ? "2.5px solid #F97316"
                : "1.5px solid rgba(251,191,36,0.45)",
              boxShadow: chipHighlight
                ? "0 30px 90px rgba(249,115,22,0.38), inset 0 1px 0 rgba(255,255,255,0.22)"
                : "0 28px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.16)",
              padding: "32px 36px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `scale(${chipIn * chipHeartbeat})`,
              opacity: chipIn,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#FDBA74",
                  letterSpacing: "0.14em",
                  padding: "6px 14px",
                  borderRadius: 8,
                  background: "rgba(249,115,22,0.18)",
                  border: "1px solid rgba(249,115,22,0.45)",
                }}
              >
                LEGACY UNET · 旧底模
              </span>
              <span
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#F97316",
                }}
              >
                ×3 共用
              </span>
            </div>

            <div>
              <div
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  lineHeight: 1.35,
                  wordBreak: "break-all",
                }}
              >
                minimax_h3_hybrid
              </div>
              <div
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 18,
                  color: "#94A3B8",
                  marginTop: 6,
                }}
              >
                fp8_e4m3fn · 单一公共底模节点
              </div>
            </div>

            {/* Live animated heartbeat bar */}
            <div
              style={{
                height: 10,
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${65 + Math.sin(local * 0.22) * 20}%`,
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #F59E0B, #EF4444)",
                }}
              />
            </div>
          </div>
        );
      })()}

      {/* Stamp highlight on "这个底模" */}
      {local >= 78 && (
        <div
          style={{
            position: "absolute",
            right: 170,
            bottom: 165,
            transform: `rotate(-4deg) scale(${spring({
              frame: local - 78,
              fps,
              config: { damping: 10, stiffness: 260 },
            })})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 44,
              fontWeight: 900,
              color: "#FFF7ED",
              background: "linear-gradient(135deg, #EA580C, #DC2626)",
              padding: "12px 30px",
              borderRadius: 16,
              boxShadow: "0 16px 40px rgba(220,38,38,0.45)",
              border: "2px solid rgba(255,255,255,0.28)",
            }}
          >
            就是这个底模！
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. Beat 3 & 4 (232–450f): Fog & Noise Literal Typography + P-LoRA Band-Aid
//    232–352f: "但是呢生成的画面会有雾气、比较噪"
//    352–450f: "而且我们换了一个P卡的LoRA还是一样的"
// ---------------------------------------------------------------------------
const Beat3And4FogNoiseAndPLora: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 232;

  // Noise shake kicks in right on "比较噪" (frame 302 => local 70)
  const isNoisyBeat = frame >= 302 && frame < 354;
  const isPLoraBeat = frame >= 352;
  const isSameResultHit = frame >= 404;

  // High-frequency deterministic camera shake on "比较噪" & "还是一样的" impact
  const shakeAmp = isNoisyBeat
    ? interpolate(frame, [302, 310, 344, 354], [18, 10, 8, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : isSameResultHit
    ? interpolate(frame, [404, 418], [16, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const shakeX = Math.sin(frame * 47.3) * shakeAmp;
  const shakeY = Math.cos(frame * 39.1) * shakeAmp;

  // Fog word drift & dissolve (frame 252–304)
  const fogWordIn = spring({
    frame: Math.max(0, frame - 252),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const fogBlur = interpolate(frame, [266, 304], [0, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fogSpread = interpolate(frame, [262, 306], [24, 150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fogWordOpacity =
    interpolate(frame, [252, 260], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [294, 306], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Noise word explosion (frame 302–354)
  const noisePop = spring({
    frame: Math.max(0, frame - 302),
    fps,
    config: { damping: 9, stiffness: 280 },
  });
  const noiseFadeOut = interpolate(frame, [344, 354], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Band-aid sticker 1 slap (frame 356) & sticker 2 slap (frame 386)
  const sticker1P = spring({
    frame: Math.max(0, frame - 356),
    fps,
    config: { damping: 10, stiffness: 260 },
  });
  const sticker2P = spring({
    frame: Math.max(0, frame - 386),
    fps,
    config: { damping: 10, stiffness: 260 },
  });
  const stampP = spring({
    frame: Math.max(0, frame - 406),
    fps,
    config: { damping: 9, stiffness: 290 },
  });
  const slashProgress = interpolate(frame, [404, 416], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Rolling fog clouds position
  const fogDrift1 = -260 + local * 2.4;
  const fogDrift2 = 340 - local * 2.0;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${shakeX}px, ${shakeY}px, 0)`,
        background: "#0B0E14",
      }}
    >
      {/* Full-bleed foggy + noisy live footage */}
      <AbsoluteFill
        style={{
          transform: `scale(${1.04 + local * 0.0006})`,
          filter: "contrast(0.92) saturate(0.75)",
        }}
      >
        <Video
          src={staticFile("ep02_workbench_preview/ranfu_10s_foggy.mp4")}
          muted
          loop
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Drifting translucent SVG Fog Clouds */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <radialGradient id="fogCloudA" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.46" />
            <stop offset="60%" stopColor="#CBD5E1" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          cx={620 + fogDrift1}
          cy={460}
          rx={720}
          ry={340}
          fill="url(#fogCloudA)"
        />
        <ellipse
          cx={1280 + fogDrift2}
          cy={620}
          rx={760}
          ry={360}
          fill="url(#fogCloudA)"
        />
        <ellipse
          cx={960 + Math.sin(local * 0.05) * 140}
          cy={320}
          rx={840}
          ry={260}
          fill="url(#fogCloudA)"
        />
      </svg>

      {/* Dark edge vignette so typography pops */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(15,23,42,0.18) 0%, rgba(6,9,16,0.72) 100%)",
        }}
      />

      {/* CREATIVE BEAT 3A: Literal dissolving "雾 气" Typography */}
      {frame >= 250 && frame <= 308 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: fogWordOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: fogSpread,
              filter: `blur(${fogBlur}px)`,
              transform: `scale(${interpolate(fogWordIn, [0, 1], [0.85, 1.08])})`,
            }}
          >
            {["雾", "气"].map((ch, i) => (
              <span
                key={i}
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 250,
                  fontWeight: 900,
                  color: "rgba(241,245,249,0.92)",
                  textShadow:
                    "0 0 60px rgba(226,232,240,0.65), 0 24px 60px rgba(0,0,0,0.55)",
                  transform: `translateY(${Math.sin(frame * 0.1 + i * 2) * 12}px)`,
                }}
              >
                {ch}
              </span>
            ))}
          </div>
          <div
            style={{
              marginTop: 20,
              fontFamily: MONO_STACK,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "0.32em",
              color: "#E2E8F0",
              opacity: 0.85,
              filter: `blur(${fogBlur * 0.4}px)`,
            }}
          >
            LOW CONTRAST · HAZY OUTPUT
          </div>
        </AbsoluteFill>
      )}

      {/* CREATIVE BEAT 3B: RGB Chromatic Split + Jitter "比 较 噪" */}
      {isNoisyBeat && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: noiseFadeOut,
            pointerEvents: "none",
          }}
        >
          {/* Animated grain scanlines */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 6px)",
              transform: `translateY(${(frame * 7) % 12}px)`,
            }}
          />

          {/* Flickering noise specks */}
          <svg
            width={1920}
            height={1080}
            style={{ position: "absolute", inset: 0 }}
          >
            {Array.from({ length: 48 }, (_, i) => {
              const x = ((Math.sin((frame + 1) * (i + 3) * 12.9898) * 43758.5453) % 1 + 1) % 1;
              const y = ((Math.cos((frame + 1) * (i + 7) * 78.233) * 12345.6789) % 1 + 1) % 1;
              return (
                <rect
                  key={i}
                  x={x * 1920}
                  y={y * 1080}
                  width={4 + (i % 6) * 2}
                  height={3 + (i % 3) * 2}
                  fill={i % 3 === 0 ? "#FB7185" : i % 3 === 1 ? "#38BDF8" : "#F8FAFC"}
                  opacity={0.7}
                />
              );
            })}
          </svg>

          {/* Chromatic Aberration 3-layer RGB text */}
          <div
            style={{
              position: "relative",
              transform: `scale(${interpolate(noisePop, [0, 1], [1.65, 1])})`,
            }}
          >
            {/* Cyan offset */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: FONT_STACK,
                fontSize: 220,
                fontWeight: 900,
                letterSpacing: 18,
                color: "#22D3EE",
                opacity: 0.78,
                transform: `translate3d(${-8 + Math.sin(frame * 2.1) * 4}px, ${Math.cos(frame * 1.9) * 3}px, 0)`,
              }}
            >
              比较噪
            </div>
            {/* Red offset */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: FONT_STACK,
                fontSize: 220,
                fontWeight: 900,
                letterSpacing: 18,
                color: "#F43F5E",
                opacity: 0.78,
                transform: `translate3d(${8 - Math.sin(frame * 2.5) * 4}px, ${-Math.cos(frame * 2.2) * 3}px, 0)`,
              }}
            >
              比较噪
            </div>
            {/* Crisp white core */}
            <div
              style={{
                position: "relative",
                fontFamily: FONT_STACK,
                fontSize: 220,
                fontWeight: 900,
                letterSpacing: 18,
                color: "#FFFFFF",
                textShadow: "0 18px 50px rgba(0,0,0,0.8)",
              }}
            >
              比较噪
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* CREATIVE BEAT 4: Physical Band-Aid "P卡 LoRA" Slap -> "还是一样的" */}
      {isPLoraBeat && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          {/* Sticker 1: P卡 LoRA slaps onto foggy frame */}
          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(sticker1P, [0, 1], [460, -40])}px, ${interpolate(sticker1P, [0, 1], [-260, -60])}px, 0) rotate(${interpolate(sticker1P, [0, 1], [24, -7])}deg) scale(${interpolate(sticker1P, [0, 1], [1.8, 1])})`,
              opacity: sticker1P,
            }}
          >
            <div
              style={{
                width: 560,
                padding: "28px 42px",
                borderRadius: 24,
                background: isSameResultHit
                  ? "linear-gradient(135deg, #450A0A, #1E1B4B)"
                  : "linear-gradient(135deg, #F59E0B, #EA580C)",
                border: isSameResultHit
                  ? "3px solid #EF4444"
                  : "3px solid rgba(255,255,255,0.6)",
                boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: MONO_STACK,
                    fontSize: 18,
                    fontWeight: 800,
                    color: "rgba(255,255,255,0.85)",
                    letterSpacing: "0.14em",
                  }}
                >
                  PATCH ATTEMPT #1
                </div>
                <div
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 56,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    marginTop: 4,
                  }}
                >
                  + P卡 LoRA
                </div>
              </div>
              <div
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  opacity: 0.9,
                }}
              >
                0.80
              </div>
            </div>
          </div>

          {/* Sticker 2: Second P-LoRA patch attempt */}
          {frame >= 384 && (
            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(sticker2P, [0, 1], [-480, 90])}px, ${interpolate(sticker2P, [0, 1], [240, 75])}px, 0) rotate(${interpolate(sticker2P, [0, 1], [-22, 6])}deg) scale(${interpolate(sticker2P, [0, 1], [1.7, 1])})`,
                opacity: sticker2P,
              }}
            >
              <div
                style={{
                  width: 480,
                  padding: "22px 34px",
                  borderRadius: 22,
                  background: isSameResultHit
                    ? "linear-gradient(135deg, #7F1D1D, #450A0A)"
                    : "linear-gradient(135deg, #3B82F6, #6366F1)",
                  border: "3px solid rgba(255,255,255,0.5)",
                  boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 44,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  换另一个 P卡 LoRA
                </span>
              </div>
            </div>
          )}

          {/* Bold Red Cross-Out + Kinetic Stamp: "还是一样的" */}
          {isSameResultHit && (
            <>
              <svg
                width={1920}
                height={1080}
                style={{ position: "absolute", inset: 0 }}
              >
                <line
                  x1={560}
                  y1={720}
                  x2={560 + 800 * slashProgress}
                  y2={720 - 380 * slashProgress}
                  stroke="#EF4444"
                  strokeWidth={22}
                  strokeLinecap="round"
                  style={{
                    filter: "drop-shadow(0 0 24px rgba(239,68,68,0.85))",
                  }}
                />
              </svg>

              <div
                style={{
                  position: "absolute",
                  transform: `scale(${interpolate(stampP, [0, 1], [2.1, 1])}) rotate(-5deg)`,
                  opacity: stampP,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 118,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    padding: "16px 52px",
                    borderRadius: 24,
                    background: "rgba(220,38,38,0.92)",
                    border: "5px solid #FCA5A5",
                    boxShadow: "0 28px 90px rgba(220,38,38,0.65)",
                    letterSpacing: 8,
                  }}
                >
                  还是一样的
                </div>
              </div>
            </>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6. Beat 5 & 6 (450–630f):
//    450–554f: "那么现在我们换了一个底模 / 用了这个底模" — Diagonal Light Curtain Wipe + 3D Chip Flip
//    554–630f: "并且把P卡给移除掉了" — Glowing Katana Slash splits P-LoRA in half & flings away!
// ---------------------------------------------------------------------------
const Beat5And6NewModelAndSlice: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const local = frame - 450;

  // Sweeping diagonal wipe progress (450–476f)
  const wipeProgress = interpolate(local, [0, 26], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // 3D Chip Flip (rotateY 0 -> 180deg during frames 462–494)
  const flipP = spring({
    frame: Math.max(0, local - 12),
    fps,
    config: { damping: 14, stiffness: 115 },
  });
  const rotY = interpolate(flipP, [0, 1], [0, 180]);
  const isNewFace = rotY >= 90;

  // Chip exits smoothly before Beat 6 P-LoRA slice (frames 542–556)
  const chipOut = interpolate(frame, [542, 556], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Lock-on punch at "用了这个底模" (frame 517)
  const lockP = spring({
    frame: Math.max(0, frame - 517),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  // Beat 6: P-LoRA appears at 554f, SLASHED at 574f!
  const pCardAppear = spring({
    frame: Math.max(0, frame - 554),
    fps,
    config: { damping: 12, stiffness: 240 },
  });
  const slashFrame = frame - 574;
  const isSlashed = slashFrame >= 0;

  // Slash beam draw (572–582f)
  const beamProgress = interpolate(frame, [571, 580], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const beamOpacity = interpolate(frame, [571, 575, 586], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flashOpacity = interpolate(frame, [573, 575, 583], [0, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Split physics for upper-left half & lower-right half
  const splitT = Math.max(0, slashFrame);
  const topLeftX = -splitT * 18;
  const topLeftY = -splitT * 11 + 0.5 * 1.45 * splitT * splitT;
  const topLeftRot = -splitT * 3.8;

  const botRightX = splitT * 20;
  const botRightY = splitT * 8 + 0.5 * 1.65 * splitT * splitT;
  const botRightRot = splitT * 4.4;

  const splitOpacity = interpolate(splitT, [16, 32], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final Hero Badge (590–630f)
  const finaleP = spring({
    frame: Math.max(0, frame - 590),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  // Camera gentle heroic breathing
  const heroScale = 1.0 + Math.sin(local * 0.05) * 0.012 + (frame >= 590 ? 0.02 : 0);

  const PCardBody: React.FC = () => (
    <div
      style={{
        width: 560,
        height: 210,
        borderRadius: 28,
        background: "linear-gradient(135deg, #991B1B 0%, #450A0A 100%)",
        border: "3px solid #F87171",
        boxShadow: "0 28px 80px rgba(0,0,0,0.65)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div
        style={{
          fontFamily: MONO_STACK,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: "0.2em",
          color: "#FCA5A5",
        }}
      >
        EXTRA LORA NODE
      </div>
      <div
        style={{
          fontFamily: FONT_STACK,
          fontSize: 66,
          fontWeight: 900,
          color: "#FFFFFF",
        }}
      >
        P卡 LoRA
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ background: "#05070C" }}>
      {/* Layer 1 (underneath): Remaining foggy video while wipe sweeps across */}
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

      {/* Layer 2 (revealed by diagonal light wipe): Crystal-clear vibrant real output! */}
      <AbsoluteFill
        style={{
          clipPath: `polygon(0% 0%, ${Math.min(130, wipeProgress * 1.3)}% 0%, ${Math.max(0, wipeProgress * 1.3 - 26)}% 100%, 0% 100%)`,
          transform: `scale(${heroScale})`,
        }}
      >
        <Video
          src={staticFile("ep02_workbench_preview/ranfu_10s_intra.mp4")}
          muted
          loop
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {/* Clean subtle cinema contrast grade */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(56,189,248,0.06) 0%, rgba(5,10,18,0.52) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Glowing Diagonal Wipe Light Beam */}
      {wipeProgress > 0 && wipeProgress < 100 && (
        <div
          style={{
            position: "absolute",
            top: -160,
            left: `${wipeProgress * 1.15 - 12}%`,
            width: 36,
            height: 1450,
            transform: "rotate(14deg)",
            background:
              "linear-gradient(90deg, transparent, #E0F2FE, #38BDF8, transparent)",
            boxShadow: "0 0 80px 26px rgba(56,189,248,0.85)",
            pointerEvents: "none",
          }}
        />
      )}

      <AmbientParticles frame={frame} color="#38BDF8" count={24} speed={1.1} />

      {/* BEAT 5: 3D Flipping New Base Model Chip + Kinetic Headline (456–556f) */}
      {frame >= 456 && frame <= 558 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            gap: 34,
            opacity: chipOut,
            perspective: 1400,
            paddingBottom: 30,
          }}
        >
          <KineticWord
            text="换了全新底模"
            startFrame={460}
            frame={frame}
            fps={fps}
            fontSize={92}
            gradient="linear-gradient(90deg, #FFFFFF 0%, #7DD3FC 55%, #34D399 100%)"
            letterSpacing={10}
            shadow="0 16px 44px rgba(14,165,233,0.45)"
            breathAmp={4}
          />

          {/* 3D Rotating Chip */}
          <div
            style={{
              position: "relative",
              transformStyle: "preserve-3d",
              transform: `rotateY(${rotY}deg) scale(${1 + interpolate(lockP, [0, 1], [0, 0.08])}) translateY(${Math.sin(local * 0.09) * 8}px)`,
            }}
          >
            <div
              style={{
                width: 680,
                padding: "36px 44px",
                borderRadius: 30,
                background: isNewFace
                  ? "linear-gradient(145deg, rgba(14,165,233,0.28) 0%, rgba(15,23,42,0.92) 55%, rgba(16,185,129,0.22) 100%)"
                  : "rgba(30,41,59,0.92)",
                border: isNewFace
                  ? "2.5px solid #38BDF8"
                  : "2px solid rgba(148,163,184,0.4)",
                boxShadow: isNewFace
                  ? "0 30px 100px rgba(56,189,248,0.42), inset 0 1px 0 rgba(255,255,255,0.35)"
                  : "0 24px 60px rgba(0,0,0,0.6)",
                transform: isNewFace ? "rotateY(180deg)" : "none",
              }}
            >
              {isNewFace ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: MONO_STACK,
                        fontSize: 19,
                        fontWeight: 800,
                        color: "#34D399",
                        letterSpacing: "0.16em",
                        padding: "6px 14px",
                        borderRadius: 8,
                        background: "rgba(16,185,129,0.18)",
                        border: "1px solid rgba(52,211,153,0.5)",
                      }}
                    >
                      NEW UNET · 通透新底模
                    </span>
                    <span
                      style={{
                        fontFamily: MONO_STACK,
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#7DD3FC",
                      }}
                    >
                      ✓ LOCKED
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: MONO_STACK,
                      fontSize: 38,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 20,
                    }}
                  >
                    Cobijada H3 · 融合底模
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_STACK,
                      fontSize: 22,
                      color: "#BAE6FD",
                      marginTop: 10,
                    }}
                  >
                    原生去雾 · 锐利通透 · 无需外挂画质补丁
                  </div>
                </>
              ) : (
                <div
                  style={{
                    fontFamily: MONO_STACK,
                    fontSize: 34,
                    fontWeight: 800,
                    color: "#94A3B8",
                    textAlign: "center",
                    padding: "36px 0",
                  }}
                >
                  minimax_h3_hybrid (OLD)
                </div>
              )}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 6: P卡 LoRA Sliced in Half & Flung Away (554–608f) */}
      {frame >= 554 && frame <= 608 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          {!isSlashed ? (
            <div
              style={{
                transform: `scale(${pCardAppear}) rotate(${Math.sin(frame * 0.35) * 2.5}deg)`,
                opacity: pCardAppear,
              }}
            >
              <PCardBody />
            </div>
          ) : (
            <div style={{ position: "relative", width: 560, height: 210, opacity: splitOpacity }}>
              {/* Upper-Left Sliced Half */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  clipPath: "polygon(0% 0%, 100% 0%, 0% 100%)",
                  transform: `translate3d(${topLeftX}px, ${topLeftY}px, 0) rotate(${topLeftRot}deg)`,
                }}
              >
                <PCardBody />
              </div>
              {/* Lower-Right Sliced Half */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  clipPath: "polygon(100% 0%, 100% 100%, 0% 100%)",
                  transform: `translate3d(${botRightX}px, ${botRightY}px, 0) rotate(${botRightRot}deg)`,
                }}
              >
                <PCardBody />
              </div>
            </div>
          )}

          {/* Katana Glowing Slash Line */}
          {frame >= 571 && frame <= 586 && (
            <svg
              width={1920}
              height={1080}
              style={{ position: "absolute", inset: 0, opacity: beamOpacity }}
            >
              <line
                x1={560}
                y1={760}
                x2={560 + 820 * beamProgress}
                y2={760 - 440 * beamProgress}
                stroke="#FFFFFF"
                strokeWidth={14}
                strokeLinecap="round"
                style={{
                  filter: "drop-shadow(0 0 28px #38BDF8) drop-shadow(0 0 12px #FFFFFF)",
                }}
              />
            </svg>
          )}

          {/* Burst Spark Particles on Slice */}
          {isSlashed && splitT < 28 && (
            <svg
              width={1920}
              height={1080}
              style={{ position: "absolute", inset: 0 }}
            >
              {Array.from({ length: 20 }, (_, i) => {
                const angle = (i / 20) * Math.PI * 2 + 0.3;
                const speed = 14 + (i % 5) * 7;
                const px = 960 + Math.cos(angle) * splitT * speed;
                const py = 540 + Math.sin(angle) * splitT * speed + 0.35 * splitT * splitT;
                const op = interpolate(splitT, [0, 26], [1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <circle
                    key={i}
                    cx={px}
                    cy={py}
                    r={4 + (i % 4) * 2}
                    fill={i % 2 === 0 ? "#7DD3FC" : "#FDE68A"}
                    opacity={op}
                  />
                );
              })}
            </svg>
          )}
        </AbsoluteFill>
      )}

      {/* Brief impact flash on slash */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 50%, #E0F2FE, transparent 70%)",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* FINALE HERO CALLOUT (590–630f): Clean breathing crystal-clear finish */}
      {frame >= 590 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 36,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              transform: `scale(${interpolate(finaleP, [0, 1], [0.88, 1])}) translateY(${Math.sin(frame * 0.08) * 6}px)`,
              opacity: finaleP,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 14,
                padding: "12px 32px",
                borderRadius: 999,
                background: "rgba(6,78,59,0.78)",
                border: "2px solid rgba(52,211,153,0.75)",
                boxShadow: "0 18px 50px rgba(16,185,129,0.35)",
              }}
            >
              <span
                style={{
                  fontFamily: MONO_STACK,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#6EE7B7",
                  letterSpacing: "0.18em",
                }}
              >
                ✓ P卡已移除 · ZERO FOG · 通透直出
              </span>
            </div>
            <KineticWord
              text="新底模直出"
              startFrame={592}
              frame={frame}
              fps={fps}
              fontSize={122}
              gradient="linear-gradient(180deg, #FFFFFF 20%, #A7F3D0 100%)"
              letterSpacing={14}
              shadow="0 20px 60px rgba(0,0,0,0.75)"
              breathAmp={4}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7. Compact Kinetic Cinema Subtitle Strip (never fights hero typography)
// ---------------------------------------------------------------------------
const CompactKineticSubtitles: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const t = frame / fps;
  const active = EP02_FULL_SUBTITLES.find(
    (c) => t >= c.start && t <= c.end && c.start < 21
  );
  if (!active) return null;

  const localFrame = Math.max(0, Math.round((t - active.start) * fps));
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 260 },
  });

  // Highlight key words inside the sentence
  const parts: Array<{ text: string; hit: boolean }> = [];
  let cursor = active.text;
  while (cursor.length > 0) {
    let earliestIdx = -1;
    let matchedKw = "";
    for (const kw of SUB_KEYWORDS) {
      const idx = cursor.indexOf(kw);
      if (idx !== -1 && (earliestIdx === -1 || idx < earliestIdx)) {
        earliestIdx = idx;
        matchedKw = kw;
      }
    }
    if (earliestIdx === -1) {
      parts.push({ text: cursor, hit: false });
      break;
    }
    if (earliestIdx > 0) {
      parts.push({ text: cursor.slice(0, earliestIdx), hit: false });
    }
    parts.push({ text: matchedKw, hit: true });
    cursor = cursor.slice(earliestIdx + matchedKw.length);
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
      }}
    >
      <div
        style={{
          padding: "10px 28px",
          borderRadius: 999,
          background: "rgba(5,8,15,0.68)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
          transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
          opacity: pop,
        }}
      >
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: "0.03em",
            color: "#F1F5F9",
          }}
        >
          {parts.map((p, idx) => (
            <span
              key={idx}
              style={
                p.hit
                  ? {
                      color: "#38BDF8",
                      fontWeight: 900,
                      textShadow: "0 0 18px rgba(56,189,248,0.55)",
                    }
                  : undefined
              }
            >
              {p.text}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 8. Main 21s (630 frames @ 30fps) Kinetic Motion Composition
// ---------------------------------------------------------------------------
export const Ep02KineticSample20s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle fade-out on last 6 frames for audio smoothness
  const audioOutGain = interpolate(frame, [620, 630], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070C", overflow: "hidden" }}>
      {/* Visual Choreography */}
      {frame < 72 && <Beat1HeroOpen frame={frame} fps={fps} />}
      {frame >= 70 && frame < 234 && <Beat2SameBaseModel frame={frame} fps={fps} />}
      {frame >= 232 && frame < 452 && (
        <Beat3And4FogNoiseAndPLora frame={frame} fps={fps} />
      )}
      {frame >= 450 && <Beat5And6NewModelAndSlice frame={frame} fps={fps} />}

      {/* Minimal Kinetic Progress Line along very top edge */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 4,
          width: `${(frame / 630) * 100}%`,
          background:
            frame < 232
              ? "linear-gradient(90deg, #38BDF8, #F59E0B)"
              : frame < 450
              ? "linear-gradient(90deg, #F59E0B, #EF4444)"
              : "linear-gradient(90deg, #38BDF8, #34D399)",
          boxShadow: "0 0 14px rgba(56,189,248,0.8)",
        }}
      />

      {/* Compact bottom kinetic subtitles */}
      <CompactKineticSubtitles frame={frame} fps={fps} />

      {/* Master Voiceover (first 21s of denoised -16 LUFS track) */}
      <Audio
        src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")}
        volume={0.88 * audioOutGain}
      />

      {/* Emotional BGM (includes 7.7–15.05s fog lowpass muffle + 15.05s release + voice ducking) */}
      <Audio
        src={staticFile("ep02_workbench_preview/sfx_pro/bgm_v3_scored_55s.m4a")}
        volume={0.86 * audioOutGain}
      />

      {/* Pro Film-Grade Beat-Synced SFX */}
      <Sequence from={0} durationInFrames={45}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/riser-cine.mp3")}
          volume={0.22}
        />
      </Sequence>
      <Sequence from={10} durationInFrames={25}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")}
          volume={0.26}
        />
      </Sequence>
      <Sequence from={69} durationInFrames={30}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")}
          volume={0.3}
        />
      </Sequence>
      <Sequence from={146} durationInFrames={24}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")}
          volume={0.28}
        />
      </Sequence>
      <Sequence from={176} durationInFrames={20}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")}
          volume={0.3}
        />
      </Sequence>
      <Sequence from={230} durationInFrames={24}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-snap.mp3")}
          volume={0.32}
        />
      </Sequence>
      <Sequence from={300} durationInFrames={36}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/impact-cine.mp3")}
          volume={0.36}
        />
      </Sequence>
      <Sequence from={354} durationInFrames={20}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")}
          volume={0.38}
        />
      </Sequence>
      <Sequence from={384} durationInFrames={20}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")}
          volume={0.34}
        />
      </Sequence>
      <Sequence from={403} durationInFrames={36}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/impact-cine.mp3")}
          volume={0.34}
        />
      </Sequence>
      <Sequence from={448} durationInFrames={40}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-big.mp3")}
          volume={0.42}
        />
      </Sequence>
      <Sequence from={468} durationInFrames={36}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")}
          volume={0.34}
        />
      </Sequence>
      <Sequence from={515} durationInFrames={20}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/click-camera.mp3")}
          volume={0.28}
        />
      </Sequence>
      <Sequence from={571} durationInFrames={26}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")}
          volume={0.42}
        />
      </Sequence>
      <Sequence from={575} durationInFrames={42}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")}
          volume={0.38}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
