import React from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { FONT_MONO } from "../ep04_vibe_remake/VibeMotion";

export const VIEW_W = 1350;
export const VIEW_H = 1800;
export const VIEW_CX = 675;
export const VIEW_CY = 870; // Balanced between top-center brand badge & bottom HUD subtitles

export interface WorldCamKey {
  f: number;
  x: number;    // World X coordinate targeted to screen center
  y: number;    // World Y coordinate targeted to screen center
  z: number;    // Camera zoom scale (1.0 = full 1350x1800 station; 2.6 = tight macro zoom on real UI)
  dur?: number; // Whip flight duration in frames (default 13f = 0.43s)
  dip?: number; // Subtle mid-flight FPV pull-back dip for dramatic spatial whip (0..0.22)
}

export interface WorldCamState {
  x: number;
  y: number;
  z: number;
  bankDeg: number; // Subtle FPV lateral roll tilt during rapid horizontal flights
  speed: number;   // Normalized flight velocity (0..1) for subtle spatial energy cues
}

/**
 * Evaluates ONE continuous spatial camera path across the entire 8878-frame video.
 * Zero hard cuts: every transition smoothly whips the physical camera between coordinates
 * with cubic-bezier explosive launch, crisp settle, FPV banking tilt, and subtle live drift!
 */
export function evalWorldCamera(
  frame: number,
  keys: WorldCamKey[]
): WorldCamState {
  if (keys.length === 0) {
    return { x: 0, y: 0, z: 1, bankDeg: 0, speed: 0 };
  }
  if (frame <= keys[0].f) {
    return { x: keys[0].x, y: keys[0].y, z: keys[0].z, bankDeg: 0, speed: 0 };
  }

  let idx = 0;
  for (let i = 1; i < keys.length; i++) {
    if (frame >= keys[i].f) {
      idx = i;
    } else {
      break;
    }
  }

  const cur = keys[idx];
  const prev = idx > 0 ? keys[idx - 1] : cur;
  const dur = cur.dur ?? 13;
  const dt = frame - cur.f;

  // Hold phase after arriving at station: gentle continuous live breathing push-in (never frozen!)
  if (idx === 0 || dt >= dur) {
    const hold = Math.max(0, dt - (idx === 0 ? 0 : dur));
    const livePush = Math.min(0.06, hold * 0.00045);
    const microFloatX = Math.sin(frame * 0.032) * 3.5;
    const microFloatY = Math.cos(frame * 0.026) * 2.5;
    return {
      x: cur.x + microFloatX,
      y: cur.y + microFloatY,
      z: cur.z + livePush,
      bankDeg: 0,
      speed: 0,
    };
  }

  // Active continuous whip-flight between prev -> cur!
  const u = Math.max(0, Math.min(1, dt / dur));
  const ease = Easing.bezier(0.16, 1, 0.3, 1)(u);
  const dx = cur.x - prev.x;
  const dy = cur.y - prev.y;
  const dist = Math.hypot(dx, dy);

  // Bell curve peaking mid-flight (0 -> 1 -> 0) for FPV zoom dip & roll bank
  const bell = Math.sin(Math.PI * u);
  const autoDip = dist > 900 ? (cur.dip ?? 0.16) : (cur.dip ?? 0.04);
  const baseZ = prev.z + (cur.z - prev.z) * ease;
  const z = Math.max(0.55, baseZ * (1 - autoDip * bell));

  // Subtle FPV roll bank proportional to horizontal flight direction (clamped ±2.8 deg)
  const bankSign = Math.abs(dx) > 120 ? Math.sign(dx) : 0;
  const bankDeg = -bankSign * Math.min(2.8, (Math.abs(dx) / 700) * 2.4) * bell;

  return {
    x: prev.x + dx * ease,
    y: prev.y + dy * ease,
    z,
    bankDeg,
    speed: dist > 300 ? bell : bell * 0.4,
  };
}

/**
 * Spatial Station Wrapper: Places a 1350x1800 full-impact stage at world center (wx, wy).
 * Automatically culls when far outside camera view for blazing render speed, while remaining
 * SIMULTANEOUSLY mounted with neighboring stations during every whip-flight transition!
 */
export const WorldStation: React.FC<{
  wx: number;
  wy: number;
  cam: WorldCamState;
  width?: number;
  height?: number;
  cullRadius?: number;
  children: React.ReactNode;
}> = ({
  wx,
  wy,
  cam,
  width = 1350,
  height = 1800,
  cullRadius = 2600,
  children,
}) => {
  if (Math.abs(cam.x - wx) > cullRadius || Math.abs(cam.y - wy) > cullRadius) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: wx - width / 2,
        top: wy - height / 2,
        width,
        height,
        overflow: "hidden",
        borderRadius: 28,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Spatial Real-Website Board: Places a real 1024xH screenshot directly inside the unified 3D
 * one-take world centered at (wx, wy)!
 * Any screenshot pixel (px, py) maps linearly to world coordinate:
 *   worldX = wx - imgW / 2 + px
 *   worldY = wy - imgH / 2 + py
 * (The top browser chrome sits cleanly ABOVE y=0 so screenshot pixel math stays 100% exact!)
 */
export const WorldSiteBoard: React.FC<{
  wx: number;
  wy: number;
  cam: WorldCamState;
  src: string;
  imgW?: number;
  imgH: number;
  accent?: string;
  urlLabel?: string;
  cullRadius?: number;
  children?: React.ReactNode;
}> = ({
  wx,
  wy,
  cam,
  src,
  imgW = 1024,
  imgH,
  accent = "#38BDF8",
  urlLabel,
  cullRadius = 2600,
  children,
}) => {
  if (Math.abs(cam.x - wx) > cullRadius || Math.abs(cam.y - wy) > cullRadius) {
    return null;
  }
  const barH = 36;
  return (
    <div
      style={{
        position: "absolute",
        left: wx - imgW / 2,
        top: wy - imgH / 2 - barH,
        width: imgW,
        height: imgH + barH,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: `0 28px 90px rgba(0,0,0,0.85), 0 0 0 2px rgba(255,255,255,0.16), 0 0 70px ${accent}44`,
        backgroundColor: "#0F172A",
      }}
    >
      {/* Sleek obsidian macOS browser header above screenshot y=0 */}
      <div
        style={{
          height: barH,
          background: "linear-gradient(180deg, #161C2C 0%, #0F1420 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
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
              background: "rgba(255,255,255,0.07)",
              color: "rgba(226,232,240,0.82)",
              fontSize: 12,
              fontFamily: FONT_MONO,
            }}
          >
            {urlLabel}
          </div>
        )}
      </div>
      {/* Real 1:1 Screenshot Container (0,0 = exact top-left pixel of screenshot!) */}
      <div style={{ position: "relative", width: imgW, height: imgH }}>
        <Img
          src={staticFile(src)}
          style={{ width: imgW, height: imgH, display: "block" }}
        />
        {children}
      </div>
    </div>
  );
};

/** Helper: converts a real screenshot pixel (px, py) on a WorldSiteBoard centered at (wx, wy) into exact World (x, y) */
export function sitePt(
  wx: number,
  wy: number,
  imgH: number,
  px: number,
  py: number,
  imgW = 1024
): { x: number; y: number } {
  return {
    x: wx - imgW / 2 + px,
    y: wy - imgH / 2 + py,
  };
}

/** Faint luminous spatial guide rails connecting stations across the infinite dark studio floor */
export const SpatialFlightTracks: React.FC<{
  points: [number, number][];
}> = ({ points }) => {
  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0] + 4000} ${p[1] + 4000}`)
    .join(" ");
  return (
    <svg
      width={16000}
      height={20000}
      viewBox="0 0 16000 20000"
      style={{
        position: "absolute",
        left: -4000,
        top: -4000,
        pointerEvents: "none",
        opacity: 0.24,
      }}
    >
      <defs>
        <linearGradient id="trackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>
      <path
        d={pathD}
        fill="none"
        stroke="url(#trackGrad)"
        strokeWidth="4"
        strokeDasharray="16 20"
      />
    </svg>
  );
};
