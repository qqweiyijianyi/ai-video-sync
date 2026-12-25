import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  EP11_CHAR_IMG,
  EP11_DEMO_LAST,
  EP11_DEMO_VID,
  EP11_PANDA,
  EP11_SCENE_IMG,
} from "../../data/ep11SkillData";
import {
  EP11_FULL_AVATAR,
  EP11_FULL_AVATAR_LAST,
  EP11_FULL_FPS,
  EP11_FULL_FRAMES,
  EP11_FULL_RMS,
  EP11_FULL_SUBS,
} from "../../data/ep11FullData";
import fullFollowRaw from "../../data/ep11FullFollowTrack.json";
import { FONT_MONO, FONT_SANS, ShockwaveRing, impactShake } from "../ep04_vibe_remake/VibeMotion";
import {
  EmotionPeakCurve,
  EntropySlotText,
  RimLightOrbs,
} from "../ObsidianVibeKit";
import { S2_AMBER, S2_CYAN, S2_INDIGO, S2_MINT, S2_ROSE } from "./Ep11Style2Master";

const FULL_TRACK = fullFollowRaw as {
  typing: Record<string, number>;
  cursor: Record<string, number[]>;
};

const BOARD_WEB_CLOSED = "ep11_skill/boards/w01_portal_1024.png";
const BOARD_WEB_OPEN = "ep11_skill/boards/w02_wf_1024.png";
const SANITIZED_SCR = "ep11_skill/screen_sanitized_30fps.mp4";
const SANITIZED_SCR_LAST = "ep11_skill/screen_sanitized_last.jpg";
const TRANS_CHAT_PRE0 = "ep11_skill/trans/sw0_CHAT_to_COMFY_pre3_f3822.jpg";
const TRANS_COMFY_POST0 = "ep11_skill/trans/sw0_CHAT_to_COMFY_post3_f3828.jpg";
const TRANS_COMFY_PRE1 = "ep11_skill/trans/sw1_COMFY_to_CHAT_pre3_f4035.jpg";
const TRANS_CHAT_PRE2 = "ep11_skill/trans/sw2_CHAT_to_COMFY_pre3_f4093.jpg";
const TRANS_COMFY_POST2 = "ep11_skill/trans/sw2_CHAT_to_COMFY_post3_f4099.jpg";
const TRANS_COMFY_PRE3 = "ep11_skill/trans/sw3_COMFY_to_CHAT_pre3_f4834.jpg";
const TRANS_CHAT_PRE4 = "ep11_skill/trans/sw4_CHAT_to_COMFY_pre3_f5234.jpg";
const TRANS_COMFY_POST4 = "ep11_skill/trans/sw4_CHAT_to_COMFY_post3_f5240.jpg";
const TRANS_COMFY_PRE5 = "ep11_skill/trans/sw5_COMFY_to_CHAT_pre3_f5655.jpg";

// =========================================================================
// SHARED ALIGNMENT GRID & CONCENTRIC GEOMETRY (better-layout + better-ui!)
// =========================================================================
// World 1350x2400 -> crop 1140x2026 -> scale to 1080x1920 (factor = 0.947368)
// Stage fixed content width: 1020 + 2*12px border = 1044px -> 989px on 1080p -> 45.5px inline margins!
// Inner corner radius = 16px, padding = 12px -> Outer radius = 28px (exact concentric match!)
const STAGE_W = 1020;
const STAGE_H_16X9 = 548; // exact 1920:1030 aspect ratio!
const STAGE_H_3X4 = 1360; // exact 3:4 aspect ratio!
const STAGE_PAD = 12;
const STAGE_INNER_R = 16;
const STAGE_OUTER_R = STAGE_INNER_R + STAGE_PAD; // 28px
const STAGE_LEFT = (1350 - STAGE_W) / 2; // 165px in 1350 world -> locks left/right alignment line!
const STAGE_CY = 1145;
const CARD_PAD_X = 48; // uniform 48px inner grid padding (3*16px step)
const CARD_INNER_W = STAGE_W - CARD_PAD_X * 2; // 924px shared width for every centered card/grid!

const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const cineT = (f: number, f0: number, f1: number) => EASE_CINE(clamp01((f - f0) / Math.max(1, f1 - f0)));

interface CamKeyframe {
  f: number;
  expand: number;
  cx: number;
  cy: number;
  z: number;
  dur?: number; // transition duration ending AT f (or starting AT f? Let's make smooth segment keyframes!)
}

// Smooth continuous piecewise-cubic evaluation (ZERO abrupt jumps in expand / cx / cy / z!)
function evalSmoothCam(frame: number, keys: CamKeyframe[]): { expand: number; cx: number; cy: number; z: number } {
  if (keys.length === 0) return { expand: 0, cx: 960, cy: 515, z: 1.0 };
  if (frame <= keys[0].f) return keys[0];

  let idx = 0;
  for (let i = 1; i < keys.length; i++) {
    if (frame >= keys[i].f) idx = i;
    else break;
  }
  const cur = keys[idx];
  const prev = idx > 0 ? keys[idx - 1] : cur;
  const dur = cur.dur ?? 18;
  const dt = frame - cur.f;
  if (idx === 0 || dt >= dur) return cur;

  const t = EASE_CINE(clamp01(dt / Math.max(1, dur)));
  return {
    expand: lerp(prev.expand, cur.expand, t),
    cx: lerp(prev.cx, cur.cx, t),
    cy: lerp(prev.cy, cur.cy, t),
    z: lerp(prev.z, cur.z, t),
  };
}

// Continuous Stage Zoom & Breathing Timeline (Zero discontinuities!)
function evalContinuousStage(frame: number): {
  expand: number;
  cx: number;
  cy: number;
  z: number;
  badge: string | null;
  accent: string;
} {
  // Dynamic per-frame tracking values for typing & cursor segments
  const t1Prog = cineT(frame, 1660, 1785);
  const t2Prog = cineT(frame, 2128, 2185);
  const t3Rx = FULL_TRACK.typing[String(frame)] ?? 760;
  const t3Cx = Math.max(720, Math.min(1180, t3Rx - 80));
  const cpt = FULL_TRACK.cursor[String(frame)];
  const cCx = cpt ? Math.max(700, Math.min(1220, cpt[0])) : 920;
  const cCy = cpt ? Math.max(500, Math.min(720, cpt[1])) : 620;

  const keys: CamKeyframe[] = [
    { f: 0, expand: 1, cx: 960, cy: 515, z: 1.0, dur: 1 },
    { f: 177, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },       // Smooth shrink 3:4 -> 16:9 comfyui99.com
    { f: 268, expand: 1, cx: 235, cy: 345, z: 2.38, dur: 20 },      // After clicking "工作流", smoothly expand 3:4
    { f: 392, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },       // Pull back 16:9 before AI Chat
    { f: 485, expand: 0.34, cx: 960, cy: 515, z: 1.0, dur: 18 },    // Snug card stage for AI Platform Tilt Card (no dead void!)
    { f: 588, expand: 0.86, cx: 960, cy: 515, z: 1.0, dur: 18 },    // Expand smoothly for 3-Device Staggered Cards
    { f: 675, expand: 1, cx: 900, cy: 710, z: 2.55, dur: 18 },      // Smooth zoom to real input box
    { f: 765, expand: 0.44, cx: 960, cy: 515, z: 1.0, dur: 16 },    // Snug stage for Flying Orb -> Prompt Command
    { f: 905, expand: 0.78, cx: 960, cy: 515, z: 1.0, dur: 18 },    // Smooth grow for RimLightOrbs + 3-col tags
    { f: 1050, expand: 0.86, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Tall stage for Switch Reversal + Racing Bars
    { f: 1272, expand: 0.42, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Snug stage for Chapter 02 Punch
    { f: 1358, expand: 0.34, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Snug card stage for Practice Target
    { f: 1452, expand: 0.54, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Mid stage for Local Scanner + CTA
    { f: 1555, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },      // Shrink smoothly to 16:9 AI overview
    { f: 1645, expand: 1, cx: 700, cy: 715, z: 2.55, dur: 18 },     // Zoom 3:4 Typing 1 start
    { f: 1796, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 20 },      // Pull back 16:9 search reply
    { f: 1860, expand: 1, cx: 865, cy: 365, z: 2.82, dur: 18 },     // 图1/2 放大聚焦首段左侧（不切字）
    { f: 1888, expand: 1, cx: 1185, cy: 365, z: 2.82, dur: 28 },    // 图2箭头：自左向右平滑扫过首段结尾
    { f: 1918, expand: 1, cx: 865, cy: 485, z: 2.86, dur: 22 },     // 图2箭头：回左并下移，带读 4 条核心亮点
    { f: 1946, expand: 1, cx: 1080, cy: 555, z: 2.82, dur: 26 },    // 图2箭头：向右下方平滑扫过总结句
    { f: 1975, expand: 0.44, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Snug stage for Web Switch Drama
    { f: 2095, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },      // Shrink 16:9
    { f: 2115, expand: 1, cx: 690, cy: 715, z: 2.56, dur: 16 },     // Zoom 3:4 Typing 2
    { f: 2192, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },      // Pull back 16:9 official hit
    { f: 2255, expand: 1, cx: 865, cy: 415, z: 2.82, dur: 18 },     // 图3：放大看清官方技能名与首段左侧
    { f: 2285, expand: 1, cx: 1185, cy: 445, z: 2.82, dur: 26 },    // 图3：左→右扫读 T2VA / I2VA 描述
    { f: 2314, expand: 1, cx: 865, cy: 555, z: 2.84, dur: 20 },     // 图3：下移看核心能力起始
    { f: 2338, expand: 1, cx: 1185, cy: 585, z: 2.82, dur: 26 },    // 图3：左→右带读核心能力全句
    { f: 2366, expand: 1, cx: 880, cy: 705, z: 2.82, dur: 26 },     // 图3：下移收束官方三段式结构
    { f: 2400, expand: 0.66, cx: 960, cy: 515, z: 1.0, dur: 18 },   // Framed stage for EmotionPeakCurve
    { f: 2532, expand: 0.60, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Framed stage for Causal Bar Race
    { f: 2652, expand: 0.38, cx: 960, cy: 515, z: 1.0, dur: 16 },   // Snug stage for Core Secret Tilt Card
    { f: 2780, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },      // Shrink 16:9 drag refs
    { f: 2965, expand: 1, cx: 800, cy: 515, z: 2.55, dur: 18 },     // Zoom 3:4 portrait ref
    { f: 3035, expand: 1, cx: 1110, cy: 515, z: 2.55, dur: 65 },    // Smooth pan Char -> Street!
    { f: 3245, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 20 },      // Pull back 16:9 before Typing 3
    { f: 3290, expand: 1, cx: 740, cy: 710, z: 2.58, dur: 18 },     // Zoom 3:4 Typing 3
    { f: 3690, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },      // Pull back 16:9 generated prompt
    { f: 3722, expand: 1, cx: 865, cy: 455, z: 2.75, dur: 16 },     // 完整英文提示词左侧起始（保留左边界）
    { f: 3742, expand: 1, cx: 1215, cy: 445, z: 2.75, dur: 28 },    // 左→右平滑扫过英文行
    { f: 3772, expand: 1, cx: 875, cy: 585, z: 2.78, dur: 24 },     // 下移至 1-4 卡点清单
    { f: 3808, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },      // Shrink 16:9 before ComfyUI switch
    { f: 3856, expand: 1, cx: 920, cy: 620, z: 2.56, dur: 20 },     // Expand 3:4 ComfyUI mouse follow
    { f: 4020, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },      // Pull back 16:9 before Chat Copy switch
    { f: 4048, expand: 1, cx: 1380, cy: 520, z: 2.56, dur: 14 },    // Zoom 3:4 Copy button
    { f: 4082, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 14 },      // Pull back 16:9 before ComfyUI Paste
    { f: 4112, expand: 1, cx: 922, cy: 642, z: 2.56, dur: 16 },     // Zoom 3:4 Input Text node
    { f: 4240, expand: 1, cx: 880, cy: 553, z: 2.56, dur: 90 },     // Smooth glide onto 9:16 video result
    { f: 4815, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },      // Pull back 16:9 before Beat Check switch
    { f: 4865, expand: 1, cx: 865, cy: 515, z: 2.78, dur: 18 },     // 卡点速览首行放大
    { f: 4938, expand: 1, cx: 845, cy: 530, z: 2.86, dur: 24 },     // 图5第1行：锁定「0.0s-5.0s 单固定中全景镜头」全行不裁切
    { f: 4972, expand: 1, cx: 915, cy: 530, z: 2.88, dur: 18 },     // 跟随鼠标拉选起手点
    { f: 4995, expand: 1, cx: 825, cy: 530, z: 2.88, dur: 24 },     // 跟随鼠标蓝色划选向左扫全第1行
    { f: 5055, expand: 1, cx: 845, cy: 565, z: 2.90, dur: 22 },     // 第2行起手：锁定「0.5s起抬手」高亮区
    { f: 5135, expand: 1, cx: 870, cy: 575, z: 2.88, dur: 18 },     // 准备向右跟踪鼠标划选「1.5s-4.0s」
    { f: 5190, expand: 1, cx: 1095, cy: 585, z: 2.88, dur: 52 },    // 全程顺滑右移跟随鼠标蓝色划选至句尾！
    { f: 5215, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },      // Pull back 16:9 before ComfyUI 3
    { f: 5258, expand: 1, cx: 880, cy: 553, z: 2.56, dur: 18 },     // Zoom 3:4 Output look
    { f: 5435, expand: 1, cx: 872, cy: 472, z: 2.75, dur: 18 },     // Exact OCR-locked center on "百万像素 0.40" (751..992, 464..480)
    { f: 5535, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 20 },      // Pull back 16:9 Official Workflow
    { f: 5700, expand: 1, cx: 940, cy: 710, z: 2.55, dur: 18 },     // Zoom 3:4 Chat Refine
    { f: 5800, expand: 0.56, cx: 960, cy: 515, z: 1.0, dur: 18 },   // Framed snug stage for Star Outro
  ];

  const base = evalSmoothCam(frame, keys);

  // Override exact continuous per-frame cx/cy during active typing & cursor segments (no discrete jumps!)
  if (frame >= 1665 && frame <= 1795) {
    base.cx = 700 + 120 * t1Prog;
  } else if (frame >= 2132 && frame <= 2190) {
    base.cx = 690 + 75 * t2Prog;
  } else if (frame >= 3308 && frame <= 3688) {
    base.cx = t3Cx;
  } else if (frame >= 3876 && frame <= 4018) {
    base.cx = cCx;
    base.cy = cCy;
  }

  let badge: string | null = null;
  let accent = S2_CYAN;
  if (frame >= 177 && frame < 268) { badge = "官网资源库 · 点击【工作流】"; accent = S2_CYAN; }
  else if (frame >= 408 && frame < 475) { badge = "AI 工具全景 · 认识界面"; accent = S2_CYAN; }
  else if (frame >= 1575 && frame < 1645) { badge = "回到对话框 · 准备输入"; accent = S2_CYAN; }
  else if (frame >= 1805 && frame < 1860) { badge = "首次搜索 · 未联网找不到"; accent = S2_ROSE; }
  else if (frame >= 2198 && frame < 2255) { badge = "命中官方技能 · h3-prompt-writing"; accent = S2_MINT; }
  else if (frame >= 2785 && frame < 2965) { badge = "拖入参考图 · 人物与场景"; accent = S2_CYAN; }
  else if (frame >= 3250 && frame < 3290) { badge = "完整全景 · 准备输入生成指令"; accent = S2_CYAN; }
  else if (frame >= 3695 && frame < 3722) { badge = "生成完毕 · 完整提示词界面"; accent = S2_MINT; }
  else if (frame >= 3810 && frame < 3856) { badge = "完整工作流 · 全局节点总览"; accent = S2_MINT; }
  else if (frame >= 4025 && frame < 4048) { badge = "返回对话 · 准备复制提示词"; accent = S2_INDIGO; }
  else if (frame >= 4085 && frame < 4112) { badge = "切入工作流 · 定位提示词框"; accent = S2_AMBER; }
  else if (frame >= 4820 && frame < 4865) { badge = "对照提示词 · 回到毫秒卡点"; accent = S2_CYAN; }
  else if (frame >= 5220 && frame < 5258) { badge = "工作流成片 · 对比画质细节"; accent = S2_MINT; }
  else if (frame >= 5540 && frame < 5700) { badge = "官方原版工作流 · 下载即用"; accent = S2_MINT; }

  return { ...base, badge, accent };
}

function evalWebCursor(frame: number) {
  const kf = [
    { f: 177, x: 540, y: 220 },
    { f: 228, x: 406, y: 404 },
    { f: 254, x: 406, y: 404 },
    { f: 268, x: 406, y: 404 },
    { f: 312, x: 338, y: 548 },
    { f: 325, x: 338, y: 548 },
  ];
  let p0 = kf[0], p1 = kf[0];
  for (let i = 0; i < kf.length; i++) {
    if (frame >= kf[i].f) {
      p0 = kf[i];
      p1 = kf[Math.min(kf.length - 1, i + 1)];
    }
  }
  const t = p1.f > p0.f ? EASE_CINE(clamp01((frame - p0.f) / (p1.f - p0.f))) : 0;
  const x = lerp(p0.x, p1.x, t);
  const y = lerp(p0.y, p1.y, t);
  const clickHit = [254, 325].find((cf) => frame >= cf && frame <= cf + 13);
  const pressScale = clickHit !== undefined ? (frame - clickHit < 4 ? 0.84 : 1.0) : 1.0;
  return { x, y, pressScale, clickHit };
}

// =========================================================================
// SEAMLESS TRANSITION WRAPPER (Eliminates every hard 1-frame cut!)
// Every card gets a 12-frame cross-glide + subtle 3D scale/translate handoff!
// =========================================================================
const SeamlessCard: React.FC<{
  frame: number;
  from: number;
  to: number;
  mode?: "slide" | "flip" | "zoom";
  bg?: string;
  innerScale?: number;
  children: React.ReactNode;
}> = ({ frame, from, to, mode = "slide", bg = "#060B16", innerScale = 1, children }) => {
  const pad = 10; // overlap transition window
  if (frame < from - pad || frame > to + pad) return null;

  const enterT = from === 0 ? 1 : cineT(frame, from - pad, from + 6);
  const exitT = to >= EP11_FULL_FRAMES - 1 ? 0 : cineT(frame, to - 6, to + pad);
  const op = Math.min(enterT, 1 - exitT);
  if (op <= 0.01) return null;

  let tf = "none";
  if (mode === "flip") {
    const ry = (1 - enterT) * -28 + exitT * 28;
    const sc = 0.94 + 0.06 * Math.min(enterT, 1 - exitT);
    tf = `perspective(1200px) rotateY(${ry}deg) scale(${sc})`;
  } else if (mode === "zoom") {
    const sc = lerp(0.92, 1.0, enterT) * lerp(1.0, 1.06, exitT);
    tf = `scale(${sc})`;
  } else {
    const ty = (1 - enterT) * 32 - exitT * 32;
    const sc = 0.96 + 0.04 * Math.min(enterT, 1 - exitT);
    tf = `translateY(${ty}px) scale(${sc})`;
  }

  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: bg, opacity: op, transform: tf, transformOrigin: "center center", overflow: "hidden" }}>
      {innerScale !== 1 ? (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${innerScale})`, transformOrigin: "center center" }}>
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
};

// Grid-Aligned 3D Tilt Card (Fixed shared alignment edges & centered geometry!)
const AlignedTiltCard: React.FC<{
  title: string;
  lines: Array<{ text: string; highlight?: boolean; startFrame?: number }>;
  tone?: "cyan" | "blue";
  width?: number;
}> = ({ title, lines, tone = "cyan", width = CARD_INNER_W }) => {
  const frame = useCurrentFrame();
  const pushScale = interpolate(frame, [0, 90], [0.985, 1.015], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotY = interpolate(frame, [0, 90], [-1.5, 1.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlBg = tone === "cyan" ? "rgba(45, 212, 191, 0.32)" : "rgba(59, 130, 246, 0.42)";
  const hlBorder = tone === "cyan" ? "#2DD4BF" : "#60A5FA";

  return (
    <div style={{ width, margin: "0 auto", perspective: 1400 }}>
      <div
        style={{
          width: "100%",
          background: "linear-gradient(155deg, #161A26 0%, #0D1018 100%)",
          borderRadius: 24,
          padding: "44px 44px",
          border: "1.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,255,255,0.16)",
          transform: `rotateX(3.5deg) rotateY(${rotY}deg) scale(${pushScale})`,
          transformOrigin: "center center",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 36, fontWeight: 900, color: "#FFFFFF", paddingBottom: 18, marginBottom: 26, borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {lines.map((ln, idx) => {
            const st = ln.startFrame ?? 6 + idx * 14;
            const sweep = ln.highlight ? cineT(frame, st, st + 10) * 100 : 0;
            return (
              <div key={idx} style={{ position: "relative", display: "inline-block", alignSelf: "flex-start" }}>
                {ln.highlight && sweep > 0 && (
                  <div style={{ position: "absolute", left: -10, top: -4, bottom: -4, width: `calc(${sweep}% + 20px)`, background: hlBg, borderLeft: `3.5px solid ${hlBorder}`, borderRadius: 6 }} />
                )}
                <span style={{ position: "relative", zIndex: 2, fontFamily: FONT_SANS, fontSize: 29, fontWeight: ln.highlight ? 800 : 600, color: ln.highlight ? "#FFFFFF" : "#94A3B8", lineHeight: 1.55 }}>
                  {ln.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Contextual Micro-Overlays (High-contrast vibrant glow + large readable text, zero-duplication for 9:16 & 16:9!)
const StageOverlayAnnotations: React.FC<{
  frame: number;
  left?: number;
  width?: number;
  top?: number;
  compact?: boolean;
}> = ({ frame, left = STAGE_LEFT, width = STAGE_W, top = 1852, compact = false }) => {
  const fz = compact ? 22 : 25;
  const fzSm = compact ? 20 : 22;
  const padCard = compact ? "10px 24px" : "14px 28px";
  const boxStyleBase: React.CSSProperties = {
    position: "absolute",
    left,
    width,
    top,
    zIndex: 35,
    pointerEvents: "none",
    boxSizing: "border-box",
  };

  // 1) 330..405: Live Download Progress Bar
  if (frame >= 330 && frame <= 405) {
    const pct = interpolate(frame, [332, 376], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const done = pct >= 99;
    const c = done ? S2_MINT : S2_CYAN;
    return (
      <div style={{ ...boxStyleBase, padding: padCard, borderRadius: 20, background: `linear-gradient(135deg, rgba(14,27,48,0.97), rgba(9,20,38,0.98))`, border: `2.2px solid ${c}`, boxShadow: `0 10px 34px ${c}4D, inset 0 1px 0 rgba(255,255,255,0.28)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: fz, fontWeight: 900, color: done ? "#A7F3D0" : "#FFFFFF", marginBottom: 8 }}>
          <span>{done ? "✓ H3 多参工作流.json 已下载就绪" : "⬇ 正在下载 H3 多参工作流..."}</span>
          <span style={{ fontFamily: FONT_MONO, color: c }}>{Math.round(pct)}%</span>
        </div>
        <div style={{ width: "100%", height: compact ? 8 : 11, borderRadius: 6, backgroundColor: "#1E293B", overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${S2_CYAN}, ${c})`, boxShadow: `0 0 14px ${c}` }} />
        </div>
      </div>
    );
  }

  // 2) Typing 1/2/3 vibrant pop-up chips
  const isT1 = frame >= 1650 && frame <= 1796;
  const isT2 = frame >= 2118 && frame <= 2192;
  const isT3 = frame >= 3292 && frame <= 3694;
  const activeChips = isT1
    ? [{ text: "🎯 目标: H3提示词技能", at: 1660, c: S2_CYAN }, { text: "⚡ 一句话触发", at: 1715, c: S2_MINT }, { text: "↵ 提交", at: 1765, c: S2_AMBER }]
    : isT2
    ? [{ text: "🌐 开启联网", at: 2124, c: S2_MINT }, { text: "📦 拉取官方库", at: 2158, c: S2_CYAN }]
    : isT3
    ? [{ text: "👤 图1·人物", at: 3298, c: S2_CYAN }, { text: "🏮 图2·夜景", at: 3395, c: S2_MINT }, { text: "👋 打招呼", at: 3510, c: S2_INDIGO }, { text: "⏱ 5秒", at: 3615, c: S2_AMBER }]
    : null;
  if (activeChips) {
    return (
      <div style={{ ...boxStyleBase, display: "grid", gridTemplateColumns: `repeat(${activeChips.length}, 1fr)`, gap: 14 }}>
        {activeChips.map((ch, idx) => {
          const hit = frame >= ch.at;
          const p = hit ? spring({ frame: frame - ch.at, fps: EP11_FULL_FPS, config: { damping: 11, stiffness: 260, mass: 0.65 } }) : 0;
          return (
            <div
              key={idx}
              style={{
                padding: compact ? "10px 10px" : "13px 10px",
                borderRadius: 15,
                background: hit ? `linear-gradient(135deg, ${ch.c}38 0%, rgba(12,22,42,0.96) 100%)` : "rgba(15, 23, 42, 0.72)",
                border: `2.2px solid ${hit ? ch.c : "rgba(148,163,184,0.32)"}`,
                boxShadow: hit ? `0 8px 26px ${ch.c}4D, inset 0 1px 0 rgba(255,255,255,0.28)` : "none",
                fontFamily: FONT_SANS,
                fontSize: compact ? 20 : 23,
                fontWeight: 900,
                color: hit ? "#FFFFFF" : "#64748B",
                textAlign: "center",
                opacity: hit ? 1 : 0.45,
                transform: `scale(${hit ? 0.90 + 0.10 * p : 0.96})`,
              }}
            >
              {ch.text}
            </div>
          );
        })}
      </div>
    );
  }

  // 3) 2980..3240: Vibrant Reference Image Dual Stamp Badges (much bolder, brighter, glowing!)
  if (frame >= 2980 && frame <= 3240) {
    const s1 = frame >= 3000 ? spring({ frame: frame - 3000, fps: EP11_FULL_FPS, config: { damping: 11, stiffness: 250 } }) : 0;
    const s2 = frame >= 3055 ? spring({ frame: frame - 3055, fps: EP11_FULL_FPS, config: { damping: 11, stiffness: 250 } }) : 0;
    const pulse1 = frame >= 3000 ? 0.85 + 0.15 * Math.sin((frame - 3000) * 0.25) : 1;
    const pulse2 = frame >= 3055 ? 0.85 + 0.15 * Math.sin((frame - 3055) * 0.25) : 1;
    return (
      <div style={{ ...boxStyleBase, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div
          style={{
            padding: compact ? "11px 18px" : "15px 18px",
            borderRadius: 18,
            background: `linear-gradient(135deg, rgba(34,211,238,0.28) 0%, rgba(12,24,46,0.97) 100%)`,
            border: `2.4px solid ${S2_CYAN}`,
            boxShadow: `0 10px 30px rgba(34,211,238,${0.36 * pulse1}), inset 0 1px 0 rgba(255,255,255,0.34)`,
            fontFamily: FONT_SANS,
            fontSize: fz,
            fontWeight: 900,
            color: "#FFFFFF",
            textAlign: "center",
            opacity: s1,
            transform: `scale(${0.86 + 0.14 * s1})`,
          }}
        >
          📸 截图可直接当参考图 ✓
        </div>
        <div
          style={{
            padding: compact ? "11px 18px" : "15px 18px",
            borderRadius: 18,
            background: `linear-gradient(135deg, rgba(16,185,129,0.28) 0%, rgba(12,28,36,0.97) 100%)`,
            border: `2.4px solid ${S2_MINT}`,
            boxShadow: `0 10px 30px rgba(16,185,129,${0.36 * pulse2}), inset 0 1px 0 rgba(255,255,255,0.34)`,
            fontFamily: FONT_SANS,
            fontSize: fz,
            fontWeight: 900,
            color: "#FFFFFF",
            textAlign: "center",
            opacity: s2,
            transform: `scale(${0.86 + 0.14 * s2})`,
          }}
        >
          ✨ AI 生图同样通用 ✓
        </div>
      </div>
    );
  }

  // 4) 4510..4815: 2-stage live QC banner
  if (frame >= 4510 && frame <= 4815) {
    const step2 = frame >= 4675;
    const c = step2 ? S2_MINT : S2_AMBER;
    return (
      <div style={{ ...boxStyleBase, padding: padCard, borderRadius: 18, background: `linear-gradient(135deg, ${c}30 0%, rgba(11,19,36,0.97) 100%)`, border: `2.4px solid ${c}`, boxShadow: `0 10px 30px ${c}44, inset 0 1px 0 rgba(255,255,255,0.28)`, textAlign: "center" }}>
        <span style={{ fontFamily: FONT_SANS, fontSize: fz, fontWeight: 900, color: "#FFFFFF" }}>
          {step2 ? "✓ 重点验证：动作提示词 100% 吻合" : "△ 人物光影融图生硬（后续工作流可修）"}
        </span>
      </div>
    );
  }

  // 5) 4870..5215: Animated Beat Ruler Progress + 4 high-contrast tags
  if (frame >= 4870 && frame <= 5215) {
    const prog = interpolate(frame, [4885, 5190], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const beats = [
      { t: "0-5s 固定", at: 4934, c: S2_CYAN },
      { t: "0.5s 起手", at: 5050, c: S2_MINT },
      { t: "1.5s 回落", at: 5110, c: S2_INDIGO },
      { t: "全程微笑 ✓", at: 5175, c: S2_AMBER },
    ];
    return (
      <div style={{ ...boxStyleBase, top: compact ? top - 4 : 1848, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ width: "100%", height: 7, borderRadius: 4, backgroundColor: "#1E293B", overflow: "hidden" }}>
          <div style={{ width: `${prog}%`, height: "100%", background: `linear-gradient(90deg, ${S2_CYAN}, ${S2_MINT})`, boxShadow: `0 0 12px ${S2_MINT}` }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {beats.map((b, i) => {
            const hit = frame >= b.at;
            return (
              <div
                key={i}
                style={{
                  padding: compact ? "8px 6px" : "10px 6px",
                  borderRadius: 12,
                  background: hit ? `linear-gradient(135deg, ${b.c}38 0%, rgba(12,22,42,0.96) 100%)` : "rgba(15, 23, 42, 0.72)",
                  border: `2px solid ${hit ? b.c : "rgba(255,255,255,0.22)"}`,
                  boxShadow: hit ? `0 6px 22px ${b.c}44` : "none",
                  fontFamily: FONT_SANS,
                  fontSize: fzSm,
                  fontWeight: 900,
                  color: hit ? "#FFFFFF" : "#94A3B8",
                  textAlign: "center",
                }}
              >
                {b.t}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 6) 5452..5535: Animated Pixel Resolution Boost Bar
  if (frame >= 5452 && frame <= 5535) {
    const val = interpolate(frame, [5465, 5510], [0.40, 0.80], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ ...boxStyleBase, padding: padCard, borderRadius: 18, background: "linear-gradient(135deg, rgba(245,158,11,0.26) 0%, rgba(12,20,36,0.97) 100%)", border: `2.4px solid ${S2_AMBER}`, boxShadow: `0 10px 32px rgba(245,158,11,0.38), inset 0 1px 0 rgba(255,255,255,0.28)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: fz, fontWeight: 900, color: "#FFFFFF", marginBottom: 7 }}>
          <span>画质偏糊 → 拉高百万像素</span>
          <span style={{ fontFamily: FONT_MONO, color: "#FCD34D" }}>{val.toFixed(2)} MP ↑</span>
        </div>
        <div style={{ width: "100%", height: compact ? 8 : 10, borderRadius: 5, backgroundColor: "#1E293B", overflow: "hidden" }}>
          <div style={{ width: `${val * 100}%`, height: "100%", backgroundColor: S2_AMBER, boxShadow: `0 0 14px ${S2_AMBER}` }} />
        </div>
      </div>
    );
  }

  let note: { t: string; s: string; c: string } | null = null;
  if (frame >= 3915 && frame <= 4025) note = { t: "对齐图1/图2顺序", s: "防止人物和场景串位", c: S2_CYAN };
  else if (frame >= 5555 && frame <= 5655) note = { t: "官方原版工作流", s: "下载拖入界面直接用", c: S2_MINT };
  if (!note) return null;
  return (
    <div style={{ ...boxStyleBase, padding: padCard, borderRadius: 18, background: `linear-gradient(135deg, ${note.c}2E 0%, rgba(11,19,36,0.97) 100%)`, border: `2.2px solid ${note.c}`, boxShadow: `0 10px 28px ${note.c}44, inset 0 1px 0 rgba(255,255,255,0.28)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <span style={{ fontFamily: FONT_SANS, fontSize: fz, fontWeight: 900, color: "#FFFFFF" }}>{note.t}</span>
      <span style={{ fontFamily: FONT_SANS, fontSize: fzSm, fontWeight: 800, color: "#E2E8F0" }}>· {note.s}</span>
    </div>
  );
};

// 16:9 Widescreen Stage (2400x1350 -> crop 2048x1152 -> 1920x1080, factor = 0.9375)
const STAGE16_W = 1528;
const STAGE16_H = 820; // exact 1920:1030 ratio!
const STAGE16_LEFT = (2400 - STAGE16_W) / 2; // 436 -> locks 232.5px margins on 1920x1080!
const STAGE16_CY = 616;

// Helper for 16:9 widescreen stage camera
function evalStage16x9(frame: number): {
  expand: number;
  cx: number;
  cy: number;
  z: number;
  badge: string | null;
  accent: string;
} {
  const t1Prog = cineT(frame, 1660, 1785);
  const t2Prog = cineT(frame, 2128, 2185);
  const t3Rx = FULL_TRACK.typing[String(frame)] ?? 760;
  const t3Cx = Math.max(760, Math.min(1160, t3Rx - 60));
  const cpt = FULL_TRACK.cursor[String(frame)];
  const cCx = cpt ? Math.max(720, Math.min(1200, cpt[0])) : 920;
  const cCy = cpt ? Math.max(460, Math.min(700, cpt[1])) : 600;

  const keys: CamKeyframe[] = [
    { f: 0, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 1 },
    { f: 268, expand: 0, cx: 295, cy: 350, z: 1.56, dur: 20 },      // 官网工作流详情 & 下载按钮
    { f: 392, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },
    { f: 675, expand: 0, cx: 900, cy: 710, z: 1.85, dur: 18 },      // 对话框底部输入框放大
    { f: 765, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },
    { f: 1645, expand: 0, cx: 760, cy: 715, z: 1.88, dur: 18 },     // Typing 1
    { f: 1796, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 20 },
    { f: 1860, expand: 0, cx: 1015, cy: 380, z: 1.84, dur: 18 },    // 图1/2 16:9全行无裁切放大扫读
    { f: 1892, expand: 0, cx: 1055, cy: 425, z: 1.84, dur: 28 },    // 图1/2 平滑向右下带读
    { f: 1924, expand: 0, cx: 970, cy: 495, z: 1.88, dur: 24 },     // 图1/2 带读 4 条核心亮点
    { f: 1952, expand: 0, cx: 1035, cy: 555, z: 1.84, dur: 24 },    // 图1/2 扫过总结句
    { f: 1975, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },
    { f: 2115, expand: 0, cx: 740, cy: 715, z: 1.88, dur: 16 },     // Typing 2
    { f: 2192, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },
    { f: 2255, expand: 0, cx: 1020, cy: 430, z: 1.84, dur: 18 },    // 图3：全行无裁切放大看清官方技能
    { f: 2290, expand: 0, cx: 1060, cy: 475, z: 1.84, dur: 28 },    // 图3：平滑右移带读能力
    { f: 2324, expand: 0, cx: 1015, cy: 565, z: 1.86, dur: 26 },    // 图3：下移核心能力
    { f: 2365, expand: 0, cx: 1040, cy: 675, z: 1.84, dur: 28 },    // 图3：下移收束官方三段式结构
    { f: 2400, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },
    { f: 2965, expand: 0, cx: 800, cy: 515, z: 1.85, dur: 18 },
    { f: 3035, expand: 0, cx: 1110, cy: 515, z: 1.85, dur: 65 },
    { f: 3245, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 20 },
    { f: 3290, expand: 0, cx: 760, cy: 710, z: 1.85, dur: 18 },
    { f: 3690, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },
    { f: 3722, expand: 0, cx: 940, cy: 465, z: 2.02, dur: 16 },
    { f: 3748, expand: 0, cx: 1120, cy: 465, z: 2.02, dur: 26 },
    { f: 3775, expand: 0, cx: 950, cy: 585, z: 2.05, dur: 22 },
    { f: 3808, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },
    { f: 3856, expand: 0, cx: 920, cy: 600, z: 1.88, dur: 20 },
    { f: 4020, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 16 },
    { f: 4048, expand: 0, cx: 1320, cy: 520, z: 1.85, dur: 14 },
    { f: 4082, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 14 },
    { f: 4112, expand: 0, cx: 922, cy: 642, z: 1.88, dur: 16 },
    { f: 4240, expand: 0, cx: 880, cy: 540, z: 1.24, dur: 85 },     // 居中看完整 9:16 成片
    { f: 4815, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },
    { f: 4865, expand: 0, cx: 880, cy: 515, z: 2.20, dur: 18 },     // 图5 卡点速览
    { f: 4945, expand: 0, cx: 870, cy: 530, z: 2.25, dur: 24 },     // 图5 第1行选中全句
    { f: 5055, expand: 0, cx: 875, cy: 565, z: 2.28, dur: 22 },     // 图5 第2行 0.5s 起手
    { f: 5135, expand: 0, cx: 910, cy: 575, z: 2.28, dur: 18 },     // 准备跟随向右划选
    { f: 5190, expand: 0, cx: 1065, cy: 585, z: 2.28, dur: 52 },    // 跟随鼠标划选向右推进
    { f: 5215, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },
    { f: 5258, expand: 0, cx: 880, cy: 540, z: 1.24, dur: 18 },
    { f: 5435, expand: 0, cx: 872, cy: 472, z: 2.35, dur: 18 },     // 百万像素 0.40 精确居中放大
    { f: 5535, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 20 },
    { f: 5700, expand: 0, cx: 940, cy: 700, z: 1.85, dur: 18 },
    { f: 5800, expand: 0, cx: 960, cy: 515, z: 1.0, dur: 18 },
  ];

  const base = evalSmoothCam(frame, keys);
  if (frame >= 1665 && frame <= 1795) {
    base.cx = 760 + 110 * t1Prog;
  } else if (frame >= 2132 && frame <= 2190) {
    base.cx = 740 + 70 * t2Prog;
  } else if (frame >= 3308 && frame <= 3688) {
    base.cx = t3Cx;
  } else if (frame >= 3876 && frame <= 4018) {
    base.cx = cCx;
    base.cy = cCy;
  }

  let badge: string | null = null;
  let accent = S2_CYAN;
  if (frame >= 177 && frame < 268) { badge = "官网资源库 · 点击【工作流】"; accent = S2_CYAN; }
  else if (frame >= 408 && frame < 475) { badge = "AI 工具全景 · 认识界面"; accent = S2_CYAN; }
  else if (frame >= 1575 && frame < 1645) { badge = "回到对话框 · 准备输入"; accent = S2_CYAN; }
  else if (frame >= 1805 && frame < 1860) { badge = "首次搜索 · 未联网找不到"; accent = S2_ROSE; }
  else if (frame >= 2198 && frame < 2255) { badge = "命中官方技能 · h3-prompt-writing"; accent = S2_MINT; }
  else if (frame >= 2785 && frame < 2965) { badge = "拖入参考图 · 人物与场景"; accent = S2_CYAN; }
  else if (frame >= 3250 && frame < 3290) { badge = "完整全景 · 准备输入生成指令"; accent = S2_CYAN; }
  else if (frame >= 3695 && frame < 3722) { badge = "生成完毕 · 完整提示词界面"; accent = S2_MINT; }
  else if (frame >= 3810 && frame < 3856) { badge = "完整工作流 · 全局节点总览"; accent = S2_MINT; }
  else if (frame >= 4025 && frame < 4048) { badge = "返回对话 · 准备复制提示词"; accent = S2_INDIGO; }
  else if (frame >= 4085 && frame < 4112) { badge = "切入工作流 · 定位提示词框"; accent = S2_AMBER; }
  else if (frame >= 4820 && frame < 4865) { badge = "对照提示词 · 回到毫秒卡点"; accent = S2_CYAN; }
  else if (frame >= 5220 && frame < 5258) { badge = "工作流成片 · 对比画质细节"; accent = S2_MINT; }
  else if (frame >= 5540 && frame < 5700) { badge = "官方原版工作流 · 下载即用"; accent = S2_MINT; }
  return { ...base, badge, accent };
}

// =========================================================================
// MAIN WORLD COMPOSITION (Shared Grid + Seamless Overlapping Cards! 9:16 & 16:9)
// =========================================================================
const Ep11PureWorldCore: React.FC<{ landscape?: boolean }> = ({ landscape = false }) => {
  const frame = useCurrentFrame();
  const st = landscape ? evalStage16x9(frame) : evalContinuousStage(frame);
  const stageW = landscape ? STAGE16_W : STAGE_W;
  const stageH = landscape ? STAGE16_H : STAGE_H_16X9 + (STAGE_H_3X4 - STAGE_H_16X9) * st.expand;
  const stageLeft = landscape ? STAGE16_LEFT : STAGE_LEFT;
  const stageTop = (landscape ? STAGE16_CY : STAGE_CY) - stageH / 2;
  const cardW = landscape ? 1160 : CARD_INNER_W;

  const baseScale = stageW / 1920;
  const effScale = baseScale * st.z;
  const halfVisW = stageW / (2 * effScale);
  const halfVisH = stageH / (2 * effScale);
  const clampedCx = Math.max(halfVisW, Math.min(1920 - halfVisW, st.cx));
  const clampedCy = Math.max(halfVisH, Math.min(1030 - halfVisH, st.cy));

  const sh1 = impactShake(frame, 1, 6);
  const sh2 = impactShake(frame, 108, 7);
  const sh3 = impactShake(frame, 1289, 6);
  const sh4 = impactShake(frame, 5452, 5);
  const shakeX = sh1.x + sh2.x + sh3.x + sh4.x;
  const shakeY = sh1.y + sh2.y + sh3.y + sh4.y;

  const isComfy = (frame >= 3825 && frame < 4038) || (frame >= 4096 && frame < 4837) || (frame >= 5237 && frame < 5658);
  const isWeb = frame >= 177 && frame < 408;

  // Determine whether a full opaque card covers the recording (plus 10f margin to avoid video popping in behind transparent overlap)
  const inFullCard =
    frame < 177 ||
    (frame >= 488 && frame < 672) ||
    (frame >= 768 && frame < 1557) ||
    (frame >= 1978 && frame < 2097) ||
    (frame >= 2403 && frame < 2782) ||
    frame >= 5808;

  const fallbackStill = isComfy
    ? frame < 3850
      ? TRANS_COMFY_POST0
      : frame < 4060
      ? TRANS_COMFY_PRE1
      : frame < 4120
      ? TRANS_COMFY_POST2
      : frame < 4860
      ? TRANS_COMFY_PRE3
      : frame < 5260
      ? TRANS_COMFY_POST4
      : TRANS_COMFY_PRE5
    : frame < 4050
    ? TRANS_CHAT_PRE0
    : frame < 5260
    ? TRANS_CHAT_PRE2
    : frame < 5660
    ? TRANS_CHAT_PRE4
    : SANITIZED_SCR_LAST;

  // Strictly ONE active <OffthreadVideo> per frame across entire 5888-frame video!
  const activeSeq =
    inFullCard || isWeb
      ? null
      : frame < 3825
      ? { from: 408, dur: 3825 - 408 }
      : frame < 4038
      ? { from: 3825, dur: 4038 - 3825 }
      : frame < 4096
      ? { from: 4038, dur: 4096 - 4038 }
      : frame < 4837
      ? { from: 4096, dur: 4837 - 4096 }
      : frame < 5237
      ? { from: 4837, dur: 5237 - 4837 }
      : frame < 5658
      ? { from: 5237, dur: 5658 - 5237 }
      : frame < EP11_FULL_FRAMES - 3
      ? { from: 5658, dur: EP11_FULL_FRAMES - 3 - 5658 }
      : null;

  const webImg = frame < 268 ? BOARD_WEB_CLOSED : BOARD_WEB_OPEN;
  const webScale = (landscape ? Math.min(stageW / 1024, stageH / 576) : stageW / 1024) * st.z;
  const webCursor = isWeb ? evalWebCursor(frame) : null;
  const urlOp = isWeb
    ? Math.min(
        interpolate(frame, [180, 188], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        interpolate(frame, [260, 268], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      )
    : 0;

  const endFade = interpolate(frame, [EP11_FULL_FRAMES - 14, EP11_FULL_FRAMES - 1], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#04070E", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1.3px, transparent 1.3px)", backgroundSize: "76px 76px", opacity: 0.6 }} />

      {/* UNIFIED ALIGNMENT GLASS STAGE (9:16 & 16:9 concentric radii 16+12=28!) */}
      <div
        style={{
          position: "absolute",
          left: stageLeft - STAGE_PAD + shakeX,
          top: stageTop - STAGE_PAD + shakeY,
          width: stageW + STAGE_PAD * 2,
          height: stageH + STAGE_PAD * 2,
          borderRadius: STAGE_OUTER_R,
          padding: STAGE_PAD,
          background: "linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(15,23,42,0.55) 55%, rgba(8,14,26,0.72) 100%)",
          border: `1.5px solid ${st.expand > 0.25 ? st.accent + "AA" : "rgba(255,255,255,0.22)"}`,
          boxShadow: "0 32px 84px rgba(0,0,0,0.88), inset 0 1px 0 rgba(255,255,255,0.32)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ position: "relative", width: stageW, height: stageH, borderRadius: STAGE_INNER_R, overflow: "hidden", backgroundColor: inFullCard ? "#060B16" : isComfy ? "#12151C" : "#FFFFFF" }}>
          {/* LAYER 0: REAL RECORDING (behind cards so seamless handoffs never blink!) */}
          {!isWeb && frame >= 165 && frame < 5820 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 1920,
                height: 1030,
                transformOrigin: "center center",
                transform: `translate(-50%, -50%) scale(${effScale}) translate(${960 - clampedCx}px, ${515 - clampedCy}px)`,
              }}
            >
              <Img src={staticFile(fallbackStill)} style={{ position: "absolute", inset: 0, width: 1920, height: 1030, display: "block" }} />
              {activeSeq && (
                <Sequence from={activeSeq.from} durationInFrames={activeSeq.dur} layout="none">
                  <OffthreadVideo src={staticFile(SANITIZED_SCR)} startFrom={activeSeq.from} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1030, display: "block" }} />
                </Sequence>
              )}
            </div>
          )}

          {/* Exact 0.0px Highlight Box on "百万像素 0.40" (OCR: 751..992, 464..480) */}
          {frame >= 5454 && frame <= 5535 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 1920,
                height: 1030,
                transformOrigin: "center center",
                transform: `translate(-50%, -50%) scale(${effScale}) translate(${960 - clampedCx}px, ${515 - clampedCy}px)`,
                pointerEvents: "none",
              }}
            >
              <div style={{ position: "absolute", left: 722, top: 456, width: 300, height: 32, borderRadius: 8, border: `2.5px solid ${S2_AMBER}`, boxShadow: `0 0 18px ${S2_AMBER}` }} />
            </div>
          )}

          {/* Simulated typing glow pulse inside input box at 690..770 */}
          {frame >= 690 && frame <= 770 && (
            <div style={{ position: "absolute", left: 32, right: 32, bottom: 26, height: 120, borderRadius: 20, border: `3px solid ${S2_CYAN}`, boxShadow: `0 0 28px ${S2_CYAN}88`, pointerEvents: "none" }} />
          )}

          {/* LAYER 1: WEBSITE STAGE (177..407) */}
          {isWeb && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 1024,
                height: 576,
                transformOrigin: "center center",
                transform: `translate(-50%, -50%) scale(${webScale}) translate(${512 - (st.z > 1.05 ? lerp(512, landscape ? 295 : 235, clamp01((st.z - 1) / 0.5)) : 512)}px, ${288 - (st.z > 1.05 ? lerp(288, landscape ? 350 : 345, clamp01((st.z - 1) / 0.5)) : 288)}px)`,
              }}
            >
              <Img src={staticFile(webImg)} style={{ width: 1024, height: 576, display: "block" }} />
              {frame >= 216 && frame < 268 && (
                <div style={{ position: "absolute", left: 244.3, top: 370.1, width: 172.8, height: 42.7, borderRadius: 8, border: `2px solid ${S2_CYAN}` }} />
              )}
              {frame >= 268 && (
                <>
                  <div style={{ position: "absolute", left: 39.3, top: 157.4, width: 308.4, height: 407.1, borderRadius: 12, border: `2px solid ${S2_MINT}` }} />
                  <div style={{ position: "absolute", left: 244.7, top: 528.1, width: 101.6, height: 27.2, borderRadius: 6, border: `2px solid ${S2_CYAN}` }} />
                </>
              )}
              {webCursor && (
                <>
                  {webCursor.clickHit !== undefined && (() => {
                    const ripT = Math.min(1, (frame - webCursor.clickHit) / 15);
                    return (
                      <>
                        <div style={{ position: "absolute", left: webCursor.x - (6 + ripT * 24), top: webCursor.y - (6 + ripT * 24), width: (6 + ripT * 24) * 2, height: (6 + ripT * 24) * 2, borderRadius: "50%", border: `2px solid ${S2_CYAN}`, opacity: 1 - ripT, pointerEvents: "none" }} />
                        {[0, 72, 144, 216, 288].map((deg, si) => {
                          const rad = (deg * Math.PI) / 180;
                          const r = 6 + ripT * 20;
                          return <div key={si} style={{ position: "absolute", left: webCursor.x + Math.cos(rad) * r - 2, top: webCursor.y + Math.sin(rad) * r - 2, width: 4, height: 4, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: 1 - ripT, pointerEvents: "none" }} />;
                        })}
                      </>
                    );
                  })()}
                  <div style={{ position: "absolute", left: webCursor.x, top: webCursor.y, transform: `translate(-2px, -2px) scale(${webCursor.pressScale})`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))", pointerEvents: "none", zIndex: 45 }}>
                    <svg width="26" height="30" viewBox="0 0 24 28" fill="none">
                      <path d="M2.5 2L2.5 20.5L7.4 15.8L11.2 23.2L14.4 21.6L10.6 14.3L17.4 14.3L2.5 2Z" fill="#FFFFFF" stroke="#08101E" strokeWidth="2.1" strokeLinejoin="round" />
                    </svg>
                  </div>
                </>
              )}
              {urlOp > 0.01 && (
                <div style={{ position: "absolute", left: "50%", top: 82, transform: "translateX(-50%)", padding: "8px 20px", borderRadius: 999, background: "rgba(9,14,26,0.92)", border: `1.5px solid ${S2_CYAN}`, display: "flex", alignItems: "center", gap: 8, opacity: urlOp, zIndex: 48 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: S2_MINT }} />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 900, color: "#FFFFFF" }}>https://comfyui99.com</span>
                </div>
              )}
            </div>
          )}

          {/* LAYER 2: SEAMLESS OVERLAPPING KINETIC MICRO-DRAMAS (10f crossfade/3D handoffs, aligned to CARD_PAD_X=48!) */}
          {/* Hero Act 1 (0..54) */}
          <SeamlessCard frame={frame} from={0} to={54} mode="zoom" innerScale={landscape ? 1.12 : 1}>
            {(() => {
              const cw = interpolate(frame, [26, 31], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
                  <ShockwaveRing frame={frame} at={1} color={S2_CYAN} cx={stageW / 2} cy={stageH / 2} maxSize={980} />
                  <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: S2_CYAN, letterSpacing: 2.5 }}>ZERO TO ONE · 技能进化</div>
                  <Sequence from={0} durationInFrames={64} layout="none">
                    <EntropySlotText prefix="不用 " words={["写脚本", "背英文", "背格式", "从 0 起步"]} bits={["+3.1 bit", "+8.4 bit", "+15.2 bit", "0 门槛 ✓"]} startFrame={2} framesPerWord={6} />
                  </Sequence>
                  <div style={{ position: "relative", width: cardW, padding: "20px 24px", borderRadius: 18, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.22)", textAlign: "center", boxSizing: "border-box" }}>
                    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${cw}%`, backgroundColor: S2_ROSE }} />
                    <span style={{ position: "relative", zIndex: 2, fontFamily: FONT_SANS, fontSize: 40, fontWeight: 900, color: "#FFFFFF" }}>教大家制作自己的 H3 技能</span>
                  </div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Hero Act 2 (54..108): 3 blocks into Pulsing Core */}
          <SeamlessCard frame={frame} from={54} to={108} mode="flip" innerScale={landscape ? 0.94 : 1}>
            {(() => {
              const lf = frame - 54;
              const blocks = [
                { label: "图 1 · 人物", c: S2_CYAN, flyF: 4, y0: -250 },
                { label: "图 2 · 夜景", c: S2_MINT, flyF: 18, y0: 0 },
                { label: "1 句大白话", c: S2_AMBER, flyF: 32, y0: 250 },
              ];
              let absorbed = 0;
              let pulseBounce = 1.0;
              blocks.forEach((b) => {
                if (lf >= b.flyF + 8) absorbed++;
                const hitDt = lf - (b.flyF + 8);
                if (hitDt >= 0 && hitDt <= 10) pulseBounce = Math.max(pulseBounce, 1 + 0.16 * Math.sin((hitDt / 10) * Math.PI));
              });
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 52, fontWeight: 900, color: "#FFFFFF", marginBottom: 56, textAlign: "center" }}>组装你的 <span style={{ color: S2_MINT }}>专属技能</span></div>
                  <div style={{ position: "relative", width: CARD_INNER_W, height: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {blocks.map((b, idx) => {
                      const prog = interpolate(lf, [b.flyF, b.flyF + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                      const ease = prog * prog;
                      const curX = lerp(-280, 0, ease);
                      const curY = lerp(b.y0, 0, ease) - Math.sin(Math.PI * prog) * 42;
                      return (
                        <div key={idx} style={{ position: "absolute", transform: `translate(${curX}px, ${curY}px) scale(${lerp(1, 0.35, ease)})`, opacity: prog < 0.92 ? 1 : 0, padding: "18px 28px", borderRadius: 16, backgroundColor: "#0F172A", border: `2.5px solid ${b.c}`, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: "#FFFFFF", zIndex: 10 }}>
                          {b.label}
                        </div>
                      );
                    })}
                    <div style={{ transform: `scale(${pulseBounce})`, width: 320, height: 320, borderRadius: "50%", background: absorbed >= 3 ? `radial-gradient(circle, ${S2_MINT}44 0%, #0F172A 72%)` : `radial-gradient(circle, ${S2_CYAN}33 0%, #0F172A 72%)`, border: `3px solid ${absorbed >= 3 ? S2_MINT : S2_CYAN}`, boxShadow: `0 0 60px ${absorbed >= 3 ? S2_MINT : S2_CYAN}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 52, fontWeight: 900, color: "#FFFFFF" }}>{absorbed} / 3</div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, color: absorbed >= 3 ? "#6EE7B7" : S2_CYAN }}>{absorbed >= 3 ? "技能生成就绪 ✓" : "H3 技能核心"}</div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Hero Act 3 (108..176): Live Video Burst (Side-by-side 2-col on 16:9, Vertical stack on 9:16!) */}
          <SeamlessCard frame={frame} from={108} to={177} mode="zoom">
            {landscape ? (
              <div style={{ width: "100%", height: "100%", padding: "36px 56px", boxSizing: "border-box", display: "grid", gridTemplateColumns: "1.15fr 0.85fr", alignItems: "center", gap: 40 }}>
                <ShockwaveRing frame={frame} at={108} color={S2_MINT} cx={stageW / 2} cy={stageH / 2} maxSize={1280} />
                <div style={{ display: "flex", flexDirection: "column", gap: 28, alignItems: "center" }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: S2_MINT, letterSpacing: 2 }}>DEMO · 图生视频实测直出</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 22, width: "100%", maxWidth: 680 }}>
                    <div style={{ padding: 10, borderRadius: 18, backgroundColor: "#0F172A", border: `2px solid ${S2_CYAN}` }}>
                      <Img src={staticFile(EP11_CHAR_IMG)} style={{ width: "100%", height: 320, borderRadius: 12, objectFit: "cover", objectPosition: "center top" }} />
                      <div style={{ textAlign: "center", fontFamily: FONT_SANS, fontSize: 22, fontWeight: 900, color: "#E2E8F0", marginTop: 8 }}>图 1 · 人物</div>
                    </div>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 44, fontWeight: 900, color: S2_CYAN }}>+</span>
                    <div style={{ padding: 10, borderRadius: 18, backgroundColor: "#0F172A", border: `2px solid ${S2_MINT}` }}>
                      <Img src={staticFile(EP11_SCENE_IMG)} style={{ width: "100%", height: 320, borderRadius: 12, objectFit: "cover" }} />
                      <div style={{ textAlign: "center", fontFamily: FONT_SANS, fontSize: 22, fontWeight: 900, color: "#E2E8F0", marginTop: 8 }}>图 2 · 场景</div>
                    </div>
                  </div>
                  <div style={{ width: "100%", maxWidth: 680, padding: "14px 24px", borderRadius: 999, backgroundColor: "rgba(16,185,129,0.20)", border: `2px solid ${S2_MINT}`, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: "#6EE7B7", textAlign: "center", boxSizing: "border-box" }}>1 句大白话直出 5 秒成片 ✓</div>
                </div>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div style={{ width: 416, height: 734, borderRadius: 24, padding: 8, backgroundColor: "#0F172A", border: `2.5px solid ${S2_MINT}`, boxShadow: `0 24px 56px rgba(0,0,0,0.85), 0 0 32px ${S2_MINT}44`, position: "relative" }}>
                    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 16, overflow: "hidden" }}>
                      <Img src={staticFile(EP11_DEMO_LAST)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                      <Sequence from={108} durationInFrames={70} layout="none">
                        <OffthreadVideo src={staticFile(EP11_DEMO_VID)} startFrom={0} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                      </Sequence>
                      <div style={{ position: "absolute", left: 16, top: 16, padding: "7px 18px", borderRadius: 999, backgroundColor: "rgba(6,11,22,0.9)", border: `1.5px solid ${S2_MINT}`, fontFamily: FONT_SANS, fontSize: 20, fontWeight: 900, color: "#6EE7B7" }}>● 技能实测直出视频</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ width: "100%", height: "100%", padding: "36px 40px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
                <ShockwaveRing frame={frame} at={108} color={S2_MINT} cx={stageW / 2} cy={stageH / 2} maxSize={1080} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 20, width: 560 }}>
                  <div style={{ padding: 8, borderRadius: 16, backgroundColor: "#0F172A", border: `2px solid ${S2_CYAN}` }}>
                    <Img src={staticFile(EP11_CHAR_IMG)} style={{ width: "100%", height: 245, borderRadius: 10, objectFit: "cover", objectPosition: "center top" }} />
                    <div style={{ textAlign: "center", fontFamily: FONT_SANS, fontSize: 20, fontWeight: 900, color: "#E2E8F0", marginTop: 6 }}>图 1 · 人物</div>
                  </div>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 900, color: S2_CYAN }}>+</span>
                  <div style={{ padding: 8, borderRadius: 16, backgroundColor: "#0F172A", border: `2px solid ${S2_MINT}` }}>
                    <Img src={staticFile(EP11_SCENE_IMG)} style={{ width: "100%", height: 245, borderRadius: 10, objectFit: "cover" }} />
                    <div style={{ textAlign: "center", fontFamily: FONT_SANS, fontSize: 20, fontWeight: 900, color: "#E2E8F0", marginTop: 6 }}>图 2 · 场景</div>
                  </div>
                </div>
                <div style={{ width: 486, height: 856, borderRadius: 24, padding: 8, backgroundColor: "#0F172A", border: `2.5px solid ${S2_MINT}`, boxShadow: `0 24px 56px rgba(0,0,0,0.85), 0 0 32px ${S2_MINT}44`, position: "relative" }}>
                  <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 16, overflow: "hidden" }}>
                    <Img src={staticFile(EP11_DEMO_LAST)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                    <Sequence from={108} durationInFrames={70} layout="none">
                      <OffthreadVideo src={staticFile(EP11_DEMO_VID)} startFrom={0} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                    </Sequence>
                    <div style={{ position: "absolute", left: 16, top: 16, padding: "7px 18px", borderRadius: 999, backgroundColor: "rgba(6,11,22,0.9)", border: `1.5px solid ${S2_MINT}`, fontFamily: FONT_SANS, fontSize: 20, fontWeight: 900, color: "#6EE7B7" }}>● 技能实测直出视频</div>
                  </div>
                </div>
                <div style={{ width: 560, padding: "11px 24px", borderRadius: 999, backgroundColor: "rgba(16,185,129,0.16)", border: `1.5px solid ${S2_MINT}`, fontFamily: FONT_SANS, fontSize: 24, fontWeight: 900, color: "#6EE7B7", textAlign: "center", boxSizing: "border-box" }}>1 句大白话直出 5 秒成片 ✓</div>
              </div>
            )}
          </SeamlessCard>

          {/* Act 4 (490..590): Aligned 3D Tilt Card (single subtle tilt, clean slide handoff!) */}
          <SeamlessCard frame={frame} from={490} to={590} mode="slide" innerScale={landscape ? 1.08 : 1}>
            <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sequence from={480} durationInFrames={120} layout="none">
                <AlignedTiltCard
                  title="准备一个 AI 对话应用"
                  tone="cyan"
                  width={cardW}
                  lines={[
                    { text: "1. 不用挑特定品牌，大家都能找到的 AI 工具即可", highlight: true, startFrame: 14 },
                    { text: "2. 只要支持聊天对话框，就能直接打造技能", highlight: true, startFrame: 28 },
                    { text: "3. 零写代码基础，全靠自然中文交流", highlight: false, startFrame: 42 },
                  ]}
                />
              </Sequence>
            </div>
          </SeamlessCard>

          {/* Act 5 (590..675): 3-Device Staggered 3D Flip (3-col row on 16:9, stacked on 9:16) */}
          <SeamlessCard frame={frame} from={590} to={675} mode="slide">
            <div style={{ width: "100%", height: "100%", padding: landscape ? "0 56px" : `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: landscape ? 28 : 24, perspective: 1200 }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: S2_CYAN, textAlign: "center", letterSpacing: 2 }}>MULTI-PLATFORM · 入口全通用</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 52, fontWeight: 900, color: "#FFFFFF", textAlign: "center", marginBottom: 8 }}>任选其一 · 打开就能做</div>
              <div style={{ display: landscape ? "grid" : "flex", gridTemplateColumns: landscape ? "repeat(3, 1fr)" : undefined, flexDirection: landscape ? undefined : "column", gap: landscape ? 22 : 24, width: landscape ? "100%" : CARD_INNER_W, margin: "0 auto" }}>
                {[
                  { icon: "🌐", name: "网页端 AI 工具", tag: "打开浏览器就能用", c: S2_CYAN, at: 592 },
                  { icon: "💻", name: "电脑桌面客户端", tag: "支持联网检索技能", c: S2_INDIGO, at: 612 },
                  { icon: "📱", name: "手机端对话助手", tag: "随时随地都能生成", c: S2_MINT, at: 632 },
                ].map((c, idx) => {
                  const p = spring({ frame: Math.max(0, frame - c.at), fps: EP11_FULL_FPS, config: { damping: 14, stiffness: 200 } });
                  const rotY = interpolate(p, [0, 1], [-85, 0]);
                  return (
                    <div
                      key={idx}
                      style={{
                        width: "100%",
                        padding: landscape ? "34px 26px" : "28px 30px",
                        borderRadius: 22,
                        backgroundColor: "#0F172A",
                        border: `2px solid ${c.c}`,
                        display: "flex",
                        flexDirection: landscape ? "column" : "row",
                        alignItems: landscape ? "flex-start" : "center",
                        justifyContent: "space-between",
                        gap: landscape ? 22 : 0,
                        opacity: p,
                        transform: `rotateY(${rotY}deg) scale(${0.92 + 0.08 * p})`,
                        boxSizing: "border-box",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                        <span style={{ fontSize: 48 }}>{c.icon}</span>
                        <div>
                          <div style={{ fontFamily: FONT_SANS, fontSize: landscape ? 30 : 34, fontWeight: 900, color: "#FFFFFF" }}>{c.name}</div>
                          <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: "#94A3B8", marginTop: 4 }}>{c.tag}</div>
                        </div>
                      </div>
                      <span style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: `${c.c}22`, border: `1.5px solid ${c.c}`, fontFamily: FONT_SANS, fontSize: 22, fontWeight: 900, color: c.c }}>通用 ✓</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </SeamlessCard>

          {/* Act 6 (770..910): Flying Prompt Orb -> "每句话都是指令" */}
          <SeamlessCard frame={frame} from={770} to={910} mode="zoom" innerScale={landscape ? 1.08 : 1}>
            {(() => {
              const lf = frame - 770;
              const orbY = lerp(260, 0, cineT(lf, 0, 28));
              const boom = lf >= 28;
              const bP = boom ? spring({ frame: lf - 28, fps: EP11_FULL_FPS, config: { damping: 12, stiffness: 210 } }) : 0;
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  {!boom && <div style={{ transform: `translateY(${orbY}px)`, padding: "18px 36px", borderRadius: 999, backgroundColor: S2_CYAN, color: "#04101A", fontFamily: FONT_SANS, fontSize: 34, fontWeight: 900, boxShadow: `0 0 42px ${S2_CYAN}` }}>💬 你输入的一句话 ↑</div>}
                  <ShockwaveRing frame={lf} at={28} color={S2_CYAN} cx={stageW / 2} cy={stageH / 2} maxSize={980} />
                  {boom && (
                    <div style={{ width: cardW, transform: `scale(${0.84 + 0.16 * bP}) perspective(1000px) rotateX(6deg)`, padding: "48px 44px", borderRadius: 26, backgroundColor: "#0F172A", border: `2.5px solid ${S2_CYAN}`, boxShadow: `0 24px 64px ${S2_CYAN}33`, textAlign: "center", boxSizing: "border-box" }}>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 900, color: S2_CYAN, letterSpacing: 2 }}>PROMPT = COMMAND</div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 64, fontWeight: 900, color: "#FFFFFF", marginTop: 18, lineHeight: 1.25 }}>输入的每句话<br />都是给 AI 的<span style={{ color: S2_MINT }}> 指令</span></div>
                    </div>
                  )}
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 7 (910..1055): RimLightOrbs + STRICT 3-COLUMN SYMMETRIC GRID */}
          <SeamlessCard frame={frame} from={910} to={1055} mode="slide" bg="#090707" innerScale={landscape ? 0.96 : 1}>
            {(() => {
              const lf = frame - 910;
              const tags = [
                { t: "🎥 镜头运镜", c: S2_CYAN, at: 32 },
                { t: "🏃 动作节拍", c: S2_MINT, at: 44 },
                { t: "🔊 环境声音", c: S2_AMBER, at: 56 },
              ];
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: S2_AMBER, letterSpacing: 2, textAlign: "center" }}>LLM ENGINE · 大模型核心</div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 50, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>自动拆解你的指令意图</div>
                  <div style={{ width: cardW, display: "flex", justifyContent: "center" }}>
                    <Sequence from={900} durationInFrames={165} layout="none">
                      <div style={{ transform: "scale(0.88)" }}>
                        <RimLightOrbs glowStartFrame={18} ringStartFrame={26} />
                      </div>
                    </Sequence>
                  </div>
                  <div style={{ width: cardW, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                    {tags.map((tg, i) => {
                      const p = lf >= tg.at ? spring({ frame: lf - tg.at, fps: EP11_FULL_FPS, config: { damping: 12, stiffness: 240 } }) : 0;
                      return (
                        <div key={i} style={{ padding: "18px 10px", borderRadius: 16, backgroundColor: "#141824", border: `2px solid ${tg.c}`, fontFamily: FONT_SANS, fontSize: 25, fontWeight: 900, color: "#FFFFFF", textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.88 + 0.12 * p})` }}>
                          {tg.t}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 8 (1055..1275): Switch Reversal Drama (Centered & proportional in 16:9, identical in 9:16!) */}
          <SeamlessCard frame={frame} from={1055} to={1275} mode="flip" innerScale={1}>
            {(() => {
              const lf = frame - 1055;
              const isStrong = lf >= 95;
              const switchT = cineT(lf, 90, 104);
              const slash1 = clamp01((lf - 32) / 14);
              const slash2 = clamp01((lf - 55) / 14);
              const weakBar = interpolate(lf, [15, 50], [0, 38], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const strongBar = isStrong ? interpolate(lf, [102, 136], [0, 98], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32 }}>
                  <div style={{ width: cardW, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 900, color: isStrong ? S2_MINT : S2_ROSE }}>{isStrong ? "STRONG MODEL · 强模型" : "WEAK MODEL · 弱模型"}</div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 44, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>{isStrong ? "步骤完整 · 一步到位 ✓" : "拆解太浅 · 漏掉细节"}</div>
                    </div>
                    <div style={{ width: 132, height: 64, borderRadius: 999, padding: 6, backgroundColor: isStrong ? S2_MINT : "#334155", border: "2px solid rgba(255,255,255,0.25)", display: "flex", alignItems: "center", boxSizing: "border-box" }}>
                      <div style={{ width: 48, height: 48, borderRadius: "50%", backgroundColor: "#FFFFFF", transform: `translateX(${switchT * 68}px)` }} />
                    </div>
                  </div>
                  <div style={{ width: cardW, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                    {[{ t: "漏掉镜头运动参数", sl: slash1 }, { t: "动作秒数经常打架", sl: slash2 }].map((c, i) => (
                      <div key={i} style={{ position: "relative", padding: "26px 18px", borderRadius: 18, backgroundColor: isStrong ? "rgba(15,23,42,0.45)" : "rgba(244,63,94,0.14)", border: `2px solid ${isStrong ? "rgba(255,255,255,0.1)" : S2_ROSE}`, opacity: isStrong ? 0.45 : 1 }}>
                        <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>{c.t}</div>
                        {c.sl > 0 && <div style={{ position: "absolute", left: "10%", top: "50%", width: `${c.sl * 80}%`, height: 5, backgroundColor: S2_ROSE, transform: "rotate(-8deg)", borderRadius: 4 }} />}
                      </div>
                    ))}
                  </div>
                  <div style={{ width: cardW, padding: "32px 28px", borderRadius: 22, backgroundColor: "#0E1525", border: "1.5px solid rgba(255,255,255,0.16)", display: "flex", flexDirection: "column", gap: 24, boxSizing: "border-box" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 24, fontWeight: 900, color: "#FDA4AF", marginBottom: 10 }}><span>弱模型完整度</span><span>{Math.round(weakBar)}%</span></div>
                      <div style={{ width: "100%", height: 22, borderRadius: 12, backgroundColor: "#1E293B", overflow: "hidden" }}><div style={{ width: `${weakBar}%`, height: "100%", backgroundColor: S2_ROSE, borderRadius: 12 }} /></div>
                    </div>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 24, fontWeight: 900, color: "#6EE7B7", marginBottom: 10 }}><span>强模型可用度</span><span>{Math.round(strongBar)}%</span></div>
                      <div style={{ width: "100%", height: 22, borderRadius: 12, backgroundColor: "#1E293B", overflow: "hidden" }}><div style={{ width: `${strongBar}%`, height: "100%", backgroundColor: S2_MINT, borderRadius: 12, boxShadow: `0 0 18px ${S2_MINT}` }} /></div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 9 (1275..1360): Hollow -> Solid Chapter 02 */}
          <SeamlessCard frame={frame} from={1275} to={1360} mode="zoom" innerScale={landscape ? 1.18 : 1}>
            {(() => {
              const lf = frame - 1275;
              const solid = lf >= 14;
              const punch = solid ? spring({ frame: lf - 14, fps: EP11_FULL_FPS, config: { damping: 12, stiffness: 250 } }) : interpolate(lf, [0, 14], [0.92, 1.04]);
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 210, fontWeight: 900, lineHeight: 0.95, transform: `scale(${solid ? 0.9 + 0.1 * punch : punch})`, color: solid ? S2_CYAN : "transparent", WebkitTextStroke: solid ? "0px transparent" : `4px ${S2_CYAN}` }}>02</div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 56, fontWeight: 900, color: "#FFFFFF", opacity: solid ? 1 : 0.4 }}>正式开始制作技能</div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 10 (1360..1455): Aligned Tilt Card */}
          <SeamlessCard frame={frame} from={1360} to={1455} mode="slide" innerScale={landscape ? 1.10 : 1}>
            <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sequence from={1350} durationInFrames={115} layout="none">
                <AlignedTiltCard
                  title="实战目标：H3 提示词技能"
                  tone="blue"
                  width={cardW}
                  lines={[
                    { text: "1. 如果本地电脑里还没有现成技能文件", highlight: true, startFrame: 14 },
                    { text: "2. 不用到处翻找仓库，直接叫 AI 帮你搜！", highlight: true, startFrame: 30 },
                  ]}
                />
              </Sequence>
            </div>
          </SeamlessCard>

          {/* Act 11 (1455..1555): Local Folder Scanner */}
          <SeamlessCard frame={frame} from={1455} to={1555} mode="slide" innerScale={landscape ? 1.06 : 1}>
            {(() => {
              const lf = frame - 1455;
              const scanX = Math.sin(lf * 0.25) * 140;
              const foundZero = lf >= 36;
              const goAI = lf >= 62;
              const pGo = goAI ? spring({ frame: lf - 62, fps: EP11_FULL_FPS, config: { damping: 14, stiffness: 220 } }) : 0;
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
                  <div style={{ width: cardW, padding: "48px 36px", borderRadius: 24, backgroundColor: "#0F172A", border: `2px solid ${foundZero ? S2_ROSE : S2_CYAN}`, textAlign: "center", boxSizing: "border-box" }}>
                    <div style={{ fontSize: 64, transform: `translateX(${foundZero ? 0 : scanX}px)` }}>{foundZero ? "📂" : "🔍"}</div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 38, fontWeight: 900, color: foundZero ? "#FDA4AF" : "#FFFFFF", marginTop: 18 }}>{foundZero ? "本地没有现成 H3 技能文件 ×" : "正在扫描本地技能库..."}</div>
                  </div>
                  {goAI && (
                    <div style={{ width: cardW, padding: "22px 24px", borderRadius: 999, backgroundColor: S2_MINT, color: "#04101A", fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, textAlign: "center", boxShadow: `0 0 32px ${S2_MINT}66`, transform: `scale(${0.92 + 0.08 * pGo})`, boxSizing: "border-box" }}>
                      → 直接在对话框让 AI 帮你找 ✓
                    </div>
                  )}
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 12 (1980..2095): Web Switch Flip (Centered & wide in 16:9!) */}
          <SeamlessCard frame={frame} from={1980} to={2095} mode="flip" innerScale={landscape ? 1.06 : 1}>
            {(() => {
              const lf = frame - 1980;
              const webOn = lf >= 45;
              const swP = cineT(lf, 40, 54);
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: webOn ? S2_MINT : S2_ROSE, letterSpacing: 2 }}>{webOn ? "WEB SEARCH · ON" : "LOCAL ONLY · FAILED"}</div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 52, fontWeight: 900, color: "#FFFFFF", marginTop: 10 }}>{webOn ? "加上【联网搜索】再试一次 ✓" : "默认只查本地 · 肯定搜不到"}</div>
                  </div>
                  <div style={{ width: cardW, padding: "36px 34px", borderRadius: 24, backgroundColor: "#0F172A", border: `2.5px solid ${webOn ? S2_MINT : S2_ROSE}`, display: "flex", alignItems: "center", justifyContent: "space-between", boxSizing: "border-box" }}>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>🌐 联网实时搜索</div>
                    <div style={{ width: 140, height: 68, borderRadius: 999, padding: 6, backgroundColor: webOn ? S2_MINT : "#334155", display: "flex", alignItems: "center", boxSizing: "border-box" }}>
                      <div style={{ width: 54, height: 54, borderRadius: "50%", backgroundColor: "#FFFFFF", transform: `translateX(${swP * 74}px)` }} />
                    </div>
                  </div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 13a (2405..2535): EmotionPeakCurve */}
          <SeamlessCard frame={frame} from={2405} to={2535} mode="slide" innerScale={landscape ? 1.06 : 1}>
            <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
              <div style={{ fontFamily: FONT_SANS, fontSize: 48, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>为什么第二次才找到？</div>
              <div style={{ width: cardW, display: "flex", justifyContent: "center" }}>
                <Sequence from={2395} durationInFrames={150} layout="none">
                  <EmotionPeakCurve startFrame={10} peakLabel="加【联网搜索】· 瞬间命中 ✓" />
                </Sequence>
              </div>
            </div>
          </SeamlessCard>

          {/* Act 13b (2535..2655): Causal Bar Race (Centered & wide in 16:9!) */}
          <SeamlessCard frame={frame} from={2535} to={2655} mode="flip" innerScale={landscape ? 1.04 : 1}>
            {(() => {
              const lf = frame - 2535;
              const b1 = interpolate(lf, [0, 26], [0, 15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const b2 = interpolate(lf, [26, 60], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 48, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>指令差别 · 结果天壤之别</div>
                  <div style={{ width: cardW, padding: "28px 30px", borderRadius: 20, backgroundColor: "rgba(244,63,94,0.14)", border: `2px solid ${S2_ROSE}`, boxSizing: "border-box" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: "#FDA4AF", marginBottom: 14 }}><span>✕ 只写「寻找H3技能」</span><span>{Math.round(b1)}%</span></div>
                    <div style={{ width: "100%", height: 24, borderRadius: 12, backgroundColor: "#1E293B" }}><div style={{ width: `${b1}%`, height: "100%", borderRadius: 12, backgroundColor: S2_ROSE }} /></div>
                  </div>
                  <div style={{ width: cardW, padding: "28px 30px", borderRadius: 20, backgroundColor: "rgba(16,185,129,0.16)", border: `2px solid ${S2_MINT}`, boxSizing: "border-box" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: "#6EE7B7", marginBottom: 14 }}><span>✓ 加上「联网搜索」指令</span><span>{Math.round(b2)}%</span></div>
                    <div style={{ width: "100%", height: 24, borderRadius: 12, backgroundColor: "#1E293B" }}><div style={{ width: `${b2}%`, height: "100%", borderRadius: 12, backgroundColor: S2_MINT }} /></div>
                  </div>
                </div>
              );
            })()}
          </SeamlessCard>

          {/* Act 13c (2655..2780): Aligned Tilt Summary */}
          <SeamlessCard frame={frame} from={2655} to={2780} mode="slide" innerScale={landscape ? 1.08 : 1}>
            <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sequence from={2645} durationInFrames={145} layout="none">
                <AlignedTiltCard
                  title="核心秘诀 · 怎么问才管用"
                  tone="cyan"
                  width={cardW}
                  lines={[
                    { text: "1. 你的指令是否足够准确", highlight: true, startFrame: 14 },
                    { text: "2. 你的表达是否足够精准", highlight: true, startFrame: 30 },
                    { text: "3. AI 才能明白你到底要什么 ✓", highlight: true, startFrame: 46 },
                  ]}
                />
              </Sequence>
            </div>
          </SeamlessCard>

          {/* Act 14 (5810..5887): Star Outro */}
          <SeamlessCard frame={frame} from={5810} to={EP11_FULL_FRAMES} mode="zoom" innerScale={landscape ? 1.12 : 1}>
            {(() => {
              const lf = frame - 5810;
              const burst = lf >= 22;
              const bP = burst ? spring({ frame: lf - 22, fps: EP11_FULL_FPS, config: { damping: 12, stiffness: 220 } }) : 0;
              const rays = Array.from({ length: 12 }, (_, i) => i * 30);
              return (
                <div style={{ width: "100%", height: "100%", padding: `0 ${CARD_PAD_X}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
                  <div style={{ position: "relative", width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {burst && rays.map((deg, idx) => (
                      <div key={idx} style={{ position: "absolute", width: 6, height: 42 * bP, borderRadius: 4, backgroundColor: idx % 2 === 0 ? S2_AMBER : S2_CYAN, transform: `rotate(${deg}deg) translateY(-${75 + bP * 60}px)`, opacity: Math.max(0, 1 - (lf - 22) / 42) }} />
                    ))}
                    <div style={{ fontSize: 120, transform: `scale(${burst ? 0.85 + 0.35 * bP : 0.9})` }}>{burst ? "⭐" : "☆"}</div>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 54, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>0 门槛 · 自建 <span style={{ color: S2_MINT }}>H3 技能</span></div>
                  <div style={{ padding: "12px 32px", borderRadius: 999, backgroundColor: burst ? S2_MINT : "#1E293B", color: burst ? "#04101A" : "#94A3B8", fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900 }}>复杂镜头随时对话微调 ✓</div>
                </div>
              );
            })()}
          </SeamlessCard>
        </div>
      </div>

      {/* Floating Focus Pill above stage ONLY in Panoramic 16:9 */}
      {!landscape && st.badge && st.expand <= 0.35 && !inFullCard && (
        <div style={{ position: "absolute", left: "50%", top: stageTop - 76, transform: "translateX(-50%)", padding: "9px 22px", borderRadius: 999, backgroundColor: "rgba(6, 11, 22, 0.92)", border: `1.5px solid ${st.accent}CC`, display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", zIndex: 30 }}>
          <div style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: st.accent }} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>{st.badge}</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 900, color: st.accent }}>全景 16:9</span>
        </div>
      )}
      {landscape && st.badge && st.z <= 1.15 && !inFullCard && (
        <div style={{ position: "absolute", left: stageLeft, top: 132, padding: "8px 20px", borderRadius: 999, backgroundColor: "rgba(6, 11, 22, 0.94)", border: `1.8px solid ${st.accent}CC`, display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", zIndex: 30 }}>
          <div style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: st.accent }} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 20, fontWeight: 900, color: "#FFFFFF" }}>{st.badge}</span>
        </div>
      )}

      <StageOverlayAnnotations frame={frame} left={stageLeft} width={stageW} top={landscape ? 1054 : 1852} compact={landscape} />

      {endFade > 0.01 && <AbsoluteFill style={{ backgroundColor: `rgba(4,7,14,${endFade})`, pointerEvents: "none", zIndex: 90 }} />}
    </AbsoluteFill>
  );
};

export const Ep11PureWorld9x16: React.FC = () => <Ep11PureWorldCore landscape={false} />;
export const Ep11PureWorld16x9: React.FC = () => <Ep11PureWorldCore landscape={true} />;

// =========================================================================
// GRID-ALIGNED HUD LAYER (Shared 9:16 & 16:9)
// =========================================================================
const Ep11PureHudCore: React.FC<{ landscape?: boolean }> = ({ landscape = false }) => {
  const frame = useCurrentFrame();
  const rms = EP11_FULL_RMS[Math.min(EP11_FULL_RMS.length - 1, Math.max(0, frame))] ?? 0;
  const brandOpacity = interpolate(frame, [EP11_FULL_FRAMES - 16, EP11_FULL_FRAMES - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pipOpacity = Math.min(
    frame < 180
      ? 1
      : frame <= 410
      ? interpolate(frame, [168, 180], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [410, 424], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    brandOpacity
  );

  const sub = EP11_FULL_SUBS.find((s) => frame >= s.f0 && frame <= s.f1);
  const avatarSafeMax = EP11_FULL_FRAMES - 3;
  const ringGlow = 12 + rms * 28;
  const progressPct = Math.min(100, (frame / Math.max(1, EP11_FULL_FRAMES - 1)) * 100);

  const renderSubText = (text: string, hi?: string, hiColor?: string) => {
    if (!hi) return <span>{text}</span>;
    const idx = text.indexOf(hi);
    if (idx < 0) return <span>{text}</span>;
    const brightHi = hiColor === "#4F46E5" ? S2_CYAN : hiColor === "#E11D48" ? "#FDA4AF" : "#6EE7B7";
    return (
      <>
        <span>{text.slice(0, idx)}</span>
        <span style={{ color: brightHi }}>{hi}</span>
        <span>{text.slice(idx + hi.length)}</span>
      </>
    );
  };

  // Shared horizontal edge alignment: 52px on 9:16, 232px on 16:9
  const marginX = landscape ? 232 : 52;
  const avatarSize = landscape ? 164 : 172;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent", pointerEvents: "none" }}>
      {/* 1. TOP-CENTER BRAND BADGE */}
      <div style={{ position: "absolute", top: landscape ? 20 : 52, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: brandOpacity }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "7px 24px 7px 9px", borderRadius: 999, backgroundColor: "rgba(6, 11, 22, 0.88)", border: "1.5px solid rgba(255, 255, 255, 0.24)" }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", overflow: "hidden", border: `1.5px solid ${S2_CYAN}CC`, backgroundColor: "#FFFFFF", flexShrink: 0 }}>
            <Img src={staticFile(EP11_PANDA)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <span style={{ fontFamily: FONT_SANS, fontSize: landscape ? 22 : 24, fontWeight: 900, color: "#FFFFFF", letterSpacing: 1.4, whiteSpace: "nowrap" }}>熊猫怪兽AI日记</span>
        </div>
      </div>

      {/* 2. TOP-RIGHT AVATAR (Sits in clean wing on 16:9, locked to right edge on 9:16!) */}
      {pipOpacity > 0.01 && (
        <div style={{ position: "absolute", top: landscape ? 24 : 40, right: landscape ? 34 : marginX, width: avatarSize, height: avatarSize, borderRadius: "50%", padding: 4, background: `linear-gradient(135deg, ${S2_CYAN}, ${S2_MINT}, #38BDF8)`, boxShadow: `0 12px 36px rgba(0,0,0,0.72), 0 0 ${ringGlow}px rgba(34,211,238,${0.28 + rms * 0.45})`, opacity: pipOpacity, transform: `scale(${0.92 + pipOpacity * 0.08})` }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", backgroundColor: "#0E1624" }}>
            <Img src={staticFile(EP11_FULL_AVATAR_LAST)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            {frame < avatarSafeMax && (
              <Sequence from={0} durationInFrames={avatarSafeMax} layout="none">
                <OffthreadVideo src={staticFile(EP11_FULL_AVATAR)} startFrom={0} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              </Sequence>
            )}
          </div>
        </div>
      )}

      {/* 3. BOTTOM SUBTITLE */}
      {sub && (
        <div style={{ position: "absolute", left: marginX, right: marginX, bottom: landscape ? 38 : 128, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: landscape ? "8px 24px" : "10px 28px", borderRadius: 18, backgroundColor: "rgba(5, 9, 18, 0.88)", border: "1.2px solid rgba(255, 255, 255, 0.16)", fontFamily: FONT_SANS, fontSize: landscape ? 36 : 42, fontWeight: 900, color: "#FFFFFF", letterSpacing: 0.8, lineHeight: 1.25, textAlign: "center", whiteSpace: "nowrap" }}>
            {renderSubText(sub.text, sub.hi, sub.hiColor)}
          </div>
        </div>
      )}

      {/* 4. PROGRESS HAIRLINE (Locked to glass stage edges!) */}
      <div style={{ position: "absolute", left: marginX, right: marginX, bottom: landscape ? 18 : 98, height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden", opacity: brandOpacity }}>
        <div style={{ width: `${progressPct}%`, height: "100%", background: `linear-gradient(90deg, ${S2_CYAN}, ${S2_MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

export const Ep11PureHud9x16: React.FC = () => <Ep11PureHudCore landscape={false} />;
export const Ep11PureHud16x9: React.FC = () => <Ep11PureHudCore landscape={true} />;
