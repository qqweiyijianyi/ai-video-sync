# 08 极简 3D 工作台交互风模板（Workbench 3D Kit）

本目录收录「熊猫怪兽AI日记」已实测验收通过的 **08 号主力视觉与声音工作流模板**（对应 `EP02` 55 秒 v2 预览片），可直接复用至后续 Remotion 口播与软件实操教学视频。

---

## 1. 文件清单

| 文件 | 用途 |
| --- | --- |
| [WorkbenchKit.tsx](./WorkbenchKit.tsx) | 通用 3D 立体工作台基础组件库（壳层、3D 窗体、多区暗罩聚光灯、拟物光标等） |
| [Ep02WorkbenchPreview.tsx](./Ep02WorkbenchPreview.tsx) | 完整 55 秒互动分镜示例（双标聚光灯、7 框痛点贴纸、Toggle 驱动圆环、跨窗胶囊抛物线飞移、影视级 SFX 卡点） |
| [mix_scored_bgm.ps1](./mix_scored_bgm.ps1) | PowerShell + FFmpeg 情绪分段曲线与人声自动侧链闪避（`sidechaincompress`）配乐混音脚本 |
| [README.md](./README.md) | 本说明文档 |

---

## 2. 六大核心 Remotion 组件

1. **`<WorkbenchShell>`**：浅冷灰渐变 + 36px 细点阵纹理画布（`#E8EEF6 -> #F4F7FB`）、顶部细导航栏、左侧 6 步竖向进度条（已完成自动打蓝勾 ✓）、左下角圆形无抠像头像（无毛边、不抖动）。
2. **`<Elevated3DCard>`**：`perspective(1400px)` 3D 透视入场容器，内置 3 层物理浮空投影（`SHADOW_3D_CARD`）、`1.5px` 清晰物理轮廓（`BORDER_3D`）与顶部微高光边，彻底解决白底白卡扁平干瘪问题。
3. **`<MacWindowFrame>`**：基于 `<Elevated3DCard>` 的轻盈 macOS 三色圆点立体窗口框，适合放置软件操作对比、双窗交互与跨窗胶囊飞移。
4. **`<SpotlightWindow>`**：面向高清静止截图的 SVG 暗罩聚光灯组件，支持单区或多区同步/错峰挖亮、红/蓝/绿/橘立体浮标与可选拟物鼠标点击联动（100% 像素级精准不错位）。
5. **`<AnimatedCursor>`**：带白描边与投影的拟物黑色箭头指针，支持曲线滑入、真实按压弹性回弹（`scale 1 -> 0.82 -> 1`）与蓝色扩散点击波纹。
6. **`<ChapterCard>` & `<FullStagePoster>`**：超大科技蓝数字章节缓冲卡，以及纯视觉 3D 立体大排版页（铁律：不强行抠像、不放大带背景竖屏真人；工作台常规页全程只用左下角圆形小头像，开场/中段过渡/总结大排版页人物完全不出镜）。

---

## 3. 声音规范与脚本用法

### 推荐影视级 SFX 搭配（避免合成电子蜂鸣音）
- 大章节 / 场景转场：`transition-soft.mp3`、`whoosh-big.mp3`、`whoosh-fast.mp3`、`swoosh-quick.mp3`
- 开关拨动 / 清脆对齐：`transition-snap.mp3`
- 光标点击按键：`click-camera.mp3`
- 痛点贴纸砸落：`impact-cine.mp3`
- 轻点提示 / 飞入成功：`pop.mp3`、`sparkle.mp3`
- 开场气氛渐强：`riser-cine.mp3`

### 使用 `mix_scored_bgm.ps1` 生成情绪侧链闪避 BGM
```powershell
.\mix_scored_bgm.ps1 `
  -BgmPath "D:\AI_Video_Studio\skills\video-shotcraft\assets\audio\bgm\bgm-tech-house.mp3" `
  -VoicePath "D:\AI_Video_Studio\remotion-app\public\ep02_workbench_preview\master_55s.mp4" `
  -OutPath "D:\AI_Video_Studio\remotion-app\public\ep02_workbench_preview\sfx_pro\bgm_scored_55s.m4a"
```
默认定标至约 `-24 dB` 均值响度，人声开口时自动压低闪避，气口与转场时平滑推起。
