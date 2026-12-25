# 命令库、质检闭环与实战避坑指南

本文件沉淀了制作与迭代过程中实际执行过的全部 FFmpeg、RapidOCR、Remotion 命令，以及亲身踩过的 19 个坑和代码级根治方案。

---

## 一、实战命令速查（Windows PowerShell 5.1）

### 1. 原始录屏每 5 秒抽帧拼 4×4 联系表（先看再剪）
```powershell
$src = "D:\下载\库存\...\视频.mp4"
$dir = "D:\AI_Video_Studio\tmp\ep_scan"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$i = 0
for ($t = 1; $t -lt 140; $t += 5) {
  ffmpeg -v error -y -ss $t -i $src -frames:v 1 -vf "scale=640:360" -q:v 3 ("$dir\v_{0:D2}.jpg" -f $i)
  $i++
}
# 16 张 640x360 用 xstack 拼成单张联系表（兼容 FFmpeg 8.x，不用已废弃的 -vsync 0）
```

### 2. 批量抽取视频末帧静图（配合 `<Clip>` 根治 `delayRender` 超时）
```powershell
$pub = "D:\AI_Video_Studio\remotion-app\public\ep03_full"
New-Item -ItemType Directory -Force -Path "$pub\last" | Out-Null
foreach ($n in @("hook_open_wipe","comp_wide","comp_web","comp_blur","comp_eye_full","pres_fs_15_27","slider_full_15s","wf_nodes_lora","wf_upload","cloud_real_27s")) {
  ffmpeg -v error -y -sseof -0.08 -i "$pub\$n.mp4" -frames:v 1 -q:v 2 "$pub\last\$n.jpg"
}
```

### 3. RapidOCR 精确测绘视频/静图 UI 坐标
CLI 单帧测绘（无需重启会话即可在终端调用）：
```powershell
$py = "D:\AI_Video_Studio\.venv\Scripts\python.exe"
$tool = "D:\AI_Video_Studio\tools\rapidocr_mcp_server.py"
& $py $tool --cli-video "$pub\wf_upload.mp4" 3.5 "运行"
# 自动核验拟定标注框是否真包住了目标文字：
& $py $tool --cli-verify "$pub\wf_nodes_lora.mp4" 8.0 15.9 77.6 62.6 5.4 "照片修复"
```

### 4. 类型检查 → 预览版 50 帧巡检
```powershell
Set-Location "D:\AI_Video_Studio\remotion-app"
npx.cmd tsc --noEmit -p .
if ($LASTEXITCODE -ne 0) { exit 1 }

# 先出 CRF 18 预览版，再按 50 个覆盖所有切点/标注/字幕的秒数抽 960x540 图拼 3x3 联系表逐张肉眼检查
npx.cmd remotion render src/index.ts Ep03-Remake-140s "$dir\preview_full.mp4" --codec=h264 --crf=18 --pixel-format=yuv420p
```

### 5. 高质量母版渲染 + 广电 BT.709 成品转码
```powershell
$env:TMP = "D:\AI_Video_Studio\tmp"; $env:TEMP = "D:\AI_Video_Studio\tmp"
npx.cmd remotion render src/index.ts Ep03-Remake-140s "$dir\raw.mp4" --codec=h264 --crf=15 --pixel-format=yuv420p
if ($LASTEXITCODE -ne 0) { exit 1 }

ffmpeg -v error -y -i "$dir\raw.mp4" `
  -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p `
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -profile:v high -level:v 4.1 -maxrate 12M -bufsize 24M `
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$out"
```

### 6. 局部高清放大验图（专门检查小字标注对齐精度）
```powershell
# 例：裁切右上角节点卡 680x560 放大核验荧光扫光是否压到相邻行
ffmpeg -v error -y -ss 22.0 -i "$out" -frames:v 1 -vf "crop=680:560:1220:90" -q:v 2 "$qc\node_crop.jpg"
```

### 7. 全切片首尾帧 `[FIRST]+[LAST]` 边界防串帧巡检（切完必做）
```powershell
# 对 public/<ep> 下每个切片提取首帧（+0.05s）并与 last/<name>.jpg 左右拼接，再用视觉工具逐行确认零串帧
$pub = "D:\AI_Video_Studio\remotion-app\public\ep03_fresh_v3"
$audit = "D:\AI_Video_Studio\tmp\clip_boundary_audit"
New-Item -ItemType Directory -Force -Path $audit | Out-Null
foreach ($f in Get-ChildItem "$pub\*.mp4") {
  $n = $f.BaseName
  ffmpeg -v error -y -ss 0.05 -i $f.FullName -frames:v 1 -vf "scale=640:360" -q:v 2 "$audit\${n}_first.jpg"
  ffmpeg -v error -y -i "$audit\${n}_first.jpg" -i "$pub\last\$n.jpg" `
    -filter_complex "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[a][b]hstack" -frames:v 1 -q:v 2 "$audit\${n}_pair.jpg"
}
```

### 8. 手机竖屏 `390px` 缩略可读性模拟自检（终检必跑）
```powershell
# 把关键成片帧缩到 390px 宽模拟手机竖屏信息流观看，肉眼检查浮标/主字幕/卡片字号是否一秒看清
ffmpeg -v error -y -ss 12.0 -i "$out" -frames:v 1 -vf "scale=390:-1" -q:v 2 "$qc\mobile_sim_12s.jpg"
```

---

## 二、19 大实战踩坑与根治方案

| # | 踩坑现象 | 根因 | 根治方案 |
| :-: | :--- | :--- | :--- |
| 1 | Remotion 渲染报 `delayRender() timeout` 卡死 | 转场 `tail` 使 `<Video>` 请求了超出源视频总时长的帧 | 预处理 `ffmpeg -sseof -0.08` 抽末帧静图垫底，`<Clip>` 把 `<Video>` 截断在 `floor(dur*30) - 2` 帧 |
| 2 | 工作流 `LoRA` 行与顶栏 `运行` 按钮标注偏移甚至按钮消失 | 旧窗框宽高比非 16:9 却用 `objectFit: cover`，把 16:9 录屏上下裁掉了 5.1% | 彻底去掉假顶栏，所有录屏视口强制 **16:9**（`1472×828`），叠加 RapidOCR 实测百分比坐标 |
| 3 | 白底网页聚光灯压暗后发灰发脏 | 暗色界面用的 `0.34` 压暗系数直接套到了白底网页上 | 区分明暗界面：暗底应用 `dim={0.34}`，白底网页 `dim={0.14}` |
| 4 | 相邻白底分镜切页时两页文字短暂叠影 | `StageShot` 尾帧过长（14 帧）且新镜头第 0 帧即刻渐显 | 尾帧收短至 `tail = 10`，新镜头入场延后到第 5 帧起步（`ramp(frame, 5, 22)`） |
| 5 | 左下角人物圆框出现闭嘴无口型画面 | 把无口型时间段的人物切片错位挪用到了其他秒数 | 人物原片与音频共用原时间线，圆框整段直挂 1:1 对齐，绝不跨段拼凑 |
| 6 | FFmpeg 8.x 报 `Unrecognized option 'vsync'` 或 `Fontconfig error` | 新版 FFmpeg 移除 `-vsync 0`；Windows 无默认 Fontconfig 导致 `drawtext` 失败 | 拼联系表一律改用 `xstack` 或 `hstack/vstack` 滤镜，不用 `-vsync 0` 和 `drawtext` |
| 7 | 切片尾帧或片头闪现 0.3 秒下一网页/白屏（如 0:12 眼部对比闪入白色网页） | 仅凭 5 秒粗扫描估算切片边界，未实测原片 0.25s 精确硬切点，且未肉眼审看全切片首尾帧 | 遇硬切点先用 `0.25s` 步长定位精确切帧秒数并留 `≥0.25s` 安全缓冲；切完后强制拼接全切片 `[FIRST]+[LAST]` 联系表逐行审看 |
| 8 | 迭代版本画面不够饱满，或在原素材上硬打补丁导致旧版被误污染 | 在旧静态卡片上叠小印章应付了事，且复用旧素材目录与输出路径 | 大改版一律新建隔离目录 `public/<ep_new>/` 与全新独立组件（见 `examples/Ep03FreshV3_140s.tsx`），输出全新不覆盖的 MP4；口播讲到哪个功能就用组件实时演绎该功能 |
| 9 | 全屏实拍角落浮标在手机上根本看不见，且撞播放器进度条 | `Chip` 仅 `18–20px`（手机竖屏缩 5 倍剩 4px），且分散扔在右上和底部 `bottom: 112` 紧贴进度条 | 全局强制执行 `MOBILE_TYPE`：淘汰 `<30px` 小胶囊；全屏改用上半安全区单处 `MobileAnchorCard`（`38px` 主标 + `32px` 短亮点），底部 `160px` 禁放角标，主字幕统一 `44px / bottom: 48` |
| 10 | 录屏讲解多条要点时，深色说明卡盖在画面正中挡住软件且字小难读 | 把多条解释卡直接绝对定位在录屏中间（深底叠深卡、遮挡原界面） | 统一使用 `KineticKit.tsx` 的 `SplitStageZoomAside`（`K21`）：先大屏框选 → 录屏带高亮丝滑缩至 `58%` 靠左 → 右侧冰白区弹出 `34–38px` 大字说明卡 → 讲完丝滑回弹全幅 |
| 11 | 真人讲解页左右两块连电脑都看不清（左堆 8 行小字，右塞模糊小截图） | 左侧不退场硬堆 8 行混进 `16px` 胶囊；右侧把 1920 宽软件整屏硬缩成 `492px` 小图（里面文字剩 5px）配 `15.5px` 文件名 | 真人出镜页严格执行「分拍换屏不堆砌」（每侧同屏 ≤2–3 个 `36–88px` 大视觉块）+ **严禁把带细小文字的整屏软件缩成 `<600px` 小图**，只放纯图形大字亮点卡或留到后续大屏工作流再演 |
| 12 | 同屏左右两侧文字复读（如左滑块写 `文生图 ⇄ 改图修复`，右卡又写 `01 文生图 / 02 改图修复`） | 为了追求画面左右对称，把同一组口播关键词换壳在另一侧又摆了一遍，造成视觉冗余 | 严格执行**同屏零复读铁律**：双栏必须内容互补（**左开关/结论 + 右纯实图成果或不同维度数据**）；口播信息量少时直接**单侧留白**聚焦真人，绝不为对称硬凑重复文字卡 |
| 13 | 前后对比滑块播放时一顿一顿不流畅，且角落带软件缩放黑条（`239%/751%`） | 直接从录屏中截取手拖鼠标滑块片段（鼠标移动不均 + 60→30fps 抽帧/慢放掉帧 + 录屏界面残留缩放控件） | **对比镜头优先直接索取两张无损原图（`before.png` + `after.png`）**，用 `KineticKit.tsx` 的 `ImageCompareSlider`（`K22`）代码驱动数学缓动滑线与无级放大推镜，零卡顿零水印且精准卡口播 |
| 14 | 全片卡片敷衍像静态 PPT（开篇套死板大白框，主体连着 9 次套同一套 `01/02/03` 纯字白块） | 图快机械复用 `SplitStageZoomAside` 纯文本列表，未按 `K01–K20` 为每个功能点定制物理交互小剧场 | **严禁全片套纯字模板！** 开篇去掉死板大白框，让独立立体卡片直接悬浮冰白点阵上（`K07` 液面灌蓝 + `K01` 砸章微震 + `K05` `-3°/0°/+3°` 甩牌带图标绿勾红叉 + `K02` 景深虚化砸白卡 + `K09` 动态改版红叉）；主体段右侧分屏改用**定制交互小剧场组件**（物理双档开关、08:00 闹钟触发、软件接入+技能打包、实时声波转打字、图文展开扇形 PPT 等），说到什么功能就演什么效果 |
| 15 | 卡片切换瞬间并排挤扁跳动（7–8s / 29–30s），且左右双卡出现长达 10 秒的半屏大空白 | 同一 `display: flex` 容器中前后两屏写了 `0.3s` 重叠渲染导致两卡互挤；左右对比卡让右卡延迟 10 秒才出现 | 多拍场景切换**必须严格互斥渲染（`if/else` 或独立 `position: absolute`，前拍先淡出干净再进下拍，严禁 Flex 同行重叠）**；左右对比双卡**必须从第 1 帧就对称在位**，未讲到一侧柔化待命、讲到时高亮放大接棒，绝不留半屏空洞 |
| 16 | 讲到未登录权益页、扫码登录、电脑版专属按钮时画面对不上，拿假黑条凑数 | 过度死板理解“不用杂乱原录屏”，忽略了用户发过的干净截图，也未补采未登录与弹窗状态 | **口播讲到什么状态就必须配什么真实界面！** 先完整盘点用户发过的所有干净截图，再补齐未登录页/权益弹窗/登录弹窗/双端界面；尺寸非 16:9 时在纯色空白区无损扩展至严格 `16:9`，绝不拉伸、绝不用假提示条硬凑 |
| 17 | 顶栏/角落小图标缩成蚂蚁看不清，或局部放大推镜把最右按钮裁掉一半 | 全屏缩成 58% 时 `12px` 小图标彻底不可读；局部推镜 `transformOrigin` 设在 `92% 6%` 导致贴边按钮被顶出画框 | 讲顶栏/边角小按钮必须做 **`1.55×–1.85×` 局部无级推镜特写** + 对角干净留白区挂实体互动浮卡；贴边推镜 `transformOrigin` 必须紧锁边角（右上角用 **`99% 3%` / `99.5% 2%`**），且必抽全分辨率单帧核验零裁切 |
| 18 | 首页左下角遮住了昵称，但点开设置弹窗又露出昵称/账号 ID，或列表露出他人姓名 | 只做了固定首页位置遮挡，未对补采弹窗与列表截图做全图隐私扫描 | 所有真实截图入库前必跑 `rapidocr-vision` 全图扫描：首页左下角用同色融合遮挡，弹窗内昵称/ID 用极简骨架条无痕替换，列表他人姓名列用高斯模糊脱敏 |
| 19 | 反复重渲浪费用户算力 | 发现体验/方向问题后未先停任务对齐全片方案就盲目重渲，或用户明确要全片时擅自先渲短样片 | 发现画面/卡片方向不符时**立刻取消在跑渲染**，先向用户摊清根因与完整方案；用户确认方案并明确要全片时一步到位做齐只渲一次，绝不反复盲渲消耗算力 |
