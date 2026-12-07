# 从零剪出定稿模板：完整分步拆解与迭代手册

> 本文严格按时间顺序，完整拆解从拍板“从零重剪”之后实际执行的每一步命令、代码架构、设计参数、渲染踩坑修复，以及最终定型为标准模板的 3 轮迭代过程。  
> 配合标杆源码 [`skills/editorial-video-studio/examples/Ep03Remake140s.tsx`](./skills/editorial-video-studio/examples/Ep03Remake140s.tsx)、[`examples/Ep03FreshV3_140s.tsx`](./skills/editorial-video-studio/examples/Ep03FreshV3_140s.tsx) 与动效库 [`examples/KineticKit.tsx`](./skills/editorial-video-studio/examples/KineticKit.tsx)，后续每一期视频都可以直接按此手册复现或局部迭代。
>
> **【新期必守 · 全局视觉升级（覆盖旧版细节）】**：以后所有新视频一律以 [`SKILL.md`](./skills/editorial-video-studio/SKILL.md) 铁律 9–11 与 `KineticKit.tsx` 为准——① 录屏多要点讲解用 `SplitStageZoomAside`（先框选 → 缩至 58% 靠左 → 右侧冰白大字展开 → 回弹复原），禁盖画面正中；② 全面执行 `MOBILE_TYPE` 手机+电脑大字红线（浮标/标签 `32–44px`、主字幕 `44px / bottom: 48`、底部 `160px` 禁放角标、全屏仅留上半区单处 `MobileAnchorCard`）；③ 真人讲解页分拍换屏禁堆字墙，严禁放 `<600px` 模糊软件缩略图。

---

## 全流程总览

```mermaid
flowchart TD
  S1["Step 1: 盘点原片 + 每5秒抽帧联系表"] --> S2["Step 2: RapidOCR 测绘切换时刻与按钮坐标"]
  S2 --> S3["Step 3: 独立新建 Remotion 模板工程 (5层结构 + 8大原语)"]
  S3 --> S4["Step 4: tsc 类型检查 (0报错)"]
  S4 --> S5["Step 5: 首次渲染预览 → 遇 delayRender 越界超时"]
  S5 --> S6["Step 6: 批抽末帧静图 + Clip 组件防越界修复"]
  S6 --> S7["Step 7: 预览渲染 (CRF 18) + 50帧6张联系表肉眼体检"]
  S7 --> S8["Step 8: 一轮修瑕 (叠影/卡片尺寸) → 高质量终版 + 18帧终检"]
  S8 --> S9["Step 9 迭代A: 真人暗角无框排版 + 3D立体卡/16图大弹窗 + 顶部动态品牌微岛"]
  S9 --> S10["Step 10 迭代B: 左侧章节轨放大 (44px/29px) + 196px人物圆框"]
  S10 --> S11["Step 11 迭代C: 章节名全大白话去AI味 → 模板最终定稿入库"]
```

---

## 第一阶段：冷启动素材勘察与精准测绘（Step 1 – Step 2）

### Step 1｜通看原始素材并核对全部切片规格
动手写代码前，绝对不靠记忆瞎剪，先做两件事：
1. **对原始录屏每 5 秒抽一帧，用 FFmpeg `xstack` 拼成 4×4 联系表**，一眼看清全片哪些时段是静置画面、哪些时段在操作软件/网页：
   ```powershell
   for ($t=1; $t -lt 140; $t+=5) {
     ffmpeg -v error -y -ss $t -i "视频.mp4" -frames:v 1 -vf "scale=640:360" -q:v 3 ("v_{0:D2}.jpg" -f $i)
     $i++
   }
   # 用 xstack 把 16 张 640x360 拼成一张联系表
   ffmpeg -v error -y ... -filter_complex "[0]...[15]xstack=inputs=16:layout=...:fill=black" -q:v 3 sheet_A.jpg
   ```
2. **用 `ffprobe` 批量扫描 `public/ep03_full/` 下所有预处理切片与案例图真实分辨率与时长**：
   - 视频切片均为标准 16:9（`1920×1080` 或 `1440×810`）与 `360×360` 全程人物圆框 `pres_avatar_master_raw.mp4`；
   - 核对三条原始素材时长完全一致（`140.2s`），确认人物圆框直接按原时间线 1:1 挂载即可全程口型同步，严禁跨时段剪切挪用。

### Step 2｜用 RapidOCR 扫描镜头切换点与全部 UI 坐标
调用 [`skills/editorial-video-studio/scripts/rapidocr_mcp_server.py`](./skills/editorial-video-studio/scripts/rapidocr_mcp_server.py) 对关键录屏逐秒扫描文字坐标，直接拿到两类精确数据：
1. **精确的画面切换时刻**（例如 `wf_nodes_lora.mp4` 在 `6.8s` 还停留在 `unet name` 行，到 `7.4s` 已滚到 `lora_name / H3 image 照片修复.safetensors` 行）；
2. **精确到 0.01% 的按钮/参数行百分比坐标**（后续直接写进 `<Focus x={} y={} w={} h={} />`）：
   - `h3_node_clean.png`：`minimax_h3_image_pruned_w4a8.safetensors` → `top: 26.67%, h: 3.47%`（整行扫光 `x=8.4%, y=25.3%, w=77.6%, h=6.2%`）
   - `wf_nodes_lora.mp4`：`unet` 行 `y=25.3%, h=5.0%`；`lora_name` 行 `y=77.6%, h=5.4%`；空提示词框 `x=14.6%, y=6.4%, w=67.0%, h=63.6%`
   - `wf_upload.mp4`：`加载图像` 节点 `x=30.2%, y=6.4%, w=31.0%, h=71.4%`；顶部 `运行` 按钮 `x=83.0%, y=0.3%, w=5.8%, h=4.2%`
   - `cloud_real_27s.mp4`：8 步按钮坐标（云端入口 / 云端启动 / 启动镜像 / 选显卡整排 / 创建应用 / 进入应用 / 左侧工作流 / H3Image 照片修复）全部由 OCR 实测得出。

---

## 第二阶段：从零编写模板工程架构（Step 3 – Step 4）

### Step 3｜新建独立合成组件并在 `Root.tsx` 注册
不改动旧版组件，新建干净独立的 `Ep03Remake140s.tsx`，并在 `src/Root.tsx` 注册 `<Composition id="Ep03-Remake-140s" durationInFrames={4206} fps={30} width={1920} height={1080} />`，方便随时新旧对比。

#### 模板核心架构拆解（后续迭代直接改对应模块）

1. **画布几何与设计 Token（文件顶部 `C` & `STAGE`）**：
   - 画布底色：`#F2F5FA → #F7F9FC → #EAEFF5`（带轻微冷灰对比，让纯白 `#FFFFFF` 3D 卡片自然浮起）
   - 主题色：钴蓝 `#2563EB`（主色）、翡翠绿 `#16A34A`（确认/完成）、警示红 `#DC2626`（避坑/划叉）、琥珀金 `#F59E0B/#FBBF24`（暗底高光）
   - 3D 物理阴影：三层外投影 + 顶边 `2px` 白色反光 + 底边 `4px` 厚度阴影（`C.shadow` / `C.shadowActive`）
   - 舞台安全区：`STAGE = { left: 270, top: 82, right: 40, bottom: 96 }`（宽 `1610` × 高 `902`）
   - 录屏视口：`CARD_W = 1472, CARD_H = 828`（**严格 16:9**，彻底消灭上下裁切）

2. **8 大可复用组件原语**：
   | 组件名 | 职责与核心做法 |
   | :--- | :--- |
   | `Chip` | 极简纯平圆角胶囊标签（支持 `blue / green / red / light / dark` 五种配色） |
   | `usePop` | 统一弹性入场与淡出 Hook（`spring` 位移 + 透明度，自动处理 `startFrame / endFrame`） |
   | `Clip` | **防超时视频播放器**（底层垫末帧静图 `last/<name>.jpg`，上层 `<Video>` 截断到 `floor(dur*30)-2` 帧） |
   | `ScreenCard` | 16:9 无假顶栏悬浮录屏大幕（带极其克制的 ±3px 上下呼吸浮动，**绝不缩放内部视频**） |
   | `Focus` | OCR 坐标标注组件，支持 `sweep`（荧光笔扫光）、`ring`（细线框+聚光压暗）、`click`（按钮中心点击波纹）；暗色界面压暗 `0.34`，白底网页压暗 `0.14` |
   | `StageShot` | 白底主舞台分镜包装器，内置 `rise / scaleBlur / fromRight / flip / fade` 入场与 `scatterUp / toLeft / fadeDown / slideUp / hold` 退场 |
   | `FullShot` | 全屏高能分镜包装器，内置 `fadeBlack / iris / blur / expand` 入场与 `shrink / diagonal / pushLeft / dissolve` 退场 |
   | `BrandIsland` | 顶部居中动态品牌微岛（根据背景自动切换明/暗磨砂态，内置呼吸雷达蓝点、周期玻璃扫光、底边实时进度条与章节弹性切换） |

3. **5 层总合成叠放顺序（从底到顶）**：
   - **L1 冰白背景层**：冷灰渐变 + 缓慢漂移的浅蓝/浅绿径向环境光（仅在工作台时段显示）
   - **L2 主舞台分镜层**：依次挂载各段 `StageShot`（网图痛点、0 提示词清空演示、3D 硬实力卡 + 16 图大弹窗、官方案例 3 拆解、60GB vs 量化条、编码器复用清单、工作流实操、结论卡、云端 6 步）
   - **L3 左侧导航与同步人物层**：大号 6 步 `ChapterRail` + 左下角 `196px` 1:1 唇音同步人物圆框
   - **L4 全屏冲击层**：开场 4K 擦除、实录对比、怼脸放大、12 秒真人全屏讲解、15 秒 707% 滑块对比（12 处切点各用不同转场，零重复）
   - **L5 顶部品牌微岛 + 底部轻量字幕层**：`BrandIsland`（`top: 14px`）+ `Captions`（`32px` 深灰圆角胶囊 + 浅蓝关键词高亮）

### Step 4｜静态类型检查
写完先跑 TypeScript 全量检查，确认 `0` 报错再进渲染（顺带修复了一处 `../verdict_4k_still.jpg` 相对路径拼接问题）：
```powershell
Set-Location "D:\AI_Video_Studio\remotion-app"
npx.cmd tsc --noEmit -p .
```

---

## 第三阶段：首渲踩坑定位与防超时修复（Step 5 – Step 6）

### Step 5｜首次预览渲染暴露 `delayRender` 超时错误
第一次尝试直接渲染预览版时，在第 `218` 帧报错退出：
> `Error: A delayRender() "Rendering <Html5Video /> with src="/public/ep03_full/comp_web.mp4" at time 2.2" was called but not cleared after 28000ms.`

**根因**：`comp_web.mp4` 自身总时长只有 `2.1667s`，但分镜加上转场尾帧（`tail`）后请求渲染到了 `2.2s`，浏览器解码器拿不到越界帧导致 Remotion 死等超时。

### Step 6｜彻底根治：批抽末帧定格图 + 封装 `Clip` 组件
1. 用 FFmpeg（或直接调用 [`scripts/prep_media_clips.py`](./skills/editorial-video-studio/scripts/prep_media_clips.py) `last-frames`）对全部 11 段视频切片（含左下角嘴型同步圆框 `pres_avatar_master_raw`）批量抽取末帧静图存入 `public/ep03_full/last/*.jpg`：
   ```powershell
   foreach ($n in @("comp_wide","comp_web","comp_blur","comp_eye_full","pres_fs_15_27","slider_full_15s","wf_nodes_lora","wf_upload","cloud_real_27s","hook_open_wipe","pres_avatar_master_raw")) {
     ffmpeg -v error -y -sseof -0.08 -i "$pub\$n.mp4" -frames:v 1 -q:v 2 "$pub\last\$n.jpg"
   }
   ```
2. 在代码中封装 `<Clip name="..." dur={...} />`：底层常驻末帧 `<Img>`，上层 `<Video>` 严格包在 `<Sequence durationInFrames={Math.floor(dur * 30) - 2}>` 内。即使转场多延出 10–20 帧，也会无缝定格在末帧静图上，**从此再未出现一次渲染超时**。

---

## 第四阶段：50 帧全片预览体检与首版出片（Step 7 – Step 8）

### Step 7｜快速出预览版 + 50 个时间点抽帧巡检
1. 先用 `--crf=18` 渲染全片预览 `preview_full.mp4`；
2. 用 FFmpeg 按 50 个覆盖所有转场、卡片、标注、字幕的关键秒数抽帧，拼成 6 张 3×3 联系表（`sheet_0.jpg` ～ `sheet_5.jpg`）逐张肉眼检查。

### Step 8｜根据 50 帧体检一轮修瑕 + 高质量出片终检
在 50 帧联系表中揪出并立刻修复了 3 处观感细节：
- 相邻白底分镜切换时重叠偏长导致两页字轻度叠影 → `StageShot` 尾帧 `tail` 从 `14` 收短至 `10`，入场改从第 `5` 帧起淡入（`ramp(frame, 5, 22)`）；
- 硬实力卡片略显单薄 → 卡片尺寸由 `470×540` 放大至 `500×600`，标题加大至 `52px`；
- 16 图缩略网格 8 列偏小 → 先改为 6 列（后续在迭代 A 进一步升级为独立大弹窗）。

修完后执行正式母版渲染（`CRF 15`）+ BT.709 广电标准转码（`CRF 16 / High@L4.1 / +faststart`），再抽 18 帧终检 + 对 `0:22` 真人旁节点卡做 `680×560` 局部放大核验，确认 `unet name` 扫光精准零偏移。

---

## 第五阶段：模板最终定型的 3 轮审美进化（Step 9 – Step 11）

一版出片后，针对观看时的真实体感，连续做了 3 轮精准进化，正式定型为最终可复用模板：

### Step 9｜迭代 A：3 项核心视觉进化
1. **真人讲解页升级（对标松松同学暗角无框排版）**：
   - 删掉压在右侧的大白框；
   - 给原片叠加左右两侧渐变暗角（`rgba(10,14,22,0.78) → 0.02 → 0.80`），画面边缘渐弱、中间人脸自然透亮；
   - 左侧采用 `4px` 金色竖线眉标（`CORE BASE MODEL`）+ 无框大字（`底模直接用 H3 Image`、`模型底子非常硬`、`生图 · 改图 全都能打`）；
   - 右侧采用 `TIP · 节点实拍` + 无白框 16:9 悬浮节点图（`492×276.75`，OCR 荧光扫光）+ 纯白圆角文件名浮条 `[H3] minimax_h3_image_pruned_w4a8.safetensors`。
2. **功能卡片 3D 立体化 + 16 图前景大弹窗**：
   - 画布底色加深至冷灰冰白（`#F2F5FA → #EAEFF5`），卡片升级为多层物理投影 + 顶边反光 + 底部倒角 + `perspective(1500px)` 微倾，当前激活卡片自动上浮放大（`scale(1.035) translateY(-14px)`）并亮蓝光晕；
   - 讲到「最多支持 16 张图片」（`36.02s`）时，背景卡片柔暗退后（`rgba(15,23,42,0.42)`），前景弹出 `1380px` 宽蓝边大卡片，以 **2×8 大尺寸高清网格（带 `01–16` 独立角标）** 依次弹入，单图面积放大 5 倍以上，手机端也看得一清二楚。
3. **顶部居中动态品牌微岛（`BrandIsland`）**：
   - 删除左上角淡灰小字，在顶部居中（`top: 14px`）升级为明暗自适应 3D 浮空胶囊；
   - 内置 4 处活体动效：脉冲雷达蓝点、周期玻璃扫光带、底边实时进度条、切换章节时的弹性翻转动画。

### Step 10｜迭代 B：左侧章节导航轨与圆框比例放大
对比标杆视频发现原左侧栏（`28px` 圆点 / `18px` 字）过小缩在左上角，于是按标杆比例全面放大并复验零重叠：
- 序号圆点：`28px` → **`44px`**（字号 `20px` 加粗，完成态淡蓝底 `#DCE8FE` 配深蓝勾，当前态钴蓝圆 + 呼吸光环）；
- 章节文字：`18px` → **`29px`**（当前态 `#0F172A` 900 加粗，已完成 `#334155` 700 清晰可读）；
- 连接竖线：宽度 `2.5px`、高度 `46px`（从 `top: 152px` 匀称延伸至 `726px`）；
- 左下角人物圆框：`164px` → **`196px`**（`5px` 白边 + `3px` 蓝环，位于 `top: 830px`），与上方第 6 步及右侧舞台均保持充裕留白。

### Step 11｜迭代 C：章节名全面大白话去 AI 味
排查并删掉了“痛点对比 / 部署提醒 / 节点实操 / 怼脸验图”等生硬 AI 术语，统一替换为路人 1 秒看懂的 4 字大白话：
- `前后对比` → `模型介绍` → `模型下载` → `怎么使用` → `细节实测` → `云端启动`
- 第 3 段小标同步从“部署前先看这一条”改为“下载前先看这一条”。

---

## 第六阶段：后续做新视频 / 迭代本模板的速查地图

下次做 EP04 或迭代视觉效果时，只需要按下面这张表改动对应位置，其余脚手架 100% 复用：

| 你想改什么 | 直接去改 `Ep03Remake140s.tsx` 哪里 | 注意事项 |
| :--- | :--- | :--- |
| 换频道名 / 本期主题名 | `BrandIsland` 里的 `熊猫怪兽AI日记` 与 `照片高清修复` | 保持简短（4–8 字），避免把顶部胶囊撑太宽 |
| 换章节数与章节名称 | 顶部 `CHAPTERS` 数组 + `chapterAt(s)` 时间分段函数 | 坚持 4 字大白话，禁用“痛点/部署/链路/赋能” |
| 换主色或画布质感 | 文件顶部 `C` 对象（`bg` / `blue` / `green` / `shadowActive`） | 冰白卡片要想立体，画布底色必须略深于纯白 |
| 替换真人全屏讲解页 | `ScenePresenter`（保持左右暗角渐弱 + 左侧竖线大字 + 右侧 16:9 悬浮物 + 白胶囊） | 严禁套大白框盖住人物背景 |
| 替换 3 张硬实力卡 / 多图大弹窗 | `SceneFeatures` 中的 3 个 `<FeatureCard>` 与前景大弹窗 | 小图标超过 6 个一律用背景压暗 + 前景大弹窗放大展示 |
| 给新录屏加精准标注 | 先跑 `rapidocr_mcp_server.py` 拿 `[left, top, width, height]`，再填进 `<Focus>` | `ScreenCard` 保持 16:9 无裁切；白底网页 `dim={0.14}`，暗底 `dim={0.34}` |
| 换新视频片段防超时 | 先用 `ffmpeg -sseof -0.08` 抽末帧静图到 `last/`，一律通过 `<Clip>` 播放 | `dur` 填 `ffprobe` 实测时长，绝不手填大概秒数 |
| 每次迭代的必做验收 | 改完先 `tsc --noEmit` → 出图抽关键帧肉眼 `read_file` 核验 → BT.709 转码 → 同步推送本仓库 | 任何新标注未亲眼看截图复核，绝不直接交付 |
