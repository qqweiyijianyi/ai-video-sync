---
name: style-04-obsidian-rail
description: >-
  Style 04 v1.0 standalone Remotion video creation skill: Obsidian Flat Slider-Rail One-Take
  (zero fisheye distortion, zero chromatic aberration, zero edge blur, zero lateral FPV banking tilt).
  Preserves Style 02's dark obsidian luxury aesthetic, floating glass frame, smooth-glide physical
  cursor with 0-frame causal sync, 1px hairline VisionOS crystal callouts, and single-canvas
  in-place web walkthroughs, while enforcing 100% rectilinear sharp text, eye-care white-glare
  softening (brightness 0.92 on bright web pages), >=4% side breathing margins, and optional
  restrained 3deg elevation ONLY on non-UI showcase cards. Strictly isolated from Style 01/02/03.
---

# 风格 04 v1.0｜暗黑高清滑轨一镜到底（`style-04-obsidian-rail`）

> **【严格隔离声明】**：本技能为独立画风 **Style 04（`v1.0`）**，继承 Style 02 的暗黑悬浮玻璃、丝滑物理假鼠标、1px 水晶浮卡与单画布一镜到底骨架，**彻底移除桶形鱼眼畸变、边缘模糊、红青色散与侧倾歪头甩镜**，专为追求手机端长时间观看不累眼、不头晕的实战教程打造。与已定型冻结的 Style 01 / Style 02 / Style 03 彻底隔离。

---

## 五大核心视觉与运镜铁律

1. **零鱼眼 × 零色散 × 零边缘模糊（原生分辨率 100% 平直锐利直出）**：
   - 直接以目标成片分辨率（9:16 用 `1080×1920`，3:4 用 `1080×1440`，16:9 用 `1920×1080`）单层原生渲染，**严禁使用 `lenscorrection` 桶形畸变、红青色散或径向高斯模糊**；
   - 画面中心到四角 100% 横平竖直锐利，无需两层二次转码，渲染效率提升 2×。
2. **零歪头稳拍滑轨运镜（`bankDeg = 0`）**：
   - 跨站转场与站内推拉一律保持 **0° 水平零倾斜**，通过丝滑三次贝塞尔滑轨平推（`dip <= 0.06` 克制轻拉远）衔接，彻底消除侧倾甩镜引起的视觉眩晕。
3. **展示段微仰 3° 悬浮 × 实操段 100% 端正平直**：
   - 非网页/非软件文字展示舞台（如开场流程/对比舞台）可加极克制的 `perspective(1600px) rotateX(3deg)` 微悬浮立体纵深；
   - 只要进入网站/软件/工作流实操，透视角度必须严格归 `0°` 端正平直；且任何整页或局部放大均须在屏幕左右保留 **≥4% 暗黑呼吸边距**（不顶死手机左右边框），上下严格避开顶部居中品牌徽章与底部单行字幕。
4. **白底网页“护眼柔光 + 轻聚光”防刺眼**：
   - 面对高亮度纯白底网页或 AI 对话窗口，默认施加 `brightness(0.92) contrast(1.02)` 柔光护眼处理，消除黑底配纯白的强光刺眼落差，并用淡暗房边缘柔影将视线聚拢至焦点区域。
5. **交互与音画底层继承（零打字、零复读、零漏音 + 全程 GPU 加速）**：
   - 沿用洁净 1:1 无鼠标无价签底板 + `box_audit.jpg` 0.0px 审计门禁 + 右缘避字物理假鼠标 + 3 秒直显网址胶囊（禁打字机）+ `<= 14` 字零复读 VisionOS 1px 水晶浮卡 + 双轨零静音混音（`-15.2 LUFS` / 禁 `aecho`）；
   - Remotion 与 FFmpeg 全流程默认开启 `--gl=angle --hardware-acceleration=if-possible` 与 NVIDIA `h264_nvenc`（`-preset p6 -tune hq -rc vbr -cq 16 -b:v 0`，含 `bt709` 元数据）显卡加速渲染。
