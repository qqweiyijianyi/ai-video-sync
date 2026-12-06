import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EP03_FULL_CAPTIONS } from "../data/ep03FullCaptions";

// =====================================================================
// EP03 照片高清修复 · 全新重剪版（冰白编辑风，一个画面只讲一件事）
// =====================================================================

const FONT = '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif';
const NUM = '"Segoe UI", "Microsoft YaHei UI", sans-serif';
const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, monospace';

const C = {
  bg: "#EAEFF5",
  bgTop: "#F2F5FA",
  ink: "#0F172A",
  sub: "#475569",
  muted: "#94A3B8",
  line: "rgba(15, 23, 42, 0.10)",
  blue: "#2563EB",
  blueSoft: "#EFF4FF",
  green: "#16A34A",
  greenSoft: "#ECFDF3",
  red: "#DC2626",
  amber: "#F59E0B",
  card: "#FFFFFF",
  // Tactile 3D multi-layered physical shadow + top specular catch + subtle base thickness
  shadow:
    "0 2px 4px rgba(15,23,42,0.06), 0 14px 32px -6px rgba(15,23,42,0.14), 0 34px 72px -18px rgba(15,23,42,0.18), inset 0 2px 0 rgba(255,255,255,1), inset 0 -4px 0 rgba(15,23,42,0.05)",
  shadowActive:
    "0 4px 10px rgba(37,99,235,0.10), 0 22px 48px -8px rgba(37,99,235,0.22), 0 42px 84px -18px rgba(15,23,42,0.22), inset 0 2px 0 rgba(255,255,255,1), inset 0 -4px 0 rgba(37,99,235,0.10)",
};

const F = (s: number) => Math.round(s * 30);
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...CL, easing: EASE });

// ---- Layout constants (1920 x 1080) ----
const STAGE = { left: 270, top: 82, right: 40, bottom: 96 };
const STAGE_W = 1920 - STAGE.left - STAGE.right; // 1610
const STAGE_H = 1080 - STAGE.top - STAGE.bottom; // 902
const STAGE_CX = STAGE.left + STAGE_W / 2; // 1075
const STAGE_CY = STAGE.top + STAGE_H / 2; // 533
const CARD_W = 1472;
const CARD_H = 828; // exact 16:9, recordings never cropped
const CARD_RECT = {
  top: STAGE_CY - CARD_H / 2,
  left: STAGE_CX - CARD_W / 2,
  right: 1920 - (STAGE_CX + CARD_W / 2),
  bottom: 1080 - (STAGE_CY + CARD_H / 2),
};

const CHAPTERS = ["痛点对比", "核心底模", "部署提醒", "节点实操", "怼脸验图", "云端一键"];
const chapterAt = (s: number) => (s < 15.1 ? 0 : s < 53.4 ? 1 : s < 69.6 ? 2 : s < 92.6 ? 3 : s < 113.2 ? 4 : 5);

// =====================================================================
// Primitives
// =====================================================================
const Chip: React.FC<{ children: React.ReactNode; tone?: "blue" | "green" | "red" | "light" | "dark"; size?: number; style?: React.CSSProperties }> = ({
  children,
  tone = "light",
  size = 18,
  style,
}) => {
  const map = {
    blue: { bg: C.blue, fg: "#FFFFFF" },
    green: { bg: C.green, fg: "#FFFFFF" },
    red: { bg: C.red, fg: "#FFFFFF" },
    light: { bg: "rgba(255,255,255,0.94)", fg: C.ink },
    dark: { bg: "rgba(15,23,42,0.78)", fg: "#FFFFFF" },
  }[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: `${Math.round(size * 0.36)}px ${Math.round(size * 0.78)}px`,
        borderRadius: 9,
        backgroundColor: map.bg,
        color: map.fg,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 800,
        whiteSpace: "nowrap",
        boxShadow: "0 6px 18px rgba(15,23,42,0.16)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Pop-in helper for any element (spring scale + rise)
const usePop = (startFrame: number, endFrame?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 170, mass: 0.7 } });
  const out = endFrame === undefined ? 1 : interpolate(frame, [endFrame - 6, endFrame], [1, 0], CL);
  const visible = frame >= startFrame && (endFrame === undefined || frame < endFrame);
  return { s, op: visible ? Math.min(1, s * 1.2) * out : 0, y: interpolate(s, [0, 1], [18, 0]), visible };
};

// Video that never runs past its source: last frame is held as a still underneath
const Clip: React.FC<{ name: string; dur: number; style?: React.CSSProperties }> = ({ name, dur, style }) => {
  const st: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style };
  return (
    <>
      <Img src={staticFile(`ep03_full/last/${name}.jpg`)} style={st} />
      <Sequence from={0} durationInFrames={Math.floor(dur * 30) - 2} layout="none">
        <Video src={staticFile(`ep03_full/${name}.mp4`)} muted style={st} />
      </Sequence>
    </>
  );
};

// 16:9 floating screen for real recordings (gentle float; inner video is never scaled)
const ScreenCard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const amp = interpolate(frame, [14, 34], [0, 1], CL);
  const y = Math.sin(frame / 30) * 3 * amp;
  return (
    <div
      style={{
        width: CARD_W,
        height: CARD_H,
        borderRadius: 18,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#0B1220",
        border: `1px solid ${C.line}`,
        boxShadow: C.shadow,
        transform: `translateY(${y}px)`,
      }}
    >
      {children}
    </div>
  );
};

// Focus annotation on a 16:9 card (coordinates in % of card; times in card-local seconds)
const Focus: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  from: number;
  to: number;
  mode?: "sweep" | "ring" | "click";
  label?: string;
  labelPos?: "top" | "bottom" | "left" | "right" | "center";
  tone?: "blue" | "green";
  dim?: number;
}> = ({ x, y, w, h, from, to, mode = "ring", label, labelPos = "top", tone = "blue", dim = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = F(from);
  const b = F(to);
  if (frame < a || frame >= b) return null;
  const lf = frame - a;
  const sIn = spring({ frame: lf, fps, config: { damping: 16, stiffness: 190 } });
  const out = interpolate(frame, [b - 7, b], [1, 0], CL);
  const alpha = Math.min(1, sIn * 1.15) * out;
  const col = tone === "green" ? C.green : C.blue;
  const glow = tone === "green" ? "rgba(74,222,128,0.26)" : "rgba(96,165,250,0.26)";
  const sweepP = ramp(lf, 0, 14);
  const pulse = 0.5 + 0.5 * Math.sin(lf / 8);
  const ripT = (lf % 30) / 30;

  const labelBox: React.CSSProperties =
    labelPos === "top"
      ? { left: 0, bottom: "calc(100% + 10px)" }
      : labelPos === "bottom"
      ? { left: 0, top: "calc(100% + 10px)" }
      : labelPos === "right"
      ? { left: "calc(100% + 12px)", top: "50%", transform: "translateY(-50%)" }
      : labelPos === "left"
      ? { right: "calc(100% + 12px)", top: "50%", transform: "translateY(-50%)" }
      : { left: "50%", top: "50%", transform: "translate(-50%, -50%)" };

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        height: `${h}%`,
        opacity: alpha,
        zIndex: 20,
        pointerEvents: "none",
      }}
    >
      {/* soft spotlight: everything outside the target dims slightly */}
      {dim > 0 && <div style={{ position: "absolute", inset: -3, borderRadius: 9, boxShadow: `0 0 0 4000px rgba(11,18,32,${dim})` }} />}

      {mode === "sweep" ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${sweepP * 100}%`,
            borderRadius: 7,
            backgroundColor: glow,
            boxShadow: `inset 0 -2.5px 0 ${tone === "green" ? "#4ADE80" : "#60A5FA"}`,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 9,
            border: `2px solid ${col}`,
            backgroundColor: tone === "green" ? "rgba(22,163,74,0.10)" : "rgba(37,99,235,0.08)",
            boxShadow: `0 0 ${10 + 10 * pulse}px ${col}55`,
          }}
        />
      )}

      {mode === "click" && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 14 + ripT * 46,
            height: 14 + ripT * 46,
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
            border: "2.5px solid rgba(255,255,255,0.95)",
            boxShadow: `0 0 14px ${col}`,
            opacity: interpolate(ripT, [0, 0.15, 1], [0, 0.85, 0]),
          }}
        />
      )}

      {label && (
        <div style={{ position: "absolute", ...labelBox }}>
          <Chip tone={tone} size={labelPos === "center" ? 30 : 19}>
            {label}
          </Chip>
        </div>
      )}
    </div>
  );
};

// =====================================================================
// Shot wrappers (each cut has its own transition, none repeated)
// =====================================================================
type Enter = "none" | "rise" | "scaleBlur" | "fromRight" | "flip" | "fade";
type Exit = "none" | "scatterUp" | "toLeft" | "fadeDown" | "slideUp" | "hold";

const StageShot: React.FC<{ from: number; to: number; enter?: Enter; exit?: Exit; tail?: number; children: React.ReactNode }> = ({
  from,
  to,
  enter = "fade",
  exit = "none",
  tail = 10,
  children,
}) => {
  const main = F(to) - F(from);
  const dur = main + (exit === "none" ? 0 : tail);
  return (
    <Sequence from={F(from)} durationInFrames={dur} layout="none">
      <StageShotInner main={main} tail={tail} enter={enter} exit={exit}>
        {children}
      </StageShotInner>
    </Sequence>
  );
};

const StageShotInner: React.FC<{ main: number; tail: number; enter: Enter; exit: Exit; children: React.ReactNode }> = ({ main, tail, enter, exit, children }) => {
  const frame = useCurrentFrame();
  const e = ramp(frame, 5, 22);
  const x = exit === "hold" || exit === "none" ? 0 : ramp(frame, main, main + tail);

  let opacity = 1;
  let transform = "";
  let filter = "";
  if (enter === "rise") {
    opacity *= e;
    transform += ` perspective(1800px) translateY(${(1 - e) * 60}px) rotateX(${(1 - e) * 8}deg)`;
  } else if (enter === "scaleBlur") {
    opacity *= e;
    transform += ` scale(${0.94 + 0.06 * e})`;
    filter = `blur(${(1 - e) * 10}px)`;
  } else if (enter === "fromRight") {
    opacity *= e;
    transform += ` translateX(${(1 - e) * 120}px)`;
  } else if (enter === "flip") {
    opacity *= e;
    transform += ` perspective(1800px) rotateY(${(1 - e) * -18}deg) translateX(${(1 - e) * 40}px)`;
  } else if (enter === "fade") {
    opacity *= e;
  }
  if (exit === "scatterUp") {
    opacity *= 1 - x;
    transform += ` translateY(${-x * 50}px)`;
  } else if (exit === "toLeft") {
    opacity *= 1 - x;
    transform += ` translateX(${-x * 140}px)`;
  } else if (exit === "fadeDown") {
    opacity *= 1 - x;
    transform += ` translateY(${x * 40}px) scale(${1 - 0.03 * x})`;
  } else if (exit === "slideUp") {
    opacity *= 1 - x;
    transform += ` translateY(${-x * 90}px)`;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: STAGE.left,
        top: STAGE.top,
        width: STAGE_W,
        height: STAGE_H,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        transform: transform || undefined,
        filter: filter || undefined,
      }}
    >
      {children}
    </div>
  );
};

type FEnter = "none" | "fadeBlack" | "iris" | "blur" | "expand";
type FExit = "none" | "shrink" | "diagonal" | "pushLeft" | "dissolve";

const FullShot: React.FC<{ from: number; to: number; enter?: FEnter; exit?: FExit; tail?: number; children: React.ReactNode }> = ({
  from,
  to,
  enter = "none",
  exit = "none",
  tail = 14,
  children,
}) => {
  const main = F(to) - F(from);
  const dur = main + (exit === "none" ? 0 : tail);
  return (
    <Sequence from={F(from)} durationInFrames={dur} layout="none">
      <FullShotInner main={main} tail={tail} enter={enter} exit={exit}>
        {children}
      </FullShotInner>
    </Sequence>
  );
};

const FullShotInner: React.FC<{ main: number; tail: number; enter: FEnter; exit: FExit; children: React.ReactNode }> = ({ main, tail, enter, exit, children }) => {
  const frame = useCurrentFrame();
  const e = ramp(frame, 0, enter === "expand" ? 20 : 16);
  const x = exit === "none" ? 0 : ramp(frame, main, main + tail);

  let opacity = 1;
  let clipPath: string | undefined;
  let transform: string | undefined;
  let filter: string | undefined;
  let radius = 0;

  if (enter === "fadeBlack") opacity *= ramp(frame, 0, 8);
  if (enter === "iris") clipPath = `circle(${e * 78}% at 50% 50%)`;
  if (enter === "blur") {
    opacity *= e;
    filter = `blur(${(1 - e) * 18}px)`;
  }
  if (enter === "expand") {
    const k = 1 - e;
    clipPath = `inset(${CARD_RECT.top * k}px ${CARD_RECT.right * k}px ${CARD_RECT.bottom * k}px ${CARD_RECT.left * k}px round ${18 * k}px)`;
  }

  if (exit === "shrink") {
    const sc = 1 - (1 - CARD_W / 1920) * x;
    transform = `translate(${(STAGE_CX - 960) * x}px, ${(STAGE_CY - 540) * x}px) scale(${sc})`;
    radius = 18 * x;
    opacity *= interpolate(x, [0, 0.55, 1], [1, 1, 0]);
  }
  if (exit === "diagonal") {
    const p = x * 140;
    clipPath = `polygon(${p}% 0%, 100% 0%, 100% 100%, ${p - 30}% 100%)`;
  }
  if (exit === "pushLeft") transform = `translateX(${-x * 100}%)`;
  if (exit === "dissolve") {
    opacity *= 1 - x;
    filter = `blur(${x * 10}px)`;
  }

  return (
    <AbsoluteFill style={{ opacity, clipPath, transform, filter, borderRadius: radius, overflow: "hidden", zIndex: 40 }}>
      {children}
    </AbsoluteFill>
  );
};

// =====================================================================
// Persistent chrome (图 5 进化：顶部居中高清晰动态品牌微岛 + 左侧章节轨 + 字幕)
// =====================================================================
const BrandIsland: React.FC<{ chapter: number; progress: number; dark?: boolean }> = ({ chapter, progress, dark = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hoverY = Math.sin(frame / 28) * 1.8;
  const dotPulse = (frame % 48) / 48;
  const sheenX = interpolate(frame % 120, [0, 36, 120], [-30, 130, 130]);

  // Smooth spring accent whenever chapter changes
  const chapterStarts = [0, F(15.1), F(53.4), F(69.6), F(92.6), F(113.2)];
  const chF = Math.max(0, frame - chapterStarts[chapter]);
  const chSpr = spring({ frame: chF, fps, config: { damping: 14, stiffness: 200 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 14,
        display: "flex",
        justifyContent: "center",
        zIndex: 85,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: 16,
          padding: "10px 26px",
          borderRadius: 999,
          backgroundColor: dark ? "rgba(15, 23, 42, 0.78)" : "rgba(255, 255, 255, 0.96)",
          backdropFilter: "blur(16px)",
          border: dark ? "1.5px solid rgba(255,255,255,0.20)" : "1.5px solid rgba(37, 99, 235, 0.22)",
          boxShadow: dark
            ? "0 10px 30px rgba(0,0,0,0.36)"
            : "0 2px 6px rgba(15,23,42,0.05), 0 12px 30px -6px rgba(37,99,235,0.16), inset 0 1.5px 0 #FFFFFF",
          overflow: "hidden",
          transform: `translateY(${hoverY}px)`,
        }}
      >
        {/* Soft glass light sheen gliding across the capsule */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sheenX}%`,
            width: "20%",
            transform: "skewX(-24deg)",
            background: dark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)"
              : "linear-gradient(90deg, transparent, rgba(37,99,235,0.12), rgba(255,255,255,0.85), transparent)",
            pointerEvents: "none",
          }}
        />

        {/* Living breathing sonar dot */}
        <div style={{ position: "relative", width: 12, height: 12, flexShrink: 0 }}>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 12 + dotPulse * 18,
              height: 12 + dotPulse * 18,
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              border: `2px solid ${dark ? "#60A5FA" : C.blue}`,
              opacity: interpolate(dotPulse, [0, 0.2, 1], [0, 0.75, 0]),
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              backgroundColor: dark ? "#60A5FA" : C.blue,
              boxShadow: `0 0 10px ${dark ? "#60A5FA" : C.blue}`,
            }}
          />
        </div>

        {/* Crisp, high-contrast brand name */}
        <span
          style={{
            fontFamily: FONT,
            fontSize: 21,
            fontWeight: 900,
            color: dark ? "#FFFFFF" : C.ink,
            letterSpacing: 0.6,
            whiteSpace: "nowrap",
          }}
        >
          熊猫怪兽AI日记
        </span>

        <div style={{ width: 1.5, height: 18, backgroundColor: dark ? "rgba(255,255,255,0.25)" : "rgba(15,23,42,0.16)" }} />

        {/* Episode topic */}
        <span
          style={{
            fontFamily: FONT,
            fontSize: 19,
            fontWeight: 800,
            color: dark ? "#93C5FD" : C.blue,
            letterSpacing: 0.4,
            whiteSpace: "nowrap",
          }}
        >
          照片高清修复
        </span>

        {/* Live animated chapter pill */}
        <div
          style={{
            padding: "4px 12px",
            borderRadius: 999,
            backgroundColor: dark ? "rgba(59,130,246,0.28)" : C.blueSoft,
            border: dark ? "1px solid rgba(147,197,253,0.35)" : "1px solid rgba(37,99,235,0.18)",
            fontFamily: FONT,
            fontSize: 15,
            fontWeight: 800,
            color: dark ? "#E0F2FE" : C.blue,
            whiteSpace: "nowrap",
            transform: `translateY(${interpolate(chSpr, [0, 1], [8, 0])}px) scale(${interpolate(chSpr, [0, 1], [0.9, 1])})`,
            opacity: Math.min(1, chSpr * 1.25),
          }}
        >
          {String(chapter + 1).padStart(2, "0")} · {CHAPTERS[chapter]}
        </div>

        {/* Subtle real-time progress line along capsule bottom */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            height: 2.5,
            width: `${progress}%`,
            background: "linear-gradient(90deg, #3B82F6, #2563EB)",
          }}
        />
      </div>
    </div>
  );
};

const ChapterRail: React.FC<{ chapter: number }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 16);
  return (
    <div style={{ position: "absolute", left: 48, top: 152, display: "flex", flexDirection: "column" }}>
      {CHAPTERS.map((name, i) => {
        const done = i < chapter;
        const cur = i === chapter;
        return (
          <React.Fragment key={name}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: NUM,
                  fontSize: 20,
                  fontWeight: 900,
                  backgroundColor: cur ? C.blue : done ? "#DCE8FE" : "#E5EAF2",
                  color: cur ? "#FFFFFF" : done ? C.blue : "#94A3B8",
                  boxShadow: cur
                    ? `0 0 0 ${4 + pulse * 5}px rgba(37,99,235,${0.20 - pulse * 0.09}), 0 6px 16px rgba(37,99,235,0.32)`
                    : "none",
                }}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 29,
                  fontWeight: cur ? 900 : done ? 700 : 600,
                  color: cur ? C.ink : done ? "#334155" : "#94A3B8",
                  letterSpacing: 0.4,
                  whiteSpace: "nowrap",
                }}
              >
                {name}
              </span>
            </div>
            {i < CHAPTERS.length - 1 && (
              <div
                style={{
                  width: 2.5,
                  height: 46,
                  marginLeft: 21,
                  marginTop: 8,
                  marginBottom: 8,
                  borderRadius: 2,
                  backgroundColor: done ? "rgba(37,99,235,0.32)" : "rgba(15,23,42,0.10)",
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Captions: React.FC<{ sec: number }> = ({ sec }) => {
  const cue = EP03_FULL_CAPTIONS.find((c) => sec >= c.start && sec < c.end);
  if (!cue) return null;
  let body: React.ReactNode = cue.text;
  if (cue.highlight && cue.text.includes(cue.highlight)) {
    const [a, ...rest] = cue.text.split(cue.highlight);
    body = (
      <>
        {a}
        <span style={{ color: "#93C5FD" }}>{cue.highlight}</span>
        {rest.join(cue.highlight)}
      </>
    );
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center", zIndex: 80 }}>
      <div
        style={{
          padding: "7px 22px",
          borderRadius: 11,
          backgroundColor: "rgba(15,23,42,0.80)",
          color: "#F8FAFC",
          fontFamily: FONT,
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 0.6,
          whiteSpace: "nowrap",
          boxShadow: "0 8px 22px rgba(15,23,42,0.22)",
        }}
      >
        {body}
      </div>
    </div>
  );
};

// =====================================================================
// SCENES
// =====================================================================

// 0.00 - 2.35 : hook — blur → 4K wipe from the real recording
const SceneHook: React.FC = () => {
  const t = usePop(4);
  const t2 = usePop(12);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip name="hook_open_wipe" dur={2.4} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 38%)" }} />
      <div style={{ position: "absolute", left: 80, top: 70 }}>
        <div style={{ opacity: t.op, transform: `translateY(${t.y}px)`, fontFamily: FONT, fontSize: 22, fontWeight: 800, color: "rgba(255,255,255,0.85)", letterSpacing: 2 }}>
          MiniMax H3 Image · 照片修复
        </div>
        <div
          style={{
            opacity: t2.op,
            transform: `translateY(${t2.y}px)`,
            marginTop: 10,
            fontFamily: FONT,
            fontSize: 78,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: "0 8px 30px rgba(0,0,0,0.5)",
          }}
        >
          糊图，一键修成 <span style={{ color: "#93C5FD", fontFamily: NUM }}>4K</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 2.35 - 5.05 : real wide before/after
const SceneWide: React.FC = () => {
  const t = usePop(6);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip name="comp_wide" dur={2.8} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", right: 60, top: 56, opacity: t.op, transform: `translateY(${t.y}px)` }}>
        <Chip tone="dark" size={20}>
          <span style={{ color: "#4ADE80" }}>●</span> 实录 · 修复前后对比
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

// 5.05 - 9.45 : the problem — compressed web screenshots
const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / 30;
  const zoomed = sec >= 2.1;
  const c1 = usePop(8, F(2.28));
  const c2 = usePop(F(2.28));
  return (
    <ScreenCard>
      <Clip name="comp_web" dur={2.1667} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: zoomed ? 0 : 1 }} />
      <Sequence from={F(2.1)} layout="none">
        <Clip name="comp_blur" dur={2.4} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
      <div style={{ position: "absolute", left: 28, top: 26 }}>
        {c1.visible && (
          <div style={{ opacity: c1.op, transform: `translateY(${c1.y}px)` }}>
            <Chip tone="light" size={22}>
              网上截的图
            </Chip>
          </div>
        )}
        {c2.visible && (
          <div style={{ opacity: c2.op, transform: `translateY(${c2.y}px)` }}>
            <Chip tone="red" size={22}>
              放大一看：全是噪点和锯齿
            </Chip>
          </div>
        )}
      </div>
    </ScreenCard>
  );
};

// 9.45 - 12.55 : payoff — restored eye close-up
const SceneEyePayoff: React.FC = () => {
  const t = usePop(10);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip name="comp_eye_full" dur={3.1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", right: 60, top: 56, opacity: t.op, transform: `translateY(${t.y}px)` }}>
        <Chip tone="green" size={22}>
          修复后 · 怼脸放大也清楚
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

// 12.55 - 15.10 : zero prompt
const SceneZeroPrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const head = usePop(2);
  const box = usePop(6);
  const typed = "masterpiece, ultra detailed, sharp eyes, remove jpeg artifacts...";
  const typeN = Math.round(interpolate(frame, [8, 26], [0, typed.length], CL));
  const cleared = frame >= 34;
  const selectOn = frame >= 28 && frame < 34;
  const ok = usePop(42);
  const caretOn = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
      <div style={{ opacity: head.op, transform: `translateY(${head.y}px)`, fontFamily: FONT, fontSize: 76, fontWeight: 900, color: C.ink }}>
        提示词，<span style={{ color: C.blue }}>一个字都不用写</span>
      </div>
      <div
        style={{
          opacity: box.op,
          transform: `translateY(${box.y}px)`,
          width: 1040,
          borderRadius: 18,
          backgroundColor: C.card,
          border: `1px solid ${C.line}`,
          boxShadow: C.shadow,
          padding: "26px 32px 32px",
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 18, fontWeight: 800, color: C.muted, marginBottom: 16 }}>Prompt 提示词</div>
        <div
          style={{
            height: 120,
            borderRadius: 12,
            backgroundColor: "#F6F7F9",
            border: `1px solid ${C.line}`,
            padding: "20px 22px",
            fontFamily: MONO,
            fontSize: 24,
            color: C.sub,
            display: "flex",
            alignItems: "flex-start",
          }}
        >
          {!cleared ? (
            <span style={{ backgroundColor: selectOn ? "rgba(37,99,235,0.18)" : "transparent", borderRadius: 4 }}>{typed.slice(0, typeN)}</span>
          ) : null}
          <span style={{ display: "inline-block", width: 2.5, height: 30, marginLeft: 2, backgroundColor: C.blue, opacity: caretOn ? 1 : 0 }} />
        </div>
        <div style={{ marginTop: 20, height: 40, opacity: ok.op, transform: `translateY(${ok.y}px)` }}>
          <Chip tone="green" size={20}>
            留空，直接点运行 ✓
          </Chip>
        </div>
      </div>
    </div>
  );
};

// 15.10 - 27.10 : 图 1 → 参考图 2 排版 + 两侧暗角画面渐弱（无大白框！）
const ScenePresenter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle vignette fade-in as graphics enter
  const vigOp = ramp(frame, F(1.4), F(2.8));

  // Left editorial typography (图 2 同款：顶部竖线眉标 + 无框大字 + 底部核心卖点)
  const eyeIn = usePop(F(1.8));
  const heroIn = usePop(F(2.8));
  const subIn = usePop(F(7.4));
  const pairIn = usePop(F(9.6));

  // Right floating compact node preview + 图 2 同款纯白圆角文件名胶囊
  const tipIn = usePop(F(3.2));
  const nodeSpr = spring({ frame: frame - F(3.6), fps, config: { damping: 16, stiffness: 155 } });
  const sweepP = ramp(frame, F(4.5), F(4.5) + 18);
  const pillIn = usePop(F(5.4));
  const nodeFloat = Math.sin(frame / 28) * 3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip name="pres_fs_15_27" dur={12.2333} style={{ width: "100%", height: "100%", objectFit: "cover" }} />

      {/* 画面左右两侧渐弱暗角（完全复刻图 2 景深层次，人脸居中自然通透） */}
      <AbsoluteFill
        style={{
          opacity: vigOp,
          background:
            "linear-gradient(90deg, rgba(10,14,22,0.78) 0%, rgba(10,14,22,0.44) 22%, rgba(10,14,22,0.04) 37%, rgba(10,14,22,0.02) 62%, rgba(10,14,22,0.46) 78%, rgba(10,14,22,0.80) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* LEFT SIDE: 图 2 同款左侧无框编辑排版 */}
      <div style={{ position: "absolute", left: 68, top: 146, width: 470, display: "flex", flexDirection: "column" }}>
        {/* 顶部竖线眉标（对应图 2 左上 HEADS UP） */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            gap: 16,
            opacity: eyeIn.op,
            transform: `translateY(${eyeIn.y}px)`,
          }}
        >
          <div style={{ width: 4, borderRadius: 2, backgroundColor: "#FBBF24" }} />
          <div>
            <div style={{ fontFamily: NUM, fontSize: 16, fontWeight: 800, color: "#FBBF24", letterSpacing: 2 }}>CORE BASE MODEL</div>
            <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 900, color: "#FFFFFF", marginTop: 4, textShadow: "0 4px 16px rgba(0,0,0,0.45)" }}>
              这期用的核心底模
            </div>
            <div style={{ fontFamily: FONT, fontSize: 19, fontWeight: 600, color: "rgba(255,255,255,0.68)", marginTop: 4 }}>
              MiniMax 官方开源
            </div>
          </div>
        </div>

        {/* 中部无框醒目主标题（对应图 2 左侧主句） */}
        <div
          style={{
            marginTop: 72,
            opacity: heroIn.op,
            transform: `translateY(${heroIn.y}px)`,
          }}
        >
          <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.24, textShadow: "0 6px 24px rgba(0,0,0,0.55)" }}>
            底模直接用
            <br />
            <span style={{ fontFamily: NUM, fontSize: 56, color: "#60A5FA" }}>H3 Image</span>
          </div>
        </div>

        {/* 底部递进卖点（对应图 2 左下大数字/关键词） */}
        <div style={{ marginTop: 68 }}>
          <div
            style={{
              opacity: subIn.op,
              transform: `translateY(${subIn.y}px)`,
              fontFamily: FONT,
              fontSize: 30,
              fontWeight: 900,
              color: "#34D399",
              textShadow: "0 4px 16px rgba(0,0,0,0.5)",
            }}
          >
            模型底子非常硬
          </div>
          <div
            style={{
              marginTop: 14,
              opacity: pairIn.op,
              transform: `translateY(${pairIn.y}px)`,
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              textShadow: "0 6px 22px rgba(0,0,0,0.55)",
            }}
          >
            <span style={{ fontFamily: FONT, fontSize: 52, fontWeight: 900, color: "#FBBF24", lineHeight: 1 }}>生图 · 改图</span>
            <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>全都能打</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: 图 2 同款右侧轻量提示 + 无巨框悬浮节点图 + 纯白文件名胶囊 */}
      <div style={{ position: "absolute", right: 56, top: 248, width: 492, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ opacity: tipIn.op, transform: `translateY(${tipIn.y}px)` }}>
          <div style={{ fontFamily: NUM, fontSize: 16, fontWeight: 800, color: "#FBBF24", letterSpacing: 1.8 }}>TIP · 节点实拍</div>
          <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 800, color: "#FFFFFF", marginTop: 6, textShadow: "0 4px 16px rgba(0,0,0,0.55)" }}>
            加载底模，直接选这一行
          </div>
        </div>

        {/* 紧凑无白框 16:9 悬浮节点卡（不裁切 + RapidOCR 荧光扫光） */}
        <div
          style={{
            width: 492,
            height: 276.75, // exact 16:9
            borderRadius: 14,
            overflow: "hidden",
            position: "relative",
            border: "1.5px solid rgba(255,255,255,0.22)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.52)",
            opacity: frame >= F(3.6) ? Math.min(1, nodeSpr * 1.2) : 0,
            transform: `translateY(${(1 - nodeSpr) * 26 + nodeFloat}px)`,
          }}
        >
          <Img src={staticFile("ep03_full/h3_node_clean.png")} style={{ width: "100%", height: "100%", display: "block" }} />
          {/* RapidOCR verified: unet row top 26.67%, h 3.47% */}
          <div
            style={{
              position: "absolute",
              left: "8.4%",
              top: "25.3%",
              width: `${77.6 * sweepP}%`,
              height: "6.2%",
              borderRadius: 6,
              backgroundColor: "rgba(96,165,250,0.32)",
              boxShadow: "inset 0 -2.5px 0 #60A5FA",
            }}
          />
        </div>

        {/* 图 2 同款纯白圆角文件名浮条 */}
        <div
          style={{
            alignSelf: "flex-start",
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "11px 18px",
            borderRadius: 10,
            backgroundColor: "#FFFFFF",
            color: C.ink,
            boxShadow: "0 14px 34px rgba(0,0,0,0.42)",
            opacity: pillIn.op,
            transform: `translateY(${pillIn.y}px)`,
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              backgroundColor: C.blueSoft,
              color: C.blue,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: NUM,
              fontSize: 13,
              fontWeight: 900,
            }}
          >
            H3
          </span>
          <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color: C.ink }}>
            minimax_h3_image_pruned_w4a8.safetensors
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 27.10 - 38.20 : 图 3 → 参考图 4 强化 3D 立体层次 + 讲到 16 张时弹出大屏高清图墙！
const FeatureCard: React.FC<{ appear: number; active: boolean; dim: number; tiltY: number; phase: number; children: React.ReactNode }> = ({
  appear,
  active,
  dim,
  tiltY,
  phase,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = usePop(appear);
  const float = Math.sin((frame + phase) / 26) * 3.5;
  const sc = active ? 1.035 : 0.965;
  const liftY = active ? -14 : 6;
  return (
    <div
      style={{
        width: 492,
        height: 590,
        borderRadius: 24,
        background: "linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 100%)",
        border: `1.5px solid ${active ? "rgba(37,99,235,0.45)" : "rgba(15,23,42,0.11)"}`,
        boxShadow: active ? C.shadowActive : C.shadow,
        padding: "34px 36px",
        display: "flex",
        flexDirection: "column",
        opacity: p.op * (1 - dim),
        transform: `perspective(1500px) translateY(${p.y + float + liftY}px) rotateX(${active ? 1.2 : 2.5}deg) rotateY(${tiltY}deg) scale(${sc})`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
};

const SceneFeatures: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / 30 + 27.1; // global seconds
  const head = usePop(4);
  const active = s < 30.78 ? 0 : s < 36.02 ? 1 : 2;
  const L = (g: number) => F(g - 27.1);

  const steps = Math.min(6, Math.max(0, Math.floor(interpolate(s, [29.0, 30.6], [0, 6.99], CL))));
  const strike = ramp(frame, L(31.5), L(32.2));
  const box4k = ramp(frame, L(33.2), L(34.4));

  // 图 4 同款前景大弹窗：讲到“最多支持 16 张图片”（36.02s）时，背景柔暗、弹出超大 16 图墙让每张图都看得清清楚楚！
  const modalSpr = spring({ frame: frame - L(36.02), fps, config: { damping: 16, stiffness: 165, mass: 0.78 } });
  const modalOn = s >= 36.0;
  const bgDim = modalOn ? Math.min(1, modalSpr) : 0;

  const tiles = [
    "multi_item_1.jpg", "multi_item_2.jpg", "multi_item_3.jpg", "multi_item_4.jpg",
    "multi_item_5.jpg", "multi_item_6.jpg", "multi_item_7.jpg", "multi_item_8.jpg",
    "multi_item_9.jpg", "multi_room.jpg", "render_clay.jpg", "render_photo.jpg",
    "map_2d.jpg", "map_3d.jpg", "multi_result.jpg", "render_clay.jpg",
  ].map((t, i) => (i === 15 ? "ep03_full/verdict_4k_still.jpg" : `ep03_full/cases/${t}`));
  const tileN = Math.floor(interpolate(s, [36.12, 37.65], [0, 16.99], CL));

  const label = (t: string) => <div style={{ fontFamily: NUM, fontSize: 16, fontWeight: 800, color: C.muted, letterSpacing: 2 }}>{t}</div>;
  const big = (n: React.ReactNode, unit: string, color = C.ink) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 14 }}>
      <span style={{ fontFamily: NUM, fontSize: 130, fontWeight: 900, color, lineHeight: 1 }}>{n}</span>
      <span style={{ fontFamily: FONT, fontSize: 40, fontWeight: 900, color: C.ink }}>{unit}</span>
    </div>
  );
  const desc = (t: string) => <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.sub, marginTop: 10 }}>{t}</div>;

  return (
    <div style={{ position: "relative", width: STAGE_W, height: STAGE_H, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 42 }}>
      <div style={{ opacity: head.op * (1 - bgDim * 0.65), transform: `translateY(${head.y}px)`, fontFamily: FONT, fontSize: 50, fontWeight: 900, color: C.ink }}>
        底模的三个硬实力
      </div>

      {/* 3 张具象 3D 立体功能卡片 */}
      <div style={{ display: "flex", gap: 38, transform: `scale(${1 - bgDim * 0.04})` }}>
        <FeatureCard appear={L(27.36)} active={active === 0} dim={bgDim * 0.55} tiltY={2.4} phase={0}>
          {label("01 · SPEED")}
          {big(s < 29.0 ? "–" : steps, "步", C.blue)}
          {desc("出一张图，速度很快")}
          <div style={{ marginTop: "auto", display: "flex", gap: 12 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const lit = i < steps;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 22,
                    borderRadius: 8,
                    background: lit ? "linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)" : "#E9EEF4",
                    boxShadow: lit ? "0 6px 14px rgba(37,99,235,0.34), inset 0 1.5px 0 rgba(255,255,255,0.45)" : "inset 0 2px 4px rgba(15,23,42,0.06)",
                  }}
                />
              );
            })}
          </div>
        </FeatureCard>

        <FeatureCard appear={L(30.78)} active={active === 1} dim={bgDim * 0.55} tiltY={0} phase={30}>
          {label("02 · NATIVE 4K")}
          {big("4K", "直出", C.blue)}
          <div style={{ marginTop: 14, position: "relative", alignSelf: "flex-start" }}>
            <span style={{ fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.muted }}>不用外挂放大模型</span>
            <div style={{ position: "absolute", left: -4, top: "54%", height: 3.5, width: `${strike * 104}%`, backgroundColor: C.red, borderRadius: 2 }} />
          </div>
          <div style={{ marginTop: "auto", height: 196, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                width: 104,
                height: 58,
                borderRadius: 10,
                backgroundColor: "#F1F5F9",
                border: `2px solid ${C.muted}`,
                boxShadow: "0 4px 10px rgba(15,23,42,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: NUM,
                fontSize: 18,
                fontWeight: 800,
                color: C.muted,
                zIndex: 2,
              }}
            >
              1K
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                width: 104 + (418 - 104) * box4k,
                height: 58 + (196 - 58) * box4k,
                borderRadius: 14,
                border: `2.5px solid ${C.blue}`,
                background: "linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(37,99,235,0.04) 100%)",
                boxShadow: "0 14px 28px rgba(37,99,235,0.18), inset 0 1.5px 0 rgba(255,255,255,0.8)",
                opacity: box4k > 0.01 ? 1 : 0,
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "flex-end",
                padding: 14,
                fontFamily: NUM,
                fontSize: 24,
                fontWeight: 900,
                color: C.blue,
              }}
            >
              4K 原生
            </div>
          </div>
        </FeatureCard>

        <FeatureCard appear={L(34.6)} active={active === 2} dim={bgDim * 0.55} tiltY={-2.4} phase={60}>
          {label("03 · MULTI-REF")}
          {big("16", "张", C.blue)}
          {desc("最多同时参考 16 张图")}
          <div style={{ marginTop: "auto", padding: "14px 18px", borderRadius: 12, backgroundColor: C.blueSoft, color: C.blue, fontFamily: FONT, fontSize: 19, fontWeight: 800 }}>
            多图同屏组合参考 →
          </div>
        </FeatureCard>
      </div>

      {/* 图 4 同款前景聚焦大卡片：16 张参考图超大高清 2×8 网格，每张 142×142px 看得一清二楚！ */}
      {modalOn && (
        <>
          <div
            style={{
              position: "absolute",
              inset: -24,
              borderRadius: 24,
              backgroundColor: `rgba(15, 23, 42, ${0.42 * bgDim})`,
              zIndex: 25,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 1380,
              padding: "36px 42px 42px",
              borderRadius: 24,
              backgroundColor: "#FFFFFF",
              border: `2.5px solid ${C.blue}`,
              boxShadow:
                "0 8px 20px rgba(15,23,42,0.14), 0 36px 90px -12px rgba(15,23,42,0.38), inset 0 2px 0 #FFFFFF",
              zIndex: 30,
              opacity: Math.min(1, modalSpr * 1.25),
              transform: `perspective(1600px) translateY(${(1 - modalSpr) * 44}px) scale(${0.92 + 0.08 * modalSpr})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                <span style={{ fontFamily: NUM, fontSize: 64, fontWeight: 900, color: C.blue, lineHeight: 1 }}>
                  {Math.max(1, tileN)} <span style={{ fontFamily: FONT, fontSize: 34, color: C.ink }}>张图同屏参考</span>
                </span>
                <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: C.sub }}>
                  人物 · 场景 · 家具 · 风格，一次全喂给模型
                </span>
              </div>
              <Chip tone="blue" size={19}>
                03 · MULTI-REF MAX 16
              </Chip>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 16 }}>
              {tiles.map((t, i) => {
                const tSpr = spring({ frame: frame - (L(36.12) + i * 2.5), fps, config: { damping: 13, stiffness: 220 } });
                const shown = i < tileN;
                return (
                  <div
                    key={`${t}-${i}`}
                    style={{
                      position: "relative",
                      aspectRatio: "1 / 1",
                      borderRadius: 14,
                      overflow: "hidden",
                      backgroundColor: "#F1F5F9",
                      border: shown ? "2px solid rgba(37,99,235,0.28)" : "1.5px solid rgba(15,23,42,0.08)",
                      boxShadow: shown ? "0 10px 22px rgba(15,23,42,0.14)" : "none",
                      opacity: shown ? Math.min(1, tSpr * 1.25) : 0.35,
                      transform: shown ? `scale(${0.76 + 0.24 * tSpr})` : "scale(0.92)",
                    }}
                  >
                    {shown && <Img src={staticFile(t)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                    <div
                      style={{
                        position: "absolute",
                        left: 7,
                        top: 7,
                        padding: "2px 7px",
                        borderRadius: 6,
                        backgroundColor: shown ? "rgba(15,23,42,0.78)" : "rgba(15,23,42,0.18)",
                        color: "#FFFFFF",
                        fontFamily: NUM,
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// 38.20 - 53.40 : official showcases
const PhotoCard: React.FC<{ src: string; w: number; h: number; label?: React.ReactNode; style?: React.CSSProperties; fit?: "cover" | "contain" }> = ({ src, w, h, label, style, fit = "cover" }) => (
  <div style={{ width: w, height: h, borderRadius: 16, overflow: "hidden", position: "relative", backgroundColor: "#FFFFFF", border: `1px solid ${C.line}`, boxShadow: C.shadow, ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, display: "block" }} />
    {label && <div style={{ position: "absolute", left: 14, top: 14 }}>{label}</div>}
  </div>
);

const SceneCases: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / 30 + 38.2;
  const L = (g: number) => F(g - 38.2);

  // phase visibility with soft crossfades
  const vis = (a: number, b: number) => interpolate(frame, [L(a), L(a) + 10, L(b) - 8, L(b)], [0, 1, 1, 0], CL);
  const vA = vis(38.2, 40.87);
  const vB = vis(40.87, 45.2);
  const vC = vis(45.2, 48.5);
  const vD = interpolate(frame, [L(48.5), L(48.5) + 10], [0, 1], CL);

  // A: intro fan
  const fan = [
    { src: "ep03_full/cases/multi_result.jpg", rot: -6, dx: -470, at: 38.35 },
    { src: "ep03_full/cases/render_photo.jpg", rot: 0, dx: 0, at: 38.55 },
    { src: "ep03_full/cases/map_3d.jpg", rot: 6, dx: 470, at: 38.75 },
  ];

  // B: room + 9 items -> living room
  const itemsAt = (i: number) => L(42.26 + i * 0.11);
  const merge = ramp(frame, L(43.34), L(43.34) + 18);
  const resultWipe = ramp(frame, L(43.5), L(44.2));
  const roomPop = usePop(L(40.95));
  const arrowP = ramp(frame, L(43.34), L(43.34) + 12);

  // C: clay -> photo slider
  const reveal = interpolate(s, [45.6, 47.9], [0, 100], { ...CL, easing: Easing.inOut(Easing.cubic) });

  // D: 2D map -> 3D
  const mapPop = usePop(L(48.6));
  const out3d = ramp(frame, L(50.72), L(50.72) + 18);

  return (
    <div style={{ position: "relative", width: STAGE_W, height: STAGE_H }}>
      {/* A */}
      {vA > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: vA, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 56 }}>
          <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 900, color: C.ink }}>官方放出的几个案例</div>
          <div style={{ position: "relative", width: 1500, height: 300 }}>
            {fan.map((c) => {
              const p = spring({ frame: frame - L(c.at), fps: 30, config: { damping: 14, stiffness: 160 } });
              return (
                <div
                  key={c.src}
                  style={{
                    position: "absolute",
                    left: 750 - 260 + c.dx,
                    top: 4,
                    opacity: frame >= L(c.at) ? Math.min(1, p * 1.2) : 0,
                    transform: `translateY(${(1 - p) * 40}px) rotate(${c.rot * p}deg)`,
                  }}
                >
                  <PhotoCard src={c.src} w={520} h={292} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* B */}
      {vB > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: vB, display: "flex", alignItems: "center", justifyContent: "center", gap: 46 }}>
          <div style={{ width: 430, display: "flex", flexDirection: "column", gap: 22, transform: `translateX(${merge * 60}px)`, opacity: 1 - merge * 0.45 }}>
            <div style={{ opacity: roomPop.op, transform: `translateY(${roomPop.y}px)` }}>
              <PhotoCard src="ep03_full/cases/multi_room.jpg" w={430} h={266} label={<Chip tone="dark" size={17}>1 张空房间</Chip>} />
            </div>
            <div>
              <div style={{ fontFamily: FONT, fontSize: 19, fontWeight: 800, color: C.sub, marginBottom: 10, opacity: frame >= itemsAt(0) ? 1 : 0 }}>+ 9 件单品家具</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                {Array.from({ length: 9 }).map((_, i) => {
                  const p = spring({ frame: frame - itemsAt(i), fps: 30, config: { damping: 12, stiffness: 210 } });
                  return (
                    <div
                      key={i}
                      style={{
                        height: 128,
                        borderRadius: 12,
                        overflow: "hidden",
                        backgroundColor: "#FFF",
                        border: `1px solid ${C.line}`,
                        boxShadow: "0 6px 16px rgba(15,23,42,0.08)",
                        opacity: frame >= itemsAt(i) ? Math.min(1, p * 1.3) : 0,
                        transform: `scale(${0.6 + 0.4 * p})`,
                      }}
                    >
                      <Img src={staticFile(`ep03_full/cases/multi_item_${i + 1}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <svg width={90} height={40} viewBox="0 0 90 40" style={{ opacity: arrowP }}>
            <path d={`M4 20 H${4 + 74 * arrowP}`} stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
            <path d="M66 8 L84 20 L66 32" fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={arrowP > 0.9 ? 1 : 0} />
          </svg>

          <div style={{ width: 880, height: 494, borderRadius: 18, position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 18, border: "2px dashed rgba(15,23,42,0.16)", opacity: 1 - resultWipe }} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - resultWipe * 100}% 0 0 round 18px)` }}>
              <PhotoCard src="ep03_full/cases/multi_result.jpg" w={880} h={494} label={<Chip tone="green" size={18}>直接拼成客厅 ✓</Chip>} />
            </div>
          </div>
        </div>
      )}

      {/* C */}
      {vC > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: vC, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 1440, height: 811, borderRadius: 18, overflow: "hidden", position: "relative", boxShadow: C.shadow, border: `1px solid ${C.line}` }}>
            <Img src={staticFile("ep03_full/cases/render_clay.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - reveal}% 0 0)` }}>
              <Img src={staticFile("ep03_full/cases/render_photo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${reveal}%`, width: 3, marginLeft: -1.5, backgroundColor: "#FFFFFF", boxShadow: "0 0 18px rgba(255,255,255,0.8)", opacity: reveal > 0.5 && reveal < 99.5 ? 1 : 0 }} />
            <div style={{ position: "absolute", left: 22, top: 22, opacity: interpolate(reveal, [8, 20], [0, 1], CL) }}>
              <Chip tone="green" size={19}>生成的真实剧照</Chip>
            </div>
            <div style={{ position: "absolute", right: 22, top: 22, opacity: interpolate(reveal, [80, 92], [1, 0], CL) }}>
              <Chip tone="dark" size={19}>输入：灰白 3D 素模</Chip>
            </div>
          </div>
        </div>
      )}

      {/* D */}
      {vD > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: vD, display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
          <div style={{ opacity: mapPop.op, transform: `translateY(${mapPop.y}px) translateX(${(1 - out3d) * 380}px)` }}>
            <PhotoCard src="ep03_full/cases/map_2d.jpg" w={690} h={460} label={<Chip tone="dark" size={18}>输入：游戏平面地图</Chip>} />
          </div>
          <svg width={70} height={40} viewBox="0 0 70 40" style={{ opacity: out3d }}>
            <path d="M4 20 H60" stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
            <path d="M46 8 L64 20 L46 32" fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ opacity: out3d, transform: `translateX(${(1 - out3d) * 80}px)` }}>
            <PhotoCard src="ep03_full/cases/map_3d.jpg" w={818} h={460} label={<Chip tone="green" size={18}>输出：第一视角 3D 画面</Chip>} />
          </div>
        </div>
      )}
    </div>
  );
};

// 53.40 - 63.50 : model size — full 60GB vs quantized
const SceneSize: React.FC = () => {
  const frame = useCurrentFrame();
  const L = (g: number) => F(g - 53.4);
  const head = usePop(4);
  const r1 = usePop(L(54.77));
  const bar1 = ramp(frame, L(54.9), L(55.8));
  const step = usePop(L(57.34));
  const r2 = usePop(L(60.1));
  const bar2 = ramp(frame, L(60.3), L(61.2));
  const dim1 = interpolate(frame, [L(60.1), L(60.6)], [1, 0.42], CL);
  const gb = Math.round(60 * bar1);
  return (
    <div style={{ width: 1320, display: "flex", flexDirection: "column", gap: 40 }}>
      <div style={{ opacity: head.op, transform: `translateY(${head.y}px)` }}>
        <div style={{ fontFamily: FONT, fontSize: 19, fontWeight: 800, color: C.red, letterSpacing: 1.5 }}>部署前先看这一条</div>
        <div style={{ fontFamily: FONT, fontSize: 52, fontWeight: 900, color: C.ink, marginTop: 8 }}>别直接下满血版</div>
      </div>

      <div style={{ opacity: r1.op * dim1, transform: `translateY(${r1.y}px)` }}>
        <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.sub, marginBottom: 12 }}>官方仓库 · 满血版</div>
        <div style={{ height: 76, borderRadius: 16, backgroundColor: "#EEF0F3", overflow: "hidden" }}>
          <div
            style={{
              width: `${bar1 * 100}%`,
              height: "100%",
              borderRadius: 16,
              background: "linear-gradient(90deg, #F87171, #DC2626)",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              paddingRight: 26,
              fontFamily: NUM,
              fontSize: 40,
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            {gb > 3 ? `${gb} GB` : ""}
          </div>
        </div>
      </div>

      <div style={{ height: 44, opacity: step.op, transform: `translateY(${step.y}px)` }}>
        <Chip tone="dark" size={20}>自己用 ComfyUI 跑 ↓</Chip>
      </div>

      <div style={{ opacity: r2.op, transform: `translateY(${r2.y}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
          <span style={{ fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.ink }}>ComfyUI 官方打包 · 量化版</span>
          <Chip tone="green" size={17}>推荐下载</Chip>
        </div>
        <div style={{ height: 76, borderRadius: 16, backgroundColor: "#EEF0F3", overflow: "hidden" }}>
          <div style={{ width: `${bar2 * 30}%`, height: "100%", borderRadius: 16, background: "linear-gradient(90deg, #4ADE80, #16A34A)" }} />
        </div>
        <div style={{ fontFamily: MONO, fontSize: 22, color: C.sub, marginTop: 14 }}>minimax_h3_image_pruned_w4a8.safetensors</div>
      </div>
    </div>
  );
};

// 63.50 - 69.60 : text encoder reuse
const SceneEncoder: React.FC = () => {
  const frame = useCurrentFrame();
  const L = (g: number) => F(g - 63.5);
  const head = usePop(L(63.6));
  const hit = ramp(frame, L(66.58), L(66.58) + 12);
  const tag = usePop(L(66.7));
  const rows = [
    { role: "底模", file: "minimax_h3_image_pruned_w4a8.safetensors", reuse: false },
    { role: "文本编码器", file: "qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors", reuse: true },
    { role: "VAE", file: "minimax_h3_image_vae_fp16.safetensors", reuse: false },
  ];
  return (
    <div style={{ width: 1260, display: "flex", flexDirection: "column", gap: 30 }}>
      <div style={{ opacity: head.op, transform: `translateY(${head.y}px)` }}>
        <div style={{ fontFamily: FONT, fontSize: 19, fontWeight: 800, color: C.blue, letterSpacing: 1.5 }}>省一步下载</div>
        <div style={{ fontFamily: FONT, fontSize: 52, fontWeight: 900, color: C.ink, marginTop: 8 }}>之前装过 MiniMax H3？</div>
      </div>
      <div style={{ borderRadius: 20, backgroundColor: C.card, border: `1px solid ${C.line}`, boxShadow: C.shadow, overflow: "hidden" }}>
        {rows.map((r, i) => {
          const p = usePopStatic(frame, L(63.9 + i * 0.18));
          const on = r.reuse ? hit : 0;
          return (
            <div
              key={r.role}
              style={{
                display: "flex",
                alignItems: "center",
                height: 104,
                padding: "0 34px",
                borderTop: i === 0 ? "none" : `1px solid ${C.line}`,
                backgroundColor: `rgba(22,163,74,${0.08 * on})`,
                opacity: p.op * (r.reuse ? 1 : 1 - 0.45 * hit),
                transform: `translateY(${p.y}px)`,
              }}
            >
              <div style={{ width: 190, fontFamily: FONT, fontSize: 24, fontWeight: 900, color: on > 0.5 ? C.green : C.ink }}>{r.role}</div>
              <div style={{ flex: 1, fontFamily: MONO, fontSize: 23, color: C.sub }}>{r.file}</div>
              {r.reuse && (
                <div style={{ opacity: tag.op, transform: `translateY(${tag.y}px)` }}>
                  <Chip tone="green" size={19}>已有 · 直接复用 ✓</Chip>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const usePopStatic = (frame: number, start: number) => {
  const s = spring({ frame: frame - start, fps: 30, config: { damping: 15, stiffness: 170, mass: 0.7 } });
  return { op: frame >= start ? Math.min(1, s * 1.2) : 0, y: interpolate(s, [0, 1], [16, 0]) };
};

// 69.60 - 92.60 : real ComfyUI workflow (one continuous card)
const SceneWorkflow: React.FC = () => {
  const frame = useCurrentFrame();
  const intro = usePop(6, F(3.4));
  const e1 = usePop(F(8.8), F(16.1));
  const e2 = usePop(F(12.06), F(16.1));
  const e3 = usePop(F(13.74), F(16.1));
  const effects = [
    { t: "去掉压缩出来的方块", p: e1 },
    { t: "补回模糊的细节", p: e2 },
    { t: "尽量不改原来的人脸", p: e3 },
  ];
  return (
    <ScreenCard>
      <Clip name="wf_nodes_lora" dur={18.0} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <Sequence from={F(18.0)} layout="none">
        <Clip name="wf_upload" dur={5.0} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>

      {intro.visible && (
        <div style={{ position: "absolute", left: 28, top: 64, opacity: intro.op, transform: `translateY(${intro.y}px)`, zIndex: 25 }}>
          <Chip tone="light" size={22}>回到工作流 · 操作很简单</Chip>
        </div>
      )}

      {/* RapidOCR wf_nodes_lora: unet row (Iunetname 15.83% … value end 75.56%, top 26.42%, h 2.84%) */}
      <Focus x={14.8} y={25.3} w={62.8} h={5.0} from={3.8} to={6.9} mode="sweep" label="底模：H3 Image" labelPos="top" tone="blue" />
      {/* RapidOCR: lora_name 16.94% … H3image照片修复.safetensors end 77.44%, top 78.64%, h 3.33% */}
      <Focus x={15.9} y={77.6} w={62.6} h={5.4} from={7.1} to={16.1} mode="sweep" label="专属照片修复 LoRA" labelPos="top" tone="green" />
      {/* effects listed inside the empty prompt area while LoRA is explained */}
      <div style={{ position: "absolute", right: "21%", top: "15%", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12, zIndex: 25 }}>
        {effects.map((e, i) =>
          e.p.visible ? (
            <div key={e.t} style={{ opacity: e.p.op, transform: `translateY(${e.p.y}px)` }}>
              <Chip tone="light" size={22}>
                <span style={{ color: C.green, fontFamily: NUM }}>{i + 1}</span> {e.t}
              </Chip>
            </div>
          ) : null
        )}
      </div>
      {/* empty prompt box (value_ label at 15.42%, 7.53%) */}
      <Focus x={14.6} y={6.4} w={67.0} h={63.6} from={16.3} to={18.0} mode="ring" label="提示词：留空" labelPos="center" tone="blue" dim={0.32} />

      {/* wf_upload: 加载图像 node + upload row (选择文件上传 41.32%, 28.02%) */}
      <Focus x={30.2} y={6.4} w={31.0} h={71.4} from={18.24} to={20.48} mode="ring" label="在这个节点上传图片" labelPos="right" tone="blue" dim={0.34} />
      <Focus x={32.0} y={27.4} w={27.4} h={4.8} from={18.9} to={20.48} mode="click" tone="blue" />
      {/* 运行 button (OCR 84.44%, 0.99%, w 3.68%, h 2.72%) */}
      <Focus x={83.0} y={0.3} w={5.8} h={4.2} from={20.48} to={23.0} mode="click" label="点击运行" labelPos="bottom" tone="green" dim={0.34} />
    </ScreenCard>
  );
};

// 92.60 - 108.00 : full-screen real slider comparison
const SceneSlider: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(F(0.7), F(7.6));
  const b = usePop(F(7.7));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip name="slider_full_15s" dur={15.4667} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 60, top: 56 }}>
        {a.visible && (
          <div style={{ opacity: a.op, transform: `translateY(${a.y}px)` }}>
            <Chip tone="dark" size={22}>
              <span style={{ color: "#4ADE80" }}>●</span> 拖动滑块 · 修复前后对比
            </Chip>
          </div>
        )}
        {b.visible && (
          <div style={{ opacity: b.op, transform: `translateY(${b.y}px)` }}>
            <Chip tone="dark" size={22}>
              怼脸看：眼睛 · 发丝 · 人有没有走样
            </Chip>
          </div>
        )}
      </div>
      {frame < 0 && null}
    </AbsoluteFill>
  );
};

// 108.00 - 113.20 : verdict
const SceneVerdict: React.FC = () => {
  const frame = useCurrentFrame();
  const img = usePop(4);
  const head = usePop(10);
  const L = (g: number) => F(g - 108);
  const lines = ["眼睛、睫毛清楚了", "发丝自然，不塑料", "五官没有变形"];
  const float = Math.sin(frame / 30) * 3;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 70 }}>
      <div style={{ opacity: img.op, transform: `translateY(${img.y + float}px)` }}>
        <PhotoCard src="ep03_full/verdict_4k_still.jpg" w={880} h={495} label={<Chip tone="dark" size={17}>修复后 · 原片截图</Chip>} />
      </div>
      <div style={{ width: 520 }}>
        <div style={{ opacity: head.op, transform: `translateY(${head.y}px)` }}>
          <div style={{ fontFamily: FONT, fontSize: 19, fontWeight: 800, color: C.green, letterSpacing: 1.5 }}>实测结论</div>
          <div style={{ fontFamily: FONT, fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: 1.15, marginTop: 10 }}>
            细节回来了
            <br />
            <span style={{ color: C.green }}>人没走样</span>
          </div>
        </div>
        <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 18 }}>
          {lines.map((t, i) => {
            const p = usePopStatic(frame, L(110.1) + i * 7);
            return (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 14, opacity: p.op, transform: `translateY(${p.y}px)` }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", backgroundColor: C.greenSoft, color: C.green, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 900 }}>✓</div>
                <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.ink }}>{t}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 113.20 - 140.20 : real cloud walkthrough
const SceneCloud: React.FC = () => {
  const frame = useCurrentFrame();
  const done = usePop(F(23.5));
  const sec = frame / 30;
  const webDim = 0.14; // white web page: keep it bright
  const appDim = 0.34;
  return (
    <ScreenCard>
      <Clip name="cloud_real_27s" dur={27.0} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      {/* coordinates from RapidOCR scan of cloud_real_27s.mp4 */}
      <Focus x={64.2} y={20.2} w={8.0} h={5.8} from={1.4} to={3.5} mode="click" label="点击「云端入口」" labelPos="bottom" tone="blue" dim={webDim} />
      <Focus x={72.4} y={26.8} w={9.0} h={4.6} from={3.6} to={5.7} mode="click" label="点击「云端启动」" labelPos="bottom" tone="blue" dim={webDim} />
      <Focus x={69.6} y={49.0} w={21.2} h={5.2} from={8.0} to={10.3} mode="click" label="点击「启动镜像」" labelPos="top" tone="blue" dim={appDim} />
      <Focus x={15.0} y={42.8} w={81.0} h={15.6} from={10.8} to={12.25} mode="ring" label="任选一张显卡" labelPos="bottom" tone="blue" dim={appDim} />
      <Focus x={74.0} y={85.8} w={6.8} h={4.5} from={12.25} to={13.6} mode="click" label="点击「创建应用」" labelPos="left" tone="green" dim={appDim} />
      <Focus x={62.8} y={26.0} w={26.0} h={8.5} from={14.3} to={16.1} mode="click" label="点击「进入应用」" labelPos="bottom" tone="green" dim={appDim} />
      <Focus x={0.2} y={35.8} w={2.6} h={6.2} from={17.8} to={19.8} mode="click" label="左侧「工作流」" labelPos="right" tone="blue" dim={appDim} />
      <Focus x={2.6} y={60.6} w={13.0} h={3.8} from={21.2} to={23.4} mode="sweep" label="H3Image 照片修复" labelPos="right" tone="green" dim={appDim} />
      {sec >= 23.5 && (
        <div style={{ position: "absolute", right: 24, top: 60, opacity: done.op, transform: `translateY(${done.y}px)`, zIndex: 25 }}>
          <Chip tone="green" size={22}>工作流已就绪 · 上传图片就能用 ✓</Chip>
        </div>
      )}
    </ScreenCard>
  );
};

// =====================================================================
// MASTER
// =====================================================================
const WORKBENCH: Array<[number, number]> = [
  [5.05, 9.45 + 0.7],
  [12.55, 15.1 + 0.7],
  [27.1, 92.6 + 0.8],
  [108.0, 140.3],
];

export const Ep03Remake140s: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sec = frame / 30;
  const chapter = chapterAt(sec);
  const inWB = WORKBENCH.some(([a, b]) => sec >= a && sec < b);
  const isDarkBg =
    sec < 5.05 ||
    (sec >= 9.45 && sec < 12.55) ||
    (sec >= 15.1 && sec < 27.1) ||
    (sec >= 92.6 && sec < 108.0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT }}>
      <Audio src={staticFile("ep03_full/mix_full_140s.wav")} />

      {/* L1: deeper cool ice-white studio canvas so pure-white 3D cards physically pop! */}
      {inWB && (
        <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.bgTop} 0%, #F7F9FC 48%, ${C.bg} 100%)` }}>
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${82 + Math.sin(frame / 50) * 4}% ${18 + Math.cos(frame / 44) * 4}%, rgba(37,99,235,0.075), transparent 46%), radial-gradient(circle at ${12 + Math.cos(frame / 56) * 3}% ${88 + Math.sin(frame / 48) * 3}%, rgba(22,163,74,0.05), transparent 42%)`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* L2: stage shots */}
      <StageShot from={5.05} to={9.45} enter="none" exit="hold" tail={20}>
        <SceneProblem />
      </StageShot>
      <StageShot from={12.55} to={15.1} enter="scaleBlur" exit="hold" tail={20}>
        <SceneZeroPrompt />
      </StageShot>
      <StageShot from={27.1} to={38.2} enter="none" exit="scatterUp">
        <SceneFeatures />
      </StageShot>
      <StageShot from={38.2} to={53.4} enter="scaleBlur" exit="toLeft">
        <SceneCases />
      </StageShot>
      <StageShot from={53.4} to={63.5} enter="fromRight" exit="slideUp">
        <SceneSize />
      </StageShot>
      <StageShot from={63.5} to={69.6} enter="rise" exit="fadeDown">
        <SceneEncoder />
      </StageShot>
      <StageShot from={69.6} to={92.6} enter="rise" exit="hold" tail={24}>
        <SceneWorkflow />
      </StageShot>
      <StageShot from={108.0} to={113.2} enter="fade" exit="slideUp">
        <SceneVerdict />
      </StageShot>
      <StageShot from={113.2} to={140.2} enter="flip" exit="none">
        <SceneCloud />
      </StageShot>

      {/* L3: persistent chrome (左侧章节轨 + 顶部居中动态品牌微岛) */}
      {inWB && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <ChapterRail chapter={chapter} />
        </AbsoluteFill>
      )}
      {/* presenter circle — 图 3 同款比例 196px 蓝白双环，1:1 唇音同步 */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 830,
          width: 196,
          height: 196,
          borderRadius: "50%",
          overflow: "hidden",
          border: "5px solid #FFFFFF",
          boxShadow: "0 0 0 3px rgba(37,99,235,0.48), 0 18px 38px rgba(15,23,42,0.24)",
          opacity: inWB ? 1 : 0,
          backgroundColor: "#E5E7EB",
        }}
      >
        <Video src={staticFile("ep03_full/pres_avatar_master_raw.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* L4: full-bleed shots (each with a distinct transition) */}
      <FullShot from={0} to={2.35} enter="fadeBlack">
        <SceneHook />
      </FullShot>
      <FullShot from={2.35} to={5.05} exit="shrink" tail={16}>
        <SceneWide />
      </FullShot>
      <FullShot from={9.45} to={12.55} enter="iris" exit="diagonal" tail={16}>
        <SceneEyePayoff />
      </FullShot>
      <FullShot from={15.1} to={27.1} enter="blur" exit="pushLeft" tail={16}>
        <ScenePresenter />
      </FullShot>
      <FullShot from={92.6} to={108.0} enter="expand" exit="dissolve" tail={16}>
        <SceneSlider />
      </FullShot>

      {/* white flash on the hook → wide cut */}
      <Sequence from={F(2.35)} durationInFrames={8} layout="none">
        <FlashCut />
      </Sequence>

      {/* L5: 顶部居中高清晰动态品牌微岛（图 5 红框位置，全片清晰可见！） + 底部轻量字幕 */}
      <BrandIsland chapter={chapter} progress={(frame / Math.max(1, durationInFrames - 1)) * 100} dark={isDarkBg} />
      <Captions sec={sec} />
    </AbsoluteFill>
  );
};

const FlashCut: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 2, 8], [0.55, 0.35, 0], CL);
  return <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: op, zIndex: 60 }} />;
};
