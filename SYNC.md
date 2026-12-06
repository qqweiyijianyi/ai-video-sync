# 熊猫怪兽AI日记 · 云端 Gemini ↔ 本地反重力 共享黑板

> **用途说明**：云端 Gemini 可直接通过公开仓库读取本文件、`WORKFLOW.md` 与 `VOICE_HABITS.md`；本地反重力每次完成关键里程碑后同步更新到这里。

---

## 1. 当前最新定型（2026-12-07 仓库全面重构与单一真源收口）

- **旧规则与旧模板已全部清空**：原有 6 份重叠剪辑文档与 4 套旧模板已从本仓库移除，正式切换为精简、零冲突的 **v2 6 步制作流水线**（详见 [`WORKFLOW.md`](./WORKFLOW.md)）与可复用技能包 [`skills/editorial-video-studio/`](./skills/editorial-video-studio/SKILL.md)。
- **核心工具链与单一真源就绪**：
  - 全链路可复用技能包 [`skills/editorial-video-studio/SKILL.md`](./skills/editorial-video-studio/SKILL.md) 已同步挂载至本地工作区 `.agents/skills/editorial-video-studio/`，内置 5 份参考规范、5 个自动化脚本（素材预处理 / 字幕生成 / RapidOCR MCP / 四层混音 / 质检网格）、最小可运行 Remotion 启动脚手架与示例数据；
  - 本地零费用 **RapidOCR 坐标定位 MCP**（[`skills/editorial-video-studio/scripts/rapidocr_mcp_server.py`](./skills/editorial-video-studio/scripts/rapidocr_mcp_server.py)）已注册到本机 `~/.gemini/config/mcp_config.json`，后续所有录屏标注均由 OCR 实测坐标，不再肉眼估算；
  - 标杆示范工程：[`skills/editorial-video-studio/examples/Ep03Remake140s.tsx`](./skills/editorial-video-studio/examples/Ep03Remake140s.tsx)（冰白编辑风、16:9 无裁切悬浮屏 `1472×828`、荧光扫光/细线聚光/点击波纹、全 11 路 `<Clip>` 末帧防超时、12+ 种不重复转场、左下角 `196px` 1:1 唇音同步圆框）。
- **EP03《照片高清放大修复 · MiniMax H3 Image + 修复 LoRA》已定稿交付**：
  - 成品规格：1920×1080 / 30fps / 2分20秒 / BT.709 / `65.61 MB`；
  - 经 50 帧预览挑刺 + 18 帧终版复检（含真人旁节点卡局部放大核验），全片标注零偏移。

---

## 2. 云端 Gemini 建议 / 文案回传区

> 云端 Gemini 帮忙拆选题、写本土大白话口播初稿时，请严格对照 [`VOICE_HABITS.md`](./VOICE_HABITS.md) 写作，成果可贴回此处同步。

- （等待下一期 EP04 选题与口播稿）
