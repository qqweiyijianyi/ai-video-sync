# 怎么写主体锚点、状态延续与防属性串味（Subject & Anti-Bleed Guide）

在双主体参考图生成（Ref2VA）和长达十几段的首尾帧接力中，H3 最容易出现三类一致性问题：**属性串味（A 长出了 B 的特征）**、**战损/武器断档**、以及**体型巨变时死磕原图导致变形**。

---

## 一、 防属性串味（Anti-Bleed）的“负向锚点”写法

当画面左右对称放置两个高对比主体时（例如左侧机甲 vs 右侧带长尾海兽），模型极容易把右侧的特征“传染”给左侧（比如机甲突然长出尾巴、或者本该熄灭的铁拳莫名其妙继续冒火、或者大剑莫名拉长成 3 倍）。

**核心解法：在 `subject_definitions` 和 `retention_analysis` 两处同时写入负向视觉锚点（Negative Anchors）**，不要只写“它有什么”，更要写死“它绝对没有什么”：

| 常见串味/漂移问题 | 错误写法（太笼统） | 正确实战写法（直接复制套用） |
| --- | --- | --- |
| **对称构图导致人形机甲长出尾巴** | `heavy mech from <Picture 1>` | `colossal, strictly humanoid, bipedal, tailless heavy mech from <Picture 1>, ... and NO tail.` |
| **上一场发光的拳头，下一场想熄灭却一直亮着** | `dark metallic fists` | `dark metallic gauntlets and fists (no glowing fists)` / `unlit dark metallic hands/fists (unlit, no fiery glow)` |
| **挥剑时大剑无限伸长变光鞭** | `giant blazing greatsword` | `fixed-length blazing greatsword` |
| **单手武器变成双手都拿武器** | `mech with a thermal blade` | `an unlit dark metallic left fist, ... and a massive glowing molten orange-red thermal blade gripped in its right hand` |

**跨题材泛化用法**：
- 写双人武侠/写实片（如“黑衣男持刀 vs 白衣女持伞”）：同样需要给双方锁死性别/发色/武器归属与负向约束，防止黑衣人突然撑伞或换错武器。

---

## 二、 跨段“战损与装备”动态连续性管理

多段接力长片最有电影感的地方，是**上一场留下的伤痕和掏出的武器，下一场依然还在**。每写新一段前，必须更新 `subject_definitions` 里的状态标签：

- **第 2–3 段**：常规完整装甲 + 普通铁拳。
- **第 4 段**：双拳点燃熔岩火 → 主体定义加入 `and both fists blazing with intense molten-orange fire`。
- **第 5 段**：火拳熄灭回归暗色金属 → 立即显式改为 `dark metallic gauntlets and fists (no glowing fists)`。
- **第 6 段**：怪兽咬烂机甲肩甲 → 剧情发生战损。
- **第 7–8 段**：立刻在主体定义和保留分析中继承战损 → `glowing sparks flickering from its battle-damaged left shoulder`。
- **第 8–12 段**：第 8 段拔出右手高频热能刀 → 第 9–12 段全程在主体定义中写死右手热能刀 + 左手未发光暗色铁拳。
- **第 13–15 段**：进入超巨型“法相天地”形态 → 主体定义升级为带熔岩裂纹的装甲 + 多喷口过载推进器 + 巨型熔岩大剑。

---

## 三、 `fully_preserved` vs `partially_preserved` 怎么选？

在 `retention_analysis:` 段落中，必须根据本段主体外观的变化幅度准确二选一：

1. **`fully_preserved`（完全保留）**
   - **适用场景**：第 2–12 段这类常规实拍接力，角色比例、材质、服装/装甲与 `<Picture 1>` / `<Picture 2>` 保持 1:1 一致。
   - **写法**：`<Subject 1> (appears in [Shot 1]): fully_preserved - retain the matte dark weathered gunmetal armor, battle-damaged sparking left shoulder, four warm-white headlamps... from <Picture 1> and the opening frame.`

2. **`partially_preserved`（部分保留）**
   - **适用场景**：角色体型大幅膨胀（如第 13–15 段公里级“法相天地”元素化身）、全身覆盖重度特效/烟雾、或局部能量化形态剧变。
   - **为什么不能全写 `fully_preserved`？** 如果明明要拍云层里的公里级火焰巨人，却硬锁 `fully_preserved`，模型会在“完全照抄原图比例”和“放大百倍覆盖特效”之间打架，导致比例崩坏或特效发虚。
   - **写法**：`<Subject 1> (appears in [Shot 1]): partially_preserved - towering, strictly humanoid, bipedal, tailless molten-orange armored mech avatar retaining the silhouette, glowing headlamp, twin back thrusters, and fixed-length blazing greatsword of <Picture 1>.`

---

## 四、 首帧接力（Last-Frame Extract）的准确锚定句式

用上一段抽取的尾帧做本段首帧时，在 `retention_analysis` 末尾或 `[Shot 1]` 开头用 1 句话精准描述首帧此刻的**静态构图与关键视觉元素**，让模型知道“第 0 毫秒长什么样，不要瞎改”：
- 例（第 3 段承接水墙）：`Begin from the given last-frame extract with <Subject 1> on the left behind a massive diagonal wall of white ocean spray and <Subject 2> on the right in the stormy dark sea.`
- 例（第 15 段承接蓄力）：`Starting seamlessly in-motion from the exact low-angle wide opening frame—<Subject 1> on the left already coiled with its blazing molten greatsword drawn back to the far left, and <Subject 2> on the right with a glowing blue plasma sphere inside its wide-open jaws—`

---

## 五、 实测经验：纯底模 vs 战斗 LoRA

在 195 轮长片实测中发现：
- 叠加第三方战斗 LoRA（如 `Combat-Base` / `Kinetix`）有时会破坏原本写实的 IMAX 质感或干扰首尾帧角色一致性。
- **优先用纯底模 + 高精度物理动作描述 + 明确时间轴卡点**，画面质感、物理重量感和角色保真度往往比硬挂 LoRA 更稳、更可控。
