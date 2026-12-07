# 怎么写物理声景与音画同步音效（Soundscape & Audio Guide）

MiniMax H3 支持音画原生同步生成。写好 `overall_soundscape:` 和 `non_diegetic_music:` 能让 10 秒短片直接具备影院级 IMAX 听觉冲击力。

---

## 一、 声景写作 4 层结构（Layering Formula）

不要只写“loud explosion and fight sounds”，而是按以下 **4 层** 像电影混音师一样搭声音：

1. **底层环境铺底（Ambient Base）**：贯穿全片的气候与空间底噪
   - 例：`Howling storm wind, lashing rain, and crashing waves throughout.`
2. **主体材质与机械/生物细节（Foley & Texture）**：体现重量与真实质感
   - 金属/机甲：`servo whines`, `heavy hydraulic clanks`, `groaning metallic armor under immense pressure`, `rain ticking on the armor`, `rain vaporizing off white-hot molten metal`
   - 怪兽/生物：`ominous guttural roar`, `savage snarl`, `sub-bass bio-electric charging hum`, `massive water-ripping tail whip`
3. **毫秒级事件卡点（Timestamped Impact Sync）**：必须与 `detailed_description` 里的时间戳 **100% 对齐**
   - 例：`thunderous punch impact at 00:03.000`, `second heavy punch at 00:06.000`, `colliding dead-center at 00:03.000 with a cataclysmic sonic shockwave boom`
4. **镜头运动声学反馈（Camera-Relative Audio）**：声音随摄影机位置变化而远近起伏
   - 贴水飞掠：`Wind and spray pass close to the lens during the crossing`
   - 甩镜呼啸：`rapid wind-rush whooshes matching the fast camera sweeps` / `a sweeping wind-whippan transition across the storm`
   - 垂直升空：`Wind buffets louder during the vertical ascent while the roar and surf recede below`

---

## 二、 电影级变速升格（Speed-Ramp）的专属声音设计

当画面使用“慢动作 → 骤然极速 → 白光吞屏”时，声音必须同步做**降调闷响 → 清脆音爆 → 耳鸣渐隐**的三段跳变，爽感直接翻倍（见第 15 段）：

1. **慢动作阶段（`00:00.000–00:02.200`）— 降调低频闷响**：
   `From 00:00.000 to 00:02.200, all audio drops into a deep, muffled, pitch-shifted slow-motion bass rumble—slow roaring fire, stretched metallic groans, heavy slow-motion water splashes`
2. **极速回弹瞬间（`At 00:02.200`）— 撕裂空气音爆**：
   `snapping sharply into full-speed velocity at 00:02.200 with an explosive air-tearing sword whip and twin roaring energy beams`
3. **核爆白光吞屏（`00:07.500–00:10.000`）— 纯白寂静 + 轻微耳鸣渐隐**：
   `washes over the camera into pure whiteout silence and a soft ringing fade from 00:07.500 through 00:10.000.`

---

## 三、 超高速隐身空战与巨物压迫感的特色声景

- **七龙珠式超高速隐身战（第 12 段）**：
  - 瞬间消失：`sharp twin vacuum-pop vanish snap`（真空爆鸣）
  - 四面八方随机爆破：`an irregular, staccato barrage of sharp supersonic impact booms, high-voltage electrical cracks, metallic clash reverberations popping unpredictably from left, right, high, and low`
- **巨物恐惧症仰拍（第 13 段）**：
  - 强调板块级次声波与百万吨海水倾泻：`Deafening, sub-bass tectonic ocean rumbles... the slow, colossal roar of millions of tons of cascading seawater, deep metallic-and-fire groans echoing like shifting continents`

---

## 四、 两条必须锁死的收尾红线

1. **禁对白与字幕**：只要不是剧情对话镜头，在 `overall_soundscape:` 末尾一律加上：
   `No dialogue or subtitles.`（中文版：`无对白，无字幕。`）
   ——防止 H3 莫名其妙生成胡言乱语的配音或乱码字幕。
2. **禁背景配乐**：在 `non_diegetic_music:` 栏固定写：
   `N/A`（或 `No music.` / `无配乐。`）
   ——让模型把音频带宽全部用于风声、雨声、金属摩擦与次声波爆炸；后期剪辑时再统一配高燃 BGM，避免每 10 秒音乐风格乱跳接不上。
