# 怎么卡 10 秒时间轴、防跳帧与电影级变速升格（Pacing & Speed-Ramp Guide）

H3 的单段时长是黄金 **10 秒（`00:00.000–00:10.000`）**。时间轴怎么分配，直接决定成片是“电影级大片”还是“开头瞬移跳帧的PPT”。

---

## 一、 10 秒一镜到底的 4 种经典节奏模型

### 模型 A：标准三幕递进（3s + 3s + 4s，见第 2–3 段）
适合近身连击、攻防转换：
- `00:00.000–00:03.000`：起手冲刺 / 蓄力 → 第 1 次重击命中（`At 00:03.000`）。
- `00:03.000–00:06.000`：无缝衔接第 2 次追击或防反（`At 00:06.000`）。
- `00:06.000–00:10.000`：对手硬吃不倒反击 / 爆发重击，留出清晰双人尾帧。

### 模型 B：纯蓄力零开火（4.2s + 3.6s + 2.2s，见第 14 段）
适合大决战前夕，用整整 10 秒把情绪拉到爆表，**绝对不要让 AI 提前开炮泄气**：
- 必须在 `detailed_description` 开头用明确禁令锁死：`with strictly zero sword swings and zero energy beams fired during the entire ten seconds.`
- `00:00.000–00:04.200`：主角 A 武器→面部慢推蓄力特写。
- `00:04.200–00:07.800`：甩镜切至主角 B 蓄力特写（同样注明 `keeping its mouth stretched wide without firing`）。
- `00:07.800–00:10.000`：极速后拉至低角超广角双人定格，动作拉满蓄势待发（`drawn heavily back toward the far left, poised to swing left-to-right`），为下一段留出绝佳首帧。

### 模型 C：电影级变速升格 Speed-Ramp + 终极白光收官（2.2s + 0.8s + 2.8s + 4.2s，见第 15 段）
这是最容易出史诗爽感、也最容易翻车的节奏，**精准卡点法则如下**：
- **`00:00.000–00:02.200`（极致慢动作前摇，严禁撞击）**：
  - 写法：`dropping into heavy cinematic slow-motion with raindrops suspended in mid-air`
  - **为什么必须给足 2.2–2.6 秒慢动作？** 如果写 `At 00:02.000` 就撞击，H3 为了赶时间会直接把 0–1 秒的挥剑/发射前摇吞掉，导致开头 0.5 秒直接瞬移成对波！
  - 必须显式注明 `strictly no beam collision occurs during the first 2.2 seconds`（或 `first three seconds`）。
- **`00:02.200–00:03.000`（骤然弹回极速 → 正中硬撞）**：
  - 写法：`At 00:02.200, the speed-ramp snaps violently into blistering hyper-speed... At 00:03.000, the two distinct, long-range energy beams slam head-on dead-center over the open ocean`
- **`00:03.000–00:05.800`（动态拉锯推锯，拒绝静止贴图）**：
  - 对波最怕画面卡死不动！必须写明**镜头持续后拉 + 双方受力后滑 + 中心能量球来回推锯**：
    `in relentless full-speed motion with zero freezing, the camera pulls rapidly backward as both giants visibly skid and brace hard against the violent recoil... while the blazing central collision sphere surges fiercely back and forth between the two opposing beams.`
- **`00:05.800–00:10.000`（提前过载引爆 → 100% 纯白吞屏收尾）**：
  - **实战大坑**：如果把引爆时间写到 `00:08.500`，白光还没铺满全屏 10 秒就结束了！
  - **正确卡点**：`00:05.800` 过载、`00:06.200` 引爆半球形冲击波直扑镜头，**`00:07.500–00:10.000` 留足整整 2.5 秒让 100% 屏幕彻底沉浸在纯白强光与耳鸣渐隐中**。

### 模型 D：超高速流光 → 七龙珠式“隐身空战”（见第 10–12 段）
想拍超越肉眼极限的高速战斗，分两级写法：
1. **流光对撞级（第 10–11 段）**：实体先加速模糊，再化作双色流光沿不同轨迹（贴浪斜切、高空垂直、弧线交汇）折线连撞 4 次，最后定格在正中死锁：
   `until their physical silhouettes blur and completely transform into two blinding, razor-sharp streaks of lightning: a searing molten-orange bolt for <Subject 1> and a jagged electric-blue bolt for <Subject 2>`
2. **完全隐身级（第 12 段）**：开场 0.3 秒真空啪声原地消失，镜头急拉大广角空海空天，**明确禁止出现主体轮廓**（`Neither <Subject 1> nor <Subject 2> is visible anywhere in the frame—no armor, no creature silhouettes, no limbs, and no slow motion trails`），全靠半空云层穿孔气环、海面随机炸开的巨型水坑和 7 次无规律位置爆破来表现超高速对决！

---

## 二、 常见节奏翻车诊断速查表

| 翻车现象 | 根本原因 | 提示词修改解法 |
| --- | --- | --- |
| **开头 0.5 秒直接瞬移跳过出招过程** | 撞击时间戳写得太早（如 1.5–2.0s），模型直接压缩前摇 | 把撞击推迟到 `00:03.000–00:03.200`，加死规矩 `strictly no collision during the first 2.5 seconds` 并细写前摇动作 |
| **其中一方“站桩等挨打”** | 前 3 秒只写了主角 A 抡剑，忘了写主角 B 同一秒在干嘛 | 用 `simultaneously on the right` 双线并行写清双方状态（要么同步狂暴动作拍浪前扑，要么明确写稳扎海面+能量球狂涨吸收落雷） |
| **对波僵持阶段画面像静态贴图** | 只写了 "clashing beams"，没写动态物理反馈 | 强制加上 `never freezing static` + 双方脚下后滑水花 + 中心碰撞球体左右来回推锯 + 镜头持续后拉 |
| **结尾白光/转场没演完就戛然而止** | 终极爆发时间戳太晚（如 00:08.500） | 提前至 `00:05.800–00:06.200` 引爆，确保 `00:07.500–00:10.000` 完成 100% 吞屏 |
| **人物从首帧姿势突然重置再发力** | 没写承接首帧已有蓄力姿态 | 明确写 `flows directly from its coiled stance without resetting` |
