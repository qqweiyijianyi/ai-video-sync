---
name: style-05-apple-card
description: >-
  Style 05 v1.0 standalone Remotion video creation skill: Minimalist Apple-White 3D Card-Flip &
  Accordion Vertical Studio (default 9:16 1080x1920 @ 30fps, adaptable to 3:4). Features soft
  paper-white backdrop (#F8FAFC), compressed top header with bold two-tone section title and
  large 208x208 512px HD indigo-studio RVM talking-head circle, dominant unclutter center stage
  (996px wide), 3D card-flip transitions (rotateY), progressive accordion layers, single 36px
  high-contrast browser URL bar (zero duplication), frameless dark subtitles at bottom safe zone,
  and strict zero third-party app name compliance.
---

# 风格 05 v1.0｜极简纯白 3D 翻牌大卡竖屏风（`style-05-apple-card`）

> **【严格隔离声明】**：本技能为独立画风 **Style 05（`v1.0`）**，对标 Apple Keynote / Linear 极简卡片视觉，与 Style 01–04 彻底隔离。

## 核心构图与动效铁律

1. **极简冷白纸面 × 无黑框黑字字幕**：
   - 画布统一 `#F8FAFC` 微放射冷白，去掉厚重黑底框；底部字幕采用 `44px` 粗体深黑字（`#0F172A`）+ 主题色高亮（`#4F46E5` / `#10B981`），贴近 `bottom: 148px` 安全区上方。
2. **上下紧凑 × 中间超大主舞台**：
   - **顶部区（`y = 56–268px`）**：左侧小号频道标 + `64px` 撞色小节大标题，右侧配 **`208×208` 512px 全分辨率 RVM 棚拍圆窗**（深靛蓝棚拍底衬托白衣轮廓）。
   - **中间舞台（`y = 282–1682px`）**：`960–996px` 宽大实体白卡，拒绝卡内塞多条英文杂字或空心留白；每拍只突出 1 个焦点（对话发指令 / 3D 翻牌 / 大图大视频直出 / 大网页实操）。
3. **3D 翻牌 + 手风琴层叠 + 单一 36px 网址栏**：
   - 切换逻辑时用 `perspective(1400px) rotateY(...)` 实体翻牌与逐行高光；
   - 演示网站仅在浏览器顶栏保留 **唯一 1 条 `36px` 高对比 `https://...` 胶囊**（严禁重复叠两条、严禁打字机闪烁光标、严禁裁切页面顶栏）。
4. **合规、音画与全链路 GPU 加速铁律**：
   - 全片严禁出现第三方 App 名称（如“豆包”）与个人昵称/商业价签；
   - 演示样片严格 `<Sequence><OffthreadVideo startFrom={0} /></Sequence>` `1.000×` 原速；双轨音频无缝补空、`-15.2 LUFS`、真峰值 `<= -1.8 dBFS`；
   - Remotion 与 FFmpeg 默认开启 `--gl=angle --hardware-acceleration=if-possible` 与 NVIDIA `h264_nvenc` 显卡加速渲染。
