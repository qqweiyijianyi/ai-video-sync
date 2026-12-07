---
name: style-02-obsidian-vibe
description: >-
  Style 02 v2.0 standalone Remotion video creation skill: True One-Shot Infinite Node
  Canvas + 14mm Optical Fisheye Lens Rig & Cinematic Visual Essay aesthetic (gold-standard
  3:4 vertical 1080x1440 / optional 16:9 1920x1080, 30fps, inspired by "浙大猫学长 · Vibe知识大赏").
  Use whenever the user asks for "风格2" / "用风格2剪辑" / "暗调电影风" / "无限画布一镜到底" /
  "鱼眼风格" / "浙大猫风格" / "深度科普视觉散文". Features tactile 3D dark-to-white opening hooks,
  a single continuous 3D camera flying across a giant 5200x3400 connected dark node workspace
  (ZERO PPT hard cuts), deterministic RK4 chaotic double pendulum physics, 1.25x oversampled
  FFmpeg positive-barrel 14mm fisheye + subtle RGB edge chromatic aberration + radial f/1.4
  edge bokeh + unwarped ProRes 4444 alpha subtitle overlay, and poetic Songti endings.
  Strictly isolated from frozen Style 01 (editorial-video-studio / icewhite-tech-studio-v1.0).
---

# 风格 02 v2.0｜真·一镜到底无限画布 × 14mm 鱼眼电影视觉散文（`style-02-obsidian-vibe`）

> **【严格隔离声明】**：本技能为独立画风 **Style 02（`v2.0`）**，与已定型冻结的 **Style 01（`skills/editorial-video-studio/` / `icewhite-tech-studio-v1.0` 冰白科技编辑风）** 彻底隔离、互不修改。  
> - **何时用 Style 01**：高效率手把手软件实操教程、冰白清爽工作台、手机秒看清大字操作步骤；  
> - **何时用 Style 02（本包 v2.0）**：深度科普、爆款拆解、方法论叙事、AI 审美大赏、极具视觉冲击的 **「前 4 秒物理反差开场 + 后半程真·一镜到底无限节点画布 + 14mm 光学鱼眼镜头」**（**默认王炸画幅：`3:4` 竖屏 `1080×1440`**，亦支持 B 站 `16:9` 横屏）。

---

## 技能文件结构（v2.0 完整配置）

- **【v2.0 核心】真·一镜到底摄像机、RK4 物理双摆与 14mm 光学鱼眼管线手册**：[`references/oneshot-camera-and-fisheye-rig.md`](./references/oneshot-camera-and-fisheye-rig.md)
- **【v2.0 一键脚本】14mm 正桶形鱼眼 + 边缘色散 + 径向柔化 + 无畸变 HUD 叠层封装**：[`scripts/apply_fisheye_rig.ps1`](./scripts/apply_fisheye_rig.ps1)
- **【v2.0 主旗舰示范源码】实渲验图满分通过（前 4s 实体反转 + 后 11s 6 节点一镜到底 + RK4 双摆）**：[`examples/Style02OneShotFisheyeV2.tsx`](./examples/Style02OneShotFisheyeV2.tsx)
- **全片 30fps 逐帧拆解 16 套动效公式库（`V01–V16`）**：[`references/vibe-motion-patterns.md`](./references/vibe-motion-patterns.md)
- **深炭黑视觉系统、Rim Light、3D 镜头透视与双字体排版体系**：[`references/visual-system-and-typography.md`](./references/visual-system-and-typography.md)
- **基础暗调电影组件引擎（`ObsidianVibeKit.tsx`）**：[`examples/ObsidianVibeKit.tsx`](./examples/ObsidianVibeKit.tsx)
- **早期轻量级基础组件示例（`Style02Showcase15s.tsx`）**：[`examples/Style02Showcase15s.tsx`](./examples/Style02Showcase15s.tsx)

---

## 风格 02 v2.0 核心审美 9 大铁律

1. **【最高红线】绝不做静态暗黑 PPT 硬切——必须真·一镜到底无限节点画布**：正片主体所有模块（双球轮廓光 / 信息论滚轮 / 3D 荧光长文 / 情绪曲线 / RK4 混沌双摆 / 学术柱图 / AI 实景视窗）必须全部铺在**同一张 `5200×3400` 暗黑微点阵工作台**上，用发光贝塞尔连线串联，由**单台连续 3D 摄像机 `(x, y, zoom, rotX, rotY, rotZ)`** 钻入、回抽、沿连线甩镜横移与 3D 陡角俯冲扫读，全程让观众有极强的空间方位感。
2. **【核心镜头灵魂】1.25× 过采样 + 14mm 正桶形鱼眼光学三层管线**：
   - Layer 1（`World`）：过采样渲染无字幕纯画面（`3:4` 用 `1350×1800`，`16:9` 用 `2400×1350`）；
   - Layer 2（`Optical Rig`）：用 [`scripts/apply_fisheye_rig.ps1`](./scripts/apply_fisheye_rig.ps1) 套用 **正值 `k1 > 0` 凸面桶形鱼眼**（`3:4` `k1=+0.38, k2=+0.09`；`16:9` `k1=+0.26, k2=+0.05`——**切记正值才是凸面鱼眼，负值是内凹枕形！**）+ 边缘微幅红青色散 + 中心锐利/外缘 f/1.4 径向柔化 + 暗角与极细胶片颗粒；
   - Layer 3（`Unwarped HUD`）：底部字幕与晨雾白闪用独立透明通道（ProRes 4444）叠在最顶层，确保字幕 **100% 水平锐利无畸变**。
3. **默认王炸画幅：`3:4` 竖屏（`1080×1440 @ 30fps`）**：比 `9:16` 更能撑满横向节点卡片且把四边刚好顶在鱼眼弯弧最美位置；小红书零裁切直发，抖音下缘无畸变字幕天然避开点赞条与文案遮挡。仅在专做 B 站长片时切换 `16:9`（`1920×1080`）。
4. **前 4–10 秒必做极强物理反差开场**：用 3D 手机速刷/翻转 → 极暗瞬间切极白苹果风卡片 → 物理抽字/视觉双关（如 `emotion - e = motion / 动效`）→ 3D 掀飞卡片配重低音 Sub-Drop 直接坠入暗夜鱼眼工作台，避免一上来就慢吞吞平铺。
5. **情绪曲线驱动全片结构（五拍黄金公式）**：所有分镜按 **`建立秩序 → 打破预期 → 悬念张力 → 失控释放 → 认知闭合`** 编排，绝不做说明书流水账。
6. **深炭黑微颗粒画布 + 克制单点高光**：主底色固定 `#050608 ~ #13151B`，节点间用发光虚线贝塞尔线串联；单镜头只选 **1 个核心情绪高光色**（暖琥珀金 `#FBBF24` / 青绿荧光 `#2DD4BF` / 冰蓝 `#38BDF8` / 警示绯红 `#E11D48`）。
7. **长文一律 3D 陡角俯冲贴地扫读 + 实时荧光划亮**：展示提示词或脚本拆解时，镜头给 `rotX: 15°~18°, rotY: -8°~-11°` 沿长文自上而下匀速飞行，同步划亮青绿/琥珀关键词，配合 14mm 鱼眼弧度立刻拉满电影感。
8. **高潮必做“大拉远星图 / 矢量原理 → 晨雾白闪升维 → 纯黑极简发问”**：支持用用户提供的 AI 写实短片（Google Flow / H3 / ComfyUI）或 6 节点大拉远星图，经 12 帧 `WireframeFlashReveal` 暖白闪切 + 音频瞬间呼吸断音，溶入纯黑极简宋体/无衬线发问收尾。
9. **复用工程底盘零卡死**：音频响度规范 `-16 ~ -14 LUFS / True Peak <= -1.5 dBFS`、BT.709 封装、Whisper 逐字打轴；交付前必跑 `tsc --noEmit` + 全片 12 帧总览网格 + 关键高清单帧肉眼核验（确认正桶形鱼眼无黑角、大远景节点无黑洞、白卡首帧立现、字幕锐利无畸变）。

---

## 标准 4 阶段工业化执行步骤（当用户触发「用风格2剪辑 / 风格2 / 暗调电影风」）

1. **阶段 1｜情绪脚本与世界空间坐标规划**：把口播/选题拆成「Act I 极暗→极白反差钩子」+「Act II 无限画布 4–8 个实景节点坐标 `(x, y)` + 发光贝塞尔连线 + 连续摄像机航点表 `CAMERA_TRACK`」+「终幕白闪升维与纯黑提问」。
2. **阶段 2｜搭建双层 Remotion 合成**：
   - `World` 合成（`1350×1800` 过采样 3:4 或 `2400×1350` 16:9）：只渲纯画面（参考 [`examples/Style02OneShotFisheyeV2.tsx`](./examples/Style02OneShotFisheyeV2.tsx)），绝不塞底部字幕；
   - `Hud` 合成（`1080×1440` 或 `1920×1080`）：只渲每条独立 `<Sequence>` 触发的 `VibeSubtitle`、`WireframeFlashReveal` 与纯黑终幕大字。
3. **阶段 3｜并行渲染 + 甩镜声场 + 一键 14mm 鱼眼光学合流**：
   - 渲染 `World`（H.264 CRF 15）与 `Hud`（ProRes 4444 透明通道 `.mov`），合成带立体声甩镜 Pan 与白闪断音的电影音轨；
   - 运行 [`scripts/apply_fisheye_rig.ps1`](./scripts/apply_fisheye_rig.ps1) 一键完成 14mm 正桶形鱼眼、边缘色散、径向柔化、无畸变 HUD 叠层与 BT.709 响度封装。
4. **阶段 4｜全片 12 帧网格 + 高清单帧视觉闭环验收**：用 FFmpeg 抽取全片 12 帧网格与 3 张高清单帧（开场白卡首帧 / 远景星图 / 3D 鱼眼特写）肉眼复核无缺陷，清理临时渲染缓存后交付成片。
