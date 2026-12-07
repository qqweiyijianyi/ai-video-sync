---
name: style-02-obsidian-vibe
description: >-
  Style 02 standalone Remotion video creation skill: Obsidian Infinite-Canvas & Cinematic
  Visual Essay aesthetic (3:4 vertical 1080x1440 / 16:9 1920x1080, 30fps, inspired by
  "浙大猫学长 · Vibe知识大赏" frame-by-frame V01-V16 mechanics). Use whenever the user asks
  for "风格2" / "暗调电影风" / "无限画布风格" / "浙大猫风格" / "深度科普视觉散文", or wants
  dark obsidian dot-grid canvases, 3D tilted shallow-DOF UI photography, emotion peak curves,
  academic tree/bar charts, vector-blueprint-to-AI-cinema match cuts, and poetic Songti endings.
  Strictly isolated from frozen Style 01 (editorial-video-studio / icewhite-tech-studio-v1.0).
---

# 风格 02｜暗调无限画布 × 电影视觉散文技能（`style-02-obsidian-vibe`）

> **【严格隔离声明】**：本技能为独立新画风 **Style 02**，与已定型冻结的 **Style 01（`skills/editorial-video-studio/` / `icewhite-tech-studio-v1.0` 冰白科技编辑风）** 彻底隔离、互不修改。  
> - **何时用 Style 01**：高效率手把手软件实操教程、白底清爽工作台、强调手机秒看清大字操作步骤；  
> - **何时用 Style 02（本包）**：深度科普、方法论拆解、情绪叙事、AI 审美大赏、高质感暗调“电影视觉散文”（主打 **3:4 竖屏 `1080×1440`**，亦无缝兼容 `16:9` 横屏）。

---

## 技能文件结构

- **全片 30fps 逐帧拆解 16 套动效公式库（`V01–V16`）**：[`references/vibe-motion-patterns.md`](./references/vibe-motion-patterns.md)
- **深炭黑视觉系统、Rim Light、3D 镜头透视与双字体排版体系**：[`references/visual-system-and-typography.md`](./references/visual-system-and-typography.md)
- **可复用 Remotion 暗调电影动效组件引擎（`ObsidianVibeKit.tsx`）**：[`examples/ObsidianVibeKit.tsx`](./examples/ObsidianVibeKit.tsx)
- **可运行 3:4 竖屏 15 秒旗舰示范工程（实渲验图通过）**：[`examples/Style02Showcase15s.tsx`](./examples/Style02Showcase15s.tsx)

---

## 风格 02 核心审美 8 大铁律

1. **情绪曲线驱动全片结构（五拍黄金公式）**：所有分镜按 **`建立秩序 → 打破预期 → 悬念张力 → 失控释放 → 认知闭合`** 编排，绝不做平铺直叙的说明书罗列。
2. **深炭黑微颗粒画布 + 克制单点高光**：主底色固定在 `#070709 ~ #121216`，叠加极细微点阵与 2–3% 电影颗粒；全画面只允许 **1 个核心情绪高光色**（暖琥珀金 `#FBBF24` / 青绿荧光 `#2DD4BF` / 系统选区蓝 `#3B82F6` / 警示绯红 `#E11D48`），拒绝花哨彩虹渐变。
3. **3:4 竖屏电影比例优先（`1080×1440 @ 30fps`）**：比传统 9:16 更具电影宽阔感与构图呼吸留白，在抖音/小红书信息流占屏率极高且不挤压复杂矢量图与无限画布。
4. **软件与文字界面一律拍成“3D 空间摄影”**：展示提示词、文章或数据面板时，不放死板平面截图，改用 `Tilt3DHighlightCard`（`perspective(1100px) rotateX(10°~13°)` + 上下景深虚化 + 青绿/系统蓝逐行扫亮选区）。
5. **用极简抽象/物理/学术图形讲抽象道理**：讲情绪洞察用 `RimLightOrbs`（暗调双球体 + 暖金声波光环）；讲信息差/反转用 `EntropySlotText`（老虎机反差滚轮 + 实时 `bit` 角标）或 `EmotionPeakCurve`（虚线预期 vs 金色飙升尖峰）；讲实证对比用 `AcademicBarChart`（顶行灰字文献出处 + 暖金/灰双条）。
6. **高潮必做“矢量工程原理 → 电影实景”同构图升维**：先用黑底精细矢量剖面 + 生长标尺讲清原理（`BlueprintCalloutLine`），再卡音效 **1 帧硬切** 或 **12 帧晨雾白闪（`WireframeFlashReveal`）** 进入 AI 电影级写实画面，且**底部宋体主标题像素位置锁死不动**。
7. **双字体层级分明（口播无衬线 + 诗意高潮宋体）**：平时口播用极简无底框居中白字（`VibeSubtitle`，可穿插斜体英文顿点如 *`you get it!`*）；进入人文/电影升维段立即切为居中**端庄宋体主标 + 优雅斜体副注（`PoeticSerifTitle`）**；结尾用纯黑留白屏幕逐行白字发问收尾。
8. **复用工程底盘零卡死**：音频混音（`-16 LUFS / <= -1.5 dBTP`）、BT.709 封装、Whisper 字幕打轴与全切片首尾帧审核沿用工作区统一脚本，交付前必须跑 `tsc --noEmit` + 关键帧及 `390px` 手机缩略模拟验图。

---

## 标准 4 阶段执行步骤（当用户触发「风格 2 / 暗调电影风」）

1. **阶段 1｜定情绪曲线与 5 拍视觉脚本**：把口播稿拆成「建立秩序（抽象/数据铺垫）→ 打破预期（滚轮/折线/反差切）→ 深入论证（3D 倾斜高亮/学术图/策展连线）→ 电影升维（矢量剖面→AI实景）→ 纯黑发问收束」。
2. **阶段 2｜备齐视觉底料**：矢量/图表/光影/文字类全部由 `ObsidianVibeKit.tsx` 原生代码渲染；高潮电影实景段可用用户提供的 AI 视频/高清实图（或通过 Google Flow / H3 生成）做同构图升维匹配切。
3. **阶段 3｜搭建 3:4（或 16:9）Remotion 合成**：直接导入 `ObsidianVibeKit.tsx` 组件编排，确保相邻镜头动效不重复、暗调留白充裕、底部无底框字幕清晰不撞安全区。
4. **阶段 4｜视觉与响度闭环验收**：抽取覆盖各情绪转折点的关键静帧 + `390px` 手机缩略图肉眼复核无遮挡/无错位，再渲染 `CRF 15` 母版并转码 BT.709 输出。
