# 熊猫怪兽AI日记 · 6 步视频制作标准流水线（v2）

> **核心理念**：不靠死模板套壳，也不靠人眼盲估坐标。用 **FFmpeg 预处理 + RapidOCR 精确坐标测绘 + Remotion 代码化编排 + 预览抽帧巡检**，把每一期口播与实操录屏做成干净、有呼吸感、零错位的高清成片。

---

## 一、全片审美与剪辑铁律（6 条硬底线）

1. **一个画面只讲一件事**：拒绝白框套白框、拒绝假 Mac 红黄绿顶栏与厚重粗霓虹发光框；大块信息做成精致的功能卡片、对比条或文件清单，绝不留空洞纯文字 PPT。
2. **录屏严格 16:9 无裁切、零推拉**：真实软件/网页录屏统一放进严格 16:9 悬浮屏（`1472×828`），不缩放内部视频，不裁切顶栏或底栏按钮。
3. **坐标必须由 OCR 实测，绝不肉眼瞎估**：所有节点参数、按钮点击标注均先由本地 RapidOCR 测出真实像素百分比坐标，渲染后逐帧截图复检。
4. **轻标注三手法**：
   - 节点参数行 → 荧光笔顺滑扫光（`sweep`）
   - 区块/整排卡片 → 细线聚焦 + 周围柔光压暗（`ring`）
   - 网页/工具按钮 → 细线框 + 中心点击波纹（`click`）；**白底网页压暗控制在 12%–16%**，保持通透不发灰
5. **人物与口型 1:1 严格对齐**：人物录像与口播音频共用同一条原始时间线，全屏出镜与左下角圆形挂件均严格 1:1 对齐原秒数，绝不挪用无口型片段凑时长，口播期间绝不跳切。
6. **转场不重复、字幕轻量化、章节名全大白话**：相邻切点使用不同转场；底部字幕收细为轻盈圆角胶囊（约 `32px`）；所有章节标题与画面小标一律用路人一眼看懂的大白话（如 `前后对比 / 模型介绍 / 模型下载 / 怎么使用 / 细节实测 / 云端启动`），严禁出现“痛点、部署、链路、赋能”等 AI 味黑话。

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
参考 [`skills/editorial-video-studio/examples/Ep03Remake140s.tsx`](./skills/editorial-video-studio/examples/Ep03Remake140s.tsx) 的 5 层干净架构从零编写当期合成：
- **L1 画布层**：冰白编辑风微渐变 + 缓慢呼吸环境光；
- **L2 主舞台层**：`StageShot` 承接信息卡、案例拆解与 `ScreenCard` 16:9 悬浮实录（内置 `Focus` 坐标标注）；
- **L3 固定信息层**：顶部居中明暗自适应动态品牌微岛（脉冲蓝点 + 玻璃扫光 + 实时进度条 + 章节弹性切换）+ 左侧大号清晰章节进度条（`44px` 圆点 / `29px` 章节字 / `46px` 竖线间距，上下比例匀称）+ 左下角 `196px` 1:1 同步人物小圆框（仅在白底工作台段落显示）；
- **L4 全屏高能层**：`FullShot` 承接开场对比、真人全屏讲解（左右两侧暗角渐弱 + 左侧金色竖线无框大字 + 右侧无白框 16:9 悬浮节点图与纯白文件名浮条）、全屏怼脸验图等冲击镜头，并配置互不重复的入场/退场转场；
- **L5 进度与字幕层**：顶部细进度条 + 底部精简高亮字幕。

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
