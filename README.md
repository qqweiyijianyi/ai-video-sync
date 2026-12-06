# ai-video-sync（熊猫怪兽AI日记 · 视频制作与同步仓库）

本仓库为 **熊猫怪兽AI日记** 的精简版视频制作流水线与跨端同步仓库，去掉了早期堆叠的冲突规则与僵硬模板，只保留已经实测跑通的一套完整工作流、坐标定位 MCP 工具、最新示范工程与个人口播规范。

---

## 仓库目录

| 文件 | 用途 |
| :--- | :--- |
| [`skills/editorial-video-studio/`](./skills/editorial-video-studio/SKILL.md) | **标准可复用剪辑技能包（推荐直接加载）**：含 `SKILL.md`、15 种转场与缓动源码拆解、8 大组件与 10 类分镜原型、4 层音频/BGM/16 处音效混音规范、FFmpeg/RapidOCR 命令库、脚本与完整示范源码 |
| [`TEMPLATE_PLAYBOOK.md`](./TEMPLATE_PLAYBOOK.md) | **图 1 之后完整分步拆解与迭代手册**：从冷启动勘察、代码架构、踩坑修复到 3 轮审美进化与后续迭代改造速查表 |
| [`WORKFLOW.md`](./WORKFLOW.md) | **核心制作流水线精简版**：6 步端到端剪辑流程、审美底线与 RapidOCR MCP 配置指南 |
| [`VOICE_HABITS.md`](./VOICE_HABITS.md) | 个人课程口播语感与说话习惯标准（写稿唯一真源） |
| [`SYNC.md`](./SYNC.md) | 云端 Gemini 与本地 Antigravity 协同黑板 |
| [`EPISODE_LOG.md`](./EPISODE_LOG.md) | 跨期制作台账与避坑记录 |
| [`tools/rapidocr_mcp_server.py`](./tools/rapidocr_mcp_server.py) | 本地零付费 API 的 RapidOCR UI 坐标测绘与框选自动校验 MCP 服务 |
| [`reference/Ep03Remake140s.tsx`](./reference/Ep03Remake140s.tsx) | EP03 冰白编辑风完整 140s 示范工程（Remotion + TypeScript） |

---

## 直读 Raw 地址

- **剪辑技能主入口（SKILL.md）**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/skills/editorial-video-studio/SKILL.md`
- **模板分步拆解与迭代手册**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/TEMPLATE_PLAYBOOK.md`
- **工作流总规范**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/WORKFLOW.md`
- **口播语感标准**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/VOICE_HABITS.md`
- **共享协同黑板**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/SYNC.md`
- **跨期台账**：`https://raw.githubusercontent.com/qqweiyijianyi/ai-video-sync/main/EPISODE_LOG.md`
