---
name: style-02-obsidian-vibe
description: >-
  Style 02 v2.7 standalone Remotion video creation skill: True 100% Continuous One-Take
  3D Spatial Camera World & High-Impact Obsidian Vibe aesthetic (gold-standard 3:4 vertical
  1080x1440 / optional 16:9 1920x1080, 30fps; supports pure-flat HD, Light-Fisheye for
  steady anti-motion-sickness web demos, and 14mm full barrel fisheye k1=+0.38, k2=+0.09
  with unwarped ProRes 4444 HUD). Features CDP cursor-hidden live web recording with 0.1px
  DOM getBoundingClientRect() tracking (record_web_oneshot.mjs), always-on smooth-glide
  physical cursor with 0-frame causal sync, steady-cam + hero climb-shake micro-follow
  bursts, floating glass-film screen with non-redundant VisionOS crystal callout cards
  (1px hairline links, zero third-party App names), OneShotEngine.tsx, VibeMotion.tsx,
  single-source zero-overlap audio & clean no-aecho muxing.
  Use whenever the user asks for "风格2" / "用风格2剪辑" / "一镜到底" / "暗调电影风" /
  "无限画布风格". Strictly isolated from frozen Style 01 (editorial-video-studio).
---

# 风格 02 v2.9｜纯净轻鱼眼单舞台呼吸缩放 × 无缝小剧场 × OpenCV 划选扫读跟踪（`style-02-obsidian-vibe`）

> **【严格隔离声明】**：本技能为独立画风 **Style 02（`v2.9`）**，与已定型冻结的 **Style 01（`skills/editorial-video-studio/` / `icewhite-tech-studio-v1.0` 16:9 冰白科技编辑风）** 及 **Style 03（`skills/style-03-kinetic-explainer/`）** 彻底隔离、互不修改、严禁混用。  
> **【v2.9 实战升级（源于 EP11 9:16 竖屏 1080P 定型方案，详见 [`references/ep11-pure-9x16-frame-playbook.md`](./references/ep11-pure-9x16-frame-playbook.md)）】**：
> - **F. 9:16 单居中液态玻璃呼吸舞台（全景 `16:9` ⇄ 实操 `3:4` ⇄ 短卡片贴合态 `0.34–0.86`）**：彻底告别双屏分裂与短卡片上下黑空洞；共享对齐网格（`STAGE_W=1020`, `CARD_INNER_W=924`, 同心圆角 `16+12=28px`, HUD `MARGIN_X=52` 锁死头像外沿、舞台边角与底部进度条）；全部卡片走 `<SeamlessCard>` 10 帧叠化滑移/缩放/轻翻转衔接（杜绝 1 帧硬切与 5 秒死屏）；
> - **G. 纯净轻鱼眼封装（零色散/模糊/暗角/噪点叠加）**：新增 [`scripts/pure_fisheye_mux.ps1`](./scripts/pure_fisheye_mux.ps1)，仅保留轻量桶形鱼眼（`9:16` `k1=0.22, k2=0.04` / `16:9` `k1=0.20, k2=0.04`）+ 无畸变 ProRes 4444 HUD + `h264_nvenc` GPU 编码，同时内置 `-Preview480p` 整数缩放快速审片（World `--scale=0.4`, HUD `--scale=0.5`）；
> - **H. OpenCV 文字扫读 + 鼠标蓝选区跟随 + 0 帧切屏兜底**：对超宽对话文本（`>750px`）规划左→右、上→下分段扫读；对鼠标蓝色划选区逐帧扫描轨迹做镜头贴身跟随；跨软件切屏按精确帧号拆互斥 `<Sequence>` 并配前置 3 帧兜底静图彻底消除跳帧闪屏；
> - **I. 高显眼渐变发光底部提示条 + 四段式变化配乐**：下方交互胶囊（参考图标签、打字步骤、卡点标尺、下载/参数进度条）强制高对比度渐变底 + `>=2.2px` 外发光描边 + `>=22px` 粗白字；新增 [`scripts/build_varied_audio_ep11.py`](./scripts/build_varied_audio_ep11.py) 按章节 `2.0s` 等功率正弦淡化切换 4 首配乐并配 `sfx_pro` 音效（禁全片单曲循环）；
> - **J. 16:9 宽屏防偏移硬红线（EP11 16:9 实测复盘）**：所有跨画幅 `SeamlessCard` 列容器必须显式写 `alignItems: "center"`（且定宽子块补 `margin: "0 auto"` 或按画幅动态取宽），严禁仅写 `justifyContent: "center"` 导致定宽卡片在 `16:9` 宽屏中偏左留空。  
> **【v2.8 实战固化铁律（源于 EP08 H3 导演台重做与 3:4 / 16:9 双画幅实战，凡软件/工作流实操必守！）】**：
> - **A. 洁净无鼠标 1:1 底板替代晃动/弹窗/缩放原录屏**：当用户原始录屏包含滚轮缩放跳档、临时遮挡输入框（如 `Value 1.5`）、录屏软件绿提示框或系统真鼠标时，**严禁直接拿原录屏 MP4 铺底再硬贴静态坐标框**（必然导致弹窗横劈、缩放漂移与双鼠标打架！）。必须从原片抽取 **1:1 像素锁死的洁净同视口无鼠标静帧**（用多帧融合或邻近像素抹净系统鼠标与商业卡片），全程由唯一常驻物理假鼠标 `WorldPhysicalCursor` 驱动原地点击、菜单展开、单选切换与数值切换（如 `1.00 ⇄ 1.50`），实现 0.0px 永不漂移；
> - **B. 画框局部放大审计图前置门禁（写代码前先验 0.0px！）**：任何待画 2px 发光贴边框的界面，必须先用 PIL 将全部计划方框实画到最终 `1024×576` 洁净底板的**局部放大审计图（`box_audit.jpg`）**并用 `read_file` 肉眼确认 0.0px 贴边误差后再写 TSX；若因特殊场景必须标注动态录屏，须先跑全片逐帧帧差扫描定位真实停稳区间，仅对停稳中点帧做 RapidOCR 且框选仅在停稳帧内显示；
> - **C. 物理鼠标「避让文字/数字」停靠铁律**：物理假鼠标点击按钮、小格（如 `5s/10s/15s`）或数值行后进入 Hold 停稳态时，点击落点必须偏移至目标控件的**右侧边缘或右下角边缘**（绝不停在文字或数字正中央），防止放大特写时箭头遮挡关键数字/汉字；
> - **D. 双轨互换与隐私核查前置**：导入同时间线「口播 + 录屏」双轨原片后，第一步必抽双轨总览接触表核查是否存在片段轨道互换（发现即按帧号精确互换复原）；人像走 RVM 抠像前必查背景有无杂物或后排人员，必要时加紧居中裁剪 + 边角掩膜确保 100% 棚拍纯净，并出 `avatar_preview_grid.jpg` 肉眼验收；
> - **E. 3:4 竖屏 × 16:9 横屏双画幅参数化直出**：同一套洁净底板与物理鼠标事件只需通过 `landscape` 开关切换 `EP08_CAM_KEYS`（3:4 `1350×1800`）与 `EP08_CAM_KEYS_16X9`（16:9 `2400×1350`，经 `-Aspect 16x9 -LightFisheye` 输出 `1920×1080`，`z` 按 `2048×1152` 高度安全区重算防上下切卡），实现竖屏抖音/小红书与横屏 B站一键双发。
> **【v2.7 全片全局铁律（适用于整条视频从头到尾的所有镜头——包含开场、概念对比、软件/工作流界面、网页实操、样片与收尾，绝不仅限于网页操作页！）】**：
> 0. **全片统一视觉家族（整条视频浑然一体）**：全片所有画面载体（官网、ComfyUI/软件窗口、参数对比、演示窗口）统一采用 **极简暗场居中 + 双层液态悬浮玻璃屏**；上下留白全程保持纯净（顶部正中仅放 `熊猫怪兽AI日记` 磨砂徽章，底部仅留正片单行字幕与极细进度丝线），**严禁在整条视频任何段落的上下边缘堆放杂乱标题栏或 4 格常驻信息卡**，把 100% 注意力死锁在画面正中央；
> 1. **CDP 无光标真录屏 + 0.1px DOM 精确导轨（凡涉及真实网站操作必用）**：当视频包含真实网站操作时，优先用 [`scripts/record_web_oneshot.mjs`](./scripts/record_web_oneshot.mjs) 启动本机 Chrome（`--headless=new --mute-audio`），注入 `cursor: none !important` 隐藏系统真鼠标，用真实 DOM `getBoundingClientRect()` 获取精确到 `0.1px` 的整按钮/卡片外框，派发真实点击、悬停与原生滑块拖动（支持 `input[type="range"]` React 原生 setter 实时联动），输出严格 30fps CFR 无光标真录屏 + 毫秒级 `dom_events.json`（含首末帧静图兜底）；**Remotion 渲染全链路强制开启本机 GPU 硬件加速**（一律附带 `--gl=angle --hardware-acceleration=if-possible`，含 `<OffthreadVideo>` 合成用 `--concurrency=2` 防并发抽帧竞争，纯图形 HUD/静态层用 `--concurrency=6`；`apply_fisheye_rig.ps1` 与后续 FFmpeg 封装默认使用 `h264_nvenc` GPU 编码）；
> 2. **全片统一常驻丝滑慢移物理假鼠标 × 纯 2px 零遮字贴边框（0 帧误差因果对齐）**：
>    - 凡出现光标指引的段落（网页、工作流节点、软件参数），鼠标一律**全程常驻绝不隐身**，消除一切“全屏乱飘”与“隐身断层”；动作结束后纹丝不动停稳（Hold），下一动作前按距离自适应 **0.50s–0.80s（15–25 帧）** 以阻尼 S 型曲线 + 温柔手腕弧线 + 极细渐变光轨滑向目标，到位刹停瞬间与画面响应 **0 帧误差对齐**；
>    - 每次点击触发按压缩放 + 原地单圈扩散波纹 + 5 颗极细腻微星芒；拖动滑块/推子时须校准真实推进曲线做到全程死锁；
>    - 任何按钮/节点高亮一律严格按真实坐标画 **纯 2px 发光圆角贴边边框**，**严禁在框上方叠放会遮盖画面文字的厚黑底胶囊标签**；
> 3. **全片「平时稳拍不头晕 + 核心爬坡大招跟拍爆发」分场景运镜规矩（严禁整条视频全程猛摇或狂甩！）**：
>    - **常规讲解与展示（占全片 60%–70%）**：采用稳如滑轨的区域固定稳拍机位（倍率 `1.50×–1.68×`、水平 `0°` 零歪头、配合 `-LightFisheye` 轻量广角保中心 68% 平直锐利），彻底杜绝看久头晕；
>    - **核心向上爬升爽点大招（全片克制只放 1–2 次，如 `5s → 45s` 滑块拉满、性能飙升、关键黑科技开关）**：镜头顺滑推入 **`2.28×` 微距贴身跟拍**，叠加 **聚光暗场（周边压暗 38%）+ 琥珀金粉充能微粒 + 随数值爬升递增的微幅引擎颤动**；撞线满格瞬间触发 **电影冲击微震 + 白金边框扫光 + 双层能量光环 + 空白处向上抬升锁定微标（如 `MAX · 45s ↑`，此类向上爬升核心爆点允许视觉强化重复！）**，随后优雅退回稳拍；
>    - **起承转合呼吸停顿（占全片 10%–15%）**：开场、切章节与结尾拉回 `1.06×` 全景呼吸；
> 4. **全片 VisionOS 零复读增量水晶浮卡 + 1px 动态引线**：
>    - 全片任何段落（网页、软件、节点、对比讲解）需要补充说明时，同一时间屏幕最多只在焦点旁空白处浮出 **1 张** 高透毛玻璃水晶卡（`blur(22px) saturate(145%)` + 左上冰白高光折边 + 1px 发光引线与焦点白光锚点 + 入场斜向扫光），远离鱼眼暗角、绝不压画面文字、用完即散；
>    - **全片「绝不当复读机 + 零第三方 APP 名」铁律**：除核心向上爬升爆点（如 `45s` 满格强化）外，全片所有浮卡与文字标注**严禁抄写画面上已有的参数/按钮/菜单字当复读机**，只补画面没写的增量干货——**行业对比**（如 `单镜时长 ×4.5倍`）、**人话玩法**（如 `两张图自动补运镜`，副标严格 `<= 14` 字防单字折行）、**通用场景或省积分/避坑技巧**，且全片**严禁出现任何第三方 APP 名称**。
> **【v2.6 导演级核心铁律（同网页单画布原地真·一镜到底，严禁把同一网站拆成多块截图来回甩镜！）】**：
> - **跨网站才甩镜，同网站严禁拆板转场**：只有在**跳转不同网站/不同独立页面**（例如从 `comfyui99.com` 资源库 → 详情页 → 跳进 `happywan.cn`）时，才做空间 FPV 甩镜切换展板；**一旦进入同一个网站内部讲解多个按钮/下拉菜单/参数面板，整个网站只能挂载在唯一一块固定不动的 `WorldSiteBoard` 画布上！**
> - **同视口主动操作截全态 + 原地展开/收起菜单**：当用户提供了目标网站网址时，若用户零散截图尺寸比例不统一，AI 必须主动用内置浏览器在**完全相同的固定视口分辨率**（如 `1440×810` 或 `1280×720`）下亲自点击操作网站，连续采集「默认首页、点开模式下拉、点开模型下拉、点开 `@` 弹窗、点开参数面板」等**像素坐标 100% 重合的同视口状态图**（或从同视口用户截图中精准裁出局部弹窗图层），叠加在同一张网页底图上**原地丝滑展开与收起**；摄像机仅在这唯一一张网页画布上做连续平移（Pan）与推拉（Zoom），实现真正的“在一个网页里操作到底、零假转场”！
> **【v2.5 实战升级（源于 EP05 2分07秒 HappyWan 真·一镜到底成片）】**：
> - **插播样片 1.000× 原速铁律**：在 `WorldStation` 内插播外部演示 MP4 时，**严禁将动态 `rel` 帧号传给 `<OffthreadVideo startFrom={rel}>`**（会叠加成 2 倍速！）；一律用 `<Sequence from={startFrame} durationInFrames={safeDur} layout="none"><OffthreadVideo startFrom={0} muted /></Sequence>` + 底层首/末帧静图兜底，确保严格 1.000× 原速音画同步；
> - **口播配乐 × 样片纯原音分离铁律**：口播讲解段照常保留人声挖空 EQ 动感配乐与精致微音效；但**插播官方/实测样片段（如 45 秒原片）必须彻底淡出静音所有 BGM 与音效（`bgm_gain = 0`）**，100% 保持 1.000× 原速纯原音频，严禁在样片上叠加背景音乐；
> - **自家/官网入口必弹大号网址栏（直接整行显示 3 秒，禁打字动画）**：进入 `comfyui99.com` 等网站站板时，在功能区上方直接整行弹出大号网址胶囊（`https://comfyui99.com`），**禁止逐字打字机效果和闪烁光标，出现 3 秒（90 帧）后自动平滑收起**，同时将付费价格卡完整移出或净空遮蔽；
> - **真实官网拒干放静图（物理 3D 交互卡片标配）**：每张真实官网截屏必须配套动态交互卡片——如「同款互通双卡」「3 张缩略图卡扑克扇形弹出 + 二次贝塞尔抛物线飞入上传框」「3 联模式卡」「模型旗舰参数浮卡」「任务提交/送达资产通知卡」，并在预检中核查浮卡边距零裁切；
> - **二改分层复用提速**：微调 World 画面但未改时间轴/字幕/人像时，直接复用已生成的 ProRes 4444 HUD 透明层，重渲速度翻倍。  
> **【v2.4 实战定型底座（源于 EP04 4分56秒全片真·一镜到底成片）】**：
> 1. **真·一镜到底连续空间引擎（零硬切）**：新增 [`examples/OneShotEngine.tsx`](./examples/OneShotEngine.tsx)（`evalWorldCamera` + `WorldStation` + `WorldSiteBoard` + `sitePt` + `SpatialFlightTracks`），将全片所有展板与真实网页长廊统一排布在同一张无限暗黑画布上，由单台虚拟摄影机以 `0.38s–0.45s` 快甩、微倾 FPV 压弯（`±2.8°`）与纵向网页真滚动连续飞跃，全程零硬切；
> 2. **开场强冲击弹字 + 模态高反差交替**：新增 [`examples/VibeMotion.tsx`](./examples/VibeMotion.tsx)（`popSpring` / `slamScale` / `impactShake` / `ShockwaveRing` / `FlashBurst` / `LiveSpectrum`），纯白撞黑开场 → 3D 弹性弹跳标签 → 绯红变脸冲击波，且每 6–12 秒在全黑音频剧场、3D 斜切标签墙、霓虹推子、纯黑 SSML 波形撕裂与真实网页微距之间高反差交替，绝不死停惨白网页；
> 3. **14mm 强鱼眼 + 无畸变独立 HUD（含顶部账号标识）**：当用户启用 14mm 强鱼眼（`apply_fisheye_rig.ps1`，不传 `-LightFisheye`：`k1=+0.38, k2=+0.09, sharpRad=0.62`）时，World 走 `1350×1800`，HUD 走 `1080×1440` ProRes 4444 透明层挂载**顶部正中磨砂账号标识（熊猫头像 + `熊猫怪兽AI日记`）**、右上角 RVM 深灰棚拍圆窗（演示实测真声段自动隐去）与底部无畸变纠错单行字幕；
> 4. **单源零错位音频 + 禁 `aecho` 污染铁律**：Whisper、切气口、`pace_audio_gaps.py --auto-pace`、所有实测演示音频插入与 RVM 圆窗必须来自**单次同源脚本**，插入演示窗口强制逐样本校验 `presenter_rms < 0.005`（零抢嘴零重叠）；调用 `apply_fisheye_rig.ps1` 时**禁止传入 `-AudioWav`**（避免内置 `aecho` 污染真人声与 TTS 试听），改用独立 FFmpeg `-c:v copy -c:a aac -b:a 256k` 无损混流广电终混 WAV（`-15.2 LUFS / Peak <= -1.5 dBFS`，含人声挖空 EQ 动感配乐 + 60 处快甩微音效）；
> 5. **真实网站入口 1:1 实图铁律**：涉及真实网站入口（如 `熊猫怪兽AI日记 · ComfyUI 资源库 → AI应用 → SeedTTS 3`、官网登录与工作台、真实 AI 对话界面）一律挂载用户真实截图 1:1 像素 + RapidOCR 实测 `2.4×–3.08×` 鱼眼微距点击与动态打字/进度条覆层，严禁 AI 伪造假入口或死放静态 PPT 截图；
> 6. **三平台零第三方 App 名封面模板**：新增 [`examples/Ep04Covers.tsx`](./examples/Ep04Covers.tsx)（抖音 3:4 / 小红书 3:4 / B站 16:9），封面与对外文案**严禁出现“豆包”等明确第三方 App 名称**。

---

## 技能文件结构（v2.9 完整清单）

- **【v2.9 新增】EP11 9:16 纯净轻鱼眼单舞台全流程与逐帧修改手册（含 16:9 居中防坑复盘）**：[`references/ep11-pure-9x16-frame-playbook.md`](./references/ep11-pure-9x16-frame-playbook.md)
- **【v2.9 新增】EP11 9:16 标杆生产母版（呼吸单舞台 + 14 幕无缝动效 + OpenCV 划选跟踪 + 高亮提示条）**：[`examples/Ep11Pure9x16Master.tsx`](./examples/Ep11Pure9x16Master.tsx)
- **【v2.9 新增】纯净轻鱼眼零色偏 GPU 封装脚本（支持 9:16 / 16:9 / 480p 快速预览）**：[`scripts/pure_fisheye_mux.ps1`](./scripts/pure_fisheye_mux.ps1)
- **【v2.9 新增】四段式变化配乐 + 专业音效同源混音脚本**：[`scripts/build_varied_audio_ep11.py`](./scripts/build_varied_audio_ep11.py)
- **【v2.7 新增】CDP 无光标真实网页录屏 + 0.1px DOM 精确坐标导轨生成器**：[`scripts/record_web_oneshot.mjs`](./scripts/record_web_oneshot.mjs)（源工具：`tools/record_web_oneshot.mjs`）
- **【v2.7 新增】丝滑慢移物理假鼠标 + 平时稳拍/核心爬坡大招 + VisionOS 零复读水晶浮卡标杆组件**：[`examples/CdpWebDemo.tsx`](./examples/CdpWebDemo.tsx)
- **【v2.4 底座】真·一镜到底 3D 连续空间摄像机与真实网页展板引擎**：[`examples/OneShotEngine.tsx`](./examples/OneShotEngine.tsx)
- **【v2.4 新增】开场爆发弹字、冲击波、震屏与实景舞台动效原语**：[`examples/VibeMotion.tsx`](./examples/VibeMotion.tsx)
- **【v2.4 新增】三平台高清封面模板（抖音 3:4 / 小红书 3:4 / B站 16:9，零 App 名称）**：[`examples/Ep04Covers.tsx`](./examples/Ep04Covers.tsx)
- **【音频扩空接口】无损给口播切呼吸空隙 + 自动顺延字幕时间轴脚本**：[`scripts/pace_audio_gaps.py`](./scripts/pace_audio_gaps.py)
- **【光学后处理】14mm 强鱼眼 + 色散 + 径向柔化 + HUD 叠层合成脚本（混人声时务必不传 `-AudioWav`）**：[`scripts/apply_fisheye_rig.ps1`](./scripts/apply_fisheye_rig.ps1)
- **节奏手册（防抢嘴气口 & 卡片丢入/慢打字/点击三拍）**：[`references/audio-pacing-and-ui-beats.md`](./references/audio-pacing-and-ui-beats.md)
- **一镜到底摄像机坐标、OCR 2.5×–3.0× 放大与鱼眼参数手册**：[`references/oneshot-camera-and-fisheye-rig.md`](./references/oneshot-camera-and-fisheye-rig.md)
- **动效公式库（`V01–V16`）**：[`references/vibe-motion-patterns.md`](./references/vibe-motion-patterns.md)
- **深炭黑视觉系统、Rim Light 与双字体排版体系**：[`references/visual-system-and-typography.md`](./references/visual-system-and-typography.md)
- **历史示范组件库与归档**：[`examples/ObsidianVibeKit.tsx`](./examples/ObsidianVibeKit.tsx) · [`examples/SeedTtsOneShotFlat21s.tsx`](./examples/SeedTtsOneShotFlat21s.tsx) · [`examples/Style02OneShotFisheyeV2.tsx`](./examples/Style02OneShotFisheyeV2.tsx) · [`examples/SeedTtsOneShotPreview18s.tsx`](./examples/SeedTtsOneShotPreview18s.tsx) · [`examples/Style02Showcase15s.tsx`](./examples/Style02Showcase15s.tsx)

---

## 风格 02 v2.4 核心制作 12 大铁律

1. **【单源零错位 + 以画定气口门禁】**：口播降噪、Whisper 词级打轴、`pace_audio_gaps.py --auto-pace` 防抢嘴审计、演示真声插入、字幕 TS 与 RVM 真人圆窗必须出自**同一份单源时间轴映射（`timeline_map.json`）**；每个演示音频窗口强制断言 `presenter_rms < 0.005`（彻底杜绝末尾错位/撞声）。
2. **【真·一镜到底零假转场（跨站甩镜 × 同站原地单画布）】**：所有场景展板（`WorldStation`）与真实网站板（`WorldSiteBoard`）挂载于统一坐标空间。**跨网站/跨页面切换**时使用 `evalWorldCamera` 做连续快甩飞行；**同一个网站内部讲多个按钮、下拉菜单、参数面板时，严禁把多张截图拆成多块板来回甩飞转场！** 必须主动在固定视口下采集同像素对齐的多状态图（或裁出局部弹窗层），在同一张固定网页画布上**原地弹出/收起菜单**，摄像机只在这一张网页内丝滑平移推拉，做到真正的一镜到底操作感。
3. **【开场 3 秒强动感弹出冲击】**：严禁温吞淡入。开篇用纯白撞黑弹性对撞缩放（`slamScale` + `ShockwaveRing` + `impactShake`）→ 3D 弹跳关键词标签 → 关键转折瞬间触发全屏绯红闪爆与震屏，第一时间抓牢完播率。
4. **【高反差视觉模态交替】**：严禁连续超过 12 秒死停在同一张白底页面上。交替切换纯黑声波剧场、真实网站 `2.4×–3.08×` 鱼眼微距、暗黑对比分屏、3D 斜切标签墙、霓虹控制台推子与纯黑物理波形。
5. **【真实入口 1:1 实图 + 3 秒直显网址栏 + 物理 3D 交互卡片】**：凡用户提供真实网站/软件入口截图，严禁 AI 重画假界面，也严禁只画死框干放静图；一律按 1:1 原生像素挂载并经 `rapidocr-vision` 定位精准高光框，自家/官网入口直接整行弹出大号网址栏显示 3 秒后收起（禁打字动画与闪烁光标），并叠放 3D 悬浮交互卡。
6. **【插播视频 1.000× 原速 + 14mm 强鱼眼无 `aecho` 封装】**：
   - 插播任何样片 MP4 必须使用 `<Sequence from={f0} durationInFrames={safeDur} layout="none"><OffthreadVideo startFrom={0} muted /></Sequence>`，严禁动态 `startFrom` 导致 2 倍速；
   - 用户要 14mm 强鱼眼时：渲染 `1350×1800` World + `1080×1440` ProRes 4444 无畸变透明 HUD（二改仅动 World 时直接复用已有 HUD 提速 2×），调用 `apply_fisheye_rig.ps1`（不加 `-LightFisheye`、**不传 `-AudioWav`**），再用 FFmpeg `-c:v copy -c:a aac -b:a 256k` 混流音频；
   - 用户要纯平超清时：直接 `1080×1440` 原生渲染。
7. **【无畸变 HUD 标配三要素】**：① 顶部正中磨砂账号标识（真实熊猫头像 + `熊猫怪兽AI日记`）；② 右上角 `196×196` RVM 深灰棚拍圆窗（绝不露出真实卧室背景，播放演示音频段自动隐去）；③ 底部单行纠错高亮字幕（严禁出现“耳语”等敏感词）。
8. **【双段动感配乐 × 样片段彻底静音 BGM】**：口播段照常保留人声挖空 EQ（`-4.8dB @ 1.35kHz`）动感配乐（讲话期约 `-24 dBFS`，转场抬升至 `-18.5 dBFS`）与快甩/点击微音效；**凡插播演示样片段（如 45 秒原片），BGM 与 SFX 必须彻底压至 `0`（完全静音避让），100% 保留样片原速原音频**。终混锁定 `-15.2 LUFS` 且真峰值 `<= -1.5 dBFS`。
9. **【零流程图框线堆砌】**：软件实操教学禁止硬套 `NODE 01 — NODE 02` 流程图框与连线，空间轨道仅保留极淡暗黑微光导引线。
10. **【违规与隐私硬避坑】**：真实资源库页面放大聚焦功能区时，确保付费价格卡片完整移出画面边缘；聊天软件实图自动遮蔽左下角个人昵称；真实人像必须经 RVM 抠像换深灰棚拍背景。
11. **【先 8 帧强鱼眼预检再全片渲染】**：每次大版本全片渲染前，先抽 8 帧关键节点（含开场、中途甩镜、真实网站微距、AI 实图居中边界）合成强鱼眼 + HUD 预检网格肉眼确认零裁切、零错位后再启动全片双层渲染。
12. **【交付硬核验 + 零 App 名与逐字符标题红线】**：成片必过 `ffprobe` 音画流对齐（`<50ms`）、`ebur128` 响度验峰（`<= -1.0 dBFS`）与 20 帧全片终检网格；对外封面与三平台文案严禁出现“豆包”等明确第三方 App 名称，标题严格逐字符卡死平台上限（**小红书 ≤20 字符、抖音 ≤30 字符、B站 ≤80 字符**），交付回复开头必附可直接复制的 Windows 本地完整路径。

---

## 标准 4 阶段工业化执行步骤

1. **阶段 1｜单源音频、防抢嘴打轴与零漂移 RVM 圆窗**：降噪 → Whisper 词级打轴 → `pace_audio_gaps.py --auto-pace` → 插入演示原声并硬校验 `presenter_rms < 0.005` → 混制双段动感配乐与微音效 → 依据同一 `timeline_map.json` 重建 `384×384` RVM 棚拍圆窗。
2. **阶段 2｜真实截图汇总与 RapidOCR 逐行定位**：统一收集官网、资源库与实操界面原图，用 `rapidocr-vision` 提取全部点击与聚焦像素坐标并核查隐私/合规裁切边界。
3. **阶段 3｜搭建统一 3D 连续空间一镜到底工程 + 8 帧预检**：基于 [`examples/OneShotEngine.tsx`](./examples/OneShotEngine.tsx) 与 [`examples/VibeMotion.tsx`](./examples/VibeMotion.tsx) 排布空间站与连续镜头轨迹，先出 8 帧强鱼眼 + HUD 预检网格肉眼确认无瑕疵。
4. **阶段 4｜全片 GPU 加速双层渲染 + 无 `aecho` 鱼眼混流 + 20 帧终检交付**：Remotion 必传 `--gl=angle --hardware-acceleration=if-possible` 渲染 `1350×1800` World + `ProRes 4444` HUD（纯静态无 `<OffthreadVideo>` 合成可用 `--concurrency=6`，含 `<OffthreadVideo>` 用 `--concurrency=2`）→ `apply_fisheye_rig.ps1`（默认 `h264_nvenc` GPU 编码 + 静音输出）→ FFmpeg 无损视频流混流终混音轨（封装 `9:16` 同步走 `h264_nvenc`）→ 20 帧网格 + 响度终检 → 清理临时缓存并给出 Windows 完整路径。
