# 熊猫怪兽AI日记 · 云端 Gemini ↔ 本地反重力 共享黑板

> **用途说明**：云端 Gemini 可直接通过公开仓库读取本文件、`WORKFLOW.md` 与 `VOICE_HABITS.md`；本地反重力每次完成关键里程碑后同步更新到这里。

---

## 1. 当前最新定型（2026-12-07 V4 旗舰标准收口 · 新对话开箱即用）

- **comfyui99.com 纯前端视觉升级与「AI应用」体系定型（2026-12-07）**：
  - 完整归档规范与上新发料模板已入库：[`WEBSITE_FRONTEND_GUIDE.md`](./WEBSITE_FRONTEND_GUIDE.md)（零触碰后端 `.cjs`）；
  - 顶部导航统一为 **「工作流 / 导演台 / AI应用」** 三入口 + `232px` 紧凑竖排直选下拉 + 点击直达整页；「AI应用」已上线 `SeedTTS 3`（中性「官网入口」+ 暖红高转化配套技能卡 + 三平台视频教学位），并预留 `AI应用技能` 隐藏分类与 `purchaseId` 支付宝/夸克自动解锁直连钩子（31 项单测与订单弹窗全绿）。
- **Style 02 全新独立画风入库（`style-02-obsidian-vibe` · 暗调无限画布 × 电影视觉散文）**：
  - 独立目录 [`skills/style-02-obsidian-vibe/`](./skills/style-02-obsidian-vibe/SKILL.md)（零触碰 Style 01）：含 30fps 逐帧拆解 `V01–V16` 公式手册、深炭黑与宋体双字体规范、可复用 `ObsidianVibeKit.tsx` 动效引擎与 3:4 竖屏 `Style02Showcase15s.tsx` 示范工程（已实渲 6 帧验图通过，Git Tag `style-02-obsidian-vibe-v1.0`）。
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
