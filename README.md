# ai-video-sync（熊猫怪兽AI日记 · 视频制作与同步仓库）

本仓库为 **熊猫怪兽AI日记** 的精简版视频制作流水线与跨端同步仓库，去掉了早期堆叠的冲突规则与僵硬模板，只保留已经实测跑通的一套完整工作流、坐标定位 MCP 工具、最新示范工程与个人口播规范。

---

## 多风格技能包管理（冻结隔离规范）

| 风格编号与包名 | 所在目录 | 状态 | 说明与打包归档 |
| :--- | :--- | :-: | :--- |
| **Style 01 · `icewhite-tech-studio-v1.0`（冰白科技编辑风）** | [`skills/editorial-video-studio/`](./skills/editorial-video-studio/SKILL.md) | **已定型冻结** | 24 文件完整定型版（含文案、K01–K22、让位分屏、双图丝滑滑块、手机大字、双平台科技封面）；独立归档包：[`releases/icewhite-tech-studio-v1.0.zip`](./releases/icewhite-tech-studio-v1.0.zip)（Git Tag `icewhite-tech-studio-v1.0`）。**严禁为做新画风修改本包！** |
| **Style 02 · `style-02-obsidian-vibe-v2.3`（纯平超清一镜到底 × 以画定气口防抢嘴）** | [`skills/style-02-obsidian-vibe/`](./skills/style-02-obsidian-vibe/SKILL.md) | **v2.3 实测就绪** | 王炸 `3:4` 竖屏（`1080×1440` 默认纯平无鱼眼超清直出）：含**以画定气口防抢嘴自动审计与一键暂停补空脚本（`pace_audio_gaps.py --plan --auto-pace`，画面慢时自动暂停音频等画面出稳再进下一句，绝不抢嘴）**、三拍慢交互组件（卡片丢入 `CardDropIntoBox` → 慢打字停顿 `SlowTypewriterStage` → 光标点击 `CursorClickButton`）、`5400×3400` 真·一镜到底连续 3D 摄像机、1:1 像素 OCR `2.5×` 贴脸放大与 `01:20` 暗黑巨字节点卡；独立归档包：[`releases/style-02-obsidian-vibe-v2.3.zip`](./releases/style-02-obsidian-vibe-v2.3.zip)（Git Tag `style-02-obsidian-vibe-v2.3`），与 Style 01 彻底隔离 |
| **Style 03 · `style-03-kinetic-explainer-v1.0`（冰白高动感小剧场教学风）** | [`skills/style-03-kinetic-explainer/`](./skills/style-03-kinetic-explainer/SKILL.md) | **v1.0 实测就绪** | `16:9` 冰白高留白教学标准（`1920×1080`）：**空间做减法（单焦点 + 70% 留白 + 左侧极淡目录 + 3–7 字行动胶囊）× 时间做加法（每 1–3 秒物理状态翻转小剧场 `E01–E09` + 5 画型交替呼吸 + 限量柔和聚光灯 + 无白边镜头钳位 + 全幅深炭黑原声高潮 + 12 道烟花收藏尾屏）**；内置 `KineticExplainerKit.tsx`、`SeedTtsKinetic30sV2.tsx` 与 `pace_audio_gaps.py`；独立归档包：[`releases/style-03-kinetic-explainer-v1.0.zip`](./releases/style-03-kinetic-explainer-v1.0.zip)（Git Tag `style-03-kinetic-explainer-v1.0`），与 Style 01 / 02 彻底隔离 |
| **通用配套 · H3 对口型提示词技能** | [`skills/h3-cinematic-prompt/`](./skills/h3-cinematic-prompt/SKILL.md) | 稳定通用 | 音频 → 5 秒首尾衔接对口型提示词 TXT（所有画风共用） |
| **Style 04+ · 后续新视频画面风格** | `skills/style-04-<新风格名>/` | 按需新建 | 以后要做新的视频画面风格，一律在 `skills/` 下**新建独立文件夹**，绝不改动 Style 01 / 02 / 03 |

---

## 仓库目录

| 文件 | 用途 |
| :--- | :--- |
| [`skills/editorial-video-studio/`](./skills/editorial-video-studio/SKILL.md) | **主剪辑、文案与封面技能包（单一真源，V5 成熟标准）**：含 `SKILL.md`（12 条全局铁律）、7 份拆解参考文档（15 种转场 / K01–K22 高弹动效与让位分屏、双图滑块 / 组件布局与手机大字红线 / 音频与 16 处音效 / 素材清单 / 13 大避坑与质检 / **口播与三平台发布文案 + 双平台科技风封面规范**）、5 个自动化脚本、Remotion 启动脚手架与完整示范源码 |
| [`skills/h3-cinematic-prompt/`](./skills/h3-cinematic-prompt/SKILL.md) | **H3 真人口播导演台提示词技能包（音频 → 5 秒首尾衔接对口型提示词）**：含 `SKILL.md` 与 5 份镜头/运镜/节奏/防串脸/声景参考手册，新对话发音频即可直接生成对口型提示词 TXT |
| [`TEMPLATE_PLAYBOOK.md`](./TEMPLATE_PLAYBOOK.md) | **图 1 之后完整分步拆解与迭代手册**：从冷启动勘察、代码架构、踩坑修复到 3 轮审美进化与后续迭代改造速查表 |
| [`WORKFLOW.md`](./WORKFLOW.md) | **核心制作流水线精简版**：6 步端到端剪辑流程、审美底线与 RapidOCR MCP 配置指南 |
| [`VOICE_HABITS.md`](./VOICE_HABITS.md) | 个人课程口播语感与说话习惯标准（写稿唯一真源） |
| [`SYNC.md`](./SYNC.md) | 云端 Gemini 与本地 Antigravity 协同黑板 |
| [`EPISODE_LOG.md`](./EPISODE_LOG.md) | 跨期制作台账与避坑记录 |
| [`skills/editorial-video-studio/scripts/rapidocr_mcp_server.py`](./skills/editorial-video-studio/scripts/rapidocr_mcp_server.py) | 本地零付费 API 的 RapidOCR UI 坐标测绘与框选自动校验 MCP 服务（单一真源） |
| [`skills/editorial-video-studio/examples/Ep03MobileV4_140s.tsx`](./skills/editorial-video-studio/examples/Ep03MobileV4_140s.tsx) | **最新 V4 旗舰示范工程（推荐主参考）**：手机+电脑大字排版（`MOBILE_TYPE`）、`K21 SplitStageZoomAside` 录屏让位分屏、真人分拍换屏、全 `<Clip>` 尾帧加固与逐句实时互动 |
| [`skills/editorial-video-studio/examples/KineticKit.tsx`](./skills/editorial-video-studio/examples/KineticKit.tsx) | **可复用高弹动效与手机大字引擎**：导出 `MOBILE_TYPE`、`SplitStageZoomAside`、`MobileAnchorCard`、`ImageCompareSlider`、`StampSlam`、`LiquidChapterBanner`、`RedCrossSlash`、`TranslateStrikeCard`、`ParabolicFlyTile`、`DualTogglePill`、`CountRoll` |
| [`skills/editorial-video-studio/examples/TechCoverTemplates.tsx`](./skills/editorial-video-studio/examples/TechCoverTemplates.tsx) | **高级留白科技风双平台封面生成器**：一键出 **抖音/小红书 `3:4`（`1080×1440`）** 与 **B站 `16:9`（`1920×1080`）** 深曜石暗调 / 冰白科技亮调双皮肤高清 PNG |
| [`skills/editorial-video-studio/examples/Ep03Remake140s.tsx`](./skills/editorial-video-studio/examples/Ep03Remake140s.tsx) | EP03 冰白编辑风经典基础示范工程（Remotion + TypeScript） |
| [`skills/editorial-video-studio/examples/starter/`](./skills/editorial-video-studio/examples/starter/package.json) | 最小可运行 Remotion 启动脚手架（`package.json` / `remotion.config.ts` / `tsconfig.json` / `src/Root.tsx`） |

---

## 直读 Raw 地址

- **剪辑技能主入口（Style 01 · 冰白实操冻结版）**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/skills/editorial-video-studio/SKILL.md`
- **风格 02 技能主入口（v2.3 · 纯平超清一镜到底 × 防抢嘴）**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/skills/style-02-obsidian-vibe/SKILL.md`
- **风格 03 技能主入口（v1.0 · 冰白高动感小剧场教学风）**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/skills/style-03-kinetic-explainer/SKILL.md`
- **模板分步拆解与迭代手册**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/TEMPLATE_PLAYBOOK.md`
- **工作流总规范**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/WORKFLOW.md`
- **口播语感标准**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/VOICE_HABITS.md`
- **共享协同黑板**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/SYNC.md`
- **跨期台账**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/EPISODE_LOG.md`
