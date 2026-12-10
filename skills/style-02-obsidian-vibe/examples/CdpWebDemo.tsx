import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  CDP_DEMO_H,
  CDP_DEMO_LAST_IMG,
  CDP_DEMO_TOTAL_FRAMES,
  CDP_DEMO_VIDEO,
  CDP_DEMO_W,
  CDP_DOM_EVENTS,
  CdpDomEvent,
} from "../../data/cdpDemoData";
import {
  VIEW_CX,
  VIEW_CY,
  WorldCamState,
  sitePt,
} from "../ep04_oneshot_v4/OneShotEngine";
import { FONT_MONO, FONT_SANS, ObsidianBackdrop } from "../ep04_vibe_remake/VibeMotion";

const BOARD_WX = 0;
const BOARD_WY = 0;

/**
 * 实测校准后的 5s -> 45s 真实白球推进曲线（由真实录屏 4 帧校准得出，全程 < 2px 误差死锁白球！）
 * f=383 -> 5s (0.00), f=393 -> 20s (0.375), f=407 -> 39s (0.85), f=419 -> 45s (1.00)
 */
const DRAG_REAL_START_F = 383;
const DRAG_REAL_END_F = 419; // 45s 满格撞线精确帧！

function evalRealSliderProgress(frame: number): number {
  if (frame <= DRAG_REAL_START_F) return 0;
  if (frame >= DRAG_REAL_END_F) return 1;
  return interpolate(
    frame,
    [383, 393, 407, 419],
    [0, 0.375, 0.85, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
}

interface CursorEvalState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  scale: number;
  tiltDeg: number;
  clicking: boolean;
  dragging: boolean;
  dragProgress: number; // 0..1 during 5s->45s drag
  rippleProgress: number | null;
  rippleX: number;
  rippleY: number;
  rippleColor: string;
}

const ACTION_EVENTS = CDP_DOM_EVENTS.filter(
  (e) => e.type === "click" || e.type === "hover" || e.type === "drag"
);

const CURSOR_START_X = 760;
const CURSOR_START_Y = 395;

/**
 * 1) 丝滑慢移物理假鼠标（0.50s~0.80s 柔和阻尼滑动 + 到位稳稳刹停 + 点击 0 帧误差）
 */
function evalCursorPosOnly(frame: number): {
  x: number;
  y: number;
  tiltDeg: number;
  scale: number;
  clicking: boolean;
  dragging: boolean;
  dragProgress: number;
} {
  const easeGlide = Easing.bezier(0.32, 0.04, 0.18, 1);

  let x = CURSOR_START_X;
  let y = CURSOR_START_Y;
  let tiltDeg = 0;
  let scale = 1;
  let clicking = false;
  let dragging = false;
  let dragProgress = 0;

  let prevX = CURSOR_START_X;
  let prevY = CURSOR_START_Y;
  let prevDoneF = 0;

  for (let i = 0; i < ACTION_EVENTS.length; i++) {
    const ev = ACTION_EVENTS[i];
    const arriveF = ev.frame;
    const endX = ev.type === "drag" && ev.endX !== undefined ? ev.endX : ev.x;
    const endY = ev.type === "drag" && ev.endY !== undefined ? ev.endY : ev.y;

    const dxAll = ev.x - prevX;
    const dyAll = ev.y - prevY;
    const dist = Math.hypot(dxAll, dyAll);

    const desiredDur =
      dist < 8 ? 1 : Math.round(Math.max(15, Math.min(25, 14 + dist / 42)));
    const maxAvail = Math.max(8, arriveF - prevDoneF - 6);
    const moveDur = dist < 8 ? 1 : Math.min(desiredDur, maxAvail);
    const departF = arriveF - moveDur;

    if (frame < departF) {
      x = prevX;
      y = prevY;
      break;
    }

    if (frame >= departF && frame < arriveF) {
      if (dist < 4) {
        x = ev.x;
        y = ev.y;
      } else {
        const u = (frame - departF) / Math.max(1, moveDur);
        const e = easeGlide(u);
        const nx = -dyAll / dist;
        const ny = dxAll / dist;
        const arc = Math.min(34, Math.max(6, dist * 0.11)) * Math.sin(Math.PI * u);
        x = prevX + dxAll * e + nx * arc;
        y = prevY + dyAll * e + ny * arc;
        tiltDeg = Math.max(-10, Math.min(10, (dxAll / 220) * 7.5)) * Math.sin(Math.PI * u);
      }
      break;
    }

    if (ev.type === "drag" && ev.endFrame !== undefined) {
      if (frame >= ev.frame && frame <= ev.endFrame) {
        // 用实测校准的滑块白球轨迹，保证 5s -> 9s -> 20s -> 39s -> 45s 每一帧死死吸在白球上！
        const p = evalRealSliderProgress(frame);
        x = ev.x + (endX - ev.x) * p;
        y = ev.y + (endY - ev.y) * p;
        dragging = frame <= DRAG_REAL_END_F + 2;
        dragProgress = p;
        scale = dragging ? 0.84 : interpolate(frame - DRAG_REAL_END_F, [2, 6], [0.84, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        tiltDeg = dragging ? -6 : 0;
        break;
      }
      if (frame > ev.endFrame && frame <= ev.endFrame + 6) {
        const du = (frame - ev.endFrame) / 6;
        x = endX;
        y = endY;
        dragProgress = 1;
        scale = interpolate(du, [0, 0.5, 1], [0.92, 1.04, 1]);
      }
    }

    x = endX;
    y = endY;
    prevX = endX;
    prevY = endY;
    prevDoneF = ev.type === "drag" && ev.endFrame !== undefined ? ev.endFrame : ev.frame;
  }

  for (const ev of ACTION_EVENTS) {
    if (ev.type === "click") {
      const dt = frame - ev.frame;
      if (dt >= 0 && dt <= 8) {
        clicking = dt <= 3;
        scale = interpolate(dt, [0, 2, 5, 8], [1, 0.78, 1.06, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
      }
    }
  }

  return { x, y, tiltDeg, scale, clicking, dragging, dragProgress };
}

function evalHumanCursor(frame: number): CursorEvalState {
  const cur = evalCursorPosOnly(frame);
  const prev = evalCursorPosOnly(Math.max(0, frame - 1));
  const vx = cur.x - prev.x;
  const vy = cur.y - prev.y;
  const speed = Math.hypot(vx, vy);

  let rippleProgress: number | null = null;
  let rippleX = cur.x;
  let rippleY = cur.y;
  let rippleColor = "#2DD4BF";

  for (const ev of ACTION_EVENTS) {
    if (ev.type === "click") {
      const dt = frame - ev.frame;
      if (dt >= 0 && dt <= 18) {
        rippleProgress = dt / 18;
        rippleX = ev.x;
        rippleY = ev.y;
        rippleColor = ev.accent;
      }
    } else if (ev.type === "drag") {
      const dt = frame - ev.frame;
      if (dt >= 0 && dt <= 14) {
        rippleProgress = dt / 14;
        rippleX = ev.x;
        rippleY = ev.y;
        rippleColor = ev.accent;
      }
    }
  }

  return {
    ...cur,
    vx,
    vy,
    speed,
    rippleProgress,
    rippleX,
    rippleY,
    rippleColor,
  };
}

/**
 * 2) 「平时稳拍不头晕 + 12秒拉 45s 唯一大招贴身跟拍」混合电影运镜算法！
 * - 常规点击段（模型/模式/9:16/16:9/720P/资产）：采用稳如滑轨的区域固定机位（zoom 1.56~1.72，0°水平零歪头），
 *   绝不跟着小范围点选乱晃，让丝滑慢移鼠标当主角，100% 不头晕！
 * - 唯独在 12.4s~14.9s（frame 370..446）按住白球拖动 5s -> 45s 时：
 *   镜头瞬间推入 2.30x 电影微距 + 全程紧跟鼠标和白球横移跟拍 + 撞线 45s 瞬间触发满格微推与 1 帧微震！
 */
function getHybridCamTarget(f: number): {
  x: number;
  y: number;
  z: number;
  isHeroFollow: boolean;
} {
  const cursor = evalCursorPosOnly(f);

  // 阶段 A：开场全景稳拍 (0..26f)
  if (f < 26) {
    const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, 640, 295, CDP_DEMO_W);
    return { x: pt.x, y: pt.y, z: 1.06, isHeroFollow: false };
  }

  // 阶段 B：模型下拉菜单稳拍 (26..126f) —— 居中包住左侧水晶玻璃卡 + 右侧模型下拉，四周留足安全余量
  if (f < 126) {
    const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, 580, 395, CDP_DEMO_W);
    return { x: pt.x, y: pt.y, z: 1.50, isHeroFollow: false };
  }

  // 阶段 C：模式选择下拉稳拍 (126..242f) —— 整块模式菜单 + 右侧动态引线玻璃卡稳稳居中
  if (f < 242) {
    const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, 548, 405, CDP_DEMO_W);
    return { x: pt.x, y: pt.y, z: 1.66, isHeroFollow: false };
  }

  // 阶段 D：参数面板点击稳拍 (242..368f) —— 左侧放大变形线框水晶卡 + 右侧参数面板完整对称居中
  if (f < 368) {
    const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, 695, 485, CDP_DEMO_W);
    return { x: pt.x, y: pt.y, z: 1.50, isHeroFollow: false };
  }

  // ★ 阶段 E（全片唯一大招！12.3s~14.9s / frame 368..446）：
  // 镜头推入 2.30x 微距 + 贴身跟随鼠标与白球从 5s 一路横移拉满 45s！
  if (f < 448) {
    // 撞线 45s 瞬间（frame 419）附带 +0.09x 满格锁定推进感
    const lockPunch =
      f >= DRAG_REAL_END_F && f <= DRAG_REAL_END_F + 26
        ? interpolate(
            f - DRAG_REAL_END_F,
            [0, 5, 26],
            [0, 0.1, 0.03],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : 0;
    const followX = Math.max(630, Math.min(890, cursor.x + 18));
    const followY = 588; // 稳稳把时长滑块 + 45s 悬浮气泡 + 上方胶囊框在画面黄金中线
    const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, followX, followY, CDP_DEMO_W);
    return { x: pt.x, y: pt.y, z: 2.28 + lockPunch, isHeroFollow: true };
  }

  // 阶段 F：温和拉回稳拍左侧「资产」管理库 (448..506f)
  if (f < 506) {
    const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, 290, 245, CDP_DEMO_W);
    return { x: pt.x, y: pt.y, z: 1.56, isHeroFollow: false };
  }

  // 阶段 G：尾声全景呼吸收口 (506..544f)
  const pt = sitePt(BOARD_WX, BOARD_WY, CDP_DEMO_H, 640, 295, CDP_DEMO_W);
  return { x: pt.x, y: pt.y, z: 1.06, isHeroFollow: false };
}

/** 预计算全片 544 帧超顺滑阻尼机位（平时零歪头零乱晃，大招段贴身跟拍 + 撞线微震） */
const BAKED_HYBRID_CAM: WorldCamState[] = (() => {
  const list: WorldCamState[] = [];
  const init = getHybridCamTarget(0);
  let cx = init.x;
  let cy = init.y;
  let cz = init.z;
  let vx = 0;
  let vy = 0;
  let vz = 0;

  for (let f = 0; f < CDP_DEMO_TOTAL_FRAMES; f++) {
    const t = getHybridCamTarget(f);
    // 平时柔和稳缓（极不晕），大招跟拍段反应灵敏紧咬白球！
    const kPos = t.isHeroFollow ? 0.095 : 0.048;
    const dampPos = t.isHeroFollow ? 0.68 : 0.74;
    const kZoom = t.isHeroFollow ? 0.068 : 0.045;
    const dampZoom = 0.75;

    vx = (vx + (t.x - cx) * kPos) * dampPos;
    vy = (vy + (t.y - cy) * kPos) * dampPos;
    vz = (vz + (t.z - cz) * kZoom) * dampZoom;
    cx += vx;
    cy += vy;
    cz += vz;

    // ★ 45s 向上爬升专属镜头动态微震：
    // 1) 拖动爬坡段（f=386..418）：随进度 p 越高，产生极克制递增的“引擎爬坡微颤”（0.4px -> 2.0px），拉出向上冲刺张力！
    // 2) 撞线 45s 满格瞬间（f=419..430）：来一下干脆的电影冲击微震（6.5px 快速衰减），爽感爆棚！
    let shakeX = 0;
    let shakeY = 0;
    if (f >= DRAG_REAL_START_F + 3 && f < DRAG_REAL_END_F) {
      const pClimb = evalRealSliderProgress(f);
      const climbAmp = 0.5 + pClimb * 1.9;
      shakeX = Math.sin(f * 2.7) * climbAmp;
      shakeY = Math.cos(f * 3.5) * climbAmp * 0.85;
    } else {
      const dtHit = f - DRAG_REAL_END_F;
      if (dtHit >= 0 && dtHit <= 12) {
        const decay = Math.exp(-dtHit * 0.34) * 6.8;
        shakeX = Math.sin(dtHit * 3.2) * decay;
        shakeY = Math.cos(dtHit * 4.1) * decay * 0.78;
      }
    }

    // 平时绝对水平 0°（完全不头晕），仅大招向上爬升拖动时带极克制随动微倾 + 撞线微仰
    const hitTilt =
      f >= DRAG_REAL_END_F && f <= DRAG_REAL_END_F + 10
        ? Math.sin((f - DRAG_REAL_END_F) * 1.4) * Math.exp(-(f - DRAG_REAL_END_F) * 0.35) * 1.1
        : 0;
    const bankDeg = t.isHeroFollow
      ? Math.max(-1.6, Math.min(1.6, -vx * 0.065 + hitTilt))
      : 0;

    list.push({
      x: cx + shakeX,
      y: cy + shakeY,
      z: cz,
      bankDeg,
      speed: Math.min(1, Math.hypot(vx, vy) / 28),
    });
  }
  return list;
})();

/**
 * 3) 纯 2px 发光圆角贴边 DOM 框线（严禁顶部黑底标签遮盖网页文字！）
 */
const ExactDomOutline: React.FC<{
  ev: CdpDomEvent;
  activeUntilFrame: number;
  frame: number;
}> = ({ ev, activeUntilFrame, frame }) => {
  if (ev.type === "cam") return null;
  const startF = ev.frame - 2;
  const endF = activeUntilFrame;
  if (frame < startF || frame > endF) return null;

  const fadeIn = interpolate(frame, [startF, startF + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [endF - 4, endF], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const pulse = 0.8 + 0.2 * Math.sin((frame - ev.frame) * 0.28);
  const pop = interpolate(frame, [startF, startF + 5], [1.045, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const pad = 2;
  const r = ev.rect;

  // 45s 撞线爆发瞬间让金橙边框瞬间提亮到白金高光！
  const hitBoost =
    ev.id === "drag_45s" && frame >= DRAG_REAL_END_F && frame <= DRAG_REAL_END_F + 18
      ? interpolate(frame - DRAG_REAL_END_F, [0, 3, 18], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: r.x - pad,
        top: r.y - pad,
        width: r.w + pad * 2,
        height: r.h + pad * 2,
        borderRadius: r.h >= 56 ? 12 : 9,
        border: `2px solid ${hitBoost > 0.35 ? "#FEF3C7" : ev.accent}`,
        boxShadow: `0 0 ${14 * pulse + hitBoost * 24}px ${ev.accent}, inset 0 0 ${10 + hitBoost * 16}px ${ev.accent}33`,
        opacity,
        transform: `scale(${pop})`,
        transformOrigin: "center center",
        pointerEvents: "none",
        zIndex: 62,
      }}
    />
  );
};

/**
 * 4) ★ 全片唯一大招专属特效层（仅在 12.3s~14.9s 拉动 5s -> 45s 时触发！）
 * 包含：
 *  a) 聚光暗场遮罩（周围柔和压暗 34%，滑块成为绝对舞台中心）；
 *  b) 充能金粉微粒子（随白球拉动从尾端轻盈逸出 10 颗细光点，科技充能感）；
 *  c) 45s 撞线满格流光扫光 + 双层能量光环 + 右侧零遮字 `MAX 45s` 高亮微脉冲标！
 */
const Drag45sHeroFx: React.FC<{
  frame: number;
  cursor: CursorEvalState;
}> = ({ frame, cursor }) => {
  const fxStart = 370;
  const fxEnd = 448;
  if (frame < fxStart || frame > fxEnd) return null;

  const dragEv = CDP_DOM_EVENTS.find((e) => e.id === "drag_45s")!;
  const r = dragEv.rect;
  const p = evalRealSliderProgress(frame);

  // 整体聚光强度（进入柔和压暗、结束优雅淡出）
  const spotIn = interpolate(frame, [fxStart, fxStart + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const spotOut = interpolate(frame, [fxEnd - 10, fxEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const spotAlpha = Math.min(spotIn, spotOut);

  // 滑块白球当前精确位置
  const knobX = dragEv.x + ((dragEv.endX ?? dragEv.x) - dragEv.x) * p;
  const knobY = dragEv.y;

  // 撞线 45s 爆发进度 (frame 419..442)
  const hitDt = frame - DRAG_REAL_END_F;
  const isHit = hitDt >= 0 && hitDt <= 24;
  const hitRing1 = isHit ? Math.min(1, hitDt / 16) : 0;
  const hitRing2 = hitDt >= 3 && hitDt <= 24 ? Math.min(1, (hitDt - 3) / 18) : 0;
  const sweepU = hitDt >= 0 && hitDt <= 14 ? hitDt / 14 : -1;

  // 充能金粉微粒子（纯确定性计算，随白球实时拖拽向后飘散，极克制优雅）
  const particles =
    frame >= DRAG_REAL_START_F && frame <= DRAG_REAL_END_F + 14
      ? Array.from({ length: 10 }, (_, idx) => {
          const seed = idx * 1.73 + 0.5;
          const age = ((frame - DRAG_REAL_START_F + idx * 3.7) % 14) / 14;
          const active = frame <= DRAG_REAL_END_F || age > 0.35;
          if (!active) return null;
          const px = knobX - 8 - age * (26 + (idx % 4) * 11);
          const py = knobY + Math.sin(seed * 5.2 + age * 4) * (4 + age * 14);
          const size = (1 - age) * (idx % 3 === 0 ? 5.2 : 3.4);
          const alpha = Math.sin(Math.PI * age) * (0.45 + 0.55 * p);
          return { px, py, size, alpha, gold: idx % 2 === 0 };
        }).filter(Boolean)
      : [];

  // 右上方唯一水晶玻璃微标（位于 45s 输入框正上方空白区，绝不压 480P/720P/1080P 且零信息重复！）
  const liveSec = Math.round(5 + 40 * p);
  const durMaxed = hitDt >= 0;
  const tagEnter = interpolate(frame, [DRAG_REAL_START_F - 2, DRAG_REAL_START_F + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const tagPop =
    hitDt >= 0 && hitDt <= 12
      ? interpolate(hitDt, [0, 4, 12], [1, 1.15, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const tagAlpha = tagEnter * spotOut;

  return (
    <>
      {/* 1) 电影聚光暗场（利用 SVG mask 精准镂空滑块 + 上方 45s 气泡区域，周边柔暗 34%） */}
      <svg
        width={CDP_DEMO_W}
        height={CDP_DEMO_H}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 55,
          opacity: spotAlpha,
        }}
      >
        <defs>
          <mask id="sliderSpotMask">
            <rect width={CDP_DEMO_W} height={CDP_DEMO_H} fill="white" />
            <rect
              x={r.x - 14}
              y={r.y - 48}
              width={r.w + 28}
              height={r.h + 62}
              rx={18}
              fill="black"
            />
          </mask>
        </defs>
        <rect
          width={CDP_DEMO_W}
          height={CDP_DEMO_H}
          fill="rgba(3, 6, 14, 0.38)"
          mask="url(#sliderSpotMask)"
        />
      </svg>

      {/* 2) 随白球拉动增强的充能暖金背光 + 金粉微粒子 */}
      <div
        style={{
          position: "absolute",
          left: knobX - 42,
          top: knobY - 26,
          width: 84,
          height: 52,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(251,191,36,${0.25 + p * 0.42}) 0%, rgba(245,158,11,0) 72%)`,
          pointerEvents: "none",
          zIndex: 63,
          opacity: spotAlpha,
        }}
      />

      {particles.map((pt, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pt!.px - pt!.size / 2,
            top: pt!.py - pt!.size / 2,
            width: pt!.size,
            height: pt!.size,
            borderRadius: "50%",
            backgroundColor: pt!.gold ? "#FDE68A" : "#F59E0B",
            boxShadow: `0 0 8px ${pt!.gold ? "#FEF3C7" : "#F59E0B"}`,
            opacity: pt!.alpha * spotAlpha,
            pointerEvents: "none",
            zIndex: 64,
          }}
        />
      ))}

      {/* 3) 45s 撞线满格：沿着整条滑块边框高速掠过的白金扫光 */}
      {sweepU >= 0 && (
        <div
          style={{
            position: "absolute",
            left: r.x - 2,
            top: r.y - 2,
            width: r.w + 4,
            height: r.h + 4,
            borderRadius: 10,
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: 65,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -20,
              left: interpolate(sweepU, [0, 1], [-120, r.w + 80]),
              width: 90,
              height: r.h + 44,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(254,243,199,0.55) 50%, rgba(255,255,255,0) 100%)",
              transform: "skewX(-24deg)",
            }}
          />
        </div>
      )}

      {/* 4) 45s 撞线满格：白球处双层爆发能量光环 */}
      {isHit && (
        <>
          <div
            style={{
              position: "absolute",
              left: (dragEv.endX ?? knobX) - (10 + hitRing1 * 48),
              top: knobY - (10 + hitRing1 * 48),
              width: (10 + hitRing1 * 48) * 2,
              height: (10 + hitRing1 * 48) * 2,
              borderRadius: "50%",
              border: `2.5px solid #FEF3C7`,
              boxShadow: "0 0 22px #F59E0B",
              opacity: (1 - hitRing1) * 0.95,
              pointerEvents: "none",
              zIndex: 66,
            }}
          />
          {hitRing2 > 0 && (
            <div
              style={{
                position: "absolute",
                left: (dragEv.endX ?? knobX) - (12 + hitRing2 * 68),
                top: knobY - (12 + hitRing2 * 68),
                width: (12 + hitRing2 * 68) * 2,
                height: (12 + hitRing2 * 68) * 2,
                borderRadius: "50%",
                border: `1.5px solid #F59E0B`,
                opacity: (1 - hitRing2) * 0.72,
                pointerEvents: "none",
                zIndex: 66,
              }}
            />
          )}
        </>
      )}

      {/* 5) 向上爬升爆点强化微标（仅用于 45s 核心爬升爆发：随进度向上微微抬升 + 撞线弹性放光锁定 MAX 45s！） */}
      {tagAlpha > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: r.x + r.w - 118,
            top: r.y - 34 - p * 6,
            padding: "5px 13px",
            borderRadius: 99,
            background: durMaxed
              ? "linear-gradient(125deg, #F59E0B 0%, #FEF3C7 100%)"
              : "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(20,27,45,0.72) 100%)",
            backdropFilter: durMaxed ? undefined : "blur(16px) saturate(145%)",
            WebkitBackdropFilter: durMaxed ? undefined : "blur(16px) saturate(145%)",
            border: durMaxed
              ? "1.5px solid #FFFFFF"
              : "1px solid rgba(251,191,36,0.65)",
            color: durMaxed ? "#090D18" : "#FEF3C7",
            fontFamily: FONT_MONO,
            fontSize: durMaxed ? 13 : 12,
            fontWeight: 900,
            letterSpacing: 0.8,
            boxShadow: durMaxed
              ? "0 0 28px rgba(245,158,11,0.95), 0 0 12px rgba(255,255,255,0.75)"
              : "0 8px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.35)",
            transform: `scale(${tagPop * (1 + p * 0.08)}) translateY(${(1 - tagEnter) * 8}px)`,
            opacity: tagAlpha,
            pointerEvents: "none",
            zIndex: 68,
            whiteSpace: "nowrap",
          }}
        >
          {durMaxed ? "MAX · 45s ↑" : `↑ ${String(liveSec).padStart(2, "0")}s`}
        </div>
      )}
    </>
  );
};

/**
 * 4.5) ★ 终极定版 VisionOS 零复读「增量信息」水晶毛玻璃浮卡 + 1px 动态引线系统
 * 黄金法则：
 * - 绝不把网页上已有的参数原样抄一遍当复读机！
 * - 绝不出现任何第三方 APP 名字！
 * - 只补“网页上没写、观众最想知道的行业对比 / 人话场景 / 省积分技巧”！
 */
const SpatialGlassCallouts: React.FC<{ frame: number }> = ({ frame }) => {
  const cardMotion = (startF: number, endF: number) => {
    if (frame < startF || frame > endF) return null;
    const dt = frame - startF;
    const enter = interpolate(dt, [0, 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.35)),
    });
    const fadeIn = interpolate(dt, [0, 6], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const fadeOut = interpolate(frame, [endF - 7, endF], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const sheenU = dt >= 3 && dt <= 22 ? (dt - 3) / 19 : -1;
    return {
      opacity: Math.min(fadeIn, fadeOut),
      enter,
      sheenU,
    };
  };

  const c1 = cardMotion(50, 134);
  const c2 = cardMotion(146, 238);
  const c3 = cardMotion(264, 372);

  const to916 = interpolate(frame, [290, 300], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.25)),
  });
  const back169 = interpolate(frame, [320, 330], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.25)),
  });
  const ratioMorph = Math.max(0, Math.min(1, to916 - back169));
  const boxW = interpolate(ratioMorph, [0, 1], [94, 52]);
  const boxH = interpolate(ratioMorph, [0, 1], [52, 84]);
  const isRes720 = frame >= 348;

  // 卡 2：只针对当前鼠标指到的模式，实时吐出 1 句纯人话玩法（绝不把 3 个菜单名再复读一遍！）
  const activeModeIdx =
    frame >= 172 && frame < 198 ? 1 : frame >= 198 && frame < 227 ? 2 : 0;
  const modeAnchorY = activeModeIdx === 0 ? 392 : activeModeIdx === 1 ? 435 : 479;
  const modeSwitchF = activeModeIdx === 1 ? 172 : activeModeIdx === 2 ? 198 : frame >= 227 ? 227 : 146;
  const modeTextIn = interpolate(frame - modeSwitchF, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const modeTips = [
    {
      kicker: "怎么用",
      headline: "多素材一键锁主角",
      desc: "人物、场景、声音一起喂，整段不换脸",
    },
    {
      kicker: "怎么用",
      headline: "两张图自动补运镜",
      desc: "放进开头和结尾，中间转场丝滑衔接",
    },
    {
      kicker: "怎么用",
      headline: "局部换人换背景",
      desc: "原镜头动作保留，满意画面不用重抽",
    },
  ];
  const curModeTip = modeTips[activeModeIdx];

  const crystalBox = (accent: string): React.CSSProperties => ({
    position: "absolute",
    borderRadius: 18,
    overflow: "hidden",
    background:
      "linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(20, 28, 46, 0.56) 48%, rgba(10, 14, 26, 0.48) 100%)",
    backdropFilter: "blur(22px) saturate(145%)",
    WebkitBackdropFilter: "blur(22px) saturate(145%)",
    borderTop: "1.2px solid rgba(255, 255, 255, 0.42)",
    borderLeft: "1.2px solid rgba(255, 255, 255, 0.28)",
    borderRight: "1px solid rgba(255, 255, 255, 0.12)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.10)",
    boxShadow: `0 22px 54px rgba(0, 0, 0, 0.56), 0 0 28px ${accent}2C, inset 0 1px 0 rgba(255, 255, 255, 0.45)`,
    pointerEvents: "none",
    zIndex: 67,
  });

  const renderHairline = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    opacity: number
  ) => (
    <svg
      width={CDP_DEMO_W}
      height={CDP_DEMO_H}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 66,
        opacity,
      }}
    >
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth="1.4"
        strokeOpacity="0.82"
      />
      <circle cx={x1} cy={y1} r="5.5" fill={color} fillOpacity="0.28" />
      <circle cx={x1} cy={y1} r="2.6" fill="#FFFFFF" />
      <circle cx={x2} cy={y2} r="2.2" fill={color} />
    </svg>
  );

  const renderSheen = (sheenU: number, w: number, h: number) =>
    sheenU >= 0 ? (
      <div
        style={{
          position: "absolute",
          top: -30,
          left: interpolate(sheenU, [0, 1], [-110, w + 80]),
          width: 72,
          height: h + 60,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.24) 50%, rgba(255,255,255,0) 100%)",
          transform: "skewX(-24deg)",
          pointerEvents: "none",
        }}
      />
    ) : null;

  return (
    <>
      {/* 浮卡 1：行业降维对比（网页写 45秒，浮卡只补网页没写的「×4.5倍对比」，零复读！） */}
      {c1 && (
        <>
          {renderHairline(488, 405, 466, 405, "#F59E0B", c1.opacity)}
          <div
            style={{
              ...crystalBox("#F59E0B"),
              left: 274,
              top: 368,
              width: 192,
              padding: "13px 15px 14px",
              opacity: c1.opacity,
              transform: `translateX(${(1 - c1.enter) * 14}px) scale(${0.92 + 0.08 * c1.enter})`,
              transformOrigin: "right center",
            }}
          >
            {renderSheen(c1.sheenU, 192, 108)}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: "#FBBF24",
                  boxShadow: "0 0 8px #F59E0B",
                }}
              />
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: "#FDE68A",
                  letterSpacing: 0.6,
                }}
              >
                对比常见模型
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginBottom: 6 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 14, fontWeight: 800, color: "rgba(255,255,255,0.88)" }}>
                单镜时长
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 28,
                  fontWeight: 900,
                  color: "#FDE68A",
                  lineHeight: 1,
                }}
              >
                ×4.5倍
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 11.5,
                fontWeight: 600,
                color: "rgba(226, 232, 240, 0.84)",
              }}
            >
              告别 5~10 秒碎片拼接
            </div>
          </div>
        </>
      )}

      {/* 浮卡 2：纯人话玩法翻译（绝不复读菜单列表，鼠标指谁只给 1 句大白话用法！） */}
      {c2 && (
        <>
          {renderHairline(494, modeAnchorY, 520, modeAnchorY, "#A78BFA", c2.opacity)}
          <div
            style={{
              ...crystalBox("#A78BFA"),
              left: 520,
              top: modeAnchorY - 46,
              width: 214,
              padding: "13px 15px",
              opacity: c2.opacity,
              transform: `translateX(${(1 - c2.enter) * -14}px) scale(${0.92 + 0.08 * c2.enter})`,
              transformOrigin: "left center",
            }}
          >
            {renderSheen(c2.sheenU, 214, 98)}
            <div
              style={{
                opacity: modeTextIn,
                transform: `translateY(${(1 - modeTextIn) * 6}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: "#DDD6FE",
                  letterSpacing: 0.8,
                  marginBottom: 5,
                }}
              >
                {curModeTip.kicker}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 17,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.2,
                  marginBottom: 5,
                }}
              >
                {curModeTip.headline}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: "rgba(226, 232, 240, 0.82)",
                  lineHeight: 1.38,
                }}
              >
                {curModeTip.desc}
              </div>
            </div>
          </div>
        </>
      )}

      {/* 浮卡 3：通用画幅场景 + 实时变形视觉线框（绝不复读数字、绝不提任何外部 APP 名！） */}
      {c3 && (
        <>
          {renderHairline(592, 466, 568, 466, "#2DD4BF", c3.opacity)}
          <div
            style={{
              ...crystalBox("#2DD4BF"),
              left: 366,
              top: 396,
              width: 202,
              padding: "13px 15px 14px",
              opacity: c3.opacity,
              transform: `translateX(${(1 - c3.enter) * 14}px) scale(${0.92 + 0.08 * c3.enter})`,
              transformOrigin: "right center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 9,
            }}
          >
            {renderSheen(c3.sheenU, 202, 168)}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: "#99F6E4",
                  letterSpacing: 0.6,
                }}
              >
                成片观感
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#CCFBF1",
                }}
              >
                {ratioMorph > 0.5 ? "手机满屏" : "电影横屏"}
              </span>
            </div>

            {/* 丝滑变形发光画框：内部直接给场景词，绝不抄页面上的 9:16/16:9！ */}
            <div
              style={{
                height: 88,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: boxW,
                  height: boxH,
                  borderRadius: 10,
                  border: "2px solid #5EEAD4",
                  background:
                    "linear-gradient(145deg, rgba(45, 212, 191, 0.24) 0%, rgba(15, 118, 110, 0.14) 100%)",
                  boxShadow: "0 0 22px rgba(45, 212, 191, 0.45), inset 0 1px 0 rgba(255,255,255,0.45)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_SANS,
                  fontSize: 13.5,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 0.6,
                  textShadow: "0 0 10px rgba(45,212,191,0.8)",
                }}
              >
                {ratioMorph > 0.5 ? "竖屏" : "宽银幕"}
              </div>
            </div>

            <div
              style={{
                width: "100%",
                padding: "6px 10px",
                borderRadius: 9,
                background: isRes720 ? "rgba(45, 212, 191, 0.24)" : "rgba(255, 255, 255, 0.06)",
                border: isRes720
                  ? "1px solid rgba(153, 246, 228, 0.72)"
                  : "1px solid rgba(255, 255, 255, 0.10)",
                textAlign: "center",
                fontFamily: FONT_SANS,
                fontSize: 11.5,
                fontWeight: 800,
                color: isRes720 ? "#99F6E4" : "rgba(226,232,240,0.82)",
              }}
            >
              {isRes720 ? "试片极速 · 更省积分 ✓" : "一键切换不同构图"}
            </div>
          </div>
        </>
      )}
    </>
  );
};

/**
 * 5) 苹果发布会级高清矢量物理鼠标 + 丝滑移动轻柔光轨
 */
const ProStudioCursor: React.FC<{
  frame: number;
  state: CursorEvalState;
  accent: string;
}> = ({ frame, state, accent }) => {
  const { x, y, speed, scale, tiltDeg, clicking, dragging, rippleProgress, rippleX, rippleY, rippleColor } =
    state;

  const showTrail = speed > 2.5 && !dragging;
  const trailPts = showTrail
    ? [1, 2, 3, 4, 5].map((lag) => {
        const p = evalCursorPosOnly(Math.max(0, frame - lag * 0.85));
        return { x: p.x, y: p.y, lag };
      })
    : [];

  return (
    <>
      {showTrail && (
        <svg
          width={CDP_DEMO_W}
          height={CDP_DEMO_H}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 74,
          }}
        >
          <defs>
            <linearGradient
              id="cursorGlideGrad"
              x1={trailPts[trailPts.length - 1].x}
              y1={trailPts[trailPts.length - 1].y}
              x2={x}
              y2={y}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={accent} stopOpacity="0" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <polyline
            points={[
              ...trailPts
                .slice()
                .reverse()
                .map((p) => `${p.x + 2},${p.y + 2}`),
              `${x + 2},${y + 2}`,
            ].join(" ")}
            fill="none"
            stroke="url(#cursorGlideGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* 点击瞬间：精致单圈扩散光环 + 5 颗极细腻克制微星芒（全部长在焦点上，让点击不干瘪！） */}
      {rippleProgress !== null && (
        <>
          <div
            style={{
              position: "absolute",
              left: rippleX - (10 + rippleProgress * 30),
              top: rippleY - (10 + rippleProgress * 30),
              width: (10 + rippleProgress * 30) * 2,
              height: (10 + rippleProgress * 30) * 2,
              borderRadius: "50%",
              border: `2px solid ${rippleColor}`,
              boxShadow: `0 0 16px ${rippleColor}`,
              opacity: (1 - rippleProgress) * 0.92,
              pointerEvents: "none",
              zIndex: 76,
            }}
          />
          {[0, 1, 2, 3, 4].map((idx) => {
            const ang = (idx / 5) * Math.PI * 2 + 0.45;
            const dist = 10 + rippleProgress * 32;
            const sz = (1 - rippleProgress) * 4.4;
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: rippleX + Math.cos(ang) * dist - sz / 2,
                  top: rippleY + Math.sin(ang) * dist - sz / 2,
                  width: sz,
                  height: sz,
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  boxShadow: `0 0 8px ${rippleColor}`,
                  opacity: (1 - rippleProgress) * 0.85,
                  pointerEvents: "none",
                  zIndex: 77,
                }}
              />
            );
          })}
        </>
      )}

      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `rotate(${tiltDeg}deg) scale(${scale})`,
          transformOrigin: "0px 0px",
          pointerEvents: "none",
          zIndex: 80,
          filter: dragging
            ? "drop-shadow(0 0 10px rgba(251,191,36,0.75)) drop-shadow(0 3px 6px rgba(0,0,0,0.85))"
            : "drop-shadow(0 5px 10px rgba(0,0,0,0.8))",
        }}
      >
        <svg width="30" height="34" viewBox="0 0 30 34" fill="none">
          <path
            d="M2.2 1.8 L2.2 26.8 L8.7 20.6 L13.4 30.8 L17.4 29.0 L12.7 18.8 L21.6 18.8 Z"
            fill={clicking || dragging ? "#F59E0B" : "#0B1120"}
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
};

/**
 * 6) 主世界合成（1350×1800 超采样）
 * 极简居中 × 悬浮玻璃薄膜屏质感：
 * - 四周干净暗场，把 100% 视觉质感、背光呼吸、双重通透玻璃倒角壳、轻微玻璃镜面反光和微立体景深全集中在中间主角！
 */
export const CdpWebDemoWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const safeIdx = Math.max(0, Math.min(BAKED_HYBRID_CAM.length - 1, frame));
  const cam = BAKED_HYBRID_CAM[safeIdx];
  const cursor = evalHumanCursor(frame);

  let curEv = CDP_DOM_EVENTS[0];
  for (let i = 0; i < CDP_DOM_EVENTS.length; i++) {
    if (frame >= CDP_DOM_EVENTS[i].frame - 4) {
      curEv = CDP_DOM_EVENTS[i];
    }
  }

  const barH = 38;
  const safeVideoFrames = CDP_DEMO_TOTAL_FRAMES - 4;

  // 极其缓慢优雅的玻璃表层薄膜斜向微反光（每 7 秒轻柔扫过一次，像真通透玻璃屏反光，绝不晃眼！）
  const glassSheenX = interpolate(frame % 210, [0, 90, 210], [-420, 1480, 1480], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 极克制微立体 3D 悬浮角（仅 2.2° 轻微仰角 + 随鼠标水平位置 ±1.3° 极微联动，完全不晕、文字超锐！）
  const tiltY = interpolate(cursor.x, [100, 1180], [1.35, -1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowPulse = 0.85 + 0.15 * Math.sin(frame * 0.06);

  return (
    <AbsoluteFill style={{ backgroundColor: "#03050B", overflow: "hidden" }}>
      <ObsidianBackdrop frame={frame} accent={curEv.accent} accent2="#111827" intensity={0.22} />

      {/* 空间摄像机容器（精确居中，把 100% 注意力锁死在画面中央） */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "0px 0px",
          transform: `translate(${VIEW_CX}px, ${VIEW_CY}px) rotate(${cam.bankDeg}deg) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`,
          willChange: "transform",
        }}
      >
        {/* 背后大范围呼吸环境背光（让中间网页屏像实体悬浮在暗房影棚聚光灯中） */}
        <div
          style={{
            position: "absolute",
            left: BOARD_WX - CDP_DEMO_W * 0.62,
            top: BOARD_WY - CDP_DEMO_H * 0.66,
            width: CDP_DEMO_W * 1.24,
            height: CDP_DEMO_H * 1.32,
            borderRadius: "50%",
            background: `radial-gradient(ellipse at center, ${curEv.accent}36 0%, ${curEv.accent}12 42%, rgba(3,5,11,0) 74%)`,
            opacity: glowPulse,
            pointerEvents: "none",
          }}
        />

        {/* 悬浮底影 + 柔和桌面反光带（强化“浮空玻璃屏”立体空间感） */}
        <div
          style={{
            position: "absolute",
            left: BOARD_WX - CDP_DEMO_W * 0.48,
            top: BOARD_WY + CDP_DEMO_H / 2 + 22,
            width: CDP_DEMO_W * 0.96,
            height: 54,
            borderRadius: "50%",
            background: `radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, ${curEv.accent}22 52%, rgba(0,0,0,0) 78%)`,
            filter: "blur(14px)",
            pointerEvents: "none",
          }}
        />

        {/* 双层通透玻璃薄膜外框壳（10px 液态玻璃亮边倒角 + 极克制微 3D 悬浮透视！） */}
        <div
          style={{
            position: "absolute",
            left: BOARD_WX - CDP_DEMO_W / 2 - 12,
            top: BOARD_WY - CDP_DEMO_H / 2 - barH - 12,
            width: CDP_DEMO_W + 24,
            height: CDP_DEMO_H + barH + 24,
            padding: 12,
            boxSizing: "border-box",
            borderRadius: 26,
            background:
              "linear-gradient(145deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 45%, rgba(255,255,255,0.08) 100%)",
            border: "1.5px solid rgba(255,255,255,0.22)",
            boxShadow: `0 42px 120px rgba(0,0,0,0.92), 0 0 0 1px ${curEv.accent}33, 0 0 85px ${curEv.accent}28, inset 0 1px 1px rgba(255,255,255,0.35)`,
            transform: `perspective(2200px) rotateX(1.8deg) rotateY(${tiltY}deg)`,
            transformOrigin: "center center",
          }}
        >
          {/* 内部真网页 1280×720 无光标录屏展板 */}
          <div
            style={{
              position: "relative",
              width: CDP_DEMO_W,
              height: CDP_DEMO_H + barH,
              borderRadius: 16,
              overflow: "hidden",
              backgroundColor: "#0D1117",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            {/* 极简磨砂玻璃浏览器顶栏 */}
            <div
              style={{
                height: barH,
                background:
                  "linear-gradient(180deg, rgba(26,33,48,0.95) 0%, rgba(14,19,31,0.95) 100%)",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 16px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: 5, background: "#EF4444" }} />
                <div style={{ width: 10, height: 10, borderRadius: 5, background: "#F59E0B" }} />
                <div style={{ width: 10, height: 10, borderRadius: 5, background: "#10B981" }} />
                <div
                  style={{
                    marginLeft: 12,
                    padding: "3px 14px",
                    borderRadius: 6,
                    background: "rgba(255,255,255,0.07)",
                    color: "rgba(226,232,240,0.88)",
                    fontSize: 12,
                    fontFamily: FONT_MONO,
                  }}
                >
                  https://www.happywan.cn/
                </div>
              </div>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: curEv.accent,
                  boxShadow: `0 0 10px ${curEv.accent}`,
                }}
              />
            </div>

            {/* 1280×720 绝对精确坐标画布 */}
            <div style={{ position: "relative", width: CDP_DEMO_W, height: CDP_DEMO_H }}>
              <Img
                src={staticFile(CDP_DEMO_LAST_IMG)}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: CDP_DEMO_W,
                  height: CDP_DEMO_H,
                  display: "block",
                }}
              />
              <Sequence from={0} durationInFrames={safeVideoFrames}>
                <OffthreadVideo
                  src={staticFile(CDP_DEMO_VIDEO)}
                  startFrom={0}
                  muted
                  style={{
                    width: CDP_DEMO_W,
                    height: CDP_DEMO_H,
                    display: "block",
                  }}
                />
              </Sequence>

              {/* 超轻柔通透玻璃薄膜表面反光层（斜向柔光薄膜质感，透明度仅 6%，绝不遮字！） */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(128deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.0) 38%, rgba(255,255,255,0.0) 76%, rgba(255,255,255,0.035) 100%)",
                  pointerEvents: "none",
                  zIndex: 52,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -80,
                  left: glassSheenX,
                  width: 240,
                  height: CDP_DEMO_H + 160,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.045) 50%, rgba(255,255,255,0) 100%)",
                  transform: "skewX(-22deg)",
                  pointerEvents: "none",
                  zIndex: 53,
                }}
              />

              {/* 第 12 秒唯一大招特效：聚光暗场 + 充能金粉粒子 + 45s 撞线爆发 */}
              <Drag45sHeroFx frame={frame} cursor={cursor} />

              {/* 中间焦点旁随点随出的 VisionOS 半透明毛玻璃浮卡（同一时间仅 1 张，零分散、不遮字！） */}
              <SpatialGlassCallouts frame={frame} />

              {CDP_DOM_EVENTS.map((ev, idx) => {
                const nextEv = CDP_DOM_EVENTS[idx + 1];
                const activeUntil =
                  ev.type === "drag" && ev.endFrame !== undefined
                    ? Math.min(nextEv ? nextEv.frame - 6 : CDP_DEMO_TOTAL_FRAMES, ev.endFrame + 24)
                    : nextEv
                    ? nextEv.frame - 5
                    : CDP_DEMO_TOTAL_FRAMES;
                return (
                  <ExactDomOutline
                    key={ev.id}
                    ev={ev}
                    activeUntilFrame={activeUntil}
                    frame={frame}
                  />
                );
              })}

              <ProStudioCursor frame={frame} state={cursor} accent={curEv.accent} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 7) 极简零干扰 HUD 透明层（1080×1440 ProRes 4444）
 * 彻底砍掉上下大字与 4 格卡片！只保留顶部正中熊猫徽章 + 底部极细呼吸微光进度丝线，
 * 让观众 100% 注意力全部死锁在画面正中央的悬浮玻璃屏操作上！
 */
export const CdpWebDemoHud: React.FC = () => {
  const frame = useCurrentFrame();

  let curEv = CDP_DOM_EVENTS[0];
  for (let i = 0; i < CDP_DOM_EVENTS.length; i++) {
    if (frame >= CDP_DOM_EVENTS[i].frame - 4) {
      curEv = CDP_DOM_EVENTS[i];
    }
  }

  const progress = Math.min(1, frame / Math.max(1, CDP_DEMO_TOTAL_FRAMES - 1));

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent", pointerEvents: "none" }}>
      {/* 顶部正中克制品牌徽章 */}
      <div
        style={{
          position: "absolute",
          top: 46,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 11,
            padding: "7px 19px 7px 9px",
            borderRadius: 999,
            background: "rgba(9, 13, 24, 0.72)",
            border: "1.5px solid rgba(255, 255, 255, 0.14)",
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.42)",
          }}
        >
          <Img
            src={staticFile("ep05_oneshot/panda_avatar.png")}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              objectFit: "cover",
              border: "1.5px solid rgba(255,255,255,0.26)",
            }}
          />
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 20,
              fontWeight: 800,
              color: "#F8FAFC",
              letterSpacing: 1.2,
            }}
          >
            熊猫怪兽AI日记
          </span>
        </div>
      </div>

      {/* 底部仅保留极细呼吸进度丝线（不抢眼、给正片字幕留出完整纯净黑底） */}
      <div
        style={{
          position: "absolute",
          bottom: 58,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 220,
            height: 3,
            borderRadius: 99,
            background: "rgba(255,255,255,0.12)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              background: `linear-gradient(90deg, #2DD4BF, ${curEv.accent})`,
              boxShadow: `0 0 10px ${curEv.accent}`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
