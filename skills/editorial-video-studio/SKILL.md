---
name: editorial-video-studio
description: >-
  End-to-end Remotion video editing, copywriting, and tech cover design skill for talking-head
  + screen-recording AI tutorials (V5 mobile-readable ice-white 3D editorial aesthetic with
  K01-K22 KineticKit, SplitStageZoomAside, ImageCompareSlider, and 3:4 / 16:9 TechCoverTemplates).
  Activate immediately when the user says "做新视频" / "写文案" / "开始剪辑" / "做封面" / "定稿",
  edits a new episode from raw tracks + before/after compare images, writes Bilibili/Douyin/XHS
  publish copy, generates high-end tech covers, or measures UI coordinates via RapidOCR.
---

# 冰白科技编辑风视频剪辑技能（`icewhite-tech-studio-v1.0` · 稳定定型包）

> **【定型冻结红线】**：本技能包官方命名 **`icewhite-tech-studio-v1.0`（风格 01：冰白科技编辑风）**，已完整定型并归档为 [`../../releases/icewhite-tech-studio-v1.0.zip`](../../releases/icewhite-tech-studio-v1.0.zip)（Git Tag `icewhite-tech-studio-v1.0`）。**后续如要开发新的视频画面风格，严禁修改本目录任何文件**，必须在仓库 `skills/` 下新建独立风格文件夹（如 `skills/style-02-<新风格>/`）！

本技能将已跑通并定稿的 **EP03 标杆剪辑模板** 完整拆解为可复用、可迭代的工程化工作流，适用于「真人口播 + 软件/网页录屏 + 信息可视化卡片」类横屏（1920×1080 / 30fps）视频制作。

## 技能文件结构

- **动效、缓动与全部 15 种转场公式**：[`references/transitions-and-motion.md`](./references/transitions-and-motion.md)
- **高动感交互与文字排版 22 套公式库（K01–K22，含让位分屏与双图丝滑对比滑块）**：[`references/kinetic-patterns.md`](./references/kinetic-patterns.md)
- **布局几何、设计 Token、8 大组件与 10 类分镜原型**：[`references/components-and-layout.md`](./references/components-and-layout.md)
- **素材目录契约清单与全帧内/防越界规格**：[`references/asset-manifest.md`](./references/asset-manifest.md)
- **音频、BGM 情绪曲线、人声闪避与 16 处音效时刻表**：[`references/audio-and-sfx.md`](./references/audio-and-sfx.md)
- **FFmpeg / RapidOCR 命令库、50 帧验收流程与避坑指南**：[`references/qc-and-pitfalls.md`](./references/qc-and-pitfalls.md)
- **口播文案、三平台发布文案与双尺寸科技风封面规范**：[`references/copywriting-and-covers.md`](./references/copywriting-and-covers.md)
- **本地 RapidOCR UI 坐标定位与校验脚本/MCP**：[`scripts/rapidocr_mcp_server.py`](./scripts/rapidocr_mcp_server.py)
- **4 层广播级音轨自动混音脚本**：[`scripts/build_audio_mix.py`](./scripts/build_audio_mix.py)
- **Whisper 转录 JSON → Remotion 字幕 TS 生成与自检脚本**：[`scripts/build_captions.py`](./scripts/build_captions.py)
- **FFmpeg 全帧内切片 / 人物圆框 / 末帧静图 / BT.709 转码脚本**：[`scripts/prep_media_clips.py`](./scripts/prep_media_clips.py)
- **视觉验收联系表（5 秒初筛 / 50 帧预览 / 局部放大）脚本**：[`scripts/make_qc_grid.py`](./scripts/make_qc_grid.py)
- **完整定稿示范源码（经典基础版 1814 行）**：[`examples/Ep03Remake140s.tsx`](./examples/Ep03Remake140s.tsx)
- **逐句实时交互示范源码（V3 互动版）**：[`examples/Ep03FreshV3_140s.tsx`](./examples/Ep03FreshV3_140s.tsx)
- **手机+电脑双端大字 & K21 让位分屏最新旗舰示范源码（V4 推荐主参考）**：[`examples/Ep03MobileV4_140s.tsx`](./examples/Ep03MobileV4_140s.tsx)
- **可复用高弹动效与手机大字引擎组件库（含 `MOBILE_TYPE` / `SplitStageZoomAside` / `MobileAnchorCard` / `ImageCompareSlider`）**：[`examples/KineticKit.tsx`](./examples/KineticKit.tsx)
- **三段留白科技风封面组件（抖音/小红书 3:4 与 B站 16:9，暗调/冰白双皮肤）**：[`examples/TechCoverTemplates.tsx`](./examples/TechCoverTemplates.tsx)
- **配套字幕数据样例（`Ep03CaptionCue` / `EP03_FULL_CAPTIONS`）**：[`examples/data/ep03FullCaptions.ts`](./examples/data/ep03FullCaptions.ts)
- **可独立跑通的 Remotion 最小工程配置（`package.json` / `remotion.config.ts` / `tsconfig.json` / `src/index.ts` / `src/Root.tsx`）**：[`examples/starter/`](./examples/starter/)

---

## 执行铁律（开工前必守）

1. **先看素材再定稿，绝不盲剪**：动手写代码前必须对原录屏每 5 秒抽帧拼联系表、用 `ffprobe` 核实三轨时长与分辨率，并用 RapidOCR 实测全部 UI 按钮和参数行坐标。
2. **一个画面只讲一件事，彻底去死板框**：无假 Mac 红黄绿顶栏、无粗发光霓虹框、无空洞纯文字 PPT；所有录屏放进严格 **16:9 无裁切悬浮屏**（`1472×828`，零推拉缩放）。
3. **人物口型 1:1 严丝合缝**：人物原片与音频共用同一条时间轴，全屏出镜和左下角 `196px` 圆框一律按原秒数 1:1 同步，绝不挪用无口型片段，口播期间绝不跳切。
4. **切点转场零重复**：主切点根据前后镜头关系组合 `FullShot` / `StageShot` / `FlashCut` 转场，相邻切点不复用同款效果。
5. **所有章节名与文案全用大白话**：章节标题统一 4 字大白话（如 `前后对比 / 模型介绍 / 模型下载 / 怎么使用 / 细节实测 / 云端启动`），严禁出现“痛点、部署、链路、赋能”等 AI 术语。
6. **未亲眼看实渲截图复核，绝不交付**：必须经过「`tsc` 零报错 → `CRF 18` 预览 + 覆盖切点的密集联系表肉眼体检 → 修瑕 → `CRF 15` 终渲 + BT.709 转码 + 终版抽帧与响度终检」闭环。
7. **全切片首尾帧 `[FIRST]+[LAST]` 强制肉眼审核**：所有从原片切出的 MP4 片段在写代码前必须生成「首帧 + 末帧」双栏联系表并用视觉工具逐行核对，确保片头无上镜头残留、片尾距下一硬切点留足 `≥0.25s` 安全余量，彻底杜绝串帧闪屏。
8. **大改版一律独立目录推倒重做，且必须逐句交互演绎**：涉及内容或节奏重构时，绝不在旧版成品或旧素材目录上硬打补丁覆盖，必须新建独立 `public/<ep_new>/` 与全新组件名、输出全新不覆盖的成片文件；口播讲到哪个功能，画面就同步做对应的实时交互演示（如 6 步采样进度灯逐格变清、红叉划掉旧方案、组件抛物线飞入），拒绝静态白底卡贴图。
9. **录屏多要点解说一律「大屏框选 → 让位分屏 → 回弹复原」（`K21`）**：在录屏上展开 ≥2 条解释要点时，**严禁把说明卡盖在录屏正中间遮挡软件画面**。必须直接使用 `KineticKit.tsx` 中的 `SplitStageZoomAside`：先全幅清晰框选目标行/按钮 → 整块录屏带高亮框丝滑缩至 `~58%` 靠左让位 → 右侧纯净冰白舞台按口播逐条弹出 `34px–38px` 超大号深色粗体说明卡 → 讲完丝滑回弹大屏接下一步操作。
10. **手机 + 电脑双端可读性字号与安全区硬红线（`MOBILE_TYPE`）**：横屏 `1920×1080` 在手机竖屏会被缩小约 5 倍，**彻底淘汰 `16–20px` 散落角落小胶囊**！所有需观众看懂的中文浮标/状态牌/要点字一律 **`≥ 32px–44px` 粗体**（硬下限 `30px`），底部口播主字幕统一 **`44px` 特粗抬至 `bottom: 48`**；底部 **`160px` 内除主字幕外禁放任何角标**（避开播放器进度条与抖音底部文案）；同一全屏镜头最多只保留 **1 处 `MobileAnchorCard` 大字收口块**。
11. **真人出镜页「分拍换屏禁堆字墙、禁缩软件整屏截图、同屏左右零复读」**：真人全屏口播页严禁在一侧一口气堆叠 5–8 行小字与胶囊，必须按口播分拍替换，**同一时刻每侧最多 2–3 个超大号核心元素**；严禁把带细小文字的软件整屏截图缩成 `<600px` 小卡片挂在人物旁边；**严禁左右两侧用不同组件复读同一个词或同一件事**（例如左侧已放 `文生图 ⇄ 改图修复` 滑块，右侧绝不能再写一遍 `01 文生图 / 02 改图修复`）——双栏必须严格分工（**左结论/开关 + 右实图样本/不同维度数据**），信息量少时直接**单侧留白**，绝不为凑对称硬塞重复字卡。
12. **前后对比优先双原图代码驱动滑块（`K22 ImageCompareSlider`），杜绝手拖滑块录屏卡顿**：凡涉及“修复前后 / 改图前后 / 画质增强”对比镜头，开拍前直接请用户提供 **前/后两张高清原图（`before.png` + `after.png`）**，在 Remotion 中用 `ImageCompareSlider` 跑数学缓动滑线与无级放大推镜（如推近眼睛/发丝），彻底消灭手拖录屏卡顿、慢放掉帧与右下角 `239%/751%` 缩放黑条。
13. **全片「真卡片小剧场」防敷衍铁律（严禁全片套纯字模板与半空/挤扁切换）**：
    - **绝不只套纯文字 `01/02/03` 白块**：开篇/收尾去掉死板大白框，让实体立体卡片直接浮在冰白点阵工作台上（组合 `K07` 液面灌蓝、`K01` 砸章微震、`K05` `-3°/0°/+3°` 甩牌带图标绿勾红叉、`K02` 景深虚化砸前景卡、`K09` 动态翻牌红叉）；主体段分屏解说必须按具体功能定制专属互动小剧场卡片（物理双档开关、闹钟触发、软件接入+技能打包、实时声波打字、图文展开扇形 PPT、速度/深度双仪表等），说到什么就演什么。
    - **严格互斥切换 + 对称双卡**：多拍切换一律 `if/else` 或独立 `position: absolute`（先淡出完再进下拍，严禁 Flex 同行重叠导致挤扁跳动）；左右对比双卡必须从第 1 帧就对称在位（先亮主侧、副侧柔化待命，讲到时高亮接棒），严禁留半屏大空白。
14. **真实界面 100% 对齐口播 + 边角小按钮贴边推镜 + 全图隐私脱敏**：
    - 必须完整用上用户提供的干净截图并补齐未登录页/弹窗/双端界面，**口播讲到哪个页面就切哪个真实画面**（严禁拿假提示条顶替未登录页或跳过电脑端差异画面）；
    - 讲顶栏/边角小图标时必须做 **`1.55×–1.85×` 局部无级推镜特写** + 对角实体浮卡演示，且 `transformOrigin` 紧锁边角（如右上角 `99% 3%` / `99.5% 2%`），终检必验单帧零裁切；
    - 所有截图（含弹窗与文件列表）必经 `rapidocr-vision` 全图核查，彻底脱敏昵称、账号 ID 与他人姓名。
15. **省算力沟通红线**：一旦发现画面或卡片方向不符，先取消渲染并汇报根因与整片方案；用户确认方案并明确要全片后一次做齐、一次渲染到位，绝不反复盲渲浪费算力。

---

## 标准 6 阶段执行步骤

### 阶段 1｜素材勘察与 OCR 坐标测绘
按 [`references/qc-and-pitfalls.md`](./references/qc-and-pitfalls.md) 执行：
1. 用 `ffprobe` 核对原始音频、录屏、人物录像三轨时长与分辨率；
2. 对原始录屏每 5 秒抽帧并 `xstack` 拼联系表，标出静置段与实操段；
3. 导出 `30fps` 全帧内（`-g 1`）片段，用 `ffmpeg -sseof -0.08` 批量抽取末帧静图到 `public/<ep>/last/*.jpg`（防止 Remotion 转场越界超时），**并立即拼接全切片 `[FIRST]+[LAST]` 联系表逐行肉眼审查，确认无任何首尾串帧后再进入编码**；
4. 调用 [`scripts/rapidocr_mcp_server.py`](./scripts/rapidocr_mcp_server.py) 扫描所有录屏操作帧，获取精确 `[left%, top%, width%, height%]` 与镜头切换秒数；
5. 按 [`references/audio-and-sfx.md`](./references/audio-and-sfx.md) 与 [`scripts/build_audio_mix.py`](./scripts/build_audio_mix.py) 预混单条 48kHz 广播级音频母带（人声 75Hz 高通 + BGM 暖化避让 EQ 与情绪曲线 + 侧链闪避 + 声先画 50ms 的克制卡点 SFX + `-15.5 LUFS` 限幅）；
6. 用 [`scripts/build_captions.py`](./scripts/build_captions.py) 将 Whisper 转录 JSON 转换为单行 ≤16 字、自动关键词标蓝、零时间重叠的 Remotion 字幕 TS 数据文件（样例见 [`examples/data/ep03FullCaptions.ts`](./examples/data/ep03FullCaptions.ts)）。

### 阶段 2｜分镜结构与视觉编排
阅读 [`references/components-and-layout.md`](./references/components-and-layout.md) 选择适配当期口播的分镜原型：
- 开场钩子 → 全屏原片对比 + 顶部大字 + 单处上半区 `MobileAnchorCard`（`SceneHook`）
- 真人讲解 → 左右暗角渐弱 + **分拍换屏无框大字焦点（每侧同屏 ≤2–3 个大元素，字号 `36–88px`）+ 右侧纯图形大字亮点卡，严禁缩入 `<600px` 带小字软件截图**（`ScenePresenter`）
- 多指标卖点 → 顶部实时进度标签 + 说到哪演到哪的实时交互演示（如 6 步采样进度灯、红叉划掉旧方案）+ 细小多图自动弹出 `1380px` 前景大弹窗（`SceneFeatures`）
- 案例演示 → 扇形预告 → 输入/输出抛物线飞入展开 → 滑块对比 → 2D 推入 3D（`SceneCases`）
- 体积/参数对比与清单 → 红绿体积条（`SceneSize`）+ 复用高亮清单（`SceneEncoder`）
- 软件/网页实操 → `ScreenCard` 16:9 悬浮实录 + `<Focus>`（`sweep` / `ring` / `click`，标签字号 `≥32px`，白网页压暗 `0.14`、暗界面 `0.34`）；遇多要点讲解必须套用 `SplitStageZoomAside`（**框选 → 缩放靠左 → 右侧冰白大字展开 → 回弹复原**），严禁在录屏中间盖卡片

### 阶段 3｜转场编排与代码实现
按 [`references/transitions-and-motion.md`](./references/transitions-and-motion.md) 给每个主切点分配互不重复的入场/退场组合，新建独立合成组件并注册到 `src/Root.tsx`，确保所有视频片段一律通过 `<Clip>` 播放，最后运行 `npx tsc --noEmit` 确认零报错。

### 阶段 4｜50 帧预览体检与精修
先渲染 `--crf=18` 预览版，抽取覆盖全片所有切点、卡片、标注、字幕的 50 帧拼成 6 张 3×3 联系表逐张检视；修正叠影、留白、字号与坐标偏移。

### 阶段 5｜母版渲染、BT.709 转码与终检
执行 `--crf=15` 母版渲染，再用 FFmpeg 转码为平台发布标准（`yuv420p` / `bt709` / `High@L4.1` / `CRF 16` / `AAC 192k 48kHz` / `+faststart`）；对最终 MP4 抽关键标注帧与局部放大裁切图逐张核验零偏移后交付。

### 阶段 6｜发布文案、双平台科技风封面与同步归档
成片定稿后，按 [`references/copywriting-and-covers.md`](./references/copywriting-and-covers.md) 交付 B站/抖音/小红书真实准确的发布文案（严禁夸大分辨率等技术参数）并写入 `EPXX_制作全案.md`；当用户需要封面（或发「做封面」）时，调用 [`examples/TechCoverTemplates.tsx`](./examples/TechCoverTemplates.tsx) 一键输出 **抖音/小红书 `3:4`（`1080×1440`）** 与 **B站 `16:9`（`1920×1080`）** 暗调/冰白双皮肤 PNG 并逐张肉眼审图；最后清理本期临时切片与缓存、更新跨期台账并推送远程仓库。
