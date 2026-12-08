---
name: style-02-obsidian-vibe
description: >-
  Style 02 v2.4 standalone Remotion video creation skill: True 100% Continuous One-Take
  3D Spatial Camera World & High-Impact Obsidian Vibe aesthetic (gold-standard 3:4 vertical
  1080x1440 / optional 16:9 1920x1080, 30fps; supports both razor-sharp pure-flat HD and
  14mm full barrel fisheye k1=+0.38, k2=+0.09 with unwarped ProRes 4444 HUD). Features
  unified infinite spatial canvas (OneShotEngine.tsx) with FPV banking whip-flights and zero
  hard cuts, explosive kinetic pop-in opening & crimson mood-flip shockwaves (VibeMotion.tsx),
  1:1 real-website screenshot mounting with RapidOCR 2.4x-3.08x macro zooms, top-center
  frosted account badge + RVM studio circular PiP, single-source zero-overlap audio & clean
  no-aecho muxing, and zero-third-party-App-name 3-platform covers (Ep04Covers.tsx).
  Use whenever the user asks for "风格2" / "用风格2剪辑" / "一镜到底" / "暗调电影风" /
  "无限画布风格". Strictly isolated from frozen Style 01 (editorial-video-studio).
---

# 风格 02 v2.4｜真·一镜到底 3D 连续空间 × 爆发弹字 × 14mm 强鱼眼（`style-02-obsidian-vibe`）

> **【严格隔离声明】**：本技能为独立画风 **Style 02（`v2.4`）**，与已定型冻结的 **Style 01（`skills/editorial-video-studio/` / `icewhite-tech-studio-v1.0` 16:9 冰白科技编辑风）** 及 **Style 03（`skills/style-03-kinetic-explainer/`）** 彻底隔离、互不修改、严禁混用。  
> **【v2.4 实战定型升级（源于 EP04 4分56秒全片真·一镜到底成片）】**：
> 1. **真·一镜到底连续空间引擎（零硬切）**：新增 [`examples/OneShotEngine.tsx`](./examples/OneShotEngine.tsx)（`evalWorldCamera` + `WorldStation` + `WorldSiteBoard` + `sitePt` + `SpatialFlightTracks`），将全片所有展板与真实网页长廊统一排布在同一张无限暗黑画布上，由单台虚拟摄影机以 `0.38s–0.45s` 快甩、微倾 FPV 压弯（`±2.8°`）与纵向网页真滚动连续飞跃，全程零硬切；
> 2. **开场强冲击弹字 + 模态高反差交替**：新增 [`examples/VibeMotion.tsx`](./examples/VibeMotion.tsx)（`popSpring` / `slamScale` / `impactShake` / `ShockwaveRing` / `FlashBurst` / `LiveSpectrum`），纯白撞黑开场 → 3D 弹性弹跳标签 → 绯红变脸冲击波，且每 6–12 秒在全黑音频剧场、3D 斜切标签墙、霓虹推子、纯黑 SSML 波形撕裂与真实网页微距之间高反差交替，绝不死停惨白网页；
> 3. **14mm 强鱼眼 + 无畸变独立 HUD（含顶部账号标识）**：当用户启用 14mm 强鱼眼（`apply_fisheye_rig.ps1`，不传 `-LightFisheye`：`k1=+0.38, k2=+0.09, sharpRad=0.62`）时，World 走 `1350×1800`，HUD 走 `1080×1440` ProRes 4444 透明层挂载**顶部正中磨砂账号标识（熊猫头像 + `熊猫怪兽AI日记`）**、右上角 RVM 深灰棚拍圆窗（演示实测真声段自动隐去）与底部无畸变纠错单行字幕；
> 4. **单源零错位音频 + 禁 `aecho` 污染铁律**：Whisper、切气口、`pace_audio_gaps.py --auto-pace`、所有实测演示音频插入与 RVM 圆窗必须来自**单次同源脚本**，插入演示窗口强制逐样本校验 `presenter_rms < 0.005`（零抢嘴零重叠）；调用 `apply_fisheye_rig.ps1` 时**禁止传入 `-AudioWav`**（避免内置 `aecho` 污染真人声与 TTS 试听），改用独立 FFmpeg `-c:v copy -c:a aac -b:a 256k` 无损混流广电终混 WAV（`-15.2 LUFS / Peak <= -1.5 dBFS`，含人声挖空 EQ 动感配乐 + 60 处快甩微音效）；
> 5. **真实网站入口 1:1 实图铁律**：涉及真实网站入口（如 `熊猫怪兽AI日记 · ComfyUI 资源库 → AI应用 → SeedTTS 3`、官网登录与工作台、真实 AI 对话界面）一律挂载用户真实截图 1:1 像素 + RapidOCR 实测 `2.4×–3.08×` 鱼眼微距点击与动态打字/进度条覆层，严禁 AI 伪造假入口或死放静态 PPT 截图；
> 6. **三平台零第三方 App 名封面模板**：新增 [`examples/Ep04Covers.tsx`](./examples/Ep04Covers.tsx)（抖音 3:4 / 小红书 3:4 / B站 16:9），封面与对外文案**严禁出现“豆包”等明确第三方 App 名称**。

---

## 技能文件结构（v2.4 完整清单）

- **【v2.4 新增】真·一镜到底 3D 连续空间摄像机与真实网页展板引擎**：[`examples/OneShotEngine.tsx`](./examples/OneShotEngine.tsx)
- **【v2.4 新增】开场爆发弹字、冲击波、震屏与实景舞台动效原语**：[`examples/VibeMotion.tsx`](./examples/VibeMotion.tsx)
- **【v2.4 新增】三平台高清封面模板（抖音 3:4 / 小红书 3:4 / B站 16:9，零 App 名称）**：[`examples/Ep04Covers.tsx`](./examples/Ep04Covers.tsx)
- **【音频扩空接口】无损给口播切呼吸空隙 + 自动顺延字幕时间轴脚本**：[`scripts/pace_audio_gaps.py`](./scripts/pace_audio_gaps.py)
- **【光学后处理】14mm 强鱼眼 + 色散 + 径向柔化 + HUD 叠层合成脚本（混人声时务必不传 `-AudioWav`）**：[`scripts/apply_fisheye_rig.ps1`](./scripts/apply_fisheye_rig.ps1)
- **节奏手册（防抢嘴气口 & 卡片丢入/慢打字/点击三拍）**：[`references/audio-pacing-and-ui-beats.md`](./references/audio-pacing-and-ui-beats.md)
- **一镜到底摄像机坐标、OCR 2.5×–3.0× 放大与鱼眼参数手册**：[`references/oneshot-camera-and-fisheye-rig.md`](./references/oneshot-camera-and-fisheye-rig.md)
- **动效公式库（`V01–V16`）**：[`references/vibe-motion-patterns.md`](./references/vibe-motion-patterns.md)
- **深炭黑视觉系统、Rim Light 与双字体排版体系**：[`references/visual-system-and-typography.md`](./references/visual-system-and-typography.md)
- **历史示范组件库与归档**：[`examples/ObsidianVibeKit.tsx`](./examples/ObsidianVibeKit.tsx) · [`examples/SeedTtsOneShotFlat21s.tsx`](./examples/SeedTtsOneShotFlat21s.tsx) · [`examples/Style02OneShotFisheyeV2.tsx`](./examples/Style02OneShotFisheyeV2.tsx) · [`examples/SeedTtsOneShotPreview18s.tsx`](./examples/SeedTtsOneShotPreview18s.tsx) · [`examples/Style02Showcase15s.tsx`](./examples/Style02Showcase15s.tsx)

---

## 风格 02 v2.4 核心制作 12 大铁律

1. **【单源零错位 + 以画定气口门禁】**：口播降噪、Whisper 词级打轴、`pace_audio_gaps.py --auto-pace` 防抢嘴审计、演示真声插入、字幕 TS 与 RVM 真人圆窗必须出自**同一份单源时间轴映射（`timeline_map.json`）**；每个演示音频窗口强制断言 `presenter_rms < 0.005`（彻底杜绝末尾错位/撞声）。
2. **【真·一镜到底零硬切】**：所有场景展板（`WorldStation`）与真实网站板（`WorldSiteBoard`）全部挂载于同一个统一坐标空间，使用 `evalWorldCamera` 做连续快甩飞行与微倾 FPV 压弯，邻近站距约 `1600×2000px` 配合自动视野剔除（`cullRadius=2600`），保证甩镜途中上一幕与下一幕同时入镜无缝交接。
3. **【开场 3 秒强动感弹出冲击】**：严禁温吞淡入。开篇用纯白撞黑弹性对撞缩放（`slamScale` + `ShockwaveRing` + `impactShake`）→ 3D 弹跳关键词标签 → 关键转折瞬间触发全屏绯红闪爆与震屏，第一时间抓牢完播率。
4. **【高反差视觉模态交替】**：严禁连续超过 12 秒死停在同一张白底页面上。交替切换纯黑声波剧场、真实网站 `2.4×–3.08×` 鱼眼微距、暗黑对比分屏、3D 斜切标签墙、霓虹控制台推子与纯黑物理波形。
5. **【真实入口 1:1 实图 + 动态覆层】**：凡用户提供真实网站/软件入口截图，严禁 AI 重画假界面；一律按 1:1 原生像素挂载并经 `rapidocr-vision` 定位精准光标与高光框，仅在文本框/进度条等动态局部叠放无缝实时打字与进度动画，彻底告别死板放截图。
6. **【14mm 强鱼眼与纯平双模式清晰区分】**：
   - 用户要 14mm 强鱼眼时：渲染 `1350×1800` World + `1080×1440` ProRes 4444 无畸变透明 HUD，调用 `apply_fisheye_rig.ps1`（不加 `-LightFisheye`、**不传 `-AudioWav`**），再用 FFmpeg `-c:v copy -c:a aac -b:a 256k` 混流广电终混音频；
   - 用户要纯平超清时：直接 `1080×1440` 原生渲染。
7. **【无畸变 HUD 标配三要素】**：① 顶部正中磨砂账号标识（真实熊猫头像 + `熊猫怪兽AI日记`）；② 右上角 `196×196` RVM 深灰棚拍圆窗（绝不露出真实卧室背景，播放演示音频段自动隐去）；③ 底部单行纠错高亮字幕（严禁出现“耳语”等敏感词）。
8. **【双段动感配乐 + 立体微音效】**：配乐经人声挖空 EQ（`-4.8dB @ 1.35kHz`），讲话期稳定在 `-24 dBFS`（可清晰感知氛围但不盖人声），转场空隙抬升至 `-18.5 dBFS`，配合快甩/点击/冲击波/打字微音效，终混锁定 `-15.2 LUFS / Peak <= -1.5 dBFS`。
9. **【零流程图框线堆砌】**：软件实操教学禁止硬套 `NODE 01 — NODE 02` 流程图框与连线，空间轨道仅保留极淡暗黑微光导引线。
10. **【违规与隐私硬避坑】**：真实资源库页面放大聚焦功能区时，确保付费价格卡片完整移出画面边缘；聊天软件实图自动遮蔽左下角个人昵称；真实人像必须经 RVM 抠像换深灰棚拍背景。
11. **【先 8 帧强鱼眼预检再全片渲染】**：每次大版本全片渲染前，先抽 8 帧关键节点（含开场、中途甩镜、真实网站微距、AI 实图居中边界）合成强鱼眼 + HUD 预检网格肉眼确认零裁切、零错位后再启动全片双层渲染。
12. **【交付硬核验 + 零 App 名文案封面】**：成片必过 `ffprobe` 音画流对齐（`<50ms`）、`ebur128` 响度验峰与 20 帧全片终检网格；对外封面与三平台文案严禁出现“豆包”等明确第三方 App 名称，交付回复开头必附可直接复制的 Windows 本地完整路径。

---

## 标准 4 阶段工业化执行步骤

1. **阶段 1｜单源音频、防抢嘴打轴与零漂移 RVM 圆窗**：降噪 → Whisper 词级打轴 → `pace_audio_gaps.py --auto-pace` → 插入演示原声并硬校验 `presenter_rms < 0.005` → 混制双段动感配乐与微音效 → 依据同一 `timeline_map.json` 重建 `384×384` RVM 棚拍圆窗。
2. **阶段 2｜真实截图汇总与 RapidOCR 逐行定位**：统一收集官网、资源库与实操界面原图，用 `rapidocr-vision` 提取全部点击与聚焦像素坐标并核查隐私/合规裁切边界。
3. **阶段 3｜搭建统一 3D 连续空间一镜到底工程 + 8 帧预检**：基于 [`examples/OneShotEngine.tsx`](./examples/OneShotEngine.tsx) 与 [`examples/VibeMotion.tsx`](./examples/VibeMotion.tsx) 排布空间站与连续镜头轨迹，先出 8 帧强鱼眼 + HUD 预检网格肉眼确认无瑕疵。
4. **阶段 4｜全片双层渲染 + 无 `aecho` 鱼眼混流 + 20 帧终检交付**：渲染 `1350×1800` World + `ProRes 4444` HUD → `apply_fisheye_rig.ps1`（静音输出）→ FFmpeg 无损视频流混流终混音轨 → 20 帧网格 + 响度终检 → 清理临时缓存并给出 Windows 完整路径。
