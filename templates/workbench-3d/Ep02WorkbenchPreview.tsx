import React from "react";
import {
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EP02_FULL_SUBTITLES } from "../data/ep02FullSubtitles";
import {
  AnimatedCursor,
  BeforeAfterWipeCard,
  BORDER_3D,
  CapsuleSubtitle,
  ChapterCard,
  Elevated3DCard,
  FullStagePoster,
  MacWindowFrame,
  SHADOW_3D_SUB,
  SpotlightWindow,
  VideoWindow,
  WB_COLORS,
  WB_FONT,
  WorkbenchShell,
} from "./WorkbenchKit";

const STEPS = [
  "换新底模",
  "云端入口",
  "核心参数",
  "人脸与超分",
  "分集时间轴",
  "改词避坑",
];

const F = (sec: number) => Math.round(sec * 30);

// 7.70s - 11.80s：图1级灵动 3D 痛点卡（macOS 3D 窗 + 7个级联细红橘框 + 立体厚边倾斜大贴纸 + 游移光标）
const FogPainStickerCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stickerSpr = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 12, stiffness: 195, mass: 0.68 },
  });

  const sidebarItems = [
    "UNet 老底模",
    "P 卡 LoRA",
    "画面发灰",
    "细节发雾",
    "暗部噪点",
    "肤色发闷",
  ];

  const paramTags = ["默认步数 15", "原采模型链路", "清晰度瓶颈"];

  return (
    <div style={{ position: "relative" }}>
      <MacWindowFrame
        title="ComfyUI · 旧版 H3 导演台"
        width={1360}
        height={780}
        tiltRestX={0.7}
        tiltRestY={-1.0}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#F8FAFC",
            display: "flex",
            position: "relative",
          }}
        >
          {/* 左侧极简菜单栏 */}
          <div
            style={{
              width: 300,
              backgroundColor: "#F1F5F9",
              borderRight: "1px solid rgba(15,23,42,0.09)",
              padding: "24px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: 4,
              }}
            >
              ACTIVE SETTINGS
            </div>

            {sidebarItems.map((item, idx) => {
              const boxSpr = spring({
                frame: Math.max(0, frame - idx * 2),
                fps,
                config: { damping: 16, stiffness: 180, mass: 0.6 },
              });
              return (
                <div
                  key={item}
                  style={{
                    padding: "12px 16px",
                    borderRadius: 12,
                    backgroundColor: "rgba(234, 88, 12, 0.08)",
                    border: "2px solid #EA580C",
                    color: "#0F172A",
                    fontSize: 20,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: boxSpr,
                    transform: `scale(${interpolate(boxSpr, [0, 1], [0.92, 1])})`,
                  }}
                >
                  <span>{item}</span>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: "#EA580C",
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* 右侧模拟画布与底部第 7 个橘红框区 */}
          <div
            style={{
              flex: 1,
              position: "relative",
              padding: "32px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <img
              src={staticFile("ep02_workbench_preview/shot_old_model.png")}
              alt=""
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.14,
                filter: "blur(2px)",
              }}
            />

            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                zIndex: 2,
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#64748B",
                }}
              >
                Node Graph · 7 处老化瓶颈标注
              </div>
              <div
                style={{
                  backgroundColor: "#FFF7ED",
                  border: "1.5px solid #FDBA74",
                  color: WB_COLORS.orange,
                  fontSize: 18,
                  fontWeight: 800,
                  padding: "6px 16px",
                  borderRadius: 999,
                }}
              >
                检测出成片发雾偏噪
              </div>
            </div>

            {/* 底部第 7 个橘红框出区域 */}
            {(() => {
              const bSpr = spring({
                frame: Math.max(0, frame - 12),
                fps,
                config: { damping: 16, stiffness: 175, mass: 0.65 },
              });
              return (
                <div
                  style={{
                    position: "relative",
                    zIndex: 2,
                    backgroundColor: "rgba(255, 255, 255, 0.92)",
                    borderRadius: 18,
                    border: "2.5px solid #EA580C",
                    boxShadow: "0 12px 30px rgba(234, 88, 12, 0.16)",
                    padding: "20px 26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: bSpr,
                    transform: `translateY(${interpolate(bSpr, [0, 1], [14, 0])}px)`,
                  }}
                >
                  <div style={{ display: "flex", gap: 12 }}>
                    {paramTags.map((t) => (
                      <div
                        key={t}
                        style={{
                          padding: "8px 16px",
                          borderRadius: 10,
                          border: "1.5px solid #EA580C",
                          backgroundColor: "rgba(234, 88, 12, 0.08)",
                          color: WB_COLORS.orangeDark,
                          fontSize: 19,
                          fontWeight: 800,
                        }}
                      >
                        {t}
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: "#64748B",
                    }}
                  >
                    参数调细依然发闷
                  </div>
                </div>
              );
            })()}
          </div>

          {/* 正中超大倾斜立体 3D 橘红贴纸 */}
          {frame >= 12 && (
            <div
              style={{
                position: "absolute",
                left: "56%",
                top: "45%",
                transform: `translate(-50%, -50%) rotate(-2.6deg) scale(${interpolate(stickerSpr, [0, 1], [0.74, 1])})`,
                backgroundColor: WB_COLORS.orange,
                border: "2px solid rgba(255, 255, 255, 0.36)",
                borderBottom: `8px solid ${WB_COLORS.orangeDark}`,
                color: "#FFFFFF",
                fontFamily: WB_FONT,
                fontSize: 66,
                fontWeight: 900,
                padding: "24px 58px",
                borderRadius: 24,
                boxShadow:
                  "0 24px 56px rgba(234, 88, 12, 0.42), 0 8px 20px rgba(15, 23, 42, 0.2)",
                whiteSpace: "nowrap",
                opacity: stickerSpr,
                zIndex: 12,
                letterSpacing: "0.02em",
              }}
            >
              画面起雾 · 噪点重？
            </div>
          )}

          {/* 右下拟物光标滑入 */}
          <AnimatedCursor
            fromX={88}
            fromY={84}
            toX={78}
            toY={68}
            moveStartFrame={16}
            moveDurationFrames={22}
          />
        </div>
      </MacWindowFrame>
    </div>
  );
};

// 11.80s - 15.05s：左右双 3D 立体 macOS 窗交互排查卡片
const LoraTroubleshootCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flySpr = spring({
    frame: Math.max(0, frame - 8),
    fps,
    durationInFrames: 20,
    config: { damping: 16, stiffness: 150, mass: 0.72 },
  });
  const resSpr = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.65 },
  });

  // 胶囊跨窗弧线飞移坐标（相对于外层 1360x680 舞台）
  const pillX = interpolate(flySpr, [0, 1], [190, 770]);
  const pillArcY = Math.sin(flySpr * Math.PI) * -56;
  const pillY = interpolate(flySpr, [0, 1], [230, 170]) + pillArcY;

  return (
    <div
      style={{
        width: 1360,
        height: 680,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          width: "100%",
          height: 560,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
        }}
      >
        {/* 左 3D 窗：旧版工作流 */}
        <MacWindowFrame
          title="旧版工作流配置"
          width={560}
          height={470}
          tiltRestX={1.1}
          tiltRestY={2.4}
        >
          <div
            style={{
              height: "100%",
              padding: "34px 36px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              backgroundColor: "#FFFFFF",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#64748B",
                  marginBottom: 14,
                }}
              >
                当前加载方案
              </div>
              <div
                style={{
                  backgroundColor: "#F8FAFC",
                  border: BORDER_3D,
                  borderRadius: 16,
                  padding: "20px 24px",
                  fontSize: 28,
                  fontWeight: 900,
                  color: WB_COLORS.ink,
                  marginBottom: 22,
                }}
              >
                老版 H3 通用底模
              </div>

              <div
                style={{
                  height: 76,
                  borderRadius: 16,
                  border: "2px dashed #CBD5E1",
                  backgroundColor: "#F8FAFC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#94A3B8",
                }}
              >
                {flySpr < 0.2 ? "准备替换 LoRA 节点..." : "已提取 P 卡 LoRA 挂载测试"}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 20,
                fontWeight: 700,
                color: "#64748B",
              }}
            >
              <span>测试替换 LoRA</span>
              <span
                style={{
                  backgroundColor: WB_COLORS.blue,
                  borderBottom: `3px solid ${WB_COLORS.blueDark}`,
                  color: "#FFFFFF",
                  padding: "9px 22px",
                  borderRadius: 11,
                  fontWeight: 800,
                  transform:
                    frame >= 24 && frame <= 30 ? "scale(0.94)" : "scale(1)",
                }}
              >
                运行测试 →
              </span>
            </div>
          </div>
        </MacWindowFrame>

        {/* 右侧微叠高一层级 3D 窗：实测结果 */}
        <MacWindowFrame
          title="实测出图对比"
          width={620}
          height={500}
          tiltRestX={0.8}
          tiltRestY={-2.2}
          delayFrames={4}
        >
          <div
            style={{
              height: "100%",
              padding: "34px 38px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              backgroundColor: "#FFFFFF",
            }}
          >
            {/* 接收 LoRA 的槽位 */}
            <div
              style={{
                height: 78,
                borderRadius: 16,
                border:
                  flySpr > 0.85
                    ? `2px solid ${WB_COLORS.orange}`
                    : "2px dashed #CBD5E1",
                backgroundColor: flySpr > 0.85 ? "#FFF7ED" : "#F8FAFC",
                display: "flex",
                alignItems: "center",
                padding: "0 22px",
                fontSize: 22,
                fontWeight: 800,
                color: WB_COLORS.orangeDark,
              }}
            >
              {flySpr > 0.85 ? "已加载：替换 P 卡 LoRA" : "等待挂载测试插件..."}
            </div>

            {/* 实测双警告结果 */}
            <div style={{ display: "flex", gap: 20 }}>
              <div
                style={{
                  flex: 1,
                  backgroundColor: "#FEF2F2",
                  border: "2px solid #EF4444",
                  borderBottom: "5px solid #DC2626",
                  borderRadius: 18,
                  padding: "26px 20px",
                  textAlign: "center",
                  boxShadow: "0 14px 30px rgba(239, 68, 68, 0.16)",
                  opacity: resSpr,
                  transform: `scale(${interpolate(resSpr, [0, 1], [0.85, 1])})`,
                }}
              >
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 900,
                    color: WB_COLORS.redDark,
                  }}
                >
                  ✕ 依然发雾
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 700,
                    color: "#7F1D1D",
                    marginTop: 6,
                  }}
                >
                  通透度没改善
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  backgroundColor: "#FFF7ED",
                  border: "2px solid #EA580C",
                  borderBottom: "5px solid #C2410C",
                  borderRadius: 18,
                  padding: "26px 20px",
                  textAlign: "center",
                  boxShadow: "0 14px 30px rgba(234, 88, 12, 0.16)",
                  opacity: resSpr,
                  transform: `scale(${interpolate(resSpr, [0, 1], [0.85, 1])})`,
                }}
              >
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 900,
                    color: WB_COLORS.orangeDark,
                  }}
                >
                  ✕ 噪点没少
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 700,
                    color: "#7C2D12",
                    marginTop: 6,
                  }}
                >
                  画面颗粒仍重
                </div>
              </div>
            </div>

            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#64748B",
                textAlign: "center",
              }}
            >
              结论：换 LoRA 治标不治本
            </div>
          </div>
        </MacWindowFrame>

        {/* 跨窗弧线飞行的立体橘红胶囊 */}
        {flySpr > 0.02 && flySpr < 0.92 && (
          <div
            style={{
              position: "absolute",
              left: pillX,
              top: pillY,
              backgroundColor: WB_COLORS.orange,
              borderBottom: `4px solid ${WB_COLORS.orangeDark}`,
              color: "#FFFFFF",
              fontSize: 24,
              fontWeight: 900,
              padding: "11px 28px",
              borderRadius: 999,
              boxShadow: "0 18px 38px rgba(234, 88, 12, 0.36)",
              transform: `rotate(${Math.sin(flySpr * Math.PI) * -6}deg)`,
              zIndex: 30,
              pointerEvents: "none",
            }}
          >
            P 卡 LoRA
          </div>
        )}

        {/* 拟物光标点击运行测试 */}
        <AnimatedCursor
          fromX={24}
          fromY={76}
          toX={36}
          toY={72}
          moveStartFrame={8}
          moveDurationFrames={16}
          clickFrame={25}
        />
      </div>

      {/* 底部高对比结论胶囊 */}
      <div
        style={{
          backgroundColor: "#0F172A",
          border: "1.5px solid rgba(255,255,255,0.14)",
          boxShadow: SHADOW_3D_SUB,
          color: "#FFFFFF",
          fontSize: 25,
          fontWeight: 800,
          padding: "13px 34px",
          borderRadius: 999,
        }}
      >
        根源在底模本身 → 下面直接更换新底模并移除 P 卡 LoRA
      </div>
    </div>
  );
};

// 20.90s - 25.40s：彻底翻新的 3D 立体参数圆环卡（绝对告别干瘪！）
const ParamsRingCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const toggleOn = frame >= 24;
  const toggleSpr = spring({
    frame: toggleOn ? frame - 24 : 0,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.65 },
  });

  const ringProgress = toggleOn
    ? interpolate(toggleSpr, [0, 1], [0.32, 0.9])
    : 0.32;

  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ringProgress);

  const metrics = [
    {
      label: "遵循度",
      value: "大幅提升",
      iconColor: "#2563EB",
      bgTint: "#EFF6FF",
      fill: 0.92,
      iconPath: "M5 10.5L8.8 14L15.5 6.5",
    },
    {
      label: "画质质感",
      value: "明显改善",
      iconColor: "#16A34A",
      bgTint: "#F0FDF4",
      fill: 0.88,
      iconPath: "M10 3L12.2 7.5L17 8.2L13.5 11.6L14.3 16.4L10 14.1L5.7 16.4L6.5 11.6L3 8.2L7.8 7.5Z",
    },
    {
      label: "特效表现",
      value: "更稳更强",
      iconColor: "#EA580C",
      bgTint: "#FFF7ED",
      fill: 0.9,
      iconPath: "M11 3L5 11.5H10L9 17L15 8.5H10L11 3Z",
    },
  ];

  return (
    <div style={{ position: "relative" }}>
      <Elevated3DCard
        width={1360}
        height={690}
        borderRadius={28}
        tiltRestX={0.8}
        tiltRestY={-1.0}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundColor: "#FFFFFF",
            position: "relative",
          }}
        >
          {/* 左侧：浅冷灰实体凹槽区 + 立体圆环仪表盘 */}
          <div
            style={{
              width: 470,
              backgroundColor: "#F4F7FB",
              borderRight: "1.5px solid rgba(15, 23, 42, 0.09)",
              padding: "42px 34px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontSize: 27,
                fontWeight: 800,
                color: WB_COLORS.subInk,
                letterSpacing: "0.02em",
              }}
            >
              原导演台默认参数
            </div>

            {/* 立体凹槽外环 + 发光蓝环 + 居中浮雕白盘 */}
            <div
              style={{
                position: "relative",
                width: 284,
                height: 284,
                borderRadius: "50%",
                backgroundColor: "#E8EEF6",
                boxShadow:
                  "inset 0 6px 14px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(255, 255, 255, 0.9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="266"
                height="266"
                viewBox="0 0 266 266"
                style={{
                  transform: "rotate(-90deg)",
                  filter: toggleOn
                    ? "drop-shadow(0 6px 14px rgba(37, 99, 235, 0.34))"
                    : "none",
                }}
              >
                <circle
                  cx="133"
                  cy="133"
                  r={radius}
                  fill="none"
                  stroke="#D8E1EE"
                  strokeWidth="22"
                />
                <circle
                  cx="133"
                  cy="133"
                  r={radius}
                  fill="none"
                  stroke={toggleOn ? WB_COLORS.blue : "#94A3B8"}
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>

              {/* 中心纯白浮雕圆盘 */}
              <div
                style={{
                  position: "absolute",
                  width: 178,
                  height: 178,
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  border: BORDER_3D,
                  boxShadow: SHADOW_3D_SUB,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 64,
                    fontWeight: 900,
                    color: toggleOn ? WB_COLORS.blue : "#64748B",
                    lineHeight: 1,
                  }}
                >
                  15步
                </span>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "#94A3B8",
                    letterSpacing: "0.04em",
                  }}
                >
                  SAMPLING
                </span>
              </div>
            </div>

            {/* 立体 3D 底部按钮胶囊 */}
            <div
              style={{
                backgroundColor: toggleOn ? WB_COLORS.blue : "#64748B",
                borderBottom: `4px solid ${toggleOn ? WB_COLORS.blueDark : "#475569"}`,
                color: "#FFFFFF",
                fontSize: 23,
                fontWeight: 800,
                padding: "11px 30px",
                borderRadius: 999,
                boxShadow: toggleOn
                  ? "0 12px 28px rgba(37, 99, 235, 0.34)"
                  : "0 8px 18px rgba(15, 23, 42, 0.14)",
              }}
            >
              沿用原导演台参数
            </div>
          </div>

          {/* 右侧：状态开关 + 实心托盘 + 3张独立 3D 小白卡 + 深墨对比底栏 */}
          <div
            style={{
              flex: 1,
              padding: "44px 52px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* 头部 + 实体 3D 内凹 Toggle 开关 */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: WB_COLORS.ink,
                    marginBottom: 8,
                  }}
                >
                  新底模直接跑
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 600,
                    color: WB_COLORS.subInk,
                  }}
                >
                  无需复杂调参，直接承接原导演台采样配置
                </div>
              </div>

              {/* 实体 3D Toggle 轨道 */}
              <div
                style={{
                  width: 108,
                  height: 56,
                  borderRadius: 999,
                  backgroundColor: toggleOn ? WB_COLORS.blue : "#CBD5E1",
                  boxShadow: toggleOn
                    ? "inset 0 3px 6px rgba(15, 23, 42, 0.25), 0 8px 22px rgba(37, 99, 235, 0.36)"
                    : "inset 0 3px 6px rgba(15, 23, 42, 0.22)",
                  padding: 6,
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    backgroundColor: "#FFFFFF",
                    border: "1px solid rgba(15,23,42,0.08)",
                    boxShadow: "0 4px 10px rgba(15, 23, 42, 0.28)",
                    transform: `translateX(${interpolate(toggleSpr, [0, 1], [0, 52])}px)`,
                  }}
                />
              </div>
            </div>

            {/* 实心浅蓝灰凹槽托盘 + 3 张独立浮起 3D 小白卡 */}
            <div
              style={{
                backgroundColor: "#EEF2F7",
                borderRadius: 22,
                border: "1px solid rgba(15, 23, 42, 0.08)",
                boxShadow: "inset 0 3px 8px rgba(15, 23, 42, 0.06)",
                padding: 18,
                display: "flex",
                gap: 18,
              }}
            >
              {metrics.map((m, idx) => {
                const mSpr = spring({
                  frame: toggleOn ? Math.max(0, frame - 26 - idx * 5) : 0,
                  fps,
                  config: { damping: 14, stiffness: 170, mass: 0.65 },
                });
                const lift = toggleOn ? interpolate(mSpr, [0, 1], [10, 0]) : 6;
                return (
                  <div
                    key={m.label}
                    style={{
                      flex: 1,
                      backgroundColor: "#FFFFFF",
                      borderRadius: 18,
                      border: BORDER_3D,
                      boxShadow: SHADOW_3D_SUB,
                      padding: "22px 20px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                      transform: `translateY(${lift}px)`,
                      opacity: toggleOn ? interpolate(mSpr, [0, 1], [0.65, 1]) : 0.65,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 12,
                          backgroundColor: m.bgTint,
                          border: `1.5px solid ${m.iconColor}33`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
                          <path
                            d={m.iconPath}
                            stroke={m.iconColor}
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <span
                        style={{
                          fontSize: 18,
                          fontWeight: 800,
                          color: m.iconColor,
                        }}
                      >
                        ↑ UP
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: 21,
                        fontWeight: 700,
                        color: WB_COLORS.subInk,
                      }}
                    >
                      {m.label}
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: WB_COLORS.ink,
                      }}
                    >
                      {m.value}
                    </div>

                    {/* 底部充能进度条 */}
                    <div
                      style={{
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: "#E2E8F0",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${(toggleOn ? mSpr : 0.15) * m.fill * 100}%`,
                          backgroundColor: m.iconColor,
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 底部高对比深墨圆角条 */}
            <div
              style={{
                backgroundColor: "#0F172A",
                borderRadius: 16,
                padding: "16px 26px",
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: 23,
                  fontWeight: 700,
                  color: "#E2E8F0",
                }}
              >
                已移除：P 卡 LoRA · 保留原导演台核心结构
              </span>
              <span
                style={{
                  backgroundColor: WB_COLORS.green,
                  color: "#FFFFFF",
                  fontSize: 20,
                  fontWeight: 800,
                  padding: "6px 18px",
                  borderRadius: 999,
                }}
              >
                ✓ 15 步直接出片
              </span>
            </div>
          </div>

          {/* 拟物光标飞向 Toggle 开关并在第 24 帧按下 */}
          <AnimatedCursor
            fromX={76}
            fromY={48}
            toX={91.5}
            toY={17}
            moveStartFrame={2}
            moveDurationFrames={20}
            clickFrame={24}
          />
        </div>
      </Elevated3DCard>
    </div>
  );
};

// 38.50s - 41.80s：1:1 神复刻图 2「跨 3D 窗立体胶囊抛物线飞移 + 蓝色按钮点击」
const CloudThreeStepCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pills = [
    { label: "H3 导演台", orange: true, sx: 140, sy: 170 },
    { label: "新融合底模", orange: false, sx: 295, sy: 255 },
    { label: "15步参数", orange: false, sx: 120, sy: 280 },
    { label: "专属音色", orange: false, sx: 235, sy: 375 },
  ];

  const btnPress =
    frame >= 17 && frame <= 23
      ? interpolate(frame, [17, 19, 23], [1, 0.93, 1])
      : 1;

  return (
    <div
      style={{
        width: 1360,
        height: 700,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          width: "100%",
          height: 575,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* 中后景微露纯白界面窗（复刻图 2 叠层纵深感） */}
        <div
          style={{
            position: "absolute",
            left: 440,
            top: 40,
            width: 500,
            height: 440,
            borderRadius: 20,
            backgroundColor: "#FFFFFF",
            border: BORDER_3D,
            boxShadow: SHADOW_3D_SUB,
            opacity: 0.72,
            transform: "perspective(1400px) scale(0.95)",
            overflow: "hidden",
          }}
        >
          <img
            src={staticFile("ep02_workbench_preview/shot_cloud_portal.png")}
            alt=""
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.48,
            }}
          />
        </div>

        {/* 左侧 3D 窗：星球 · 导演台资源 */}
        <div style={{ position: "absolute", left: 66, top: 34, zIndex: 10 }}>
          <MacWindowFrame
            title="星球 · 导演台资源"
            width={440}
            height={485}
            tiltRestX={1.2}
            tiltRestY={3.2}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#FFFFFF",
                padding: "26px 28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: WB_COLORS.ink,
                  textAlign: "center",
                }}
              >
                星球资源包
              </div>

              {/* 静止起点胶囊（飞走后留淡色虚线占位） */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  padding: "10px 6px",
                }}
              >
                {pills.map((p, idx) => {
                  const flyStart = 20 + idx * 6;
                  const hasFlown = frame >= flyStart;
                  return (
                    <div
                      key={p.label}
                      style={{
                        borderRadius: 14,
                        padding: "15px 14px",
                        textAlign: "center",
                        fontSize: 22,
                        fontWeight: 800,
                        backgroundColor: hasFlown
                          ? "#F8FAFC"
                          : p.orange
                          ? WB_COLORS.orange
                          : "#FFFFFF",
                        color: hasFlown
                          ? "#CBD5E1"
                          : p.orange
                          ? "#FFFFFF"
                          : WB_COLORS.ink,
                        border: hasFlown
                          ? "2px dashed #E2E8F0"
                          : p.orange
                          ? `1.5px solid ${WB_COLORS.orangeDark}`
                          : BORDER_3D,
                        borderBottom: hasFlown
                          ? "2px dashed #E2E8F0"
                          : p.orange
                          ? `4px solid ${WB_COLORS.orangeDark}`
                          : "3px solid #CBD5E1",
                        boxShadow: hasFlown ? "none" : SHADOW_3D_SUB,
                      }}
                    >
                      {p.label}
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  textAlign: "center",
                  fontSize: 19,
                  fontWeight: 700,
                  color: "#94A3B8",
                }}
              >
                租卡后一键接进云端
              </div>
            </div>
          </MacWindowFrame>
        </div>

        {/* 右侧前景高一级 3D 立体窗：云端工作台清单 */}
        <div style={{ position: "absolute", right: 66, top: 20, zIndex: 14 }}>
          <MacWindowFrame
            title="云端工作台清单"
            width={480}
            height={510}
            tiltRestX={1.0}
            tiltRestY={-2.8}
            delayFrames={4}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#FFFFFF",
                padding: "26px 30px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 900,
                  color: WB_COLORS.ink,
                  marginBottom: 4,
                }}
              >
                云端工作台就绪
              </div>

              {pills.map((p, idx) => {
                const landFrame = 20 + idx * 6 + 18;
                const landed = frame >= landFrame;
                const landSpr = spring({
                  frame: landed ? frame - landFrame : 0,
                  fps,
                  config: { damping: 14, stiffness: 185, mass: 0.6 },
                });
                return (
                  <div
                    key={p.label}
                    style={{
                      height: 76,
                      borderRadius: 15,
                      border: landed
                        ? `2px solid ${WB_COLORS.blue}`
                        : "2px dashed #CBD5E1",
                      backgroundColor: landed ? "#EFF6FF" : "#F8FAFC",
                      boxShadow: landed ? SHADOW_3D_SUB : "none",
                      padding: "0 22px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transform: landed
                        ? `scale(${interpolate(landSpr, [0, 1], [0.95, 1])})`
                        : "none",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 23,
                        fontWeight: 800,
                        color: landed ? WB_COLORS.ink : "#94A3B8",
                      }}
                    >
                      {landed ? p.label : `槽位 ${idx + 1} · 等待导入`}
                    </span>
                    {landed && (
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: "50%",
                          backgroundColor: WB_COLORS.blue,
                          color: "#FFFFFF",
                          fontSize: 16,
                          fontWeight: 900,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </MacWindowFrame>
        </div>

        {/* 跨窗抛物线飞行的 4 枚立体胶囊 */}
        {pills.map((p, idx) => {
          const flyStart = 20 + idx * 6;
          const dur = 18;
          if (frame < flyStart || frame >= flyStart + dur) return null;
          const t = (frame - flyStart) / dur;
          const ease = 1 - Math.pow(1 - t, 3);
          const targetX = 960;
          const targetY = 178 + idx * 92;
          const x = interpolate(ease, [0, 1], [p.sx, targetX]);
          const y =
            interpolate(ease, [0, 1], [p.sy, targetY]) -
            Math.sin(t * Math.PI) * 90;
          const sc = 1 + Math.sin(t * Math.PI) * 0.22;
          const rot = Math.sin(t * Math.PI) * (idx % 2 === 0 ? -7 : 6);

          return (
            <div
              key={p.label}
              style={{
                position: "absolute",
                left: x,
                top: y,
                backgroundColor: p.orange ? WB_COLORS.orange : "#FFFFFF",
                color: p.orange ? "#FFFFFF" : WB_COLORS.ink,
                border: p.orange
                  ? `1.5px solid ${WB_COLORS.orangeDark}`
                  : BORDER_3D,
                borderBottom: p.orange
                  ? `4px solid ${WB_COLORS.orangeDark}`
                  : "4px solid #CBD5E1",
                fontSize: 23,
                fontWeight: 900,
                padding: "12px 28px",
                borderRadius: 15,
                boxShadow: "0 20px 44px rgba(15, 23, 42, 0.26)",
                transform: `scale(${sc}) rotate(${rot}deg)`,
                zIndex: 35,
                pointerEvents: "none",
              }}
            >
              {p.label}
            </div>
          );
        })}

        {/* 拟物光标飞向底部蓝色启动按钮并按下 */}
        <AnimatedCursor
          fromX={34}
          fromY={72}
          toX={52}
          toY={98}
          moveStartFrame={2}
          moveDurationFrames={15}
          clickFrame={18}
        />
      </div>

      {/* 底部居中立体蓝色按钮 */}
      <div
        style={{
          backgroundColor: WB_COLORS.blue,
          borderBottom: `5px solid ${WB_COLORS.blueDark}`,
          color: "#FFFFFF",
          fontSize: 30,
          fontWeight: 900,
          padding: "16px 52px",
          borderRadius: 999,
          boxShadow: "0 16px 38px rgba(37, 99, 235, 0.38)",
          transform: `scale(${btnPress})`,
          letterSpacing: "0.02em",
        }}
      >
        一键云端启动 →
      </div>
    </div>
  );
};

export const Ep02WorkbenchPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;

  const currentCue = EP02_FULL_SUBTITLES.find(
    (c) => c.start < 54.8 && currentSec >= c.start && currentSec < c.end
  );

  const isStep2 = currentSec >= 28.9;
  const activeStep = isStep2 ? 1 : 0;
  const chapterLabel = isStep2 ? "02 云端入口" : "01 换新底模";

  const isFullCamIntro = currentSec < 2.4;
  const isFullCamBridge = currentSec >= 25.4 && currentSec < 28.9;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* 主人声 + 声画同频“痛点微闷->换底模通透释放”且带侧链闪避的 v3 BGM */}
      <Audio src={staticFile("ep02_workbench_preview/master_55s_intra.mp4")} volume={1} />
      <Audio
        src={staticFile("ep02_workbench_preview/sfx_pro/bgm_v3_scored_55s.m4a")}
        volume={1}
      />

      {/* 影视级真实音效精准卡点（提前 2 帧触发、克制不吵耳） */}
      <Sequence from={0} durationInFrames={55}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/riser-cine.mp3")}
          volume={0.14}
        />
      </Sequence>
      <Sequence from={F(2.4) - 2} durationInFrames={36}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")}
          volume={0.26}
        />
      </Sequence>
      <Sequence from={F(7.7) - 2} durationInFrames={20}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/pop.mp3")}
          volume={0.14}
        />
      </Sequence>
      <Sequence from={F(8.1) - 2} durationInFrames={45}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/impact-cine.mp3")}
          volume={0.18}
        />
      </Sequence>
      <Sequence from={F(11.8) - 2} durationInFrames={26}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")}
          volume={0.22}
        />
      </Sequence>
      <Sequence from={F(12.6) - 2} durationInFrames={16}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/click-camera.mp3")}
          volume={0.2}
        />
      </Sequence>
      <Sequence from={F(15.05) - 2} durationInFrames={24}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-snap.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(17.65) - 2} durationInFrames={26}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")}
          volume={0.22}
        />
      </Sequence>
      <Sequence from={F(18.4) - 2} durationInFrames={55}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")}
          volume={0.18}
        />
      </Sequence>
      <Sequence from={F(20.9) - 2} durationInFrames={26}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")}
          volume={0.2}
        />
      </Sequence>
      <Sequence from={F(21.7) - 2} durationInFrames={24}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-snap.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(25.4) - 2} durationInFrames={36}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(28.9) - 2} durationInFrames={45}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-big.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(33.9) - 2} durationInFrames={32}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/whoosh-fast.mp3")}
          volume={0.18}
        />
      </Sequence>
      <Sequence from={F(36.4) - 2} durationInFrames={16}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/click-camera.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(38.5) - 2} durationInFrames={26}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")}
          volume={0.2}
        />
      </Sequence>
      <Sequence from={F(39.1) - 2} durationInFrames={16}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/click-camera.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(39.5) - 2} durationInFrames={45}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")}
          volume={0.16}
        />
      </Sequence>
      <Sequence from={F(41.8) - 2} durationInFrames={26}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/swoosh-quick.mp3")}
          volume={0.2}
        />
      </Sequence>
      <Sequence from={F(45.5) - 2} durationInFrames={36}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/transition-soft.mp3")}
          volume={0.2}
        />
      </Sequence>
      <Sequence from={F(47.0) - 2} durationInFrames={16}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/click-camera.mp3")}
          volume={0.24}
        />
      </Sequence>
      <Sequence from={F(50.2) - 2} durationInFrames={55}>
        <Audio
          src={staticFile("ep02_workbench_preview/sfx_pro/sparkle.mp3")}
          volume={0.18}
        />
      </Sequence>

      {/* 底层常驻工作台（保证视频连续顺序解码零跳帧报错） */}
      <WorkbenchShell
        chapterLabel={chapterLabel}
        steps={STEPS}
        activeStep={activeStep}
        presenterSrc="ep02_workbench_preview/presenter_55s_intra.mp4"
      >
        {/* 2.40s - 7.70s：聚光灯 #1 多区红/蓝双标 */}
        <Sequence from={F(2.4)} durationInFrames={F(7.7) - F(2.4)}>
          <SpotlightWindow
            src="ep02_workbench_preview/shot_old_model.png"
            spotlights={[
              {
                x: 4.8,
                y: 19.8,
                w: 67.5,
                h: 11.2,
                rx: 12,
                label: "旧版导演台节点",
                labelPos: "top",
                tone: "blue",
                delayFrames: 4,
              },
              {
                x: 5.5,
                y: 35.6,
                w: 65.2,
                h: 6.8,
                rx: 14,
                label: "共用同一老底模",
                labelPos: "bottom",
                tone: "red",
                delayFrames: 26,
              },
            ]}
            maskId="spot-old-model"
          />
        </Sequence>

        {/* 7.70s - 11.80s：图1级灵动 3D 痛点卡 */}
        <Sequence from={F(7.7)} durationInFrames={F(11.8) - F(7.7)}>
          <FogPainStickerCard />
        </Sequence>

        {/* 11.80s - 15.05s：左右双 3D 立体 macOS 窗交互排查 */}
        <Sequence from={F(11.8)} durationInFrames={F(15.05) - F(11.8)}>
          <LoraTroubleshootCard />
        </Sequence>

        {/* 15.05s - 17.65s：聚光灯 #2 新底模定位 */}
        <Sequence from={F(15.05)} durationInFrames={F(17.65) - F(15.05)}>
          <SpotlightWindow
            src="ep02_workbench_preview/shot_new_model.png"
            spotlights={[
              {
                x: 5.5,
                y: 35.6,
                w: 65.2,
                h: 6.8,
                rx: 14,
                label: "更换新融合底模（Cobijada H3）",
                labelPos: "top",
                tone: "blue",
              },
            ]}
            maskId="spot-new-model"
          />
        </Sequence>

        {/* 17.65s - 20.90s：新增高能「旧底模起雾 vs 新底模通透」动态实拍左右滑杆对比 */}
        <Sequence from={F(17.65)} durationInFrames={F(20.9) - F(17.65)}>
          <BeforeAfterWipeCard
            videoSrc="ep02_workbench_preview/ranfu_10s_intra.mp4"
            foggyVideoSrc="ep02_workbench_preview/ranfu_10s_foggy.mp4"
            startFromFrame={28}
          />
        </Sequence>

        {/* 20.90s - 25.40s：3D 立体参数圆环卡 */}
        <Sequence from={F(20.9)} durationInFrames={F(25.4) - F(20.9)}>
          <ParamsRingCard />
        </Sequence>

        {/* 28.90s - 33.90s：超大蓝字章节卡 02 云端入口 */}
        <Sequence from={F(28.9)} durationInFrames={F(33.9) - F(28.9)}>
          <ChapterCard
            num="02"
            kicker="第二步"
            titleDark="云端"
            titleBlue="入口"
            subtitle="加入星球领取，租卡直接打开导演台"
          />
        </Sequence>

        {/* 33.90s - 35.60s：动静混搭：先放真实网页打开云端入口微录屏 */}
        <Sequence from={F(33.9)} durationInFrames={F(35.6) - F(33.9)}>
          <VideoWindow
            src="ep02_workbench_preview/master_55s_intra.mp4"
            startFromFrame={F(34.6)}
            badge="进入资源库 · 展开云端入口"
            badgeTone="blue"
          />
        </Sequence>

        {/* 35.60s - 38.50s：丝滑定格纯白网页聚光灯 + 光标点击「云端启动」 */}
        <Sequence from={F(35.6)} durationInFrames={F(38.5) - F(35.6)}>
          <SpotlightWindow
            src="ep02_workbench_preview/shot_cloud_portal.png"
            spotlights={[
              {
                x: 63.5,
                y: 19.2,
                w: 18.2,
                h: 19.0,
                rx: 14,
                label: "点「云端入口 → 云端启动」",
                labelPos: "left",
                tone: "blue",
              },
            ]}
            zoom={{ scale: 1.14, originX: 72, originY: 28 }}
            cursorClick={{
              fromX: 56,
              fromY: 44,
              toX: 75.5,
              toY: 30.8,
              startFrame: 4,
              moveDurationFrames: 18,
              clickFrame: 24,
            }}
            maskId="spot-cloud-portal"
          />
        </Sequence>

        {/* 38.50s - 41.80s：跨 3D 窗立体胶囊抛物线飞移 */}
        <Sequence from={F(38.5)} durationInFrames={F(41.8) - F(38.5)}>
          <CloudThreeStepCard />
        </Sequence>

        {/* 41.80s - 45.50s：动态录屏窗口 */}
        <Sequence from={F(41.8)} durationInFrames={F(45.5) - F(41.8)}>
          <VideoWindow
            src="ep02_workbench_preview/master_55s_intra.mp4"
            startFromFrame={F(41.8)}
            badge="左侧菜单 → 工作流 → 导演台"
            badgeTone="blue"
          />
        </Sequence>

        {/* 45.50s - 50.20s：工作流列表聚光灯 + 光标点击 */}
        <Sequence from={F(45.5)} durationInFrames={F(50.2) - F(45.5)}>
          <SpotlightWindow
            src="ep02_workbench_preview/shot_workflow_list.png"
            spotlights={[
              {
                x: 3.5,
                y: 52.8,
                w: 18.5,
                h: 4.5,
                rx: 10,
                label: "点进「H3 高质量导演台」",
                labelPos: "right",
                tone: "blue",
              },
            ]}
            zoom={{ scale: 1.24, originX: 12, originY: 54 }}
            cursorClick={{
              fromX: 28,
              fromY: 38,
              toX: 14.5,
              toY: 55.2,
              startFrame: 20,
              moveDurationFrames: 22,
              clickFrame: 45,
            }}
            maskId="spot-workflow-list"
          />
        </Sequence>

        {/* 50.20s - 54.80s：进入导演台完整页面动态窗口 */}
        <Sequence from={F(50.2)} durationInFrames={F(54.8) - F(50.2)}>
          <VideoWindow
            src="ep02_workbench_preview/master_55s_intra.mp4"
            startFromFrame={F(50.2)}
            badge="✓ 进入 H3 导演台 · 准备开跑"
            badgeTone="green"
          />
        </Sequence>
      </WorkbenchShell>

      {/* 顶层不透明纯视觉 3D 大排版海报（人物完全不出镜） */}
      {isFullCamIntro && (
        <Sequence from={0} durationInFrames={F(2.4)}>
          <FullStagePoster
            rightLabel="00 开场总览"
            kicker="COMFYUI · H3 高质量导演台"
            accentColor={WB_COLORS.blue}
            headline="换新底模 · 6 步实操"
            subline="解决老版画面雾气和噪点，按这 6 步直接开跑"
            heroVideoSrc="ep02_workbench_preview/ranfu_10s_intra.mp4"
            heroVideoCaption="5070Ti 1.5MP 新底模实拍"
            items={[
              {
                text: "更换融合底模，直接告别雾气噪点",
                sub: "无需 P 卡 LoRA，画面通透度与质感明显提升",
              },
              {
                text: "15 步参数沿用，5070Ti 实测 10 秒/段",
                sub: "默认参数不用改，低配选 1.0 也能稳跑",
              },
              {
                text: "云端入口一键启动，新手也能顺手跑",
                sub: "星球领取后租卡进入 H3 高质量导演台",
              },
            ]}
          />
        </Sequence>
      )}

      {isFullCamBridge && (
        <Sequence from={F(25.4)} durationInFrames={F(28.9) - F(25.4)}>
          <FullStagePoster
            rightLabel="总览过渡"
            kicker="NEXT · 马上开始"
            accentColor={WB_COLORS.green}
            headline="手把手 6 步上手"
            subline="换好底模后，下面直接从云端入口打开导演台"
            items={[
              { text: "01 换新底模（已改完，告别雾气）", done: true },
              { text: "02 云端入口与租用显卡" },
              { text: "03 核心参数与分辨率选择" },
              { text: "04 人脸修复 · 2倍超分 · 改词避坑" },
            ]}
          />
        </Sequence>
      )}

      {/* 底部居中黑底圆角胶囊字幕 */}
      <CapsuleSubtitle text={currentCue ? currentCue.text : null} />
    </div>
  );
};
