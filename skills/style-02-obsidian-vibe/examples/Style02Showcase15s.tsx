import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import {
  AcademicBarChart,
  BlueprintCalloutLine,
  EmotionPeakCurve,
  EntropySlotText,
  OBSIDIAN_TOKENS,
  ObsidianBackdrop,
  PoeticSerifTitle,
  RimLightOrbs,
  Tilt3DHighlightCard,
  VibeSubtitle,
  WireframeFlashReveal,
} from "./ObsidianVibeKit";

// ══════════════════════════════════════════════════════════════════════════════
// Style02Showcase15s · 风格 02（暗调无限画布 × 电影视觉散文）3:4 竖屏示范工程
// 规格：1080 × 1440 / 30fps / 450 帧（15s），展示 6 大标志性 Style 02 场景
// ══════════════════════════════════════════════════════════════════════════════

const EndingVoidQuestion: React.FC = () => {
  const frame = useCurrentFrame();
  const op1 = interpolate(frame, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op2 = interpolate(frame, [26, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        background: OBSIDIAN_TOKENS.voidBlack,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
      }}
    >
      <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 44, fontWeight: 700, color: "#E2E8F0", letterSpacing: 4, opacity: op1 }}>
        你的情绪
      </div>
      <div style={{ fontFamily: OBSIDIAN_TOKENS.FONT_SANS, fontSize: 56, fontWeight: 900, color: "#FFFFFF", letterSpacing: 4, opacity: op2 }}>
        被点燃了吗？
      </div>
    </AbsoluteFill>
  );
};

export const Style02Showcase15s: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: OBSIDIAN_TOKENS.voidBlack }}>
      {/* 1. V03a 暗调双球体 + 暖金双圈光晕（0.0s – 2.5s / f0–f75） */}
      <Sequence from={0} durationInFrames={75}>
        <ObsidianBackdrop mood="warm" dotGrid={false} />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <RimLightOrbs glowStartFrame={14} ringStartFrame={24} />
        </AbsoluteFill>
        <VibeSubtitle text="极具情绪洞察力的人" />
      </Sequence>

      {/* 2. V05 信息熵反差滚轮字 + 实时 bit 角标（2.5s – 5.0s / f75–f150） */}
      <Sequence from={75} durationInFrames={75}>
        <ObsidianBackdrop mood="obsidian" topLabel="灵感，开始流动" />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <EntropySlotText
            prefix="今天又在"
            words={["蹭课", "睡觉", "偷吃", "求摸"]}
            bits={["+0.0 bit", "+6.5 bit", "+14.2 bit", "+25.5 bit"]}
            startFrame={10}
            framesPerWord={12}
          />
        </AbsoluteFill>
        <VibeSubtitle text="把预期彻底打碎" />
      </Sequence>

      {/* 3. V06 3D 俯仰透视 + 青绿逐行扫亮选区（5.0s – 7.5s / f150–f225） */}
      <Sequence from={150} durationInFrames={75}>
        <ObsidianBackdrop mood="obsidian" />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Tilt3DHighlightCard
            title="情绪节奏 · 5 拍黄金公式"
            tone="cyan"
            lines={[
              { text: "1. 建立秩序：用克制平稳的节奏培养观众预期", highlight: false },
              { text: "2. 打破预期：在惯性第 4 拍骤然反转制造好奇", highlight: true, startFrame: 8 },
              { text: "3. 悬念张力 → 失控释放 → 认知闭合", highlight: true, startFrame: 20 },
              { text: "4. 全程深黑留白 + 单点微光，把注意力锁死在情绪上", highlight: false },
            ]}
          />
        </AbsoluteFill>
        <VibeSubtitle text="you get it!" italicAccent />
      </Sequence>

      {/* 4. V07 情绪峰谷发光 SVG 折线图（7.5s – 10.0s / f225–f300） */}
      <Sequence from={225} durationInFrames={75}>
        <ObsidianBackdrop mood="obsidian" />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <EmotionPeakCurve startFrame={4} />
        </AbsoluteFill>
        <VibeSubtitle text="勾起观众情绪的视觉曲线" />
      </Sequence>

      {/* 5. V10 学术论文级暖金/灰双色柱状滚数图（10.0s – 12.5s / f300–f375） */}
      <Sequence from={300} durationInFrames={75}>
        <ObsidianBackdrop mood="obsidian" dotGrid={false} />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <AcademicBarChart
            citation="Dow et al., ACM TOCHI 17(4), 2010"
            groups={[
              {
                title: "点击率",
                unit: "每百万次展示",
                winLabel: "并行",
                winValue: 445,
                baseLabel: "串行",
                baseValue: 398,
                maxValue: 500,
                startFrame: 6,
              },
              {
                title: "专家评分",
                unit: "满分 50",
                winLabel: "并行",
                winValue: 24.4,
                baseLabel: "串行",
                baseValue: 21.7,
                maxValue: 35,
                decimals: 1,
                startFrame: 24,
              },
            ]}
          />
        </AbsoluteFill>
        <VibeSubtitle text="更高的点击率和专家评分" />
      </Sequence>

      {/* 6. V13/V15/V16 矢量标尺 -> 晨雾白闪 -> 宋体诗意收束 & 纯黑发问（12.5s – 15.0s / f375–f450） */}
      <Sequence from={375} durationInFrames={75}>
        <ObsidianBackdrop mood="warm" dotGrid={false} />
        <Sequence from={0} durationInFrames={36}>
          <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 }}>
            <BlueprintCalloutLine label="出檐近 4 米" width={420} startFrame={4} />
          </AbsoluteFill>
          <PoeticSerifTitle title="出檐近 4 米" footnote="暴雨落在台基之外，木柱淋不着" startFrame={6} />
        </Sequence>
        <Sequence from={36} durationInFrames={39}>
          <EndingVoidQuestion />
        </Sequence>
        <WireframeFlashReveal atFrame={36} />
      </Sequence>
    </AbsoluteFill>
  );
};
