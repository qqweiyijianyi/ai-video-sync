---
name: style-02-obsidian-vibe
description: >-
  Style 02 v2.2 standalone Remotion video creation skill: Pure Flat HD True One-Shot
  Infinite Node Canvas & Cinematic Visual Essay aesthetic (gold-standard 3:4 vertical
  1080x1440 / optional 16:9 1920x1080, 30fps; NO fisheye distortion by default — razor-sharp
  edge-to-edge one-shot camera flight). Features lossless audio breath-gap pacing
  (scripts/pace_audio_gaps.py), 3-beat tactile UI components (CardDropIntoBox ->
  SlowTypewriterStage -> CursorClickButton), 1:1 pixel OCR-calibrated 2.5x macro zoom-ins,
  01:20 native dark giant-text node cards, and optional fisheye add-on only when requested.
  Use whenever the user asks for "风格2" / "用风格2剪辑" / "一镜到底" / "暗调电影风" /
  "无限画布风格". Strictly isolated from frozen Style 01 (editorial-video-studio).
---

# 风格 02 v2.2｜纯平超清真·一镜到底无限画布 × 呼吸慢节奏（`style-02-obsidian-vibe`）

> **【严格隔离声明】**：本技能为独立画风 **Style 02（`v2.2`）**，与已定型冻结的 **Style 01（`skills/editorial-video-studio/` / `icewhite-tech-studio-v1.0` 16:9 冰白科技编辑风）** 彻底隔离、互不修改、严禁混用。  
> **【v2.2 关键定型：默认关闭鱼眼畸变！】**：按用户实测最终定调，本风格默认**纯平超清原生直出（`1080×1440` 零鱼眼、零边缘模糊）**，专注保留最精华的 **「单一连续 3D 摄像机一镜到底 + 音频先切呼吸空隙 + 卡片丢入/慢打字看清/点击生成三拍慢节奏 + OCR 零歪框真放大 + 原片 01:20 暗黑巨字节点卡」**。（鱼眼脚本 `apply_fisheye_rig.ps1` 仅作可选外挂，除非用户主动说“加鱼眼”，否则一律不套！）

---

## 技能文件结构（v2.2 完整配置）

- **【v2.2 音频扩空接口】无损给口播切呼吸空隙 + 自动顺延字幕时间轴脚本**：[`scripts/pace_audio_gaps.py`](./scripts/pace_audio_gaps.py)
- **【v2.2 节奏手册】音频呼吸空隙扩拍 &「卡片丢入 → 慢打字看清 → 点生成」三拍交互规范**：[`references/audio-pacing-and-ui-beats.md`](./references/audio-pacing-and-ui-beats.md)
- **【v2.2 主旗舰源码】纯平无鱼眼 21s 实景示范（卡片抛物线丢入 + 慢打字 + 点生成 + OCR 零歪框 + 原声声波）**：[`examples/SeedTtsOneShotFlat21s.tsx`](./examples/SeedTtsOneShotFlat21s.tsx)
- **【v2.2 基础组件库】含 `V01–V16` + 新增 `CardDropIntoBox` / `SlowTypewriterStage` / `CursorClickButton`**：[`examples/ObsidianVibeKit.tsx`](./examples/ObsidianVibeKit.tsx)
- **真·一镜到底摄像机坐标、OCR 2.5× 放大与可选鱼眼参数手册**：[`references/oneshot-camera-and-fisheye-rig.md`](./references/oneshot-camera-and-fisheye-rig.md)
- **全片 30fps 逐帧拆解 16 套动效公式库（`V01–V16`）**：[`references/vibe-motion-patterns.md`](./references/vibe-motion-patterns.md)
- **深炭黑视觉系统、Rim Light 与双字体排版体系**：[`references/visual-system-and-typography.md`](./references/visual-system-and-typography.md)
- **（按需可选）14mm 鱼眼光学后处理外挂脚本（默认不启用）**：[`scripts/apply_fisheye_rig.ps1`](./scripts/apply_fisheye_rig.ps1)
- **参考源码归档**：[`examples/Style02OneShotFisheyeV2.tsx`](./examples/Style02OneShotFisheyeV2.tsx) · [`examples/SeedTtsOneShotPreview18s.tsx`](./examples/SeedTtsOneShotPreview18s.tsx) · [`examples/Style02Showcase15s.tsx`](./examples/Style02Showcase15s.tsx)

---

## 风格 02 v2.2 核心制作 10 大铁律

1. **【最高节奏红线】先给音频切呼吸空隙，再排画面（彻底根治画面乱、赶、没章法）**：
   - 收到粗剪去气口后的 `音频.mp3` 时，**严禁直接硬塞零空隙音频**！
   - 必须先跑 [`scripts/pace_audio_gaps.py`](./scripts/pace_audio_gaps.py)（先 `--detect-pauses` 找自然句末静音点，再在甩镜转场处插 `0.6s–0.8s`、在卡片丢入/慢打字/点生成演示处插 `1.5s–2.4s` 呼吸空隙，无损 18ms 防爆音微过渡并自动输出顺延后的 `captions_paced.json` 与 `paced_breaks.json`），绝不改动原音频。
2. **【默认零鱼眼 · 纯平超清一镜到底】**：
   - 默认直接以 **`1080×1440`（3:4 黄金竖屏，30fps，CRF 15，BT.709）** 原生纯平渲染，四边锐利零变形、零色散模糊；仅在用户明确点名“加鱼眼”时才调用可选脚本 `apply_fisheye_rig.ps1`。
   - 正片主体所有模块必须真实铺在**同一张 `5400×3400` 暗黑微点阵无限画布**上，用发光贝塞尔连线串联，由**单台连续 3D 摄像机**钻入、回抽、沿连线滑轨横移，严禁退回静态暗黑 PPT 硬切。
3. **【三拍慢交互标准：卡片丢入 → 慢打字看清 → 点击生成】**：
   - 演示上传技能/输入提示词/点击生成时，必须在音频腾出的呼吸空隙里调用 `ObsidianVibeKit.tsx` 三件套从容走完三拍：
     1. **`CardDropIntoBox`**（`0.8s`）：实体卡片抛物线丢进对话框 + 磁吸落锁光圈 + 落锁音；
     2. **`SlowTypewriterStage`**（`framesPerChar = 3`，打完**刻意多停 `0.4s–0.5s`**）：慢速逐字清晰敲出并配轻脆键盘声，确保手机观众把每个字彻底读完；
     3. **`CursorClickButton`**（`0.6s`）：指针滑到「生成」按钮真实按下回弹 + 水波点击反馈 + 清脆点击音。
4. **【零歪框红线】1:1 原生像素挂载 + RapidOCR 实测坐标**：
   - 真实网页/软件截图**严禁使用 `objectFit: "cover"` 改变宽高比**，一律按原图精确像素（如 `1024×547`、`1024×634`）挂载，并用本地 `rapidocr-vision`（`ocr_image_boxes`）实测像素坐标画框；全量渲染前必先抽帧预检零歪框、零敏感价格区域。
5. **【真放大铁律】`2.0×–2.5×` 贴脸推进与目标间丝滑平摇**：讲到具体输入框或下拉选项（如 `四川话`）时，镜头必须真实推进 `2.0×–2.5×` 贴脸看清该区域，并降低呼吸微动至 `1.0px` 防抖。
6. **【原片 `01:20` 同款暗黑巨字节点卡】**：展示 AI 输出文案/提示词时，严禁放模糊白底全屏聊天截图再底下叠重复条，一律改用原片同款暗黑圆角节点卡（顶栏悬浮小工具条 + `T 标题` + 左右圆形 `+` 端口 + `42px` 巨型白字 + 青绿/暖金实时荧光划亮）。
7. **【前 3–4 秒强反差开场】**：先用痛点元素（如满屏英文标签 / 暗黑 3D 手机）制造压迫感，再瞬间 3D 翻出极简纯白反差卡片（如“开心点，用四川话讲” / `emotion → motion`）掀飞坠入暗夜工作台。
8. **【情绪曲线五拍结构】**：按 **`建立秩序 → 打破预期 → 悬念张力 → 失控释放 → 认知闭合`** 编排，深炭黑底 + 克制单点高光色（青绿 `#2DD4BF` / 暖金 `#FBBF24` / 冰蓝 `#38BDF8` / 警示绯红 `#E11D48`）。
9. **【原声成品试听自动闪避 + 晨雾白闪收尾】**：播放实测生成音频时底轨音乐提前 `200ms` 自动闪避压至 `14%–16%`，同步触发暖金动态声波条；结尾大拉远回望星图 → 12 帧 `WireframeFlashReveal` 暖白闪切 + 呼吸断音 → 纯黑留白极简发问收尾。
10. **【交付硬核验】**：`tsc --noEmit` 零报错 + 响度 `-16 ~ -14 LUFS / True Peak <= -1.5 dBFS` + BT.709 封装 + 6 帧终检拼图肉眼确认零歪框、零切边、零敏感信息。

---

## 标准 4 阶段工业化执行步骤（当用户触发「用风格2剪辑 / 一镜到底」）

1. **阶段 1｜音频呼吸空隙扩拍（必先执行！）**：用 `pace_audio_gaps.py --detect-pauses` 扫描自然停顿，在甩镜/卡片丢入/慢打字/点生成处无损插入 `0.6s–2.2s` 空隙，产出 `audio_paced.wav`、`captions_paced.json` 与 `paced_breaks.json`。
2. **阶段 2｜实景截图安全筛选与 RapidOCR 测绘**：剔除或裁切所有敏感违规卡片，按 1:1 原生像素挂载截图并用 `rapidocr-vision` 测准所有框选与放大坐标。
3. **阶段 3｜搭建纯平 3:4（`1080×1440`）单合成一镜到底工程**：对照 [`examples/SeedTtsOneShotFlat21s.tsx`](./examples/SeedTtsOneShotFlat21s.tsx) 与 `paced_breaks.json` 帧窗口，编排 `CardDropIntoBox → SlowTypewriterStage → CursorClickButton`、暗黑巨字节点卡与连续 3D 摄像机轨迹（默认不套鱼眼）。
4. **阶段 4｜声场混音 + BT.709 封装 + 6 帧终检**：合成机械键盘敲字、卡片落锁、按钮点击与原声闪避混音，封装 BT.709 MP4 并抽 6 帧拼图肉眼确认零歪框、零切边后再交付。
