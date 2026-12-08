# 熊猫怪兽AI日记 · 6 步视频制作标准流水线（V4 旗舰版）

> **核心理念**：不靠死模板套壳，也不靠人眼盲估坐标。用 **FFmpeg 预切片 + 全切片首尾帧硬审查 + RapidOCR 精确坐标测绘 + Remotion 高弹交互组件（`KineticKit` K01–K21）+ 手机 `390px` 缩略自检**，把每一期口播与实操录屏做成手机与电脑双端一眼看清、零穿帮、零遮挡的高清成片。

---

## 一、全片审美与剪辑铁律（10 条硬底线）

1. **一个画面只讲一件事、说到哪演到哪**：拒绝假 Mac 顶栏、厚霓虹框与空洞 PPT；口播讲到哪个功能，画面就用真实交互动效演出来（如 6 步采样进度灯、红叉划掉旧方案、元素抛物线飞入）。
2. **录屏严格 16:9 无裁切、多要点必走让位分屏（`K21` `SplitStageZoomAside`）**：真实软件/网页录屏放进 16:9 悬浮屏（`1472×828`）；当需要展开 ≥2 条解释要点时，**严禁把卡片盖在录屏正中**，统一走「大屏框选 → 录屏带高亮缩至 `58%` 靠左 → 右侧冰白区大字（`34–38px`）逐条弹出 → 回弹复原」。
3. **坐标必须由 OCR 实测，绝不肉眼瞎估**：所有节点参数、按钮点击标注均先由本地 RapidOCR 测出真实像素百分比坐标，渲染后逐帧截图复检。
4. **轻标注三手法（标签字号 ≥30–32px 粗体）**：
   - 节点参数行 → 荧光笔顺滑扫光（`sweep`）
   - 区块/整排卡片 → 细线聚焦 + 周围柔光压暗（`ring`）
   - 网页/工具按钮 → 细线框 + 中心点击波纹（`click`）；**白底网页压暗控制在 12%–16%**，暗色界面 `34%`
5. **人物与口型 1:1 严格对齐**：人物录像与口播音频共用同一条原始时间线，全屏出镜与左下角 `196px` 圆形挂件均严格 1:1 对齐原秒数，绝不挪用无口型片段凑时长。
6. **手机 + 电脑双端大字与底部 `160px` 安全区红线（`MOBILE_TYPE`）**：彻底淘汰 `16–20px` 散落角落小胶囊；所有可读中文浮标/要点/标签统一 **`≥ 32–44px` 粗体**；底部口播主字幕统一 **`44px` 特粗（距底 `36px`）**；底部 `160px` 内除主字幕外禁放任何角标，全屏特写只留上半区单处 `MobileAnchorCard`。
7. **真人出镜页「分拍换屏、禁缩软件小图、同屏左右零复读」**：每侧同屏最多 2–3 个 `36–94px` 大视觉块（讲完即换，禁堆 8 行字墙）；严禁把带细小文字的整屏软件缩成 `<600px` 小图挂在真人旁；**严禁左右两侧用不同组件复读同一组词**（遵循「左开关/结论 + 右纯实图成果或互补数据」，信息少时直接单侧留白）。
8. **全切片首尾帧 `[FIRST]+[LAST]` 肉眼硬审核**：切完所有片段必须拼出全切片首尾帧双栏联系表逐行核对，距下一硬切点留足 `≥0.25s` 安全缓冲，杜绝闪屏串入下一网页。
9. **转场不重复、章节名全大白话**：相邻切点使用不同短转场（重叠 `7–10` 帧）；所有章节标题与画面小标一律用路人一眼看懂的大白话，严禁“痛点、部署、链路、赋能”等 AI 味黑话。
10. **大改版一律独立目录推倒重做、定稿前必过 `390px` 手机缩略自检**：绝不在旧成片上硬打补丁覆盖；未亲眼核验终版实渲关键帧、手机缩略模拟图与 `ebur128` 响度（`-16 LUFS / <= -1.0 dBTP`）绝不交付。

---

## 二、6 步端到端制作步骤

### 第 1 步｜盘点三份原始素材与时间线对齐
用 `ffprobe` 核对原始三轨素材（`音频.mp3`、`视频.mp4`、`人物录像.mp4`）的分辨率、帧率与精确时长，确认共用同一条时间轴。对 `视频.mp4` 每 5 秒抽一帧拼成联系表，先通看一遍全片操作节点，再动笔规划分镜。

### 第 2 步｜音视频预处理与末帧定格防超时（FFmpeg）
将待渲染素材统一规范到项目的 `public/<episode>/` 目录：
1. **音频母带**：口播与轻音乐混音并做响度标准化（约 `-16 LUFS`），导出 `mix_full.wav`，全片按 `30fps` 严格对齐总帧数。
2. **逐句字幕数据**：输出 TypeScript 时间轴文件（`start` / `end` / `text` / `highlight`），作为字幕与所有动画卡点的唯一时间基准。
3. **全帧内切片（`-g 1`）+ 末帧定格图**：
   - 将对比片段、工作流操作、滑块验图、云端操作、真人全屏及 360×360 人物圆框转为 `30fps` 全帧内（All-Intra）MP4，确保逐帧定位流畅；
   - 给每段视频用 `ffmpeg -sseof -0.08` 抽一张末帧静图放进 `last/` 垫底，在 Remotion 中用 `Clip` 组件将 `<Video>` 时长限制在 `dur - 2帧` 内，彻底杜绝转场尾帧触发 `delayRender` 超时卡死。
4. **案例拆图**：多图组合、素模对比、2D→3D 等官方案例拆成独立高清素材图，便于做有逻辑的输入→输出动态演进。

### 第 3 步｜用 RapidOCR MCP 实测全部 UI 坐标
使用仓库内置的 [`skills/editorial-video-studio/scripts/rapidocr_mcp_server.py`](./skills/editorial-video-studio/scripts/rapidocr_mcp_server.py) 对关键操作帧运行 OCR 扫描：
- 获取每个文字/按钮的精确 `pct: { left, top, width, height }`；
- 扫描镜头切换前后的秒数，锁定每个标注精确的 `from` / `to` 出现区间，保证切页前平滑淡出、绝不残留到下一页。

### 第 4 步｜在 Remotion 中按 5 层结构编排成片
优先参考最新旗舰源码 [`skills/editorial-video-studio/examples/Ep03MobileV4_140s.tsx`](./skills/editorial-video-studio/examples/Ep03MobileV4_140s.tsx) 与高弹动效引擎 [`skills/editorial-video-studio/examples/KineticKit.tsx`](./skills/editorial-video-studio/examples/KineticKit.tsx) 的 5 层架构编写当期合成：
- **L1 画布层**：冰白编辑风微渐变 + 建筑细点阵 + 缓慢呼吸环境光；
- **L2 主舞台层**：`StageShot` 承接逐句互动信息卡、抛物线案例拆解与 `ScreenCard` 16:9 悬浮实录（多要点讲解套 `SplitStageZoomAside` 让位分屏）；
- **L3 固定信息层**：顶部居中明暗自适应动态品牌微岛 + 左侧大号清晰章节进度条（`44px` 圆点 / `29px` 章节字）+ 左下角 `196px` 1:1 同步人物小圆框（仅在白底工作台段落显示）；
- **L4 全屏高能层**：`FullShot` 承接开场对比、真人全屏讲解（分拍换屏禁堆字墙、禁缩软件小图、同屏左右零复读）、全屏怼脸验图（单处上半安全区 `MobileAnchorCard`）；
- **L5 顶部微岛与 44px 手机大字字幕层**：`BrandIsland` + `44px` 特粗主字幕（`bottom: 36`）。

编码完成后先执行 `npx tsc --noEmit` 确认零类型报错。

### 第 5 步｜先渲染预览版 → 抽 50 帧肉眼挑刺 → 微调
先用 `CRF 18` 快速渲染预览版，再用 FFmpeg 均匀抽取 **50 个关键时间点** 拼成联系表逐张审看，重点排查：
- 相邻分镜切换时是否有文字叠影；
- 信息卡片大小、留白、列数是否饱满；
- 每一处 OCR 标注是否紧贴目标按钮/参数行；
- 人物口型、画面裁切与字幕是否遮挡主体。

发现任何小瑕疵立刻修代码，不带病出终版。

### 第 6 步｜高质量母版渲染 → BT.709 转码 → 终版逐帧验收
1. Remotion 以 `--codec=h264 --crf=15 --pixel-format=yuv420p` 渲染母版；
2. FFmpeg 转码为平台标准成品：
   ```powershell
   ffmpeg -v error -y -i raw.mp4 `
     -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p `
     -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
     -profile:v high -level:v 4.1 -maxrate 12M -bufsize 24M `
     -c:a aac -b:a 192k -ar 48000 -movflags +faststart final.mp4
   ```
3. 对最终 `final.mp4` 抽取关键标注帧（含高分辨率局部裁切放大）做最后一次肉眼核验，确认全部零偏差后交付。

---

## 三、本地 RapidOCR MCP 安装与配置

1. **安装依赖（项目虚拟环境）**：
   ```powershell
   pip install rapidocr-onnxruntime mcp pillow
   ```
2. **注册到 Antigravity 全局 MCP 配置**（`~/.gemini/config/mcp_config.json`）：
   ```json
   {
     "mcpServers": {
       "rapidocr-vision": {
         "command": "D:\\AI_Video_Studio\\.venv\\Scripts\\python.exe",
         "args": [
           "D:\\AI_Video_Studio\\tools\\rapidocr_mcp_server.py"
         ]
       }
     }
   }
   ```
   > 提示：本机工作室运行时读取 `D:\AI_Video_Studio\tools\rapidocr_mcp_server.py`；若直接克隆本仓库在别处复用，将 `"args"` 指向仓库内的 `skills/editorial-video-studio/scripts/rapidocr_mcp_server.py` 即可（两者内容完全一致）。
3. **内置 3 个工具**：
   - `ocr_image_boxes(image_path, query?)`：识别静态图片中所有文字及精确像素/百分比坐标；
   - `locate_video_text(video_path, sec, query?)`：直接按秒数抽帧并返回视频中 UI 文字坐标；
   - `verify_video_box(video_path, sec, left_pct, top_pct, width_pct, height_pct, expected_text)`：自动核验标注框内实际包含的文字是否与预期一致。

---

## 四、交付路径、封面与三平台发布文案硬规矩（2026-12-08 全局固化）

1. **交付必给本地路径**：每次渲染完成视频、封面或更新文案文档后，回复开头必须直接贴出**可直接复制进资源管理器的 Windows 完整路径（代码块）**，并附带可点击 `file:///` 链接。
2. **严禁出现第三方 App 名称**：所有对外发布的封面文字、标题、正文/简介、置顶评论与标签中，**严禁出现“豆包”等明确第三方 App 名称**（统一使用“AI 技能 / AI 助手 / 配音技能 / AI 对话框”等中性表述）；同时严禁“耳语”及夸大免费/无限承诺。
3. **三平台文案固定顺序与独立复制块**：
   - **固定顺序**：**第一 小红书 → 第二 B站 → 第三 抖音**；
   - **表达风格**：**简单、简洁、直说重点**，拒绝长篇大论与 AI 营销腔；
   - **格式铁律**：每个平台的**「标题」**和**「简介/正文」**必须拆分成各自独立的代码块，方便一键单独复制粘贴。
