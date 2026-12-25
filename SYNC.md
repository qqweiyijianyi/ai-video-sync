# 熊猫怪兽AI日记 · 云端 Gemini ↔ 本地反重力 共享黑板

> **用途说明**：云端 Gemini 可直接通过公开仓库读取本文件、`WORKFLOW.md` 与 `VOICE_HABITS.md`；本地反重力每次完成关键里程碑后同步更新到这里。

---

## 1. 当前最新定型（2026-12-25 Style 02 `v2.9` 纯净轻鱼眼 9:16 单舞台呼吸无缝方案入库 + EP11 定稿）

- **Style 02 实战升级至 `v2.9`（源自 EP11 9:16 竖屏 1080P 标杆成片，全步骤与逐帧修改方案已完整归档）**：
  - 核心新增手册 [`skills/style-02-obsidian-vibe/references/ep11-pure-9x16-frame-playbook.md`](./skills/style-02-obsidian-vibe/references/ep11-pure-9x16-frame-playbook.md) + 生产母版 [`examples/Ep11Pure9x16Master.tsx`](./skills/style-02-obsidian-vibe/examples/Ep11Pure9x16Master.tsx) + 纯净鱼眼封装 [`scripts/pure_fisheye_mux.ps1`](./skills/style-02-obsidian-vibe/scripts/pure_fisheye_mux.ps1) + 四段变化配乐混音 [`scripts/build_varied_audio_ep11.py`](./skills/style-02-obsidian-vibe/scripts/build_varied_audio_ep11.py)；
  - **9:16 竖屏 5 大升级**：① 唯一居中玻璃舞台在 `16:9` 全景 (`548px`) ⇄ `3:4` 实操近景 (`1360px`) ⇄ 短卡贴合态 (`expand=0.34–0.86`) 间连续缓动缩放，同心圆角 `16+12=28px` + HUD `MARGIN_X=52` 垂直锁齐；② 全片 14 幕走 `<SeamlessCard>` 10 帧叠化衔接消灭硬切与死屏；③ 纯净轻鱼眼（`k1=0.22, k2=0.04`，零色散/模糊/暗角/噪点）+ 480p 整数缩放快审 + GPU NVENC 编码；④ OpenCV 蓝选区轨迹跟拍 + 超宽对话文本左→右分段扫读 + RapidOCR 精准参数框 + 高亮渐变发光底部提示条；⑤ 四段情绪变化配乐（4 首曲目 `2s` 正弦交叉淡化 + 专业 SFX，终混 `-15.6 LUFS / Peak -1.8 dBFS`）；
  - **16:9 复盘铁律已入库**：明确跨画幅列容器必须显式 `alignItems: "center"` + 子块 `margin: "0 auto"`，防止定宽卡片在 16:9 宽屏中偏左留空。
- **同步沉淀**：`EP11` 已入账 [`EPISODE_LOG.md`](./EPISODE_LOG.md)，`style-04-obsidian-rail` 与 `style-05-apple-card` 独立实验技能及全技能 GPU 硬件加速规范一并入库。

## 2. 上一轮定型（2026-12-24 comfyui99.com 付费卡极简五彩流光飘动规范入库 + H3多参工作流上线）

- **新增网站付费卡独立技能 [`skills/comfyui99-paid-card-ui/`](./skills/comfyui99-paid-card-ui/SKILL.md) 并同步升级 [`WEBSITE_FRONTEND_GUIDE.md`](./WEBSITE_FRONTEND_GUIDE.md)**：
  - **列表页 `.card--aurora` 自动生效规范**：凡在 `dist/plugin-bundles.json` 配有 `bundle` 或自身 `priceCents > 0` 的资源，列表卡片自动呈现「纯白主体 + `1.5px` 五彩缓慢流转细边 + 封面三层五彩丝绸光晕轻飘 + `3px` 轻微呼吸浮动（悬停稳住） + 右上角极简细边价格胶囊 + 底栏五彩圆点 `¥0 / ¥9.9`」，以后新加付费资源无需再手动设计；
  - **已上线应用清单**：`H3多参工作流`（免费 JSON + ¥9.9 人物/场景/提示词三节基础课）、`Tela 超级加速导演台`（免费插件 + ¥9.9 整合包与教程）、`H3高质量导演台（低显存加速版）`（免费插件 + ¥9.9 整合包），全部通过桌面/手机公网实测。

## 2. 历史定型归档（2026-12-10 EP05 完结 + Style 02 `v2.7` 全片全局视觉与 CDP 真录屏入库）

- **Style 02 实战升级至 `v2.7`（全片全局适用，涵盖开场 / 讲解 / 工作流 / 网页 / 对比 / 收尾所有段落）**：
  - 独立目录 [`skills/style-02-obsidian-vibe/`](./skills/style-02-obsidian-vibe/SKILL.md)（零触碰冻结的 Style 01）：
  - **CDP 无光标真录屏 + 0.1px DOM 精确导轨**：新增 [`scripts/record_web_oneshot.mjs`](./skills/style-02-obsidian-vibe/scripts/record_web_oneshot.mjs)，隐藏系统真鼠标并直接读取网页 `getBoundingClientRect()` 真实边框，输出 30fps CFR 无光标实操视频 + `dom_events.json`；
  - **全片统一悬浮玻璃屏 + 丝滑物理假鼠标 + 2px 零遮字贴边框**：新增标杆示范 [`examples/CdpWebDemo.tsx`](./skills/style-02-obsidian-vibe/examples/CdpWebDemo.tsx)，清空上下杂乱大字与常驻多卡，注意力 100% 锁死正中央双层液态玻璃屏；鼠标全程常驻不隐身、0.50s–0.80s 阻尼慢移带光轨 + 0 帧误差点击微星芒；
  - **全片「60%–70% 稳拍不头晕 + 1–2 次核心爬坡大招跟拍爆发」**：平时水平 `0°` 稳拍 + `-LightFisheye` 保清晰；仅在全片核心向上爬升爽点（如 `5s → 45s` 拉满）触发 `2.28×` 微距贴身跟拍、聚光压暗、递增爬坡微颤、撞线电影微震、金粉粒子与白金扫光双环；
  - **全片 VisionOS 零复读增量水晶浮卡 + 1px 动态引线**：同一时间最多浮 1 张高透水晶卡紧贴焦点空白处，**严禁抄写画面已有字当复读机**（仅核心爬坡数值允许强化），只补行业对比 / 人话玩法 / 通用场景与省积分技巧（副标 ≤14 字），且**全片严禁出现任何第三方 APP 名称**；
  - 归档包 [`releases/style-02-obsidian-vibe-v2.7.zip`](./releases/style-02-obsidian-vibe-v2.7.zip)，Git Tag `style-02-obsidian-vibe-v2.7`。
- **EP05《HappyWan 45 秒视频模型实战》成片、三平台封面/文案与对比样片全部完成**：已记入 [`EPISODE_LOG.md`](./EPISODE_LOG.md)（含插播样片 1.000× 原速纯原音静音 BGM 铁律、逐字符标题字数核验及 CDP 真录屏终极定版样片）。
- **EP04《Seed TTS 3.0 情绪配音 + AI 技能实战》正式定稿交付（双版保留 + 三平台封面文案全套就绪）**：
  - 全新旗舰终版：`EP04_SeedTTS3_真一镜到底终极版_14mm鱼眼3x4.mp4`（`1080×1440 / 30fps / 295.93s / BT.709 / 235.83 MB / -15.2 LUFS / -2.0 dBFS`）与高燃切镜版 `EP04_SeedTTS3_全片高燃重制_14mm鱼眼3x4.mp4`（`218.83 MB`）双版并存；三平台无第三方 App 名高清封面（小红书 3:4 / B站 16:9 / 抖音 3:4）与极简发布文案已定稿归档至 `EP04_SeedTTS3_配音技能实战\封面与文案\`。
- **Style 02 实战升级至 `v2.4`（`style-02-obsidian-vibe` · 3D 连续空间真·一镜到底 × 爆发弹字 × 14mm 强鱼眼与真实截图微距）**：
  - 独立目录 [`skills/style-02-obsidian-vibe/`](./skills/style-02-obsidian-vibe/SKILL.md)（零触碰冻结的 Style 01）：新增 [`OneShotEngine.tsx`](./skills/style-02-obsidian-vibe/examples/OneShotEngine.tsx) 统一无限暗黑空间零硬切 FPV 运镜、[`VibeMotion.tsx`](./skills/style-02-obsidian-vibe/examples/VibeMotion.tsx) 开场爆发弹字与绯红冲击波、[`Ep04Covers.tsx`](./skills/style-02-obsidian-vibe/examples/Ep04Covers.tsx) 零 App 名三平台封面模板；固化单源零错位音频硬校验（`presenter_rms < 0.005`）、鱼眼脚本禁用 `-AudioWav` 防 `aecho` 污染、顶部正中「熊猫怪兽AI日记」磨砂标识与真实网站 1:1 截图微距（归档包 [`releases/style-02-obsidian-vibe-v2.4.zip`](./releases/style-02-obsidian-vibe-v2.4.zip)，Git Tag `style-02-obsidian-vibe-v2.4`）。
- **新增 3 条全局交付与三平台发布铁律（已写入 `AGENTS.md` 与 `WORKFLOW.md`）**：
  1. 每次生成完视频、封面或文档，回复最前面必须直接给出**可直接复制打开的 Windows 本地完整路径**；
  2. 所有对外发布封面与三平台文案**严禁出现“豆包”等明确第三方 App 名称**（统一用“AI 技能 / AI 助手 / 配音技能”表述）；
  3. 三平台文案必须**极简说重点**、固定按 **小红书 → B站 → 抖音** 顺序输出，且每个平台的**「标题」与「简介」必须拆成独立可复制代码块**。
- **Style 03 独立画风（`style-03-kinetic-explainer-v1.0` · 冰白高动感小剧场教学风）**：
  - 独立目录 [`skills/style-03-kinetic-explainer/`](./skills/style-03-kinetic-explainer/SKILL.md)（与冻结的 Style 01 及暗黑 Style 02 彻底隔离、零跨包依赖）；
  - 核心标准：**「空间做减法（单焦点 + 70% 冰白留白 + 左侧极淡目录 + 3–7 字行动胶囊）× 时间做加法（每 1–3 秒物理因果小剧场 `E01–E09` + 5 画型交替呼吸 + 限量 56%–60% 柔和聚光灯 + 无白边镜头钳位 + 全幅深炭黑原声反转 + 12 道烟花星爆尾屏）」**；
  - 配套独立组件引擎 [`KineticExplainerKit.tsx`](./skills/style-03-kinetic-explainer/examples/KineticExplainerKit.tsx)、30s 实渲示范 [`SeedTtsKinetic30sV2.tsx`](./skills/style-03-kinetic-explainer/examples/SeedTtsKinetic30sV2.tsx)（`1920×1080 / 30fps / 全项 BT.709 / -15.2 LUFS / 12 帧终检零白边通过`）、防抢嘴气口脚本 [`pace_audio_gaps.py`](./skills/style-03-kinetic-explainer/scripts/pace_audio_gaps.py) 与独立归档包 [`releases/style-03-kinetic-explainer-v1.0.zip`](./releases/style-03-kinetic-explainer-v1.0.zip)（Git Tag `style-03-kinetic-explainer-v1.0`）。
- **Style 02 历史版本归档**：`v2.3` 与 `v2.4` 保留于 `releases/`，当前主力请直接用上方 `v2.7`。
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
  - **状态：EP03、EP04 均已定稿归档，可直接新开对话制作 EP05！**

---

## 2. 云端 Gemini 建议 / 文案回传区

> 云端 Gemini 帮忙拆选题、写本土大白话口播初稿时，请严格对照 [`VOICE_HABITS.md`](./VOICE_HABITS.md) 写作，成果可贴回此处同步。

- （等待下一期 EP05 选题与口播稿）
