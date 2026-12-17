# 赵云 · 美术资源需求 v1

**项目：**《烈火三国》— 汉末三国 × 水墨设色 × GBA 像素风 2D 方格战棋 SRPG  
**角色：** 赵云（常胜将军）— 骑兵 / 长枪 / 第 2 章「虎牢关」解锁 / 初始 Lv5  
**角色定位：** 银枪白马、蓝袍银甲的青年常胜将军；冷静、忠勇、锋利，不傲慢。  
**制作模型：** Nano Banana 3（Studio 账号当前 `nano-banana-3-lite` 为 1K、最多 5 张参考图；更高版本可放宽到 2K/4K，仍建议先 1K 定稿）。  
**总原则：** 游戏内**系统层美术继续程序化**；AI 生成主要用于**角色表现层**——头像、立绘、章节插画、单挑 Cut-in、宣传图。战场 40px 小人若使用 AI 草稿，必须经过像素重绘/动作帧清理后才能入游戏。

---

## 1. Canon：不可变的角色设计

| 项目 | 要求 |
|---|---|
| 年龄与气质 | 20 岁出头的青年将军；冷静、克制、英气内敛；目光坚定，不冷笑、不痞气 |
| 脸与须发 | **无胡须 / clean-shaven**；剑眉、清朗面部；黑色短发压在头盔下；不要络腮胡或长须 |
| 头盔 | 银色兜鍪/札甲头盔，**白色羽饰或白缨**；银色护颊；不要日式兜、不要西式骑士全罩盔 |
| 铠甲 | **银白色札甲/鱼鳞甲**，冷灰金属阴影；胸甲与肩甲层次清楚；金饰只做小面积边线或甲扣 |
| 披风与内衬 | **深蓝披风/围巾**，浅灰白内衬；披风要形成可读的长条剪影；大面积为银白+蓝 |
| 武器 | **长银枪**（枪头细长、银色刃、蓝色枪斿/蓝旒旗）；**不要**剑、弓、戟、盾；不要把枪画成斧或刀 |
| 坐骑 | **白马**，银灰马具，深蓝鞍布；长白鬃、白尾；马身结实、四蹄结构合理 |
| 轮廓 | 远处只看剪影也要认出：白羽盔顶 + 长银枪/蓝旗 + 白马 + 蓝披风 |
| 时代 | 东汉末年；札甲、束腰、布披风；避免明清官服、日式大袖、欧式板甲 |
| 表情 | 平静而坚定；单挑/冲锋时可张口怒喝，但不要夸张颜艺 |
| 原创性 | 原创三国武将设计；不得照搬任何既有游戏、动画、影视或同人角色的脸、服饰与武器造型 |

**色板（以现有游戏素材为准）：**

| 用途 | Hex | 用法 |
|---|---|---|
| 主甲银 | `#B8C4CF` | 胸甲、肩甲、头盔主体 |
| 亮银高光 | `#EEF4F8` | 刃口、肩甲顶面、羽饰 |
| 暗银/金属阴影 | `#6E7B88` | 甲片暗部、护颊 |
| 披风深蓝 | `#2C5F98` | 披风、围巾、枪旗、鞍布 |
| 金饰 | `#E0B75E` | 甲扣、枪缨根、盔沿，小面积 |
| 皮肤 | `#E7BF98` | 面部、手部 |
| 墨线与头发 | `#1B1611` | 轮廓线、眉毛、头发、瞳孔 |
| 内衬白布 | `#D9D5C8` | 内衬、绑带 |
| 冷蓝雾光 | `#9CB8D1` | 背景雾、边缘冷光 |
| 朱砂 | `#B8342A` | 仅作极小面积印章/火星点，不可成为主色 |

配色比例建议：银白 55% / 蓝 20% / 墨黑与暗银 15% / 肤与暖色 5% / 金红点缀 5%。  
**禁止：** 红色、绿色或紫色成为主体甲色（红属刘备、绿属关羽、紫属吕布）。

---

## 2. 交付资源清单

| ID | 资源 | 优先级 | 画幅/尺寸 | 背景 | 用途与接入方式 |
|---|---|---|---|---|---|
| ZY-01 | **角色半身头像** | P0（先做） | 1:1，2048×2048（最低 1024） | 深墨圆月/冷蓝墨雾，无外框 | **直接用于游戏**右侧武将面板、武将卡、头像位；裁成 1:1 后使用 |
| ZY-02 | **骑兵战斗设定参考** | P0 | 16:9，2048×1152 | 纯色抠图底（建议 `#00FF00`）或纯白 | **仅作为参考**：画师/程序按此重绘成 40px 战棋单位与动作帧；不直接入游戏 |
| ZY-03 | **章节主视觉/宣传图** | P1 | 16:9，2048×1152 | 完整水墨场景 | 第 2 章章节图、载入画面或宣传图；左上留暗部给章节标题 |
| ZY-04 | **单挑 Cut-in** | P1 | 16:9，2048×1152（或 4:3） | 暗墨背景、无 UI | 未来单挑演出/对话插入；不要画 HP 条与按钮 |
| ZY-05 | **表情差分** | P2 | 3× 1:1，1024×1024 | 与 ZY-01 同背景 | 「平静 / 呐喊 / 负伤」三种；同一取景，只改表情与少量姿态 |
| ZY-06 | **兵种/角色徽章** | P2 | 1:1，512×512 | 透明或纯色 | 白马侧面 + 银枪 + 蓝旗的简化徽记；用于武将列表或兵种图标 |

**本轮最低交付：** ZY-01 + ZY-02。  
**本轮推荐交付：** ZY-01 + ZY-02 + ZY-03。  
**注意：** 当前其余 6 名武将仍是程序化半身像/单位。如果只把赵云换成 AI 成品，会造成面板风格不一致；建议先作为「赵云专属宣传/参考」或后续**七将整批统一重做**，不要单人换皮。

---

## 3. 分项规格

### ZY-01 半身头像（P0，可直接进游戏）

- 取景：胸口以上，肩甲完整；头稍侧转 3/4，看向观者；画面重心略偏右上，给左侧名字留位置。
- 表情：平静、坚定、值得信赖；嘴角自然收拢。
- 背景：深墨色、带冷蓝雾气的**圆形水墨底**（与游戏现有头像一致）；不要外框、不要文字、不要 UI。
- 武器：银枪斜背在画外/肩后，只露出枪杆与一小段蓝色枪旗；不要把枪横在脸前。
- 马：头像不画马（马只出现在 ZY-02/03）。
- 完成度：面部比战场小人细，但仍是「有限色板 + 平涂 + 墨线」的插画；不要 3D 渲染、不要写实皮肤毛孔。
- 验收：缩到 72×72 仍能辨认银盔白羽、黑发、蓝披风和剑眉青年脸。

### ZY-02 骑兵战斗设定参考（P0，供重绘）

- 画幅：16:9，一张图里放 **3 个全身姿态**，从左到右：
  1. **待机**：勒马持枪，枪竖/斜持，披风轻垂；
  2. **冲锋/攻击**：枪尖前指，白马跃起或前冲，蓝色披风与枪旗飞扬；
  3. **受击/后退**：马身略退、身体后仰，仍保持骑姿。
- 视角：3/4 俯视（与战场格子匹配），马与骑手都要完整入画。
- 比例：GBA 年代 2D 战棋的 **2 头身 Q 版骑将**；头部略大、武器略夸张、白马体量足；三个姿态的头部大小、马身比例要一致。
- 背景：纯平色 `#00FF00`（方便抠图）或纯白；**不要场景、地面、网格、文字、编号、箭头**。
- 输出用途：我们可以据此用 Canvas 重绘 40px 单位并生成待机/冲锋/受击动作帧。  
- **不要把 AI 生成的小人直接当最终战斗资源**：模型很难保证 40px 网格、透明底、帧间一致和武器不穿模。

### ZY-03 章节主视觉（P1）

- 场景：虎牢关前，赵云骑白马从关门/薄雾中冲出，银枪前刺；背景为敌军西凉骑兵的暗色剪影与关楼轮廓。
- 氛围：冷蓝+银白主调，天际一轮暗红落日，墨云、风、火星、枪旗与披风动势；少量朱砂点色。
- 构图：16:9 横图；**左上角 1/4 保留较暗区域**，供章节标题和返回按钮覆盖；角色主体偏右。
- 禁止：不要画吕布的正脸（可以只在雾中有暗色剪影），不要文字/logo/UI；不要把其他六位英雄画进来。

### ZY-04 单挑 Cut-in（P1，可选）

- 取景：胸像以上，3/4 侧脸或正视；银枪斜穿画面；白羽与蓝围巾受风上扬。
- 表情：怒喝、眼神锐利；可张口，但不要崩脸。
- 背景：纯墨色或带蓝灰速度线的抽象墨雾；不要对手、不要 HP 条、不要「VS」等 UI 文字（游戏 UI 自己叠加）。
- 同一角色面部必须与 ZY-01 一致。

### ZY-05 表情差分（P2，可选）

- 与 ZY-01 完全相同的构图、服装、光线、背景；仅改：
  - 平静（默认）
  - 呐喊（单挑/冲锋）
  - 负伤（眉头收紧、汗、唇色略淡）
- 输出三张独立 1:1 文件，方便游戏按表情切换。

### ZY-06 徽章（P2，可选）

- 1:1 极简徽记：白马侧影 + 竖立银枪 + 蓝色小旗；银白、深蓝、少量金。
- 不画人物正脸；透明底或深墨圆底；缩小到 32px 仍可识别。

---

## 4. 参考图上传

优先上传 **纯原创、低混淆** 的参考；最多 5 张。建议组合：

1. **本文件配套的 `design/zhaoyun-reference.png`**（现版程序化赵云设定板，作为脸、装备、配色锚点）；
2. 现版游戏截图里的赵云战斗画面（裁到只剩赵云，不混入其他角色）；
3. 你自己的白马/银甲/札甲结构参考（实拍、手绘或可商用素材）；
4. 你自己的长枪/蓝旗姿态草图；
5. 你自己的水墨云雾/背景风格参考。

**不要直接上传** TRS/Fire Emblem 等现成游戏的角色图作为 i2i 生成参考——那会带来角色设计的版权风险，也会让生成结果偏离原创设定。此前四张图只作为人工研究比例与配色使用。

---

## 5. 可直接复制的提示词

### 5.1 通用角色前缀（适用于所有资源）

```text
Original character design for a 2D Han-dynasty Three Kingdoms tactical RPG: Zhao Yun, a calm, heroic young general in his early twenties. Clean-shaven face, sharp eyebrows, resolute eyes, black hair under a silver helmet with a white plume. Silver-white lamellar armor with cool grey shading, deep blue cape and scarf, small antique-gold trim. Long silver spear with a blue pennant. White horse with a deep blue saddle cloth and silver-grey tack. GBA-era pixel-art and Chinese ink-wash hybrid, crisp 1-2 px dark outlines, flat colour blocking, limited palette of silver-white, deep blue, ink black with tiny gold and vermilion accents. Original design, not based on any existing game, anime, film, or character. No text, no letters, no logo, no watermark, no UI.
```

### 5.2 ZY-01 半身头像

```text
[粘贴通用角色前缀] 1:1 chest-up hero portrait, slight 3/4 turn, shoulders and silver pauldrons fully visible, calm and confident expression, looking toward the viewer. Dark ink-wash circular backdrop with cold blue-grey mist. A hint of the silver spear shaft and blue pennant behind one shoulder. No horse in frame. Fine facial details but still flat colour blocks and ink outlines, not photorealistic, not 3D. Game UI portrait. No text, no frame, no UI. 2048x2048.
```

### 5.3 ZY-02 骑兵战斗参考表

```text
[粘贴通用角色前缀] 16:9 character reference sheet containing three separate full-body poses of the same Zhao Yun mounted on the same white horse, arranged left to right: 1) idle, holding the silver spear upright; 2) charge, leaning forward with spear pointed ahead, blue cape and pennant flowing; 3) hit recoil, horse stepping back while the rider keeps balance. 3/4 top-down view, GBA-style 2-head-tall chibi mounted knight proportions for a 40px grid tactical RPG, oversized readable spear, consistent head size and mount scale, same facing, flat solid chroma green #00FF00 background. No text, no labels, no grid, no scenery, no extra characters. 2048x1152.
```

### 5.4 ZY-03 章节主视觉

```text
[粘贴通用角色前缀] 16:9 cinematic key art. Zhao Yun charges out of the gate of Hulao Pass on his white horse, silver spear thrust forward, blue cape and spear pennant whipping in the wind. Ink-wash clouds, low dark-red sun, wind, embers, ink splashes, distant silhouettes of Xiliang cavalry in the mist. Cool blue-silver palette with one red sun accent. Keep the upper-left third darker and open for later chapter title text. No text, no logo, no UI, no吕布 face. 2048x1152.
```

### 5.5 ZY-04 单挑 Cut-in

```text
[粘贴通用角色前缀] 16:9 dramatic bust close-up of Zhao Yun in a duel, silver spear held diagonally across the frame, white plume and blue scarf whipping, fierce focused eyes, mouth slightly open in a shout. Cold blue-silver rim light, dark ink-wash vignette, ink sparks in the air. Original character; no opponent visible, no HP bars, no text, no UI. 2048x1152.
```

### 5.6 负向提示

```text
text, letters, labels, logo, watermark, signature, user interface, HUD, frame, extra fingers, extra arms, extra weapons, sword, bow, shield, axe, bearded face, moustache, long beard, missing helmet, no white plume, red dominant armor, green dominant armor, purple dominant armor, western knight plate armor, Japanese samurai armour, kabuto, Chinese opera face paint, photorealistic skin, 3D render, plastic CG, messy weapon, broken horse legs, extra horse, extra characters.
```

---

## 6. 工作流建议

1. 先做 ZY-01。每次生成 4 张候选，只看三项：脸是否像同一位赵云、银盔白羽与蓝披风是否稳定、缩小到 72px 是否仍可读。
2. 选中最接近的一张后，用 **图片编辑/局部重绘** 修头盔、眼睛、肩甲和枪旗；不要每次从零重新抽卡。
3. 用 ZY-01 的最终版本作为角色锚点，再做 ZY-02/03/04；所有图的头身、头盔、披风、长枪、白马必须一致。
4. ZY-02 只做设计参考；最终 40px 战棋单位由程序化/像素重绘完成动作帧。
5. 分辨率：先用 1K 做设计筛选，最终 ZY-01/02/03 建议 2K 或以上；Studio 的 `nano-banana-3-lite` 只有 1K，需要 2K/4K 时选更高版本或换平台。
6. 原图文件命名建议：`zhaoyun_portrait_v1.png`、`zhaoyun_battle_sheet_v1.png`、`zhaoyun_keyart_v1.png`、`zhaoyun_cutin_v1.png`。

## 7. 验收清单

- [ ] 无胡须，剑眉青年脸；银盔 + 白羽；不是日式/西式盔甲。
- [ ] 银白主甲 + 深蓝披风 + 小面积金饰；主色比例正确。
- [ ] 武器只有长银枪与蓝旗；无剑、无弓、无盾。
- [ ] 白马、银灰马具、蓝色鞍布；马腿、马头、骑手结构正确。
- [ ] ZY-01 缩到 72px 可辨识；ZY-02 三个姿态比例一致。
- [ ] 无文字、水印、签名、UI、多余角色。
- [ ] 风格为像素/水墨混合插画，不是写实 3D 或通用手游厚涂脸。
- [ ] 角色与现有程序化赵云的配色、装备、身份一致；如整批重做，需七将统一。

---

**配套参考：** `design/zhaoyun-reference.png`（现版程序化赵云设定板，用于外观锚点和配色对照）。  
**接入备注：** 当前游戏状态为 ready；这些 AI 资源定义完成后，可由我们按 ZY-01 做面板接入、按 ZY-03 做章节图，并以 ZY-02 为参考更新 40px 骑兵动作。 
