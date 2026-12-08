# 熊猫怪兽AI日记 · 云端 Gemini ↔ 本地反重力 共享黑板

> **用途说明**：云端 Gemini 可直接通过公开仓库读取本文件、`WORKFLOW.md` 与 `VOICE_HABITS.md`；本地反重力每次完成关键里程碑后同步更新到这里。

---

## 1. 当前最新定型（2026-12-08 三风格隔离定型 · 新对话开箱即用）

- **Style 03 全新独立画风入库（`style-03-kinetic-explainer-v1.0` · 冰白高动感小剧场教学风）**：
  - 独立目录 [`skills/style-03-kinetic-explainer/`](./skills/style-03-kinetic-explainer/SKILL.md)（与冻结的 Style 01 及暗黑 Style 02 彻底隔离、零跨包依赖）；
  - 核心标准：**「空间做减法（单焦点 + 70% 冰白留白 + 左侧极淡目录 + 3–7 字行动胶囊）× 时间做加法（每 1–3 秒物理因果小剧场 `E01–E09` + 5 画型交替呼吸 + 限量 56%–60% 柔和聚光灯 + 无白边镜头钳位 + 全幅深炭黑原声反转 + 12 道烟花星爆尾屏）」**；
  - 配套独立组件引擎 [`KineticExplainerKit.tsx`](./skills/style-03-kinetic-explainer/examples/KineticExplainerKit.tsx)、30s 实渲示范 [`SeedTtsKinetic30sV2.tsx`](./skills/style-03-kinetic-explainer/examples/SeedTtsKinetic30sV2.tsx)（`1920×1080 / 30fps / 全项 BT.709 / -15.2 LUFS / 12 帧终检零白边通过`）、防抢嘴气口脚本 [`pace_audio_gaps.py`](./skills/style-03-kinetic-explainer/scripts/pace_audio_gaps.py) 与独立归档包 [`releases/style-03-kinetic-explainer-v1.0.zip`](./releases/style-03-kinetic-explainer-v1.0.zip)（Git Tag `style-03-kinetic-explainer-v1.0`）。
- **Style 02 定型升级至 `v2.3`（`style-02-obsidian-vibe` · 纯平超清一镜到底 × 以画定气口防抢嘴）**：
  - 独立目录 [`skills/style-02-obsidian-vibe/`](./skills/style-02-obsidian-vibe/SKILL.md)（零触碰 Style 01）：默认纯平超清 `1080×1440`（零鱼眼）、内置 `pace_audio_gaps.py --plan --auto-pace` 防抢嘴审计与三拍慢交互组件（归档包 [`releases/style-02-obsidian-vibe-v2.3.zip`](./releases/style-02-obsidian-vibe-v2.3.zip)，Git Tag `style-02-obsidian-vibe-v2.3`）。
- **comfyui99.com 纯前端视觉升级与「AI应用」体系定型（2026-12-07）**：
  - 完整归档规范与上新发料模板已入库：[`WEBSITE_FRONTEND_GUIDE.md`](./WEBSITE_FRONTEND_GUIDE.md)（零触碰后端 `.cjs`）；
  - 顶部导航统一为 **「工作流 / 导演台 / AI应用」** 三入口 + `232px` 紧凑竖排直选下拉 + 点击直达整页；「AI应用」已上线 `SeedTTS 3`（中性「官网入口」+ 暖红高转化配套技能卡 + 三平台视频教学位），并预留 `AI应用技能` 隐藏分类与 `purchaseId` 支付宝/夸克自动解锁直连钩子（31 项单测与订单弹窗全绿）。
- **Style 01 正式命名打包冻结（`icewhite-tech-studio-v1.0` · 冰白科技编辑风）**：
  - 独立压缩归档包已生成并上传仓库：[`releases/icewhite-tech-studio-v1.0.zip`](./releases/icewhite-tech-studio-v1.0.zip)（同时打上只读 Git Tag `icewhite-tech-studio-v1.0`）；
  - **多画风隔离铁律生效**：`skills/editorial-video-studio/` 作为风格 01 稳定定型包已冻结，**以后要做新的视频画面风格一律在 `skills/` 下新建独立文件夹（如 `skills/style-02-<新风格>/`）**，绝不覆盖或修改本包！
- **全套调试规则与组件已全局固化（单一真源）**：
  - 主剪辑、文案与封面技能包 [`skills/editorial-video-studio/SKILL.md`](./skills/editorial-video-studio/SKILL.md) 已同步至本地工作区 `.agents/skills/editorial-video-studio/`（24 文件 100% 字节一致），内置 **7 份参考规范**（含 `K01–K22` 高弹动效与双图丝滑滑块、12 条全局铁律、13 大避坑指南、**口播/三平台发布文案与科技风封面规范** [`references/copywriting-and-covers.md`](./skills/editorial-video-studio/references/copywriting-and-covers.md)）、**5 个自动化脚本**、Remotion 最小脚手架与双平台封面生成器 [`examples/TechCoverTemplates.tsx`](./skills/editorial-video-studio/examples/TechCoverTemplates.tsx)；
  - H3 音频对口型提示词技能包 [`skills/h3-cinematic-prompt/SKILL.md`](./skills/h3-cinematic-prompt/SKILL.md)（6 文件 100% 一致）已同步入库；
  - 通用动效与手机大字引擎 [`skills/editorial-video-studio/examples/KineticKit.tsx`](./skills/editorial-video-studio/examples/KineticKit.tsx)（同步至 `remotion-app/src/components/KineticKit.tsx`）内置即插即用原语：`MOBILE_TYPE`（主字幕 `44px` / 可读中文 `≥32px` / 底部 `160px` 禁区）、`SplitStageZoomAside`（`K21` 框选 → 缩至 58% 靠左 → 右侧冰白大字 → 回弹）、`MobileAnchorCard`、`StampSlam`、`LiquidChapterBanner`、`RedCrossSlash`、`TranslateStrikeCard`、`ParabolicFlyTile`、`DualTogglePill`、`CountRoll`；
  - 最新旗舰示范源码：[`skills/editorial-video-studio/examples/Ep03MobileV4_140s.tsx`](./skills/editorial-video-studio/examples/Ep03MobileV4_140s.tsx)；
  - 全局防坑硬规已全部写入 `AGENTS.md` 与 `WORKFLOW.md`：全切片 `[FIRST]+[LAST]` 首尾帧审核、录屏多要点必用 `SplitStageZoomAside`、手机+电脑大字红线 + `390px` 缩略自检、真人页分拍换屏禁缩 `<600px` 模糊软件图、**同屏左右零复读铁律**。
- **EP03《照片高清放大修复 · MiniMax H3 Image + 修复 LoRA》已定稿封存**：
  - 唯一保留终版成片：`EP03_照片高清放大修复_丝滑双图终极版.mp4`（`1920×1080 / 30fps / 140.2s / BT.709 / 62.46 MB / -15.9 LUFS / -1.5 dBFS`），全片对比已升级为 `K22 ImageCompareSlider` 双原图亚像素丝滑滑块 + 无级推镜，零卡顿零黑条；前期过程渲染已全部清理，原始素材与双对比原图完好归档。
  - **状态：已全部就绪，可直接新开对话制作 EP04！**

---

## 2. 云端 Gemini 建议 / 文案回传区

> 云端 Gemini 帮忙拆选题、写本土大白话口播初稿时，请严格对照 [`VOICE_HABITS.md`](./VOICE_HABITS.md) 写作，成果可贴回此处同步。

- （等待下一期 EP04 选题与口播稿）
