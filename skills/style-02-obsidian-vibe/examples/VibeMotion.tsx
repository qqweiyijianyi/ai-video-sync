import React from "react";
import { Easing, Img, interpolate, spring, staticFile } from "remotion";

export const W = 1350;
export const H = 1800;
export const CX = W / 2; // 675
export const CY = 860;   // Slightly above mathematical center so bottom HUD subtitles never overlap

export const FONT_SANS =
  '"PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", "Noto Sans CJK SC", -apple-system, sans-serif';
export const FONT_MONO =
  '"JetBrains Mono", "Cascadia Code", Consolas, monospace';

/** Fast elastic pop-in spring (snaps in 8-12f with physical overshoot) */
export function popSpring(
  frame: number,
  at: number,
  fps = 30,
  stiffness = 380,
  damping = 13
): number {
  if (frame < at) return 0;
  return spring({
    frame: frame - at,
    fps,
    config: { mass: 0.55, stiffness, damping },
  });
}

/** High-impact slam scale: rockets from startScale -> 0.93 -> 1.0 */
export function slamScale(
  frame: number,
  at: number,
  startScale = 2.15,
  fps = 30
): number {
  if (frame < at) return startScale;
  const p = spring({
    frame: frame - at,
    fps,
    config: { mass: 0.5, stiffness: 420, damping: 15 },
  });
  return interpolate(p, [0, 1], [startScale, 1]);
}

/** Smooth fast ease-out progress (0 -> 1 over dur frames) */
export function whip01(frame: number, f0: number, dur = 12): number {
  return interpolate(frame, [f0, f0 + Math.max(1, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
}

/** Damped camera micro-shake on impact slams */
export function impactShake(
  frame: number,
  at: number,
  magnitude = 18
): { x: number; y: number } {
  const dt = frame - at;
  if (dt < 0 || dt > 16) return { x: 0, y: 0 };
  const decay = Math.exp(-dt * 0.28) * magnitude;
  return {
    x: Math.sin(dt * 2.9) * decay,
    y: Math.cos(dt * 3.7) * decay * 0.72,
  };
}

/** Brief radial shockwave ring on slam impact */
export const ShockwaveRing: React.FC<{
  frame: number;
  at: number;
  color: string;
  cx?: number;
  cy?: number;
  maxSize?: number;
}> = ({ frame, at, color, cx = CX, cy = CY, maxSize = 1100 }) => {
  const dt = frame - at;
  if (dt < 0 || dt > 18) return null;
  const p = interpolate(dt, [0, 18], [0, 1], {
    easing: Easing.out(Easing.cubic),
  });
  const size = 90 + p * maxSize;
  const opacity = (1 - p) * 0.85;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - size / 2,
        top: cy - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        border: `${Math.max(2, 16 * (1 - p))}px solid ${color}`,
        boxShadow: `0 0 60px ${color}`,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

/** Full-screen flash burst for dramatic mood flips & scene impacts */
export const FlashBurst: React.FC<{
  frame: number;
  at: number;
  color?: string;
  peak?: number;
  dur?: number;
}> = ({ frame, at, color = "#FFFFFF", peak = 0.62, dur = 11 }) => {
  const dt = frame - at;
  if (dt < 0 || dt > dur) return null;
  const opacity = interpolate(dt, [0, 2, dur], [0, peak, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: color,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

/** Deep obsidian studio backdrop with subtle moving radial glow + precision micro-grid */
export const ObsidianBackdrop: React.FC<{
  frame: number;
  accent?: string;
  accent2?: string;
  intensity?: number;
}> = ({
  frame,
  accent = "#38BDF8",
  accent2 = "#1E3A8A",
  intensity = 0.28,
}) => {
  const driftX = Math.sin(frame * 0.025) * 90;
  const driftY = Math.cos(frame * 0.02) * 70;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#05070E",
        overflow: "hidden",
      }}
    >
      {/* Primary studio spotlight */}
      <div
        style={{
          position: "absolute",
          left: CX - 560 + driftX,
          top: CY - 580 + driftY,
          width: 1120,
          height: 1120,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent} 0%, transparent 68%)`,
          opacity: intensity,
          filter: "blur(30px)",
        }}
      />
      {/* Secondary counter rim glow */}
      <div
        style={{
          position: "absolute",
          left: CX - 420 - driftX * 0.7,
          top: CY + 120 - driftY * 0.6,
          width: 860,
          height: 860,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent2} 0%, transparent 70%)`,
          opacity: intensity * 0.8,
          filter: "blur(40px)",
        }}
      />
      {/* Crisp subtle studio grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 48%, black 35%, transparent 92%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 48%, black 35%, transparent 92%)",
        }}
      />
    </div>
  );
};

/** 36-Bar symmetric audio-reactive spectrum visualizer driven by real VIBE_BARS */
export const LiveSpectrum: React.FC<{
  bars: number[];
  color: string;
  glowColor?: string;
  width?: number;
  height?: number;
  barCount?: number;
}> = ({
  bars,
  color,
  glowColor,
  width = 860,
  height = 180,
  barCount = 36,
}) => {
  const half = Math.floor(barCount / 2);
  const items: number[] = [];
  for (let i = 0; i < barCount; i++) {
    const distFromCenter = Math.abs(i - half + 0.5) / half;
    const srcIdx = Math.min(
      bars.length - 1,
      Math.floor(distFromCenter * bars.length)
    );
    const val = bars[srcIdx] ?? 0.08;
    // Slight center prominence curve
    const env = 1.0 - distFromCenter * 0.35;
    items.push(Math.max(0.05, Math.min(1, val * env)));
  }
  const gap = 8;
  const barW = Math.floor((width - gap * (barCount - 1)) / barCount);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap,
        width,
        height,
      }}
    >
      {items.map((v, idx) => (
        <div
          key={idx}
          style={{
            width: barW,
            height: Math.max(12, Math.round(v * height)),
            borderRadius: barW,
            background: color,
            boxShadow: glowColor ? `0 0 18px ${glowColor}` : undefined,
          }}
        />
      ))}
    </div>
  );
};

/** High-contrast crisp macOS pointer cursor + optional click ripple */
export const StudioCursor: React.FC<{
  x: number;
  y: number;
  frame: number;
  clickAt?: number;
  accent?: string;
  scale?: number;
}> = ({ x, y, frame, clickAt = -999, accent = "#38BDF8", scale = 1 }) => {
  const dt = frame - clickAt;
  const clicking = dt >= 0 && dt <= 7;
  const pressScale = clicking
    ? interpolate(dt, [0, 3, 7], [1, 0.78, 1])
    : 1;
  const rippleProgress =
    dt >= 0 && dt <= 16
      ? interpolate(dt, [0, 16], [0, 1], { easing: Easing.out(Easing.cubic) })
      : -1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {rippleProgress >= 0 && (
        <div
          style={{
            position: "absolute",
            left: -(24 + rippleProgress * 64) / 2,
            top: -(24 + rippleProgress * 64) / 2,
            width: 24 + rippleProgress * 64,
            height: 24 + rippleProgress * 64,
            borderRadius: "50%",
            border: `4px solid ${accent}`,
            boxShadow: `0 0 24px ${accent}`,
            opacity: (1 - rippleProgress) * 0.95,
          }}
        />
      )}
      <svg
        width={38 * scale}
        height={44 * scale}
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${pressScale})`,
          transformOrigin: "2px 2px",
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.65))",
        }}
      >
        <path
          d="M2 2 L2 26 L8.5 20.2 L13.2 29.5 L17 27.6 L12.4 18.4 L21 18.4 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export interface CamKey {
  f: number;
  x: number; // pixel x on the 1024-wide screenshot to center on screen
  y: number; // pixel y on the screenshot to center on screen
  z: number; // zoom multiplier (1.0 .. 2.8)
  dur?: number; // fast whip duration in frames (default 12f = 0.40s)
}

/** Fast kinetic whip-zoom camera evaluator with continuous live subtle push-in */
export function evalWhipCam(
  frame: number,
  keys: CamKey[]
): { x: number; y: number; z: number } {
  if (keys.length === 0) return { x: 512, y: 250, z: 1.2 };
  if (frame <= keys[0].f) {
    return { x: keys[0].x, y: keys[0].y, z: keys[0].z };
  }
  let cur = keys[0];
  let idx = 0;
  for (let i = 1; i < keys.length; i++) {
    if (frame >= keys[i].f) {
      cur = keys[i];
      idx = i;
    } else {
      break;
    }
  }
  const prev = idx > 0 ? keys[idx - 1] : cur;
  const dur = cur.dur ?? 12;
  const dt = frame - cur.f;

  if (idx === 0 || dt >= dur) {
    // Gentle live push-in drift during hold so frame is never dead/frozen
    const holdFrames = Math.max(0, dt - (idx === 0 ? 0 : dur));
    const livePush = Math.min(0.08, holdFrames * 0.00055);
    return { x: cur.x, y: cur.y, z: cur.z + livePush };
  }

  const t = Easing.bezier(0.16, 1, 0.3, 1)(dt / dur);
  return {
    x: prev.x + (cur.x - prev.x) * t,
    y: prev.y + (cur.y - prev.y) * t,
    z: prev.z + (cur.z - prev.z) * t,
  };
}

/**
 * RealSiteStage: Mounts a real 1024xH website screenshot inside a sleek obsidian studio browser
 * frame and whip-zooms the 1350x1800 fisheye camera directly onto exact pixel coordinates (x, y).
 * Children are positioned in exact 1024xH screenshot pixel coordinates!
 */
export const RealSiteStage: React.FC<{
  src: string;
  imgW?: number;
  imgH: number;
  cam: { x: number; y: number; z: number };
  frame: number;
  accent?: string;
  shake?: { x: number; y: number };
  tiltX?: number;
  tiltY?: number;
  urlLabel?: string;
  children?: React.ReactNode;
}> = ({
  src,
  imgW = 1024,
  imgH,
  cam,
  frame,
  accent = "#38BDF8",
  shake = { x: 0, y: 0 },
  tiltX = 0,
  tiltY = 0,
  urlLabel,
  children,
}) => {
  // Base scale: map 1024px screenshot cleanly to ~960px base viewport width at zoom=1.0
  // At zoom=2.45x, a 400px-wide button/section fills the crisp central 14mm sweet spot!
  const topBarH = 38;
  const totalH = imgH + topBarH;
  const tx = CX - cam.x * cam.z + shake.x;
  const ty = CY - (cam.y + topBarH) * cam.z + shake.y;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <ObsidianBackdrop frame={frame} accent={accent} intensity={0.24} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: imgW,
          height: totalH,
          transformOrigin: "0 0",
          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${cam.z}) perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: `0 28px 90px rgba(0,0,0,0.82), 0 0 0 2px rgba(255,255,255,0.14), 0 0 60px ${accent}44`,
          backgroundColor: "#0F172A",
        }}
      >
        {/* Sleek dark macOS browser bar */}
        <div
          style={{
            height: topBarH,
            background: "linear-gradient(180deg, #161C2C 0%, #0F1420 100%)",
            borderBottom: "1px solid rgba(255,255,255,0.09)",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            gap: 8,
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 5, background: "#EF4444" }} />
          <div style={{ width: 10, height: 10, borderRadius: 5, background: "#F59E0B" }} />
          <div style={{ width: 10, height: 10, borderRadius: 5, background: "#10B981" }} />
          {urlLabel && (
            <div
              style={{
                marginLeft: 12,
                padding: "3px 14px",
                borderRadius: 6,
                background: "rgba(255,255,255,0.06)",
                color: "rgba(226,232,240,0.78)",
                fontSize: 12,
                fontFamily: FONT_MONO,
                letterSpacing: 0.3,
              }}
            >
              {urlLabel}
            </div>
          )}
        </div>

        {/* Real 1:1 Screenshot Container (coordinates match 1024 x imgH exactly!) */}
        <div style={{ position: "relative", width: imgW, height: imgH }}>
          <Img
            src={staticFile(src)}
            style={{
              width: imgW,
              height: imgH,
              display: "block",
            }}
          />
          {children}
        </div>
      </div>
    </div>
  );
};

/** Glowing animated highlight frame anchored on exact screenshot pixel box */
export const FocusBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  frame: number;
  at: number;
  radius?: number;
  label?: string;
}> = ({ x, y, w, h, color, frame, at, radius = 10, label }) => {
  const p = popSpring(frame, at, 30, 340, 16);
  if (p <= 0.01) return null;
  const pulse = 0.78 + 0.22 * Math.sin((frame - at) * 0.22);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: radius,
        border: `3px solid ${color}`,
        boxShadow: `0 0 ${18 * pulse}px ${color}, inset 0 0 14px ${color}40`,
        transform: `scale(${interpolate(p, [0, 1], [1.18, 1])})`,
        opacity: Math.min(1, p * 1.4),
        pointerEvents: "none",
      }}
    >
      {label && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -32,
            padding: "4px 12px",
            borderRadius: 8,
            backgroundColor: "#0B1020",
            border: `1.5px solid ${color}`,
            color: "#F8FAFC",
            fontSize: 13,
            fontWeight: 800,
            fontFamily: FONT_SANS,
            whiteSpace: "nowrap",
            boxShadow: `0 6px 20px rgba(0,0,0,0.55)`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
