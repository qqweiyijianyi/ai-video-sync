# 转场效果、缓动曲线与微动效全量代码拆解

本文按源码逐项拆解 [`../examples/Ep03Remake140s.tsx`](../examples/Ep03Remake140s.tsx) 中的每一个时间公式、缓动曲线、弹簧参数、全部 15 种转场效果、12 处切点编排与 8 类局部微动效。

---

## 一、全局时间、缓动与弹簧内核

### 1. 基础时间与缓动函数
```ts
const F = (s: number) => Math.round(s * 30); // 秒 → 帧（固定 30fps）
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1); // Apple 风格急出缓停曲线
const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...CL, easing: EASE });
```

### 2. 四套弹簧物理参数（按视觉重量分级）
| 用途 | `spring` 参数 | 运动特征与配套样式 |
| :--- | :--- | :--- |
| **通用内容入场 `usePop`** | `{ damping: 15, stiffness: 170, mass: 0.7 }` | 轻盈干脆；透明度 `Math.min(1, s * 1.2)`，位移动画 `18px → 0`，退场前 6 帧线性淡出 |
| **OCR 标注框 `Focus`** | `{ damping: 16, stiffness: 190 }` | 利落停稳不乱晃；退场前 7 帧平滑淡出 |
| **前景大弹窗 `modalSpr`** | `{ damping: 16, stiffness: 165, mass: 0.78 }` | 有体量感；伴随 `translateY(44→0px)` + `scale(0.92→1)` |
| **小图弹入 / 微岛章节切换** | 小图 `{ damping: 13, stiffness: 220 }`；微岛 `{ damping: 14, stiffness: 200 }` | Q 弹活泼，适合缩略图序列与胶囊内文字切章 |

---

## 二、全部 15 种转场效果源码拆解

全片转场由 **3 套机制**协同完成：**`FullShot` 全屏转场（8 种）** + **`StageShot` 舞台转场（9 种）** + **`FlashCut` 闪白硬切（1 种）**。

### A. 全屏层 `FullShot` 转场（`zIndex: 40`，默认 `tail = 14`，部分用 `16`）
入场进度 `e = ramp(frame, 0, enter === "expand" ? 20 : 16)`；退场进度 `x = ramp(frame, main, main + tail)`。

| 类型 | 名称 | 精确源码实现 | 视觉体感 |
| :--- | :--- | :--- | :--- |
| 入场 | `fadeBlack` | `opacity *= ramp(frame, 0, 8)` | 8 帧从黑场利落亮起（0:00 开场） |
| 入场 | `iris` | `clipPath = circle(${e * 78}% at 50% 50%)` | 中心圆形虹膜向外撑开，引出高能怼脸特写 |
| 入场 | `blur` | `opacity *= e; filter = blur(${(1 - e) * 18}px)` | 18px 高斯模糊渐清聚焦，自然过渡到真人出镜 |
| 入场 | `expand` | `k = 1 - e; clipPath = inset(${CARD_RECT.top*k}px ${CARD_RECT.right*k}px ${CARD_RECT.bottom*k}px ${CARD_RECT.left*k}px round ${18*k}px)` | **招牌无缝转场**：从白底 16:9 卡片原位置（含 18px 圆角）直接撑满整个 1920×1080 全屏（20 帧） |
| 退场 | `shrink` | `sc = 1 - (1 - CARD_W/1920)*x; transform = translate(${(STAGE_CX-960)*x}px, ${(STAGE_CY-540)*x}px) scale(${sc}); radius = 18*x; opacity *= interpolate(x,[0,0.55,1],[1,1,0])` | 全屏画面精准收缩落进右侧白底 16:9 悬浮屏卡槽，后半程融出 |
| 退场 | `diagonal` | `p = x * 140; clipPath = polygon(${p}% 0%, 100% 0%, 100% 100%, ${p - 30}% 100%)` | 斜角刀锋向右擦除，露出下方白底舞台 |
| 退场 | `pushLeft` | `transform = translateX(${-x * 100}%)` | 整张全屏真人画面干脆向左滑出，露出后台三张硬实力卡 |
| 退场 | `dissolve` | `opacity *= 1 - x; filter = blur(${x * 10}px)` | 柔和失焦溶出，从全屏验图温柔落回结论卡 |
| 叠层 | `FlashCut` | 独立 8 帧纯白 `AbsoluteFill`（`zIndex: 60`），`opacity = interpolate(frame, [0, 2, 8], [0.55, 0.35, 0])` | 瞬时闪白衔接开场特写与全景对比 |

### B. 白底舞台层 `StageShot` 转场（默认 `tail = 10`）
> **防叠影关键细节**：入场从第 `5` 帧启动（`e = ramp(frame, 5, 22)`），退场只拖尾 `10` 帧（`x = ramp(frame, main, main + tail)`），确保前页文字先退半拍、新页文字再进场，彻底避免两页文字撞车叠影。

| 类型 | 名称 | 精确源码实现 | 视觉体感 |
| :--- | :--- | :--- | :--- |
| 入场 | `rise` | `opacity *= e; transform += perspective(1800px) translateY(${(1-e)*60}px) rotateX(${(1-e)*8}deg)` | 3D 微微仰角从下方向上抬升入场 |
| 入场 | `scaleBlur` | `opacity *= e; transform += scale(${0.94 + 0.06*e}); filter = blur(${(1-e)*10}px)` | 轻微放大并由 10px 模糊变为锐利 |
| 入场 | `fromRight` | `opacity *= e; transform += translateX(${(1-e)*120}px)` | 右侧横向平稳滑入 |
| 入场 | `flip` | `opacity *= e; transform += perspective(1800px) rotateY(${(1-e)*-18}deg) translateX(${(1-e)*40}px)` | 3D 翻页式入场（适合切入大型云端实操屏） |
| 入场 | `fade` | `opacity *= e` | 极简渐显（配合上层全屏 `dissolve` 退场） |
| 退场 | `scatterUp` | `opacity *= 1 - x; transform += translateY(${-x*50}px)` | 轻盈向上飘散淡出 |
| 退场 | `toLeft` | `opacity *= 1 - x; transform += translateX(${-x*140}px)` | 向左滑走，与下一镜 `fromRight` 形成连贯横推 |
| 退场 | `fadeDown` | `opacity *= 1 - x; transform += translateY(${x*40}px) scale(${1 - 0.03*x})` | 微微缩小并向下沉落淡出 |
| 退场 | `slideUp` | `opacity *= 1 - x; transform += translateY(${-x*90}px)` | 干脆向上推走清场 |
| 退场 | `hold` | `x = 0`（配合 `tail = 20` 或 `24` 原地托底） | 当上层 `FullShot` 正在 `iris / blur / expand` 盖过来时，底层静止托底防黑闪 |

---

## 三、EP03 全片 12 处主切点零重复编排表

| 切点 | 时间 | 前镜头退场 | 后镜头入场 | 组合效果说明 |
| :---: | :---: | :--- | :--- | :--- |
| #1 | `0.00s` | — | `FullShot(fadeBlack)` | 黑场 8 帧渐入 4K 擦除开场 |
| #2 | `2.35s` | 直接切换 | `FlashCut`（8 帧白闪） | 高能特写闪白接全景对比 |
| #3 | `5.05s` | `FullShot(shrink, tail=16)` | `StageShot(none)` | 全屏画面直接缩进白底 16:9 悬浮屏 |
| #4 | `9.45s` | `StageShot(hold, tail=20)` | `FullShot(iris)` | 画面中心圆形虹膜炸开进入怼脸修复效果 |
| #5 | `12.55s` | `FullShot(diagonal, tail=16)` | `StageShot(scaleBlur)` | 斜角切幕擦出 0 提示词模拟框 |
| #6 | `15.10s` | `StageShot(hold, tail=20)` | `FullShot(blur)` | 模糊渐清自然切入 12 秒真人全屏讲解 |
| #7 | `27.10s` | `FullShot(pushLeft, tail=16)` | `StageShot(none)` | 真人向左推出，露出 3 张 3D 硬实力卡 |
| #8 | `38.20s` | `StageShot(scatterUp)` | `StageShot(scaleBlur)` | 硬实力卡上浮散去，官方案例去雾显形 |
| #9 | `53.40s` | `StageShot(toLeft)` | `StageShot(fromRight)` | 案例左滑、60GB 体积对比右进（连贯横向推镜） |
| #10 | `63.50s` | `StageShot(slideUp)` | `StageShot(rise)` | 体积条上滑清场、编码器复用表 3D 仰角升起 |
| #11 | `69.60s` | `StageShot(fadeDown)` | `StageShot(rise)` | 清单下沉隐去、真实 ComfyUI 工作流 3D 升起 |
| #12 | `92.60s` | `StageShot(hold, tail=24)` | `FullShot(expand)` | **招牌转场**：工作流悬浮屏无缝展开铺满全屏进入 707% 滑块 |
| #13 | `108.00s` | `FullShot(dissolve, tail=16)` | `StageShot(fade)` | 全屏验图柔和失焦溶出，落回实测结论卡 |
| #14 | `113.20s` | `StageShot(slideUp)` | `StageShot(flip)` | 结论卡上推，云端 27 秒实操大幕 3D 翻页入场 |

---

## 四、8 种核心局部微动效代码公式

1. **悬浮呼吸（不缩放内部视频）**：
   - `ScreenCard`：`amp = interpolate(frame,[14,34],[0,1],CL); y = Math.sin(frame / 30) * 3 * amp`
   - `FeatureCard`：`float = Math.sin((frame + phase) / 26) * 3.5`（三张卡分别错开相位 `phase = 0 / 30 / 60`）
2. **OCR 荧光笔扫光（`Focus mode="sweep"`）**：
   - `sweepP = ramp(lf, 0, 14)`，半透明高光条宽度从 `0% → 100%`，配底边内阴影 `inset 0 -2.5px 0 #4ADE80 / #60A5FA`
3. **按钮点击波纹（`Focus mode="click"`）**：
   - `ripT = (lf % 30) / 30`，中心白圈直径 `14 → 60px`，透明度 `[0, 0.15, 1] → [0, 0.85, 0]`，每 1 秒循环脉冲
4. **柔光聚光压暗（`Focus dim`）**：
   - 用超大外扩投影 `boxShadow: 0 0 0 4000px rgba(11,18,32,dim)` 实现零 SVG 开销的精准挖空压暗；**暗色界面 `dim = 0.34`，白底网页 `dim = 0.14`**
5. **顶部微岛 4 重活体动效（`BrandIsland`）**：
   - 胶囊微浮：`Math.sin(frame / 28) * 1.8`
   - 玻璃光带扫过：`sheenX = interpolate(frame % 120, [0, 36, 120], [-30, 130, 130])` + `skewX(-24deg)`
   - 雷达蓝点脉冲：`dotPulse = (frame % 48) / 48`，外环直径 `12 → 30px`
   - 底边实时进度线：`width: ${progress}%`
6. **0 提示词打字→全选→清空动画（`SceneZeroPrompt`）**：
   - 帧 `8–26` 逐字打出英文提示词 → 帧 `28–34` 蓝底反选高亮 → 帧 `34` 一键清空 → 光标 `Math.floor(frame / 8) % 2 === 0` 闪烁 → 帧 `42` 弹出绿色 `留空，直接点运行 ✓`
7. **素模→剧照丝滑滑块（`SceneCases` C 段）**：
   - `reveal = interpolate(s, [45.6, 47.9], [0, 100], { ...CL, easing: Easing.inOut(Easing.cubic) })`
   - 上层剧照 `clipPath: inset(0 ${100 - reveal}% 0 0)` + 白色 3px 发光竖线跟随 `left: ${reveal}%`
8. **SVG 生长箭头 + 体积条计数（`SceneCases` B 段 & `SceneSize`）**：
   - 箭头主干 `d="M4 20 H${4 + 74 * arrowP}"`，进度 `> 0.9` 时显现箭头尖端；
   - 60GB 红条宽度 `bar1 * 100%` 同步跳字 `Math.round(60 * bar1) GB`，切到量化版绿条时上方红条自动压暗至 `opacity: 0.42` 突出焦点。
