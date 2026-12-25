---
name: style-03-kinetic-explainer
description: >-
  Style 03 v1.0 standalone Remotion video creation skill: Ice-White Single-Focus Kinetic
  Micro-Drama Explainer aesthetic ("空间做减法 × 时间做加法", default 16:9 1920x1080 30fps,
  adaptable to 3:4). Solves both "cluttered / unfocused tutorials" and "boring static PPT
  tutorials" at once: keeps 1 crisp visual hero + 70% clean ice-white dot-grid whitespace
  and a low-key left TOC rail per frame, while triggering a physical causal micro-drama or
  color/contrast refresh every 1.0-3.0s (E01-E09: orange stamp slam + shake, red-to-green
  switch reversal, 3 colored blocks flying into a pulsing brain, hollow-to-solid blue
  chapter punch, edge-clamped zero-white-border OCR spotlight + live typing, racing
  0-100% progress bar, full-bleed dark-mode voice climax, and 12-ray orange star firework
  outro). Includes visual-first audio breath-gap pacing (scripts/pace_audio_gaps.py).
  Use whenever the user asks for "风格3" / "用风格3剪辑" / "高动感教学" / "小剧场教学" /
  "单焦点冰白" / "动感科普". Strictly isolated from frozen Style 01 and dark Style 02.
---

# 风格 03 v1.0｜冰白高动感小剧场教学风（`style-03-kinetic-explainer`）

> **【严格隔离声明】**：本技能为独立画风 **Style 03（`v1.0`）**，与已定型冻结的 **Style 01（`skills/editorial-video-studio/` / `icewhite-tech-studio-v1.0`）** 及暗黑无限画布 **Style 02（`skills/style-02-obsidian-vibe/` `v2.3`）** 彻底物理隔离、零跨包依赖、严禁混用。  
> **【核心美学公式：空间做减法 × 时间做加法】**：专门治好 AI 教学视频的两大顽疾——**「画面太乱不知道看哪」** 和 **「虽然看懂了但像静态 PPT 看不下去」**。空间上每帧只留 **1 个视觉主角 + 70% 纯净冰白留白**；时间上**每 1.0–3.0 秒必有一次物理状态翻转、色彩情绪撞击或因果演戏**，让学习型观众一眼看懂且根本划不走！

---

## 技能文件结构（v1.0 完整配置）

- **【核心动效手册】9 大动态小剧场原语（`E01–E09`）、5 画型交替呼吸与镜头钳位数学公式**：[`references/kinetic-micro-dramas.md`](./references/kinetic-micro-dramas.md)
- **【视觉清晰度规范】单焦点留白体系、情绪撞色表、左侧极淡目录条与 3–7 字胶囊红线**：[`references/visual-system-and-clarity.md`](./references/visual-system-and-clarity.md)
- **【独立组件引擎】零跨包依赖 `E01–E09` + `clampCameraOffset` 满画幅钳位函数**：[`examples/KineticExplainerKit.tsx`](./examples/KineticExplainerKit.tsx)
- **【30s 实渲旗舰源码】Seed TTS 3.0 九幕高动感小剧场示范（1920×1080 / 30fps / 12 帧终检通过）**：[`examples/SeedTtsKinetic30sV2.tsx`](./examples/SeedTtsKinetic30sV2.tsx)
- **【以画定气口脚本】防抢嘴自动审计与无损暂停音频补空隙工具**：[`scripts/pace_audio_gaps.py`](./scripts/pace_audio_gaps.py)

---

## 风格 03 v1.0 核心制作 10 大铁律

1. **【最高铁律：空间单焦点 × 时间每 1–3 秒刷新】**：
   - 同屏严禁塞多张功能白卡片互相打架；每次只演 **1 个核心视觉主角** + **70% 浅瓷白微点阵留白**（`#F4F7FB`），杜绝白底盖白边糊成一团。
   - 严禁单主角静止发呆超过 **`1.2s`**——必须持续通过盖章、开关拨动、仪表盘跳色、红叉划掉、彩色积木飞入大脑、空心字注满、原地敲字、进度条跑满、明暗反转等**有因果逻辑的物理动效**制造视觉刷新。
2. **【5 大画型交替呼吸 + 限量聚光灯（占比 ≤ 25%–30%）】**：
   - 严禁全片从头压暗到尾变“灰暗黑洞”！必须按节奏交替排布 5 种画型：
     - **A. 纯白动态概念小剧场（35%–40%）**：仪表盘、开关、积木飞入大脑、星爆尾屏；
     - **B. 满画幅全亮真实界面（20%–25%）**：先让观众看清完整软件长什么样，再推进操作；
     - **C. 限量柔和灰蓝聚光灯（20%–25%）**：只在必须精准定位某个按钮/输入框时开启，遮罩严控 `55%–62%` 柔和深灰蓝 `rgba(15,23,42,0.56)`（**绝不用 90% 纯黑压死**）；
     - **D. 空心→实心电光蓝章节冲击页（5%–8%）**：`HollowToSolidChapter` 第 12 帧瞬间注色定拍；
     - **E. 全画幅深炭黑原声/结果反差高潮（10%–15%）**：白屏突切深炭黑 `DarkContrastVoiceStage`，听实测原声或看最终成果，形成强烈黑白呼吸感。
3. **【满画幅镜头边界钳位 · 零白边红线】**：
   - 真实软件/网页截图推进放大时，必须以 **1:1 原生像素**挂载（严禁 `objectFit: "cover"` 裁切变形），并强制调用 `KineticExplainerKit.tsx` 的 **`clampCameraOffset(...)`** 钳位镜头偏移且保证初始 `scale >= Math.max(viewW / imgW, viewH / imgH)`——**100% 满画幅填满圆角视口，彻底消灭底部或侧边露白条**！
4. **【零歪框红线：RapidOCR 实测坐标 + 原地真实敲字】**：
   - 聚光灯挖洞、高亮描边及原地模拟打字覆盖占位符（如豆包输入框），必须先用本地 `rapidocr-vision`（`ocr_image_boxes`）测准真实像素坐标再换算，严禁肉眼盲猜坐标。
5. **【左侧极淡常驻目录 + 3–7 字极短行动胶囊】**：
   - 左侧固定 `210px` 极低干扰 `LeftTocRail`（4–6 个大白话步骤：未开始浅灰 / 当前步电光蓝 / 已完成翠绿），让学习者随时知道自己在第几步；
   - 界面旁标注一律用 `ShortPill`，严控 **3–7 字行动指令**（如 `拖进技能 + 敲大白话` / `选四川话 ✓`），绝不写两行以上大段说明书卡片。
6. **【以画定气口 · 防抢嘴音频暂停让位】**：
   - 若基于用户预剪好的口播音频配画面，先写 `beat_plan.json` 并运行 [`scripts/pace_audio_gaps.py`](./scripts/pace_audio_gaps.py) **`--captions captions.json --plan beat_plan.json --auto-pace`**，拿到 `PASS (0 audio-visual clashes)` 再渲染，确保打字/开关/进度条有充足时间演完、绝不和人声抢嘴。
7. **【9 大核心小剧场原语 `E01–E09` 按因果串联】**：
   - 优先从 [`references/kinetic-micro-dramas.md`](./references/kinetic-micro-dramas.md) 选用与口播语义强绑定的物理隐喻（如痛点用 `E01` 盖章砸屏、开关提效用 `E03` 仪表盘反转、多要素整合用 `E04` 彩色积木飞入脉冲大脑、生成等待用 `E07` 光标点击 + `0%→100%` 进度条），**绝不为动而动乱飞花字**。
8. **【帧级卡点声效 + 原声侧链闪避】**：
   - 盖章闷响、开关咔哒、红叉划掉、积木吸入 3 连音、空心→实心定拍重击、机械敲字、鼠标点击、进度叮声、星爆烟花均提前 1–2 帧精准对齐画面动作；播实测成品音频时底轨提前 `200ms` 自动闪避，终混 **`-16 ~ -14 LUFS` / `True Peak <= -1.5 dBFS`**。
9. **【隐私与素材安全过滤红线】**：
   - 任何带价格表、电商/淘宝链接、私域后台或未脱敏敏感信息的截图**严禁上屏**，开剪前先做安全素材筛选。
10. **【全链路 BT.709 + 12 帧全旅程视觉质检】**：
    - 封装命令强制写入 `-colorspace bt709 -color_primaries bt709 -color_trc bt709 -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709"`（`ffprobe` 验证三项均为 `bt709`）；
    - 渲染后必抽 **12 帧全旅程 `4×3` 质检拼图 + 实景推进全尺寸单帧**，肉眼核验**零白边、零重叠、零歪框、每 3 秒皆有鲜明视觉变化**后方可交付。

---

## 标准 4 阶段执行步骤（当用户触发「用风格3剪辑 / 高动感教学 / 小剧场风」）

1. **阶段 1｜音频节奏与 9 幕小剧场脚本映射**：将口播稿/预剪音频拆成 `1.5s–4.5s` 独立视觉拍，给每拍分配「5 画型之一 + `E01–E09` 物理隐喻动作」，若音频气口偏紧则先跑 `pace_audio_gaps.py --plan --auto-pace` 拿到 `PASS`。
2. **阶段 2｜安全实景素材筛选 & RapidOCR 测绘**：剔除一切敏感/价格图；对所有实景 UI 图按 1:1 原生像素跑 `rapidocr-vision` 记录精确像素坐标与 `clampCameraOffset` 所需 `minCoverScale`。
3. **阶段 3｜基于 `KineticExplainerKit.tsx` 编写 Remotion 工程（默认 GPU 加速）**：参照 [`examples/SeedTtsKinetic30sV2.tsx`](./examples/SeedTtsKinetic30sV2.tsx) 搭建 16:9（`1920×1080 / 30fps`）全片合成，跑 `npx.cmd tsc --noEmit` 零报错后使用 `--gl=angle --hardware-acceleration=if-possible` GPU 加速渲染画面，FFmpeg 封装默认优先 `h264_nvenc`（`-preset p6 -tune hq -rc vbr -cq 16 -b:v 0`）。
4. **阶段 4｜帧同步音效混音 + BT.709 封装 + 12 帧质检**：合成卡点 SFX 与原声侧链闪避混音，封装全项 `bt709` MP4，跑 `ebur128=peak=true` 与 12 帧 + 实景单帧肉眼终检零瑕疵后交付并清理临时缓存。
