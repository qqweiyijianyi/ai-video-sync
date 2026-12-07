# 文案写作（口播 + 发布文案）与科技风双平台封面规范

本手册将「口播写稿 + B站/抖音/小红书发布文案」与「高级留白科技风封面（`TechCoverTemplates.tsx`）」沉淀为 `editorial-video-studio` 技能包的正式组成部分，确保每期从开题写稿到最终成片、封面与发布文案全链路标准统一。

---

## 一、口播文案与三平台发布文案铁律

### 1. 写稿前置三步（绝不瞎编参数）
1. **先查懂原理**：通读用户提供的工作流 JSON / 截图，并用搜索确认真实原理、显存与限制；
2. **对焦真实体验**：向用户简短确认 2–3 个实测问题（最满意哪张效果、实际生成耗时/最大分辨率、最想教观众避开的坑）；
3. **严格对齐个人口播语感**：唯一真源为工作区 `dict/我的口播语感样板.md`（仓库镜像 [`../../../VOICE_HABITS.md`](../../../VOICE_HABITS.md)）。

### 2. 口播与文案四大红线
- **技术参数实事求是（严禁夸大）**：封面与文案中所有分辨率、速度、显存数字必须与工作流实测完全一致（例如某条修复工作流实际最高输出 `1440×1440`，**严禁**笼统写成“直接修成 4K”或“4K 精修直出”）。
- **绝不念说明书**：不口播长 `.safetensors` 文件名或代码节点名（嘴上说大白话作用，英文文件名只留屏幕标注）；每段 `【画面：...】` 下只配 **2–4 句**自然聊天短句。
- **双版本交付**：同时提供「带 `【画面】` 停顿提示的录课稿」+「去标签可直接粘贴进提词器的纯净台词版」。
- **零 AI 味禁用词**：禁用 `家人们谁懂啊 / 王炸 / 史诗级 / 颠覆性 / 综上所述 / 赋能 / 链路 / 矩阵 / 闭环 / 痛点`。

### 3. 三平台发布文案标准结构（写入 `EPXX_制作全案.md`）
- **B站（横屏主发）**：2 条真实不标题党的备选标题 + 1 段大白话核心价值 + 精确 `00:00` 章节时间戳 + 6–8 个精准标签。
- **抖音**：3–4 句直击效果 + 本地避坑 + 云端上手指引 + 5 个核心 `#标签`。
- **小红书**：简洁钩子标题 + `1. 2. 3. 4.` 实测亮点清单（准确写明实测分辨率与避坑点）+ 结尾云端指引 + 6 个 `#标签`。

---

## 二、高级留白科技风封面规范（`TechCoverTemplates.tsx`）

配套源码见 [`../examples/TechCoverTemplates.tsx`](../examples/TechCoverTemplates.tsx)（已同步注册到 `remotion-app/src/Root.tsx`）。

### 1. 平台尺寸与一键双皮肤标准
| 目标平台 | 分辨率与比例 | Composition ID 规范 | 核心版式 |
| :--- | :-: | :--- | :--- |
| **抖音 / 小红书** | **`1080 × 1440`（3:4 黄金竖版）** | `TechCover3x4Dark` / `TechCover3x4Light` | 四周 `56px` 留白 + 顶部频道眉标与 4+4 双色大主标 + 中间 `968×604` 高亮悬浮对比视窗 + 底部 3 栏规格条（底留 `96px` 避开平台图标） |
| **B站（横屏）** | **`1920 × 1080`（16:9）** | `TechCover16x9Dark` / `TechCover16x9Light` | 四周 `96px / 48px` 留白 + 顶部大主标与绿胶囊 + 中间双悬浮视窗（左 `62%` 全图滑块对比 + 右 `38%` `2.65×` 局部放大细节滑块）+ 底部 3 栏卖点条 |

> 默认每次生成 **深曜石科技暗调（`dark`）** 与 **冰白苹果科技亮调（`light`）** 两套皮肤供用户任选。

### 2. 封面视觉与参数铁律
1. **用真字体 + 真实无损原图**：一律由 Remotion 代码渲染中文字体（零乱码、零歪字）并直接嵌入用户提供的无损前后对比原图（零人脸变形、零软件缩放黑条）。
2. **高级留白与克制质感**：保留四周清晰呼吸留白、极细科技网格与克制微光；严禁堆砌五颜六色贴纸、廉价大红大黄描边或假 Mac 红黄绿顶栏。
3. **参数核验 + 必看成图 + 清缓存**：封面文字参数（如最高 `1440×1440`、6 步出图等）必须先核实无夸大；渲染后必须用 `read_file` 逐张肉眼审图，交付后立即删除 `tmp\cover_bundle` 与临时 `public/<ep>_covers` 缓存。

### 3. 一键渲染命令（Windows PowerShell 5.1）
```powershell
Set-Location 'D:\AI_Video_Studio\remotion-app'
npx.cmd tsc --noEmit -p .
if ($LASTEXITCODE -ne 0) { exit 1 }

$bundle = 'D:\AI_Video_Studio\tmp\cover_bundle'
$outDir = 'D:\AI_Video_Studio\projects\EPXX_<主题>\04_成片输出\封面'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

npx.cmd remotion bundle src/index.ts --out-dir $bundle
if ($LASTEXITCODE -ne 0) { exit 1 }

npx.cmd remotion still $bundle TechCover3x4Dark  "$outDir\EPXX_封面_抖音小红书_3x4_科技暗调.png" --frame=0 --image-format=png
npx.cmd remotion still $bundle TechCover3x4Light "$outDir\EPXX_封面_抖音小红书_3x4_冰白科技.png" --frame=0 --image-format=png
npx.cmd remotion still $bundle TechCover16x9Dark "$outDir\EPXX_封面_B站_16x9_科技暗调.png"       --frame=0 --image-format=png
npx.cmd remotion still $bundle TechCover16x9Light "$outDir\EPXX_封面_B站_16x9_冰白科技.png"      --frame=0 --image-format=png

# 审图验收通过后立刻清理临时缓存
Remove-Item -Recurse -Force $bundle -ErrorAction SilentlyContinue
```
