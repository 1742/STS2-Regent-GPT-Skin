[项目入口](../README.md) · [逐牌结算表](10-card-motion.md) · [十种动作](08-motion.md#v023) · [实战记录](09-game.md) · [历版特效](02-celestial-art.md)

# 新版战斗特效实施计划

<a id="first-release"></a>
## 第一版范围

2026-12-08 用户决定保留已接入表现。0.2.24 补齐[虚空形态](#void-wings)，原定逐牌特效均已接入。12 月 9 日追加一套处决。

下去！、冲锋！！、护驾！！！沿用响指召令 v033，不添加号令特效。其他能力不补常驻、施放或触发特效。其余技能与被动整类暂缓，包括黑洞群伤、倒映反伤、临时状态、大爆炸、增减益、友方反馈和生牌变牌。星辉仍留待 UI 阶段讨论。

下文的逐牌分组、常驻候选和结算清单保留供后续更新参考。与本节冲突时以本节为准。

<a id="execution"></a>

## 处决 · 暂无定稿

2026-12-10　处决设计全部重新开放。历版只供对照，没有已认可的方案或局部设计。用户反馈 structure/v007 除蓄势挥剑外，其余部分都很突兀。蓄势挥剑也未定稿。 以下按试制版本归档。各段中的做法、要求和后续设想仅描述当时的试验。

**最近试剪 structure/v007** · [完整试剪](../assets/vfx/execution/structure/v007/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v007/beats.jpg) · [本机 H3 原片](../assets/vfx/execution/structure/v007/source.mp4)。A 碎屏接六关键帧取剑上挥，再接 D 开天与暂用定格。静音 9.37 秒，未接入游戏。 本机 H3 INT8 Turbo 8 步耗时 202.43 秒。api.json 和六张输入同目录，锚点为 0、15、29、39、48、66。剪辑缩短握剑停留，放慢蓄势，接 structure/v006 零基第 98 帧。运行 node tools/vfx/execution-draw-v007.mjs 重建。

**处决取剑分镜，已试剪** · 本稿尝试用 A 起手接 D 远景，保留取剑和挥剑。见[九格分镜](../assets/vfx/execution/review/draw-v001/board.jpg)和[静帧节奏](../assets/vfx/execution/review/draw-v001/index.html)。第 4、6、7、8 格为新画提案，其余取自旧剪。这是生成前的静帧提案。

### 历史试片 · 近景与远景

**抬眼特写 glance/v001 与粗剪 structure/v006，试稿** · [粗剪](../assets/vfx/execution/structure/v006/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v006/beats.jpg) · [H3 原片](../assets/vfx/execution/glance/v001/source.mp4) · [原片抽帧](../assets/vfx/execution/glance/v001/beats.jpg) · [首帧](../assets/vfx/execution/glance/v001/start.png)。用户选择特写用视频模型，先试一镜。首帧由 `node tools/vfx/execution-glance-start.mjs` 合成：atlas/v001 glance 抠绿，叠在 wide/v005 第 30 帧洞口右上星轨的放大虚化局部上，无日蚀，1792×1024。本机 ComfyUI（Comfy Desktop 安装目录下 `.venv` 的 Python 启动 main.py，`--base-directory F:\Comfy-Desktop\ComfyUI-Shared --port 8188`）H3 INT8 加 Turbo 8 步，沿用 swing/v005 的工作流和种子，时长 3 秒，无尾帧，耗时 148.90 秒，896×512、24 fps、73 帧。提示词和 API 工作流见同目录 prompt.txt、api.json。文件实测：画风、角、发饰、披肩纹样基本保持；发丝和耳坠持续飘动；约第 12 帧眨眼，睁眼后近侧眼中出现金色四芒星并保持到结尾，背景星轨间偶有四芒星闪烁；抬下巴幅度很小；眼下偶尔出现一道类似泪痕的细线；首帧即被轻微重新取景。structure/v006 在 v005 上把抬眼换成原片零基 6–59 帧，按 30 fps 播放，放大到 1280×720，共 289 帧。定格仍是 style/v002 静帧，背景带日蚀光环。运行 `node tools/vfx/execution-structure-v001.mjs --v006` 重建。

**远景 wide/v005 与粗剪 structure/v005，试稿** · [粗剪](../assets/vfx/execution/structure/v005/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v005/beats.jpg) · [远景单独](../assets/vfx/execution/wide/v005/wide.mp4) · [远景三分之一速](../assets/vfx/execution/wide/v005/slow.mp4) · [远景关键帧](../assets/vfx/execution/wide/v005/story.jpg)。本稿沿用 wide/v004 的隧道漩涡。wide/v005 在 v004 上处理已知问题（文件实测）：起手前移到 53 帧，沿用 opening/v001 的碎块和实时 Spine 待机（rig/v021 与星象仪），战场碎开后直接露出同一片隧道夜空，与远景同一画风；敌人放大到 2 倍、移到 (1030,616)，天光柱加宽到 160 px，碎片增至 120 片并加大；153–154 帧的整帧反色改为双色闪帧：亮处奶白、其余墨色，第二帧黑白对调，她在裂口里保持剪影；水面倒影随深度淡出，削弱裂口左下的楔形。共 143 帧（53–195）。structure/v005 的碎屏取 wide/v005 前 23 帧，远景取其后 120 帧，共 267 帧。仍未处理：两段特写是静帧推镜，没有动作；特写背景是 style/v002 带日蚀光环的圣所夜空，与远景已去掉的日蚀不一致。运行 `node tools/vfx/execution-wide-v005.mjs` 后再运行 `node tools/vfx/execution-structure-v001.mjs --v005`。

**隧道漩涡 wide/v004 与粗剪 structure/v004，试稿** · [粗剪](../assets/vfx/execution/structure/v004/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v004/beats.jpg) · [远景单独](../assets/vfx/execution/wide/v004/wide.mp4) · [远景三分之一速](../assets/vfx/execution/wide/v004/slow.mp4) · [远景关键帧](../assets/vfx/execution/wide/v004/story.jpg) · [与原图对照](../assets/vfx/execution/wide/v004/compare.jpg)。本稿沿用 wide/v003 的画风，尝试让漩涡复刻布德奇冥原图的右倾隧道，去掉中间日蚀。wide/v004 只改漩涡（文件实测）：洞口在右侧 (872,418)，下沿贴地平线；每圈按深度在洞口与左下 (400,540) 之间插值圈心，半径 18–1150，越近越扁度越小、倾斜 -0.3 rad，所以右侧洞壁被压紧、左侧洞壁展开；星轨改为 1700 条短划；洞口外一圈亮紫洞壁，向内四档逐渐变暗，不留硬边；洞内星轨不被金光染色。光影、机位、节奏同 v003。structure/v004 只替换远景段，共 267 帧。v003 的已知问题均未处理。运行 `node tools/vfx/execution-wide-v004.mjs` 后再运行 `node tools/vfx/execution-structure-v001.mjs --v004`，单帧可用 `--still N`。

**光影远景 wide/v003 与粗剪 structure/v003，试稿** · [粗剪](../assets/vfx/execution/structure/v003/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v003/beats.jpg) · [远景单独](../assets/vfx/execution/wide/v003/wide.mp4) · [远景三分之一速](../assets/vfx/execution/wide/v003/slow.mp4) · [远景关键帧](../assets/vfx/execution/wide/v003/story.jpg) · [v001/v002/v003 对照](../assets/vfx/execution/wide/v003/compare.jpg)。用户反馈 wide/v002 平面化后失去纵深和"黑夜里金光乍泄"的震撼。Claude 建议把作画与摄影分开：形状仍为 v002 的硬边平涂，光影交给合成层。wide/v003 改动（文件实测）：开裂前天空压到近黑，星轨按隧道透视分布，越远越细越暗，圆心随距离下移；挥剑后金色沿裂口按距离逐档染开星轨，范围随时间扩大；裂口以金为主、白芯收窄；合成层加沿裂口的透射光、阈值暖色辉光（只取亮部，半分辨率与四分之一分辨率两层模糊）、98–103 帧横向光条和暗角；她与敌人在辉光之后绘制，逆光下保持纯黑剪影。机位、节奏与帧号同 v002。structure/v003 只替换远景段，共 267 帧。已知问题（未改）：开头碎屏仍为 wide/v001 辉光天空；敌人偏小；特写仍为静帧；反色帧偏生硬；裂口左下水面倒影呈楔形。运行 `node tools/vfx/execution-wide-v003.mjs` 后再运行 `node tools/vfx/execution-structure-v001.mjs --v003`。

**平面远景 wide/v002 与粗剪 structure/v002，试稿** · [粗剪](../assets/vfx/execution/structure/v002/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v002/beats.jpg) · [远景单独](../assets/vfx/execution/wide/v002/wide.mp4) · [远景三分之一速](../assets/vfx/execution/wide/v002/slow.mp4) · [远景关键帧](../assets/vfx/execution/wide/v002/story.jpg)。这版试用近、远、近结构，把远景重画成模组的平面天体画风。wide/v002 沿用 wide/v001 的机位、她的位置和挥剑节奏（帧号 76–195），全部硬边分档平涂，不用辉光渐变：靛蓝天空四档台阶，星轨为三档色弧段，主层每秒 3°、副层 6°，漩涡中心改为日蚀黑盘细金环，远处残柱与近景圣所呼应。挥剑后裂口为紫、金、奶白、白四层透镜，附近星轨转为金色并加速。新增敌人剪影站在右侧水面，148 帧天光沿裂口直落，153–154 帧反色加震动，敌人碎成黑金三角片，水面横光与涟漪扩开。她始终悬停不动。structure/v002 只替换远景段，共 267 帧。已知问题：开头碎屏仍露出 wide/v001 的辉光天空；敌人在地平线附近偏小；特写仍为静帧。运行 `node tools/vfx/execution-wide-flat.mjs` 后再运行 `node tools/vfx/execution-structure-v001.mjs --v002`。

**结构粗剪 structure/v001，试稿** · [粗剪](../assets/vfx/execution/structure/v001/cut.mp4) · [抽帧](../assets/vfx/execution/structure/v001/beats.jpg)。Claude 提议用"近、远、近"化解矛盾：远景表现她最强的一刻，前后各一个短特写交代是她和她的意图。只用现有素材验证结构，画风与细节不作数：战场碎开取 wide/v001 0–22 帧，近景抬眼为 atlas/v001 glance 抠像叠 style/v002 I 夜空约 1 秒，远景开天取 wide/v001 76–175 帧，两帧白后接 style/v002 I 定格 3 秒。共 247 帧。远景仍是辉光画风，没有敌人和命中，特写是静帧推镜。运行 `node tools/vfx/execution-structure-v001.mjs` 重建。

### 处决 · 君临

**reign/v001 关键帧，暂停**。用户反馈：4 是右眼但画面右侧空着，7 披肩画错，日蚀光环变陨石的设计不行。用户收回"君王的从容与力量"这一气质设定，先重新想清楚要什么内容和风格 · · [分镜板](../assets/vfx/execution/reign/v001/board.jpg) · 关键帧 [脚](../assets/vfx/execution/reign/v001/keys/k2-feet.png)、[掌心](../assets/vfx/execution/reign/v001/keys/k3-palm.png)、[眼](../assets/vfx/execution/reign/v001/keys/k4-eye.png)、[龙](../assets/vfx/execution/reign/v001/keys/k5-dragon.png)、[定格](../assets/vfx/execution/reign/v001/keys/k7-hold.png)。

曾定为展现君王的从容与力量，后由用户收回。设计原则（Claude 提案）是她的动作越小，世界的反应越大。

制作思路来自拆 Claude 两段 a.ogv：均为 1080p30 带音轨的多镜头快切，每镜 0.3–0.7 秒只做一个动作，靠硬切避开动作连续性。本方案同样逐镜出关键帧、逐镜图生视频再硬切，敌人与命中由引擎绘制。镜头：1 远（引擎，沿用战场碎开起手）0.6 秒，2 鞋跟落水涟漪 0.5 秒，3 垂眼合拢星象仪 0.8 秒，4 抬眼瞳孔星芒 0.4 秒，5 随手下挥、白龙睁眼、日蚀拉成坠星 0.9 秒，6 命中（引擎）约 1.3 秒，7 转身定格可循环。

五张关键帧由 Codex ImageGen 参考角色 v002、atlas/v001 抬眼图、style/v002 I 和白龙 v012 生成，1536×1024，分镜板裁中间 16:9。已知问题：眼特写瞳孔呈盾形、星芒偏小；龙镜头的坠星轨迹朝右上而非下落；定格的转身幅度不大。尚未做视频。运行 `node tools/vfx/execution-reign-board.mjs` 重排分镜板。

### 处决 · 敕封星图

**atlas/v001，留作对照**。后续试稿放弃星图、版画语法，牌面与特效已以真实天体、星空和龙为主。处决改为展现君王的从容与力量，并保留人物特写和动作 · · [试剪](../assets/vfx/execution/atlas/v001/atlas.mp4) · [三分之一速](../assets/vfx/execution/atlas/v001/slow.mp4) · [关键帧](../assets/vfx/execution/atlas/v001/beats.jpg) · 人物原图 [抬眼](../assets/vfx/execution/atlas/v001/source/glance.png)、[定格](../assets/vfx/execution/atlas/v001/source/hold.png)。

概念：储君不打碎敌人，而是把它测绘进星表，变成天上的一个新星座。语法借 17 世纪铜版星图：排线代替网点，墨藏青、羊皮纸、金箔加一点紫，全部硬边。30 fps 共 216 帧，前 118 帧为演出，之后为可循环定格。

| 帧 | 内容 |
|---|---|
| 0–24 | 战斗截图从她脚下转成铜版排线，金色前沿扩散，星图网、图框、刻度和拉丁图题依次画出。顶栏和手牌区变成页边空白。 |
| 20–56 | 斜框插入抬眼近景，暗底放射线，眼神一闪。人物唯一的表演，没有手部动作。 |
| 56–81 | 镜头推近敌人至 2.5 倍。瞄准刻度环、八颗星点依次落下，金线连成星座，引线标出星名。 |
| 82–85 | 一道金线两帧划过整版，接两帧反色和逐帧震动表。 |
| 86–122 | 放射光，图版沿斜线张开露出深空，敌人的白线雕版剥落，星座升到右上天位，刻度环与星名落定。 |
| 118 起 | 定格海报：她托着掌心星偏左，身后星盘缓转，虚线弧连到新星座，右下为结算图框。 |

素材与实测：两张人物图由 Codex 内置 ImageGen 参考角色 v002 和 ending/v003 生成，纯绿底由脚本抠像，其余全部由脚本从 0.2.32 实机截图 empty.png 画出。排线每帧按镜头逐像素重算，放大时分级加密，可直接改写成 Godot shader。敌人轮廓目前按颜色从截图里抠，游戏内应改用有无敌人两张截图相减。星名 SCARABAEVS、编号和拉丁文字均为占位。未接入游戏，未做声音。运行 `node tools/vfx/execution-atlas-v001.mjs` 重建，`--boards` 只出关键帧，`--still N` 出单帧。

### 处决 · 固定远景剪影

**wide/v001，试稿** · [试剪](../assets/vfx/execution/wide/v001/wide.mp4) · [抽帧](../assets/vfx/execution/wide/v001/story.jpg) · [三分之一速](../assets/vfx/execution/wide/v001/slow.mp4) · [本地参考逐帧](../references/end-animation/heolstor-study.html)。

用户改试布德奇冥的演出。场景碎开直接接漩涡星空远景，只看龙娘轮廓。她悬浮、开天、坠地，全程不切近景。以下是试剪安排，落地效果、姿势和时长仅供对照。

| 时间 | 画面 |
|---|---|
| 0–3.1 秒 | 模拟战场从掌心附近碎开，露出已经悬在星轨前的剪影。保持横剑，地平线和人物尺度固定。 |
| 3.1–5.5 秒 | 斜斩先留下暗痕，金光透出，裂隙逐渐张开。 |
| 5.5–7.2 秒 | 收剑转势，屈膝后沿原位置垂直下落。裂隙保留。 |
| 7.2–10 秒 | 触地后光柱加宽，地面裂开喷发，光退后仍是远景。 |

复用 rig/v021、night/v003 星轨、rift/v007 裂隙、横剑动作和 dive/v003 姿势。全片程序合成，人物转势和落地仍是关键姿势预演。星轨主副层各按每秒 3°、6°转动。静音，未接入游戏，未覆盖旧路线。

从项目根目录运行 `node tools/vfx/execution-opening-v001.mjs --wide`。首次生成天空缓存至 `.godot/execution-wide-sky`。修改天空参数后需换用新缓存。参考录像只用于观察节奏。

#### 旧路线 · 挥剑与命中开天

**平视切镜 swing/v005，试稿** · [起手](../assets/vfx/execution/swing/v005/opening.mp4) · [上 v004 下 v005](../assets/vfx/execution/swing/v005/compare.mp4) · [分镜](../assets/vfx/execution/swing/v005/story.jpg) · [独立生成原片](../assets/vfx/execution/swing/v005/source.mp4)。

用户认为握剑后绕到俯视显得像三维游戏。沿用 v004 首帧和参数，改提示词试同侧平视切镜。本机 H3 耗时 286.23 秒。剪辑保留 v004 前 96 帧，接新原片零基 72–105 帧眼神和 106–119 帧挥剑，挥剑裁近。静音 30 fps 共 153 帧。剑锷、耳饰跨镜有差异，挥剑较远，剑光短暂遮人。未更新完整试剪。运行 `node tools/vfx/execution-level-v005.mjs` 重建。

**待机首帧 swing/v004，试稿** · [起手](../assets/vfx/execution/swing/v004/opening.mp4) · [上 v003 下 v004](../assets/vfx/execution/swing/v004/compare.mp4) · [分镜](../assets/vfx/execution/swing/v004/story.jpg) · [首帧](../assets/vfx/execution/swing/v004/start.png) · [原片](../assets/vfx/execution/swing/v004/source.mp4) · [原片四分之一速](../assets/vfx/execution/swing/v004/slow.mp4)。

直接从 v003/opening.mp4 提取零基 23 帧，1280×720，人物为 rig/v021。沿用 v003 的 H3 提示词、种子和采样参数，输入 start-rig23.png 对应本目录 start.png。本机耗时 285.11 秒。保留 v003 前 24 帧，跳过生成片重复首帧，放慢推近、缩短蓄势停留，止于原片零基 115 帧。静音 5.10 秒。省去待机切换 I 稿人物，近景仍有裁角、披肩变化和挥剑模糊。未替换完整试剪。运行 `node tools/vfx/execution-swing-review.mjs assets/vfx/execution/swing/v004` 重建。

**I 稿起手 swing/v003** · [起手](../assets/vfx/execution/swing/v003/opening.mp4) · [上 v002 下 v003](../assets/vfx/execution/swing/v003/compare.mp4) · [抽帧](../assets/vfx/execution/swing/v003/story.jpg) · [原片](../assets/vfx/execution/swing/v003/source.mp4) · [原片四分之一速](../assets/vfx/execution/swing/v003/slow.mp4)。

本稿使用 style/v002/I.png。沿用 v002 的 H3 提示词、种子和 8 步参数，工作流输入名 start-I.png，对应本目录 start.png。生成耗时 288.02 秒。ImageGen 补画同构图无人物底图 sanctuary.png，推镜时对齐日蚀和水面。剪辑止于原片零基 116 帧，略过 111 帧强光，静音 30 fps 共 153 帧。可见拨星、腰侧接柄和四芒镂空。星到右手才成剑锷，披肩纹样漂移，抬镜裁角，待机切到新画时发束仍有跳动。未替换完整试剪。

重建依次运行 `node tools/vfx/execution-opening-v001.mjs --swing-v003` 和 `node tools/vfx/execution-swing-review.mjs assets/vfx/execution/swing/v003`。

**降低亮度 [style/v002 I](../assets/vfx/execution/style/v002/I.png)，试稿**。用户认为 G 的日蚀、白光和天空都太亮。[H](../assets/vfx/execution/style/v002/H.png) 整体压暗，人物偏暗。I 沿用细金环，缩小掌心星，恢复接近 B 的人物亮度。均为静帧。

**蓝紫夜空与黄光日蚀 [style/v002 G](../assets/vfx/execution/style/v002/G.png)，试稿**。用户希望日蚀环更亮，试用黄光和蓝紫色天空。以 F 为底，黄光照亮发缘、远柱与水面，掌心星仍为白色。仅为静帧。

**夜色与局部星光 [style/v002 F](../assets/vfx/execution/style/v002/F.png)，试稿**。本稿试用白光提亮人物，同时让圣所保留夜色。试用掌心星作局部白光，日蚀与远柱保留金边，水面维持暗蓝。尚未测试动态光照。

**白光圣所 style/v002，试稿** · 本稿以 B 的人物为基础，尝试去掉紫色环境，参考 Claude 明亮的白光。以 B 为底试作 [D 白昼](../assets/vfx/execution/style/v002/D.png)和 [E 深蓝天空、白光日蚀](../assets/vfx/execution/style/v002/E.png)。保留人物银紫色，两张均未替换视频。

**自然神态与中性光色 [style/v002 C](../assets/vfx/execution/style/v002/C.png)，试稿**。B 稿表现刻意，整体偏紫。C 试着放松嘴角和眼神，减少飘起的发束，将肤色、衣服和环境的色相分开。银发偏灰，笔触较明显。仅为静帧对照。

**平面画风 style/v002，试稿** · [原首帧](../assets/vfx/execution/swing/v002/start.png) · [A 大色块](../assets/vfx/execution/style/v002/A.png) · [B 保留眼神与发束](../assets/vfx/execution/style/v002/B.png)。用户认为起手整体偏三维，希望接近 Claude 的平面艺术感。两张仅试静帧，未重跑视频。运动时的透视、阴影变化和镜头倾斜仍需单独检查。

**起手 swing/v002，试稿** · [战场至留痕](../assets/vfx/execution/swing/v002/opening.mp4) · [分镜](../assets/vfx/execution/swing/v002/story.jpg) · [新首帧](../assets/vfx/execution/swing/v002/start.png) · [H3 原片](../assets/vfx/execution/swing/v002/source.mp4) · [原片四分之一速](../assets/vfx/execution/swing/v002/slow.mp4)。

用户同意试做[腰侧取剑脚本](21-execution-opening.md)。ImageGen 参考角色 v002、battle/v016、旧侧颜和圣所全景绘制托掌首帧。本机 H3 INT8 Turbo 8 步，无尾帧，288.63 秒，896×512，24 fps，124 帧。输入 start.png，提示词和 ComfyUI API 工作流见同目录 prompt.txt、api.json。

原片可见左掌放星、右腰接柄、抬镜和斜挥。星到右手才变剑锷，造型偏十字，未准确还原碎星。人物短暂闭眼，抬镜时地平线倾斜，角尖出框，衣袖和剑形有变化。模拟战场转场用 rig/v021 与选人底图，在掌心亮点切换到新画，衣发与背景仍有跳变。试剪压缩停顿，略过原片零基 111 帧的大片亮光，止于第 114 帧。静音 1280×720，30 fps，153 帧。仅试起手，未替换完整试剪或接入游戏。

先运行 `node tools/vfx/execution-opening-v001.mjs --swing-v002` 生成前 32 帧，再运行 `node tools/vfx/execution-swing-review.mjs assets/vfx/execution/swing/v002` 合成并生成预览。

**旧稿脚本** · [三段分镜初稿与参考图分析](20-execution-storyboard.md)。现有参考图与 Claude 的视觉差异、人物神态和动作仍需调整。取消坠地并更换收尾。腰侧接剑、站姿还星是新提案。以下为历次试验记录，旧选版状态以当时为准。

**连续挥剑 swing/v001，技术验证** · [原片](../assets/vfx/execution/swing/v001/source.mp4) · [节奏剪辑](../assets/vfx/execution/swing/v001/timing.mp4) · [四分之一速](../assets/vfx/execution/swing/v001/slow.mp4) · [抽帧](../assets/vfx/execution/swing/v001/beats.jpg)。

本机 RTX 4060 8 GB，ComfyUI H3 INT8 加 Turbo 8 步，任务耗时 290.31 秒。将 sanctuary/v005/pose.png 作为输入 pose.png，无尾帧。提示词和 API 工作流保存在同目录 prompt.txt、api.json。静音原片 896×512，24 fps，124 帧。转头睁眼、发束跟随和向右上挥剑可见，明显环绕和升镜不足，右臂伸出时袖口变化，收势遮住一眼。原片零基 109–113 帧可试接命中。剪辑试用蓄势一拍二、压缩等待、快速挥剑逐帧保留，共 91 帧。运行 node tools/vfx/execution-swing-review.mjs 重建预览。未接入完整试剪或游戏。

**三段试验**。这一阶段尝试用视频模型生成人物起手，再剪入命中和收尾。

本地 Claude 普通和塔罗各有 a、c、loop 三个 OGV 文件，命中由脚本绘制。文件能确认播放形式，无法确认原作者是否使用视频模型或如何剪辑。见[本地逐帧研究](../references/end-animation/claude/index.html)。

**交臂 sanctuary/v005，试稿** · [侧向近景](../assets/vfx/execution/sanctuary/v005/pose.png) · [偏正面对照](../assets/vfx/execution/sanctuary/v005/front.png)。用户指出 v004 人物变形、场景太紫。试用深蓝水面和中性肤色，减弱近肩透视。侧向稿左肘仍偏低。未改全景和试剪。

**交臂 sanctuary/v004，留作对照** · [右肩近景](../assets/vfx/execution/sanctuary/v004/pose.png)。用户明确机位在人物右肩上方，身体整体朝画面右侧。镜头拉近，双臂上下分开，左臂略向下。此稿裁到角尖，尚未接入试剪。

**交臂 sanctuary/v003，留作对照** · [抬臂俯视稿](../assets/vfx/execution/sanctuary/v003/pose.png)。右臂抬到肩高，左臂随之抬高，左掌朝下。轻微俯视，脸偏画面右侧。剑保持水平，向后纵深不明显。全景仍用 v002。

**圣所与交臂 sanctuary/v002，试稿** · [全景](../assets/vfx/execution/sanctuary/v002/wide.png) · [推镜预览](../assets/vfx/execution/sanctuary/v002/push.mp4) · [蓄势](../assets/vfx/execution/sanctuary/v002/pose.png)。本稿参考选人 v009 B 的圣所背景。人物从战斗偏左站位推近。按人物视角，左手星象仪中心变剑锷，右手握柄，剑身向左展开，交臂后正面向右上挥。新版收窄肩线和交臂幅度，剑水平，左掌朝下。推镜仅用静态全景测试构图，运行 node tools/vfx/execution-sanctuary-push.mjs 重建。尚未替换下方试剪。

**新分镜 cut/v001，试稿** · [完整试剪](../assets/vfx/execution/cut/v001/full.mp4) · [分镜](../assets/vfx/execution/cut/v001/story.jpg) · [挥剑至收尾慢放](../assets/vfx/execution/cut/v001/hit-slow.mp4)。用户要求简化为转场、特写、挥剑、命中、收尾。挥剑留下裂痕，立即切反色敌人场景，开天放到命中。旧版完整开天再俯冲的路线留作对照。

本次试用掌星接剑锷、握柄拉远、眼神近景、背身挥剑。沿同一斜线切入墨紫、纸白、金色的网点画面，敌人轮廓分开，裂隙露出日蚀，接 ending/v003。取剑和侧颜沿用现有画稿，握指与转身未做连续补画。固定示例敌人，含闪帧。全片 287 帧，30 fps，静音，未接入游戏。运行 node tools/vfx/execution-cut-v001.mjs 重建。

#### 旧路线 · 远景开天后俯冲

本稿尝试直接斩开天穹，先用人物剪影看远景。早期暂不做下坠，现改为完整开天后俯冲。按两张参考截图细化场景，裂隙张开接近椭圆。动作参考本地 `references/end-animation/heolstor.mp4`。10 中三类处决仍为旧候选。

**收尾与画风试验 · ending/v003** · 该组试片以[侧颜定格](../assets/vfx/execution/ending/v003/hold.jpg)为准，沿用原版人物的五官、卷角、衣发色块和暖色轮廓光，配碎星与日蚀圣所。原版见[补画前试剪](../assets/vfx/execution/ending/v003/full.mp4)。详见下方 v003 的素材和重建说明。

**发束与剑光遮挡转背 motion/v003，试稿** · [正常速度](../assets/vfx/execution/motion/v003/turn.mp4) · [四分之一速](../assets/vfx/execution/motion/v003/slow.mp4) · [上 v002 下 v003](../assets/vfx/execution/motion/v003/compare.mp4) · [抽帧](../assets/vfx/execution/motion/v003/beats.jpg) · [完整试剪](../assets/vfx/execution/motion/v003/full.mp4)。

用户希望先试头发和剑光遮挡，暂时不用视频模型。以 motion/v002 为底，重制零基第 162–211 帧。剑身亮点先滑过，沿用转头前半段，程序绘制的前景发束从右下向左上掠过。第 186 与 187 帧之间直接切至 closeup/v002 背身图，发束退出后接原拉远。其余镜头与总时长不变。运行 node tools/vfx/execution-motion-v003.mjs 重建。仅为静音预演，尚未接入游戏。

**转身试片 motion/h3-v001，留作对照** · [海螺原片](../assets/vfx/execution/motion/h3-v001/source.mp4) · [接镜](../assets/vfx/execution/motion/h3-v001/turn.mp4) · [上 v002 下 H3](../assets/vfx/execution/motion/h3-v001/compare.mp4) · [完整试剪](../assets/vfx/execution/motion/h3-v001/full.mp4)。

用户同意试一次 MiniMax H3。首尾帧为 v002 第 176 和 209 帧（从零计），同目录保存两图和 prompt.txt。网页选 768p、4 秒、1 条，消耗 28 积分。下载文件为 1344×768、24 fps、约 4.46 秒，含平台标识。运行 node tools/vfx/execution-motion-h3-v001.mjs 读取本地 source.mp4，等间隔取 32 帧替换第 177–208 帧，试剪静音，保留前后镜头和全片 515 帧。仅供评估，尚未接入游戏。

**转身补画 motion/v002，留作对比** · [正常速度](../assets/vfx/execution/motion/v002/turn.mp4) · [慢放](../assets/vfx/execution/motion/v002/slow.mp4) · [上旧下新](../assets/vfx/execution/motion/v002/compare.mp4) · [完整试剪](../assets/vfx/execution/motion/v002/full.mp4)。

用户认为 v001 仍有切图感。用内置 imagegen 参考 closeup/v001 A 和 closeup/v002 转身稿，补画[正面至背面十二角度](../assets/vfx/execution/motion/v002/angles.png)。运行 node tools/vfx/execution-motion-v002.mjs，以眼睛、卷角、耳饰等位置插值，星空独立合成，替换 v001 第 177–208 帧。保留原拉远和全片时长。发丝和肩线在慢放下仍有跳动，尚未接入游戏。

**连续动画 motion/v001，留作对照** · [横剑转背](../assets/vfx/execution/motion/v001/turn.mp4) · [四分之一速](../assets/vfx/execution/motion/v001/slow.mp4) · [抽帧](../assets/vfx/execution/motion/v001/beats.jpg) · [完整试剪](../assets/vfx/execution/motion/v001/full.mp4)。

运行 node tools/vfx/execution-motion-v001.mjs。基于 dive/v003，仅替换第 149–235 帧（从零计）。横剑、头部和发梢分别做局部位移，侧面抽出一束前景头发掠过镜头，背身沿头部位置拉远接 pose/v004。转面仍借用原分镜角度和短暂模糊过渡，慢放可见叠影，尚未逐张补画。其余段落保留原节奏，尚未接入游戏。

**俯冲补画 dive/v003，试稿** · 按 ending/v003 补画收剑转势、上提屈膝、垂直俯冲和触地前四姿。替换完整试剪第 354–403 帧（从零计）。保持 B 的上提和垂直轨迹，首姿分开转动手臂与手部，远景加长剑身并压暗受光，地面镜头接双手握柄侧姿。仍为关键姿势试剪，屈膝和衣发等尚未补齐中间动作。运行 node tools/vfx/execution-landing-v001.mjs --painted-dive 重建。

[姿势原稿对照](../assets/vfx/execution/dive/v003/poses.jpg) · [俯冲](../assets/vfx/execution/dive/v003/dive.mp4) · [四分之一速](../assets/vfx/execution/dive/v003/slow.mp4) · [新版完整试剪](../assets/vfx/execution/dive/v003/full.mp4)。

**补画前逐镜检查** · [全片抽帧](../assets/vfx/execution/review/v001/story.jpg) · [转势至触地](../assets/vfx/execution/review/v001/dive.jpg) · [四分之一速](../assets/vfx/execution/review/v001/dive-slow.mp4)。按 ending/v003/full.mp4 的 30 fps 零基帧号，354 起从挥剑人物过渡到简化剪影，400–403 为地面视角入画，404 起使用已选跪姿反色剪影。建议集中补画 354–403，保留前后镜头。近景 A 和转背的主要工作是连续表演与局部对齐。

**收尾 ending/v005，低头侧颜对照** · 用户要求姿势与 v003 一致。恢复身体前倾、低头睁眼、双手握柄的单膝跪姿，保留选人立绘的长角、星纹披肩和发束细节。落地剪影同步更新。运行 `node tools/vfx/execution-landing-v001.mjs --bowed` 重建。

[定格](../assets/vfx/execution/ending/v005/hold.jpg) · [全身原稿](../assets/vfx/execution/ending/v005/kneel.png) · [地裂至收尾](../assets/vfx/execution/ending/v005/reveal.mp4) · [含起手完整试剪](../assets/vfx/execution/ending/v005/full.mp4)。

**收尾 ending/v004，闭眼微仰对照** · 用户希望人物气质和精细度也参考选人界面。参照 background/v009/A-character.png 重画单膝跪姿，试用闭眼微仰、后弯长角、星纹披肩与分层长发。碎星随人物重绘。落地反色剪影和收尾共用新图，背景仍为日蚀圣所静态底图。先前镜头未改。运行 `node tools/vfx/execution-landing-v001.mjs --regal` 重建。

[定格](../assets/vfx/execution/ending/v004/hold.jpg) · [全身原稿](../assets/vfx/execution/ending/v004/kneel.png) · [地裂至收尾](../assets/vfx/execution/ending/v004/reveal.mp4) · [含起手完整试剪](../assets/vfx/execution/ending/v004/full.mp4)。

**收尾 ending/v003，试稿** · 本稿尝试沿用模组的君王之剑和选人背景。保留 v002 侧颜、手和裁切。落地反色剪影与定格共用新版合成，碎星取自 sovereign/orbit/v001 的 sprite-large.png，手后握柄略延长以露出晶石。背景采用选人 v014 使用的 v008 无人物底图，调整取景和色调，未加入选人环境动画。其他镜头暂未换剑。

[定格](../assets/vfx/execution/ending/v003/hold.jpg) · [地裂至收尾](../assets/vfx/execution/ending/v003/reveal.mp4) · [含起手完整试剪](../assets/vfx/execution/ending/v003/full.mp4)。运行 `node tools/vfx/execution-landing-v001.mjs --sanctuary` 重建，合成见 `tools/vfx/execution-sanctuary.mjs`。

**画风候选 style/v001，留作对照** · 当时试剪了五段分镜。以 ending/v002 的侧颜定格和角色 v002 设定为参考，试画三种风格。保留右侧留白。各版发束、手指和服装细节略有差异。当前仅比较静帧，未替换试剪。

[全图和局部对照](../assets/vfx/execution/style/v001/compare.jpg) · [A 柔和色块](../assets/vfx/execution/style/v001/A.png) · [B 高对比硬边、网点](../assets/vfx/execution/style/v001/B.png) · [C 分层阴影、暖色轮廓光](../assets/vfx/execution/style/v001/C.png)。

**起手 opening/v001，试稿** · 用户提出 Claude 转场前后的站姿似乎一致。本地演示约 3:24 可见战场碎开，人物保持相似站姿。普通处决场景脚本说明碎屏下方播放预制动画，尚不能据此认定沿用同一待机轨道。

试剪从本地模拟战场起步。用 rig/v021 的 idle_loop 持续采样，八环两主星象仪随手移动。以掌心为中心让战场画面碎开，人物移到夜空中央，推进到待机眨眼闭合的一帧，切到 A 正面闭眼特写。开头增加 2 秒，后接 ending/v002 全片。转面仍是切镜。预演的待机相位固定，战场截图含两只敌人，命中仍用单敌示意。实机触发、画面捕获、任意待机相位衔接和敌人匹配未实现。

[单看起手](../assets/vfx/execution/opening/v001/opening.mp4) · [关键帧](../assets/vfx/execution/opening/v001/beats.jpg) · [五段连看 17.17 秒](../assets/vfx/execution/opening/v001/scene.mp4)。全片含落地反色闪帧。运行 `node tools/vfx/execution-opening-v001.mjs` 重建。

**收尾 ending/v002，地裂爆发转场试验** · 用户希望试去掉冲击波和推镜，参考布德奇冥爆发。保留 B 垂直落地和最初三帧反色。地裂先扩展，再从缝中透光，随后向上喷发。反色画面分块从下往上掀开，露出固定的侧颜、双手和剑柄特写，右侧留空。沿用 ending/v001 的跪姿图。爆发时间、碎块和背景为试作。运行 `node tools/vfx/execution-landing-v001.mjs --eruption` 重建，转场绘制见 `tools/vfx/execution-eruption.mjs`。

[定格图](../assets/vfx/execution/ending/v002/hold.jpg) · [地裂至收尾](../assets/vfx/execution/ending/v002/reveal.mp4) · [俯冲至收尾](../assets/vfx/execution/ending/v002/landing.mp4) · [慢放](../assets/vfx/execution/ending/v002/slow.mp4) · [连看 15.17 秒](../assets/vfx/execution/ending/v002/scene.mp4)。有强光和反色闪帧。

**收尾 ending/v001，推镜对照** · 用户希望落地后人物保持单膝跪姿，镜头推近展示侧颜。试稿按双手握柄绘制。落地起用同一张侧颜图生成反色剪影，恢复原色后推近 1.7 秒，定格约 0.73 秒。未做战场起手，尚未统一画风或接入游戏。

[定格图](../assets/vfx/execution/ending/v001/hold.jpg) · [只看推近](../assets/vfx/execution/ending/v001/push.mp4) · [落地与收尾](../assets/vfx/execution/ending/v001/landing.mp4) · [连看 15.17 秒](../assets/vfx/execution/ending/v001/scene.mp4)。含落地的版本有反色闪帧。运行 `node tools/vfx/execution-landing-v001.mjs --ending` 从本地 kneel.png 和俯冲视频重建。

**垂直下落 dive/v002、landing/v003，已用于收尾试剪** · 用户要求垂直下落。保留 B 的上提和屈膝，取消横移，远景拖尾和落地入画光柱均竖直。沿用 v002 反色地裂、冲击波和落地时序。运行 `node tools/vfx/execution-landing-v001.mjs --vertical` 重建，缺少远景时自动生成。

[连看 13.37 秒](../assets/vfx/execution/landing/v003/scene.mp4) · [转势至落地](../assets/vfx/execution/landing/v003/landing.mp4) · [三分之一速](../assets/vfx/execution/landing/v003/slow.mp4) · [下落关键帧](../assets/vfx/execution/landing/v003/drop.jpg)。含高对比闪帧。

**落地 landing/v002，斜落对照** · 用户要求地裂和冲击波也在反色场景里展开。保留 B 俯冲和最初三帧闪色。试用冲击波边缘作为反色分界，扫过时地裂、人物和碎片交换黑金两色。敌人消散后从落点向外恢复原色。总时长和落地时刻不变。

[连看 13.37 秒](../assets/vfx/execution/landing/v002/scene.mp4) · [转势至落地](../assets/vfx/execution/landing/v002/landing.mp4) · [三分之一速](../assets/vfx/execution/landing/v002/slow.mp4) · [关键帧](../assets/vfx/execution/landing/v002/beats.jpg)。含高对比闪帧。运行 `node tools/vfx/execution-landing-v001.mjs --invert-wave` 重建。

**落地 landing/v001，保留对照** · 本稿使用俯冲 B。试在 B 出画时切至地面，落地连续三帧白底、反色、黑金。地裂和冲击波扩散到右侧单敌，敌人轮廓消散，暂留人物落地姿势。场景、落点、单敌比例与时序均为预演，尚无战场起手、正式收尾或游戏接入。

[连看 13.37 秒](../assets/vfx/execution/landing/v001/scene.mp4) · [转势至落地](../assets/vfx/execution/landing/v001/landing.mp4) · [三分之一速](../assets/vfx/execution/landing/v001/slow.mp4) · [关键帧](../assets/vfx/execution/landing/v001/beats.jpg)。含高对比闪帧。运行 `node tools/vfx/execution-landing-v001.mjs` 重建。

**远景转势 dive/v001，试用 B 上提斜落** · 本稿保留完整开天，远景转势后俯冲，落地触发反色。旧命中三版只留对照。以下是姿势试作，沿用近景 A、背身过渡、挥剑 v004 和裂隙 v007。三版均在裂隙张开后转为动作剪影，固定镜头，星轨继续匀速运动。暂以金色拖尾接出画，尚无落地、地裂、冲击波、收尾和战场起手，未接游戏。

[三组姿势](../assets/vfx/execution/dive/v001/poses.jpg) · [原速远景对照，上中下 A/B/C](../assets/vfx/execution/dive/v001/compare.mp4) · [放大慢放，左中右 A/B/C](../assets/vfx/execution/dive/v001/slow.mp4)。含前段的单版试剪各 11.63 秒，可看 [A 直落](../assets/vfx/execution/dive/v001/A.mp4)、[B 上提斜落](../assets/vfx/execution/dive/v001/B.mp4)、[C 俯身前冲](../assets/vfx/execution/dive/v001/C.mp4)。运行 `node tools/vfx/execution-dive-v001.mjs` 重建。背景缓存缺失时自动调用 `execution-rift-v005.mjs --dive-tail` 补渲远景第 134–188 帧（从零计），不覆盖原版。

**命中 hit/v003，切痕转场对照** · 用户希望挥剑时进入敌人场景，最后只留下切痕，沿切痕扩大回到开天。试剪在远景第 26 帧后切至暗场，金线沿原方向继续推进。敌人错开、消散，单独保留金线 6 帧（0.2 秒）。随后从线向两侧露出仍在运动的开天远景，接原裂隙张开和渐白。单敌示意，含一帧金色反色。未接游戏。

[连看 11.27 秒](../assets/vfx/execution/hit/v003/scene.mp4) · [挥剑至开天 5.93 秒](../assets/vfx/execution/hit/v003/hit.mp4) · [转场慢放](../assets/vfx/execution/hit/v003/slow.mp4) · [关键帧](../assets/vfx/execution/hit/v003/beats.jpg)。运行 `node tools/vfx/execution-hit-v003.mjs` 重建。

**命中 hit/v002，同镜对照** · 用户觉得开天后切到敌人视角太突然，改回开天同时切开敌人。试将单只敌人放在左下前景，随拉远进入画面。沿天裂的同一条斜线切开轮廓，两帧反色保持构图，裂口张开时两侧化为金色碎屑。末尾渐白，留给收尾。敌人位置和大小仅用于预演，尚未接游戏。

[连看 10.53 秒](../assets/vfx/execution/hit/v002/scene.mp4) · [远景 5.2 秒](../assets/vfx/execution/hit/v002/hit.mp4) · [命中慢放](../assets/vfx/execution/hit/v002/slow.mp4) · [关键帧](../assets/vfx/execution/hit/v002/beats.jpg)。含反色闪帧。运行 `node tools/vfx/execution-hit-v002.mjs` 重建。

**命中 hit/v001，保留对照** · 原方案为裂隙释放能量吞没敌人。沿用近景 A、背身过渡和开天远景。用开天末尾 12 帧加强星轨扭曲和金光，再切到暗场。右上光流压向左下，经过黑白和黑金闪帧，短暂保留敌人剪影，随后轮廓破碎，光流扩张至白场。单只敌人取自本地战场预览，仅示意比例。未接游戏，战场起手、白场后收尾、连续近景动画和画风统一待做。

[连看 11.83 秒](../assets/vfx/execution/hit/v001/scene.mp4) · [命中 1.7 秒](../assets/vfx/execution/hit/v001/hit.mp4) · [四分之一速](../assets/vfx/execution/hit/v001/slow.mp4) · [关键帧](../assets/vfx/execution/hit/v001/beats.jpg)。含高对比闪帧。运行 `node tools/vfx/execution-hit-v001.mjs` 从本地素材重建。

**背身过渡 closeup/v002，已用于命中试剪** · 本稿基于 A 补背身过渡。保留 A 前 4.1 秒，暂用侧脸、掠过长发、背部近景和全身背影四张分镜表现镜头绕到人物背后，共 37 帧。接 pose/v004 时继续拉远。当前用切镜和推拉试节奏，人物尚未做连续转面，画风后调。

[完整试剪 10.53 秒](../assets/vfx/execution/closeup/v002/A.mp4) · [过渡片段](../assets/vfx/execution/closeup/v002/transition.mp4) · [分镜](../assets/vfx/execution/closeup/v002/bridge.jpg)。运行 `node tools/vfx/execution-closeup-v002.mjs` 可从本地素材生成完整试剪和分镜。

**近景分镜 closeup/v001，试用 A** · 当时先做演出，后续再协调 Claude、游戏与当前场景的画风。远景采用 pose/v004 加长剑身和 rift/v007 外泄金光。近景试作[三组四镜](../assets/vfx/execution/closeup/v001/compare.jpg)，每组从左到右，按行 A、B、C。视频均接同一段 5.2 秒远景。

- [A 正面睁眼](../assets/vfx/execution/closeup/v001/A.mp4)、[B 侧脸转背](../assets/vfx/execution/closeup/v001/B.mp4)、[C 星象入瞳](../assets/vfx/execution/closeup/v001/C.mp4) 各 9.3 秒。
- [D 混剪](../assets/vfx/execution/closeup/v001/D.mp4) 采用 B1、C2、A2、B3、B4，合计 9.7 秒。
- 近景为静帧推拉和切镜，未做连续表演。发饰侧别、剑长、星轨背景和人物比例待统一。尚无战场转入、命中或回眸收尾。运行 `node tools/vfx/execution-closeup-v001.mjs` 从本地三张分镜图和远景视频重建。

**远景挥剑 v004，试稿** · [场景](../assets/vfx/execution/pose/v004/scene.mp4) · [慢放](../assets/vfx/execution/pose/v004/slow.mp4) · [长度对照](../assets/vfx/execution/pose/v004/compare.jpg)。用户希望剑更长。试将护手以外的剑身加长 35%，宽度、握柄、动作和场景不变，俯视示意同步。仅用于处决预演。运行 `node tools/vfx/execution-pose-a-v003.mjs --long` 重建。

**远景挥剑 v003，身前横剑** · [场景预演](../assets/vfx/execution/pose/v003/scene.mp4) · [三分之一速与俯视示意](../assets/vfx/execution/pose/v003/slow.mp4) · [六帧](../assets/vfx/execution/pose/v003/motion.jpg)。用户指定右手持剑，横在身前或略斜，再向右上甩出，保持 A 收势。试用腰前略朝左下的起手，右肘先展开，剑尖从身前扫过后上挑。按肩、肘、腕和剑的空间方向投影，背面视角由身体遮挡，慢放右下角金线表示俯视剑向。沿用裂隙 v007。仍是动作预演，衣发、尾部、正式握姿和受光待细化。运行 `node tools/vfx/execution-pose-a-v003.mjs` 重建。

**远景挥剑 v002 垂剑对照** · [v002 场景预演](../assets/vfx/execution/pose/v002/scene.mp4) · [三分之一速](../assets/vfx/execution/pose/v002/slow.mp4) · [六帧](../assets/vfx/execution/pose/v002/motion.jpg)。A 稿原起手如何接到收势不清楚。试改为右侧垂剑，肩先动，肘腕跟上，剑尖稍过冲再落回 A。起手已由 v003 取代。keys.png 是路径草图，预演直接从 v001 A 收势拆出手臂和剑，保持剑长。暂未做衣发、尾部独立运动和正式受光。运行 `node tools/vfx/execution-pose-a.mjs` 重建。

**远景挥剑 pose/v001，试用 A 收势** · [三组关键姿势](../assets/vfx/execution/pose/v001/keys.jpg) · [收势与远景对照](../assets/vfx/execution/pose/v001/compare.jpg)。沿用裂隙 v007 试摆。A 直身平举，B 侧身上挑，C 高举悬停。每组按蓄势、挥出、收势排列。以角色 v002、战斗 v016 和碎星 v002 为参考生成姿势草图，首稿 study.png 持剑手不统一，仅留对照，修正版 poses.png 用右手。尚需统一剑身比例、背部服饰与动作衔接。远景暂按 1080p 人物约 168 px、整体压暗试摆，未做正式受光或连续动画。运行 `node tools/vfx/execution-poses-v001.mjs` 从本地 poses.png 重建对照图。

**裂隙 v007，远景采用** · [动画](../assets/vfx/execution/rift/v007/rift.mp4) · [张开大图](../assets/vfx/execution/rift/v007/open.jpg) · [左 v006、右 v007](../assets/vfx/execution/rift/v007/compare.jpg)。沿用 v006 的匀速，试加裂隙外泄金光，减轻偏紫。沿用几何形状、转速和 5.2 秒时序。按内椭圆亮度向外扩散暖光，靠近右侧开口的雾和星轨受光更强，保留远处冷色和左端黑尖。试加横向光晕和少量金色浮尘。仍无人物，未接入游戏。运行 `node tools/vfx/execution-rift-v005.mjs --gold` 重建。

**裂隙 v006 匀速对照** · [全程匀速动画](../assets/vfx/execution/rift/v006/rift.mp4) · [张开大图](../assets/vfx/execution/rift/v006/open.jpg)。用户要求加快星轨，斩开前后转速一致。沿用 night/v003 的星轨和光雾，试用主层每秒 3°、副层每秒 6°，从首帧持续到结束。v005 的开口、尖端对齐、星轨偏折和 5.2 秒时序不变。运行 `node tools/vfx/execution-rift-v005.mjs --steady` 直接按时间取夜空帧，旧版极慢速文件保留对照。

**裂隙 v005 对照** · [动画](../assets/vfx/execution/rift/v005/rift.mp4) · [张开大图](../assets/vfx/execution/rift/v005/open.jpg) · [左 v004、右 v005 尖端对照](../assets/vfx/execution/rift/v005/tip-compare.jpg)。按用户要求将左上星轨沿边缘延伸至黑色空洞左下尖端，收窄尖端处的过渡，避免亮纹透入黑色区域。双层轮廓、金光、下缘和时序沿用 v004。运行 `node tools/vfx/execution-rift-v005.mjs` 重建。尚未接入游戏。

**裂隙 v004 对照** · [动画](../assets/vfx/execution/rift/v004/rift.mp4) · [张开大图](../assets/vfx/execution/rift/v004/open.jpg) · [与 v003 对照](../assets/vfx/execution/rift/v004/compare.jpg)。沿用双层形状，试让左侧星轨沿外缘向左偏折，金色椭圆略窄、略长。本版按外轮廓弧线重排近边缘的夜空采样，左上方加强向左的弯折，远处保持原星轨。内椭圆长半轴 1136 → 1196，短半轴 186 → 172，外层轮廓和张开节奏不变。沿用当时的夜空，仍无人物。运行 `node tools/vfx/execution-rift-v004.mjs` 重建。

**裂隙 v003 对照** · [动画](../assets/vfx/execution/rift/v003/rift.mp4) · [张开大图](../assets/vfx/execution/rift/v003/open.jpg) · [与 v002 对照](../assets/vfx/execution/rift/v003/compare.jpg)。按用户对参考的观察试作双层结构。外层黑色空洞先张开，星轨沿外缘偏折，模拟引力透镜的视觉效果。内层金色椭圆向右偏，稍后张开，左端自然露出黑色尖角。此为复刻方法，未确认参考原作的实现。沿用极慢速夜空、5.2 秒时序，不加人物。运行 `node tools/vfx/execution-rift-v003.mjs` 重建。

**裂隙 v002 对照** · [动画](../assets/vfx/execution/rift/v002/rift.mp4) · [张开大图](../assets/vfx/execution/rift/v002/open.jpg) · [与 v001 对照](../assets/vfx/execution/rift/v002/compare.jpg)。本稿优先加强裂隙附近的星轨扭曲，暂不加人物。沿用当时的夜空和 5.2 秒时序。上缘星轨向开口收拢，下缘单独拉成回弯，左端暗尖与开口连成一体。已有的金光略降高亮，沿裂隙柔化云纹。运行 `node tools/vfx/execution-rift-v002.mjs` 重建。未接入游戏。

**裂隙 v001 对照** · [视频](../assets/vfx/execution/rift/v001/rift.mp4) · [四帧预览](../assets/vfx/execution/rift/v001/preview.jpg) · [张开大图](../assets/vfx/execution/rift/v001/open.jpg)。沿用极慢速夜空，先单做斩开和椭圆扩张。直接逐帧读取 night/v003/drift.mp4。试用左下至右上的切口，约 0.76 秒起斩，1.02 秒贯通，4.47 秒完全张开。左右端不对称，左端留暗尖，右端延伸出画。星轨沿开口弯曲，内部显露两层金云。1080p，30 fps，5.2 秒无声，无人物、地面或后续命中。运行 `node tools/vfx/execution-rift-v001.mjs` 重建，`--still` 用夜空首帧快速看构图。未接入游戏。

**纯夜空 v003 画面试验，转速更新见裂隙 v006** · [极慢速预览](../assets/vfx/execution/night/v003/drift.mp4) · [原尺寸静帧](../assets/vfx/execution/night/v003/sky.png) · [旧速度对照](../assets/vfx/execution/night/v003/sky.mp4)。本稿采用 v001 星轨配 v002 光雾，试用只有仔细看才能察觉转动的速度。画面不变，速度为旧 v003 的 1/100，主层 160 分钟、副层 80 分钟一圈。预览为前 12 秒，不能直接首尾循环。运行 `node tools/vfx/execution-night-v003.mjs` 重建。裂隙 v001 至 v005 曾采用此速度。

**纯夜空 v002 对照** · [动画](../assets/vfx/execution/night/v002/sky.mp4) · [原尺寸静帧](../assets/vfx/execution/night/v002/sky.png)。本稿尝试丰富星轨粗细和明暗，加强左侧蓝紫光雾并减速。v002 让同一条星轨沿弧线收细、局部增亮，调整疏密，左侧增加分层雾光。两层转速试降至原来的三分之一，分别为 24 秒和 12 秒一圈。全片 1080p、30 fps、24 秒循环，尚未替换场景。运行 `node tools/vfx/execution-night-v002.mjs` 重建，追加 `--still` 仅出图。

**纯夜空 v001 对照** · [动画](../assets/vfx/execution/night/v001/sky.mp4) · [原尺寸静帧](../assets/vfx/execution/night/v001/sky.png)。用户要求先单看参考夜空。试用 2D 偏心椭圆轨道和两层不同转速的拖尾，中心靠下，左侧亮，右侧渐暗。无人物、裂隙、地面或界面。1080p，30 fps，8 秒循环。运行 `node tools/vfx/execution-night-v001.mjs` 重建，追加 `--still` 仅出图。

[v003 视频](../assets/vfx/execution/scene/v003/scene.mp4) · [蓄势大图](../assets/vfx/execution/scene/v003/wind.jpg) · [开天大图](../assets/vfx/execution/scene/v003/open.jpg)。1920×1080，30 fps，5.7 秒无声。沿用剪影和挥剑时序。试将旋涡中心压到地平线附近，左侧星轨更亮。裂隙左端在画内收拢，右端延伸到画外，开口拉弯周围星轨，露出金色云层。地面试用有积水的岩面。场景待选，未接入。运行 `node tools/vfx/execution-sky-v003.mjs` 重建，追加 `--stills` 可只出静帧。

[v002 视频](../assets/vfx/execution/scene/v002/scene.mp4) · [四帧预览](../assets/vfx/execution/scene/v002/preview.jpg)。本版试用群山、水面和上挑动作，星轨加速后出现细金线，停顿后上下两片天空分离。5.7 秒无声，止于裂隙张开。保留本地 scene/v001 对照。未接入游戏，触发条件未定。

在项目根目录运行 `node tools/vfx/execution-sky.mjs` 可重建样片，依赖本机 rig-analysis 下的 Canvas 和 FFmpeg。

<a id="void-wings"></a>
## 虚空形态 · 星翼

用户选定 v001 两侧星尘，v002 仅留对照。见 [0.2.24 实战记录](09-game.md#void-live)。

**衔接试稿**　[再次施放能力牌](../assets/vfx/void/v001/recast.gif)演示剩余两次变一次。交互页选择「再次打出能力牌」可切换初始次数。常驻星翼随 v032 展臂张开，收手后回到对应余量的翼展，全程保留翼膜和两侧星尘。预览扣次时间为模拟。用 `node tools/vfx/void-v001.mjs --reuse --recast` 重建。

**游戏接入**　未开启形态时普通能力沿用原帧。首次开启及形态期间的能力使用无翼 v032 人物帧和独立翼层。再次打出虚空形态也复用同一对翼。翼膜由 `tools/game/void.mjs` 从预览导出，星图锚点随帧保存。运行时 `mod/VoidWings.cs` 独立更新计数星与两侧星尘，变龙跟随人物淡出，死亡隐藏。

剩余次数读取游戏 0.114.0 的 `VoidFormPower.Amount` 和内部 `cardsPlayedThisTurn`。游戏升级后需复核私有字段与原版特效节点。翼面最多显示四对亮星，超出四次仍显示四对，不修改实际免费次数。

### v002 翼下落星

按用户建议，将两侧光点移到双翼整条下缘。每侧四段翼膜弧线都会漏出星尘，粒子按脱离时的翼形确定起点，随后独立下落、渐隐。翼形、计数星和人物动作沿用 v001。已检查本地预览，尚未接入游戏。

[交互预览](../design/GPT-void-v002.html) · [局部动图](../assets/vfx/void/v002/cycle.gif) · [原速全景](../assets/vfx/void/v002/cycle.mp4) · [五剑同场](../assets/vfx/void/v002/swords.mp4)。重建时运行 `node tools/vfx/void-v001.mjs --v002`。

### v001 两侧星尘

沿用 v032 展臂觉醒，收手后保留双翼，人物继续使用现有动作。以下链接为离线预览。

[交互预览](../design/GPT-void-v001.html) · [局部动图](../assets/vfx/void/v001/cycle.gif) · [原速全景](../assets/vfx/void/v001/cycle.mp4) · [五剑同场](../assets/vfx/void/v001/swords.mp4)

- 预览将 v032 人物与龙翼分层，复用翼骨轮廓。展翼时翼膜转为深紫星空，收手后半展，星云和翼缘尘点缓慢移动。
- 每次免费出牌对应左右各一颗亮星。施放当回合先收拢，下回合由内向外点亮。消耗时从外向内熄灭，用尽后双翼变暗、收窄，保留星空。计数星已避开待机时的掌心星象仪。
- 页面可固定 0 至 4 次，切换待机、握掌、翻掌、调星、拂袖，叠加五剑检查遮挡。已检查浏览器交互和录像转场。演示按时间模拟次数，省略攻击和格挡牌效。四次是本稿的展示上限。

运行 `node tools/vfx/void-v001.mjs` 重建本地素材，依赖现有动作帧、环绕剑 v001 素材和打击 v007 场景。加 `--reuse` 可复用人物图集，`--still` 跳过录像。v032 的 `--body-only` 仅供分层导出，默认仍绘制原翼。

<a id="form-reference"></a>
## 虚空形态 · 常驻效果参考

用户确定沿用能力施放 v032，重点是施放后的常驻表现。造型尚未选定，0.2.23 未改动。

[常驻对照动图](../references/forms-study/states.gif) · [四种状态截图](../references/forms-study/states.png) · [施放截图](../references/forms-study/cast.png) · [原版完整录像](../references/forms-study/regent.mp4) · [Claude 完整录像](../references/forms-study/claude.mp4)

2026-12-08 在独立游戏副本用离线档 40004 录制。原版储君未加载皮肤，愚者使用本地 ClaudeFool 0.9.9.3。测试辅助代码准备手牌，实际打出两张形态牌。对照动图按状态分段，左右时间独立。录像无声，仅作本地参考。

- **原版虚空形态**跟随储君头部，四道蓝白尖芒轻微浮动。实测免费次数从 2 变 1 时四道仍亮。用完时四道都保留，缩小变暗，背景光束和活跃粒子减弱。下个己方回合恢复。源码 `VoidFormPower` 和 `NVoidFormVfx` 通过可用状态切换粒子、辉光与尖芒尺寸，缩放范围为 0.7 到 1。尖芒数量固定。
- **Claude 神话形态**施放时有金色日轮、光环和大牌。收势后仅留下五张绕上身缓慢转动的塔罗牌，分人物前后层。测试中将手中塔罗牌从 0 张改为 1、3、2 张，对应数量的虚影变亮。背后的牌可能被人物挡住。参考场景 `fool.tscn` 的 `mythic_form_power` 分支按手中塔罗数量点亮，最多五张，角速度约 0.45 弧度每秒。

两者都让常驻造型在失去高亮后继续存在。[星翼 v001](#void-wings)沿用这一点，并试用成对亮星表示剩余免费次数。

<a id="stardust"></a>
## 星尘 v001 · 背后逐星飞射（已选定并接入）

[交互预览](../design/GPT-stardust-v001.html) · [六段换敌](../assets/vfx/stardust/v001/six.mp4) · [半速](../assets/vfx/stardust/v001/six.gif) · [远敌单发](../assets/vfx/stardust/v001/one.mp4) · [近敌四连](../assets/vfx/stardust/v001/focus.mp4) · [十六段快射](../assets/vfx/stardust/v001/rapid.mp4)

用户选定简化方向。龙娘用 v028 握碎星象仪，星星从背后不同位置沿不同曲线迅速飞出。每颗星只在轮到它发射时出现，不预先铺满。v001 试用暖金、银白、淡紫四芒星，起点照亮背部，尾迹带细尘，命中时局部迸散。可换轨迹、锁定近远目标或模拟随机换敌。重播保留同组轨迹，方便逐帧比较。

预览首发在 125 ms，飞行 205 ms，可切换 85、145、300 ms 间隔。以上为试用参数。零段只握掌。运行 `node tools/vfx/stardust-v001.mjs` 重建并检查后续段数不会改变发射前画面。依赖本地打击 v007 底图和动作帧表。

用户选定 v001。0.2.21 在 mod/Dust.cs 中实时绘制，每段前摇只生成当颗星。每五发轮换五种弧线，每颗另加起点和控制点偏移。前半程先飞，原版选敌后平滑修正后半程。视觉随机独立于战斗随机，允许连续命中同一敌人。保留原版段数修正、伤害和结算节奏。原版展示牌可能遮住轨迹中段。

0.2.22 更新持续施法。单发保留 v028 全程，多段从第二发起切到实时握拳骨骼，保留原待机的呼吸、眨眼、衣发和尾巴。连射结束后松手，星象仪淡入。切到实时骨骼后使用出星位置的光晕和轻微提亮，避免旧帧描边与动态轮廓错位。

[新版 50 段实录](../assets/game/0.2.22/stardust-50.mp4) · [左右对比](../assets/game/0.2.22/compare.mp4) · [实时握拳实测](09-game.md#stardust-live) · [初版时序](09-game.md#stardust)

<a id="supermassive"></a>
## 超质量体 v003 · 聚岩坍缩（已接入 0.2.23）

用户选定 v003。游戏版沿用 v028，握掌和引爆对齐。目标的渲染图像被吸向斜上方，给原版伤害数字留出空间。岩球持续缩小，形成短暂黑洞，爆炸后目标落回原位。仅替换本牌原版斩击，保留音效、费用和伤害时序。[实战与时间差](09-game.md#mass-live)

### 离线原稿

[交互预览，可切换 v002](../design/GPT-supermassive-v003.html) · [原速](../assets/vfx/supermassive/v003/10.mp4) · [半速](../assets/vfx/supermassive/v003/hit.gif) · [三档对照](../assets/vfx/supermassive/v003/growth.gif)

按用户建议，岩球包住目标后继续吸入碎岩，体积逐渐缩小。岩壳被黑色核心吞没，留下细亮边和倾斜光环。储君握掌时核心炸开，冲击波和碎岩向外扩散。只改超质量体的试作，能力牌黑洞不变。

暂定约 380 ms 成球、690 ms 缩成小黑洞、820 ms 引爆。沿用 v028、单次命中和生牌规模上限。这些时间仅用于离线对照，游戏版已缩短蓄势。

运行 `node tools/vfx/supermassive-v003.mjs` 可重新导出。预览共用 v002 场景素材和岩壳绘制。

## 超质量体 v002 · 地爆天星（离线试作）

[交互预览，可切换 v001](../design/GPT-supermassive-v002.html) · [原速](../assets/vfx/supermassive/v002/10.mp4) · [半速](../assets/vfx/supermassive/v002/hit.gif) · [0、10、24 张对照](../assets/vfx/supermassive/v002/growth.gif)

用户偏向方案 A，先试做，尚未定稿。沿用 v028 握掌碎星。目标浮起，碎岩从地面和四周聚拢，拼成一颗包住目标的岩质星体。握掌时岩缝发亮，整颗星体向内压碎，短暂停顿后留下扩散的残环和落石。

预览暂定出牌后 420 ms 成球、530 ms 命中、顿挫约 63 ms。生牌数控制体量，24 张时视觉规模封顶。目标浮起和意图图标被遮挡均为预览模拟。实际结算同步和游戏内图层尚未验证。未改游戏绑定，能力牌黑洞保持原状。

运行 `node tools/vfx/supermassive-v002.mjs` 可重新导出。两版共用 v001 的场景拆层和绘制工具。

## 超质量体 v001 · 引力坍缩（离线试作）

[调节生牌数、目标和扭曲](../design/GPT-supermassive-v001.html) · [原速](../assets/vfx/supermassive/v001/10.mp4) · [半速](../assets/vfx/supermassive/v001/hit.gif) · [0、10、24 张对照](../assets/vfx/supermassive/v001/growth.gif)

用户决定只做超质量体，沿用攻击动作 v028 握掌碎星。能力牌黑洞保持原状。超质量体是单体一次伤害，生成牌只累计增伤，不播常驻效果。

试作参考 Beta 牌面的黑洞轮廓。暗幕出现后，银白、淡金和浅紫色吸积盘在目标身后展开。背景和星光向黑洞弯曲，碎岩向内汇聚。握掌时黑洞向目标收缩，短促震屏，细环消散。预览暂设 370 ms 命中、54 ms 顿挫。生牌数量连续影响半径和碎屑数，24 张仅为视觉上限，伤害计算不封顶。以上参数待选。

目前使用 Canvas 对离线战场底图分环采样，敌人和界面另行叠绘。未接入游戏，尚未验证实时屏幕扭曲、实际结算和原生震屏。运行 `node tools/vfx/supermassive-v001.mjs` 从本地打击 v007 底图与动作帧表重建预览素材。

<a id="lunar"></a>
## 月面射击 v003 · A 贯穿月环（已接入）

[同帧切换命中和光影](../design/GPT-lunar-v003.html) · [局部半速对照](../assets/vfx/lunar/v003/compare.gif) · [A 贯穿月环](../assets/vfx/lunar/v003/ring.mp4) · [B 月岩崩裂](../assets/vfx/lunar/v003/burst.mp4)

用户认可银紫方向，希望探索星芒以外的命中和光影。A 沿射线打出断环和向后飞散的碎屑，B 向两侧掀起月岩。两者末段放大。月面和命中点分别照亮龙娘两侧并投影，敌人嵌在背景中，脚下用近似阴影。选星芒并关闭动态光影可对照 v002。用户选定 A。0.2.20 已接入并通过[离线实测](09-game.md)，见[四段实录](../assets/game/0.2.20/lunar.gif)。游戏按实际命中生成断环，保留原音效、费用和结算。B 留作对照。运行 `node tools/game/lunar.mjs <资源目录>` 导出分层素材，常规构建自动调用。预览沿用 v002 场景，运行 `node tools/vfx/lunar-v003.mjs` 重建影片。

## 月面射击 v002 · 银紫月面（离线预览）

[同帧切换配色](../design/GPT-lunar-v002.html) · [上方银紫、下方青白](../assets/vfx/lunar/v002/compare.gif) · [四段原速](../assets/vfx/lunar/v002/four.mp4) · [单段](../assets/vfx/lunar/v002/one.mp4) · [八段快射](../assets/vfx/lunar/v002/eight.mp4)

用户认为原版卡面的青白色与龙娘不搭。v002 试用礼服的灰紫暗面、银白束芯和淡紫光晕，月缘、月核和少量星屑用暖金呼应星象仪。只改配色，沿用下方 v001 的构图和时序。配色沿用至 v003 A。运行 `node tools/vfx/lunar-v001.mjs --v002` 重建，保留 v001 四段录像以生成上下对照。已核对 v001 八张采样图与修改前一致。

### v001 · 螺旋月面（青白对照）

[交互预览](../design/GPT-lunar-v001.html) · [近敌四段](../assets/vfx/lunar/v001/four.mp4) · [四段半速](../assets/vfx/lunar/v001/four.gif) · [远敌一段](../assets/vfx/lunar/v001/one.mp4) · [远敌八段快射](../assets/vfx/lunar/v001/eight.mp4)

用户希望先试持续照射和逐段炮击结合的方案。参考原版卡面的青白光束与螺旋月面，握掌一次后由左上方月球持续瞄准单个目标。每段亮波沿细束前进，命中时溅起蓝灰碎岩。末击略大，随后光束收细、月面淡出。造型和时序待选。

本地 LunarBlast 源码按本回合本人已完成的技能牌次数计算基础段数，每段 4 点，升级为 5 点。预览首击暂取 240 ms，间隔可选 180、300、420 ms，可试 0、1、2、4、8、16 段及近远敌。关闭持续细束可比较纯脉冲。零段只示意人物动作。敌人和血量为静态底图，震屏为模拟。尚未接入或实测，后续需按实际段数、提前击杀和出牌遮挡核对。

运行 `node tools/vfx/lunar-v001.mjs` 重建，依赖本地打击 v007 底图和帧表。浏览器已检查段数、近远切换、持续细束、震屏开关和末击定位。

<a id="radiate"></a>
## 辐射 v001 · 脉冲星（已接入）

[交互预览](../design/GPT-radiate-v001.html) · [四波原速](../assets/vfx/radiate/v001/four.mp4) · [四波半速](../assets/vfx/radiate/v001/four.gif) · [双波对照，上方辐射、下方恒星脉冲](../assets/vfx/radiate/v001/compare.gif)

用户希望沿用星界脉冲、星灭的演出，只更换中心。用户选定蓝白脉冲星，两极光束随自转摆动，爆发时伸长。保留 v003 的引星、收缩、银白淡金波面、折射、双方残影和地面反馈。见 [0.2.17 实测](09-game.md)和[八段实录](../assets/game/0.2.17/radiate.gif)。

本地 Radiate 源码按本回合本人获得的星辉总量计算全体攻击段数。每段基础 3 点，升级为 4 点。预览只引星一次，可模拟 0、1、2、4、8 段，零段仅示意人物动作。预览间隔为 370 ms。游戏版在首次实际攻击时引星，每段只发一圈，按实际命中分别绘制敌人残影。已消退的波逐次释放。零段不生成星体。

运行 `node tools/vfx/radiate-v001.mjs` 重建，依赖本地打击 v007 底图和帧表。抽查原恒星脉冲单波、双波共 12 帧，与 v003 原图一致。

<a id="seven-stars"></a>
## 七星 v006 · 七轨落星

用户选定 v006。0.2.18 首次接入，0.2.19 将落点下移至敌人脚下附近。用户确认七组晶簇之间上下左右略有错落即可，保留固定相对分布，无需每次出牌随机，见[实战记录](09-game.md)和[实机动图](../assets/game/0.2.19/seven.gif)。每段攻击前沿对应轨道落星，首个目标命中时震碎上一簇，同段其他目标共用这次演出。末击短暂停留，提前结束也会收尾。保留原版音效、费用与伤害。下方是离线设计对照。

[原速](../assets/vfx/seven-stars/v006/combat.mp4) · [半速](../assets/vfx/seven-stars/v006/slow.gif)

用户认为末击晶簇留存过久。v006 只将末簇的缓慢舒展阶段从 560 毫秒缩至 120 毫秒，约提前 0.44 秒崩解。前六次连锁、末击生长和碎片飞散速度沿用 v005。运行 `node tools/vfx/seven-stars-v001.mjs --v006` 重建预览。游戏导出用 `--game` 和资源目录，已纳入构建。

### 七星 v005 对照

[原速](../assets/vfx/seven-stars/v005/combat.mp4) · [全程半速](../assets/vfx/seven-stars/v005/slow.gif) · [局部五倍慢放](../assets/vfx/seven-stars/v005/detail.gif)

用户希望下一颗流星落下时崩碎上一簇，各波晶簇接近末击大小。v005 将七簇统一到 v004 末击尺寸，保持陨石、烟尘和落点。前六簇长成后等下一次撞击，按距新落点的距离在 48 毫秒内依次断裂，断片朝远离落点的方向飞，裂口溅出小碎片。最后一簇沿用 v004 的停留和自然崩解。预览按下一击的预定时刻触发，实战接入时需跟随实际命中并处理提前结束。运行 `node tools/vfx/seven-stars-v001.mjs --v005` 重建主预览。尚未接入游戏。

### 七星 v004 对照

[原速](../assets/vfx/seven-stars/v004/combat.mp4) · [半速](../assets/vfx/seven-stars/v004/slow.gif) · [多组共存](../assets/vfx/seven-stars/v004/1760.jpg)

用户希望延长晶簇停留时间。v004 给晶簇单独计时，沿用 v003 的生长速度，长成后约 0.56 秒内缓慢舒展，再按落地顺序崩解。七次撞击仍间隔 205 毫秒，约三到四组晶簇可以同时立在场上，密集时会短暂遮住敌人。陨石、烟尘和细碎飞屑的节奏不变。运行 `node tools/vfx/seven-stars-v001.mjs --v004` 重建。尚未接入游戏。

### 七星 v003 对照

[原速](../assets/vfx/seven-stars/v003/combat.mp4) · [半速](../assets/vfx/seven-stars/v003/slow.gif) · [落地晶簇](../assets/vfx/seven-stars/v003/610.jpg)

用户要求保持 v002 陨石，大幅加大落地晶簇和烟尘。v003 保留飞行、尾迹、落点和节奏。晶簇以地面为基准，宽度放至 2.05 倍，高度放至 2.35 倍，左右交替翻转。每侧烟尘从 5 团增至 9 团，分两层向外翻卷。运行 `node tools/vfx/seven-stars-v001.mjs --v003` 重建。尚未接入游戏。

### 七星 v002 对照

[原速](../assets/vfx/seven-stars/v002/combat.mp4) · [半速](../assets/vfx/seven-stars/v002/slow.gif) · [轨道显现](../assets/vfx/seven-stars/v002/180.jpg)

用户要求缩小陨石，取消提前显现的七颗小星。v002 试用原尺寸的 65%，尾迹和结晶同比缩小。开场只显现轨道，陨石沿轨道直接入场。保留七次落点、贴地波范围和末颗稍大的安排。运行 `node tools/vfx/seven-stars-v001.mjs --v002` 重建。尚未接入游戏。

### 七星 v001 对照

[原速](../assets/vfx/seven-stars/v001/combat.mp4) · [半速](../assets/vfx/seven-stars/v001/slow.gif) · [七星显现](../assets/vfx/seven-stars/v001/180.jpg)

用户希望沿用单颗陨石的思路，显现七条角度和半径不同的椭圆，让七颗星从不同位置和方向撞入敌方区域。原版 SevenStars 对全体敌人连续攻击七次，基础每段 7 点，升级只降低能量费用。每次落星对应一次全体攻击，星数固定。

试演沿用 v028 握掌和 v021 陨石、结晶与崩解。七条轨道以储君为中心，七颗星先亮起，轮到哪颗就点亮对应轨道，落地后该轨道渐隐。落点左右交错，贴地波横扫敌区。末颗放大收尾。首击 470 毫秒，间隔 205 毫秒，末击 1700 毫秒。这些是预览参数，未核对实战时序。造型和节奏待确认，尚未接入。运行 `node tools/vfx/seven-stars-v001.mjs` 重建预览。

<a id="minion-study"></a>
## 仆从牌原版核对与 Dot 试演

**用户决定**　三张执行牌沿用前指遣使 v036。仆从捐躯不加专属特效，实际得盾沿用天球 v004。两张攻击选定白星 Dot v001，共用翻滚俯冲，保持可爱，不加强打击感。0.2.16 已接入并[实测](09-game.md)。打击约 0.2 秒，俯冲约 1 秒。下表试演列记录早期对照。保留原版卡面。

**原版实测**　游戏 0.114.0，离线单人，普通牌各打一次。时间从出牌算到伤害结算。[三张原画](../references/minion-original/cards.jpg)按表格顺序排列。另见[原速实录](../references/minion-original/combat.mp4)、[攻击慢放](../references/minion-original/attacks.gif)和[俯冲三张姿态](../references/minion-original/poses.jpg)。本机参考不随包发布。

| 牌 | 实录与原版代码核对 | 试演处理 |
|---|---|---|
| 仆从打击 | 目标出现斩痕，约 0.20 秒造成 6 点伤害，随后抽 1 张。没有飞行仆从 | 低弧快扑，预览提前伸指 |
| 仆从俯冲 | 仆从腾空、翻滚、下冲，带尾迹、冲击环和轻震，约 1.02 秒造成 11 点伤害 | 同一 Dot 走高弧，翻身下砸 |
| 仆从捐躯 | 获得 7 点格挡 | 沿用现有表现 |

原版 MinionStrike 调用 vfx_attack_slash。只有 MinionDiveBomb 创建 NMinionDiveBombVfx，场景飞行时长为 1 秒。游戏版分别替换斩痕和俯冲节点，避免重复播放，保留原结算和抽牌时机。

**离线草稿 v001**　参考 [OpenAI 首次介绍](https://openai.com/index/introducing-dots/)和[后续展示](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/)中的不同形象，用平涂重绘了[白星](../assets/vfx/minion/v001/star.mp4)和[蓝色贝雷帽](../assets/vfx/minion/v001/beret.mp4)。均先打击后俯冲，目录内同名 GIF 为半速。蓝帽与低弧快扑仅留作对照。备齐本机 v036 导出帧、预览背景和 rig-analysis 依赖后，在仓库根目录运行 `node tools/vfx/minion-v001.mjs` 重建试演。

## 早期规划与接入记录

2026-12-08。**用户决定保留当前防御特效，其余战斗特效重做。** 以 0.2.0 已完成的十种人物动作为基础。0.2.12 已接入两张白龙吐息、两张螺旋星矛、三张锤击、两张恒星脉冲、两张空间切割、五张星光射击、五张单颗陨石、流星雨和五张白龙坠击。[单体坠击实录](../assets/game/0.2.12/combat.mp4) · [群体坠击实录](../assets/game/0.2.5/combat.mp4) · [游戏端差异和测试](09-game.md)。后续分批安排为建议。

## 星辉增减暂留 UI 阶段

用户倾向将高频得星、耗星反馈集中在星辉计数器。当前保留原版资源显示，暂停制作角色周围的通用得星、耗星特效。后续 UI 阶段再讨论计数器表现。黑洞群伤、群星之子得盾等实际效果独立处理。此项仅记录规划，0.2.14 未改星辉。

## 通用格挡与铸造分工

0.2.14 起仅手动打出防御类牌且本次直接给自己格挡时翻掌。起手加快，掌前环和天球约在 0.16 秒同步成形。能力、跨回合和自动出牌得盾时只播放天球。

0.2.13 已接通[通用格挡 v004](09-game.md)。格挡跟随受益的换肤储君。用户决定铸造与君王之剑合并制作，由剑的独立模型表现生成和强化。铸墙等同时得盾和铸造的牌分别触发两项反馈，人物只做一次出牌动作。0.2.15 接入碎星与铸造。

<a id="blade-study"></a>
## 君王之剑 · 碎星 v002（已接入 0.2.15）

[实机精选](../assets/game/0.2.15/highlights.mp4) · [测试与限制](09-game.md) · [运行时代码](../mod/Blades.cs)

以下保留各次离线设计记录。游戏采用环绕 v002、铸造 v002、单体 v004、群攻 v003。每名储君共享一组悬浮剑，按未消耗、非临时副本的有效剑牌中最高基础伤害分档。10、25、40、60、80 对应一至五把。攻击按追踪之刃状态选择，即使只剩一个敌人也保留群攻。剑圣重放跳过重复演出。保留卡面强化、音效、伤害数字和受击动作，按伤害来源去掉君王之剑的通用橙色火花。

### 环绕 v002 · 水平悬浮与增剑（已接入）

[交互调节](../design/GPT-blade-orbit-v002.html) · [一至五剑](../assets/vfx/sovereign/orbit/v002/growth.mp4) · [五剑原速](../assets/vfx/sovereign/orbit/v002/five.mp4) · [左旧右新](../assets/vfx/sovereign/orbit/v002/compare.mp4)

用户偏好多剑，要求剑身保持水平，认为旧版在战斗尺寸下偏细长。用户选定 720p 总长 150 像素、剑面宽度滑杆 160%，保留分节和星形镂空。取消摆角，沿用环绕、前后遮挡与轻微升降。新增剑在空隙中淡入，其余剑平滑移到等距位置。

用户提出随铸造增至五把。本页离线演示每 2.5 秒加一把，游戏改按实际铸造量增剑。先运行 node tools/vfx/blade-float.mjs 生成共用待机和贴图，已有 v001 待机可加 --texture 仅补高分辨率贴图，再运行 node tools/vfx/blade-growth.mjs。

### 追踪之刃群攻 v003 · 仅保留区域切割（已接入）

[分段回放](../design/GPT-blade-aoe-v003.html) · [原速](../assets/vfx/sovereign/aoe/v003/dimension.mp4) · [三倍慢放](../assets/vfx/sovereign/aoe/v003/slow.mp4) · [动图](../assets/vfx/sovereign/aoe/v003/dimension.gif)

按用户要求取消逐敌命中闪光、星芒和碎片。沿用 v002 的十道切痕和画面错位。每道切痕两侧沿切线反向滑动，位移叠加到同一张场景图上，影响敌人和背景。720p 预览的位移区域为 x 576–1279、y 64–543，边缘渐弱，区域外仅显示线条。血条、意图和手牌不参与错位。运行 node tools/vfx/blade-attack.mjs --aoe 重建原速视频。

### 追踪之刃群攻 v002 · 暗幕渐隐与全区域切割（离线试作）

[分段回放](../design/GPT-blade-aoe-v002.html) · [原速](../assets/vfx/sovereign/aoe/v002/dimension.mp4) · [三倍慢放](../assets/vfx/sovereign/aoe/v002/slow.mp4) · [全屏动图](../assets/vfx/sovereign/aoe/v002/dimension.gif)

用户指出 v001 暗幕在地面与手牌区出现硬边，敌人高度也会变化。v002 使用连续渐变，暗幕从战场中部向下减弱，到手牌区消失。九道斜切和终结横切按敌方整片空间布置，只有局部命中闪光和碎片跟随目标。保留 v001 节奏。当前仍为双敌场景，未实测其他阵容。运行 node tools/vfx/blade-attack.mjs --aoe --aoe-v002 重建原速视频。

### 追踪之刃群攻 v001 · 次元斩（离线试作）

[分段回放](../design/GPT-blade-aoe-v001.html) · [原速](../assets/vfx/sovereign/aoe/v001/dimension.mp4) · [三倍慢放](../assets/vfx/sovereign/aoe/v001/slow.mp4) · [动图](../assets/vfx/sovereign/aoe/v001/dimension.gif)

用户希望五剑消失、压暗画面，在敌方连续叠加空间切割。剑圣增加段数时，同一次出牌只播放一次完整演出。源码中君王之剑以 SeekingEdgePower 判定群攻，HitCount 控制段数。后续接入应按群攻状态选演出，即使只剩一个目标也沿用群攻。实际伤害与附加格挡沿用游戏结算。

本次试作沿用 v039。收臂时五剑收成白线消失，起手后 0.205 秒开始九道交错斜切，约 0.545 秒横切两敌并短暂顿挫。画面按多条裂痕累计错位，随后复合、恢复亮度，剑在轨道上凝实。切痕数量与伤害段数独立。当前为固定双敌、五剑、无声预览，未验证实机时序、不同敌阵与剑圣。运行 node tools/vfx/blade-attack.mjs --aoe --aoe-v001 重建原速视频。

### 出剑 v004 · 银白光（用户选定，已接入）

[分段回放](../design/GPT-blade-attack-v004.html) · [原速](../assets/vfx/sovereign/attack/v004/rift.mp4) · [五剑半速](../assets/vfx/sovereign/attack/v004/five.gif)

飞行拖尾、贯穿闪光、晶片和余辉改为银白色，降低外层光晕的不透明度。保留淡紫剑身、蓄势与归位配色、细裂痕和错位时序。运行 node tools/vfx/blade-attack.mjs 默认生成本版视频。

### 出剑 v003 · 细裂痕（离线试作）

[分段回放](../design/GPT-blade-attack-v003.html) · [原速](../assets/vfx/sovereign/attack/v003/rift.mp4) · [五剑半速](../assets/vfx/sovereign/attack/v003/five.gif)

按用户反馈，空间切割只保留错位、复合和一条两端渐细的白痕，720p 中央约 1 像素宽。删除切割附带的金蓝裂口、光晕、闪光与粒子。剑自身的白紫光轨、命中晶片、贯穿和归位沿用 v002。仅调整君王之剑。运行 node tools/vfx/blade-attack.mjs --v003 生成本版视频。

### 出剑 v002 · 贯穿出屏与空间切割（离线对照，待确认）

[分段切换](../design/GPT-blade-attack-v002.html) · [A 直接贯穿](../assets/vfx/sovereign/attack/v002/plain.mp4) · [B 空间切割](../assets/vfx/sovereign/attack/v002/rift.mp4) · [同步对照，上 A 下 B](../assets/vfx/sovereign/attack/v002/compare.mp4)

两版均沿用 v039、原轨道凝实和单次命中。剑贯穿后沿各自方向飞出画面，光痕随后消退。B 复用空间切割 v001 的裂隙、错位与闭合，沿其中一条实际剑路展开，五剑共用一道裂隙。演示中剑路可穿过其他敌人和底部界面，只有首个目标模拟命中。未接游戏。

运行 node tools/vfx/blade-attack.mjs --v002 生成 B，加 --plain 生成 A，加 --v001 重建上一版。

### 出剑 v001 · 拂袖齐发（离线试作，待确认）

[分段回放](../design/GPT-blade-attack-v001.html) · [原速](../assets/vfx/sovereign/attack/v001/attack.mp4) · [三倍慢放](../assets/vfx/sovereign/attack/v001/slow.mp4)

前 3 秒单剑，后 3 秒五剑。沿用 v039 拂袖与水平环绕，起手时各剑就地转向、后撤、晶体吸合。约 0.20 秒发射，五剑最多错开 22 毫秒，约 0.31 秒汇聚。命中共用一次闪光、短暂停顿、震屏、晶片和光环。穿过目标后化为星光，在轨道上重新凝实。仅模拟单目标一次命中，敌人静止，无音效。未验证实际结算同步、群攻和重放。

运行 node tools/vfx/blade-attack.mjs --v001 可重建原速视频和关键帧。依赖环绕 v001 素材与 tools/game/motions.mjs 生成的 .godot/game-build/motion-frames/sweep 透明帧。

### 铸造 v002 · 暖白光（用户选定，已接入）

[分段回放](../design/GPT-blade-forge-v002.html) · [完整战场](../assets/vfx/sovereign/forge/v002/forge.mp4) · [局部动图](../assets/vfx/sovereign/forge/v002/forge.gif)

首次凝剑、普通重铸和增剑均以本版为准，v001 留作对照。本版将凝剑星光、断缝、扫光和火花调为暖白，保留金色剑柄和淡紫晶体。时序、尺寸和增剑规则沿用 v001。运行 node tools/vfx/blade-forge.mjs 默认生成本版视频。

### 铸造 v001 · 金光对照

[分段回放](../design/GPT-blade-forge-v001.html) · [完整战场](../assets/vfx/sovereign/forge/v001/forge.mp4) · [局部动图](../assets/vfx/sovereign/forge/v001/forge.gif)

运行 node tools/vfx/blade-forge.mjs --v001 重建 720p、60 fps 无声视频。沿用环绕 v002 尺寸，按原图断缝拆为三段。首次从四芒星凝成，普通重铸在约 0.13 秒吸合，再扫光、回弹。新增剑在最大空隙凝聚，连续两把相隔 0.12 秒。演示依次铸造 +7、+7、+8、+10、+40、+7，覆盖首次、普通、逐次增剑、三到五剑和满档重铸。未接游戏事件、音效或真实多牌判定。

试用规则：有剑时按基础伤害 10、25、40、60、80 显示一至五把，对应从初始 10 点起累计铸造 0、15、30、50、70。多张剑牌共用一组，取仍有效的最高基础伤害。普通铸造让晶体短暂合拢、亮起再分开，跨档时在轨道空位凝成新剑。沿用现有角色动作和出牌时序。

### 环绕 v001 · 对照

[环绕 v001 交互预览](../design/GPT-blade-orbit-v001.html) · [单剑](../assets/vfx/sovereign/orbit/v001/1.mp4) · [三剑](../assets/vfx/sovereign/orbit/v001/3.mp4) · [五剑](../assets/vfx/sovereign/orbit/v001/5.mp4) · [左单右三，轨道两倍速](../assets/vfx/sovereign/orbit/v001/compare.mp4)

用户选定碎星 v002，保留原版环绕方向。预览使用 rig/v021 动态待机、掌心星象仪 v004 和选定原画。按原版路径及每秒 60 路径单位采样，约 21.86 秒一圈，近似初始位置偏移与前后换层。剑长暂取 720p 下 178 像素，轻微升降和摆角为预览参数。多剑等间距，共用尺寸。场景和界面静止。运行 node tools/vfx/blade-float.mjs 重建视频和预览素材。

单剑或多剑尚未决定。用户提出已有剑时可避免重复生成，具体牌与显示数量的关联待讨论。未修改游戏、铸造、成长或攻击。


用户偏好 v001 第 5 款，要求移除两侧悬浮碎片。[碎星 v002](../assets/vfx/sovereign/design/v002/shattered-star.png) 保留三段浅紫晶体与四芒星镂空。仅为静态造型稿。

## 君王之剑 · 造型 v001（对照）

用户偏好原版环绕，先试轮廓草图 B 与 C 之间的修长大剑，保持剑身与剑尖笔直。ImageGen 两张概念板均从上到下编号。[第一组](../assets/vfx/sovereign/design/v001/court.png)为 1 王庭百合、2 星象仪、3 白龙双翼。[第二组](../assets/vfx/sovereign/design/v001/relics.png)为 4 日蚀、5 碎星、6 龙角。仅比较静态外观，未决定最终造型，暂不设计成长与攻击。下方交互页仍为早期轮廓。

## 君王之剑 · 轮廓讨论

用户偏好保留原版环绕方式，先比较形态。[动态对照](../design/GPT-blade-study.html) · [单剑](../assets/vfx/sovereign/study/1.png) · [三剑](../assets/vfx/sovereign/study/3.png)。六种轮廓采用统一配色，均为草图。路径取自原版场景，大小、锚点、姿态和层次为示意。数量切换仅供观察构图，未决定单张剑牌是否显示多把剑。运行 node tools/vfx/blade-study.cjs 重建静态图。未改游戏。

## 君王之剑与铸造 · 原版核对

2026-12-08。用户决定将铸造与独立剑模型一起设计。以下为本地源码、场景和既有录像核对。0.2.14 未替换剑，外观方案待讨论。

[首次与再次铸造，左初铸右强化](../references/sovereign-study/forge.gif) · [初铸](../references/sovereign-study/summon.mp4) · [强化](../references/sovereign-study/refine.mp4) · [出剑与回收](../references/sovereign-study/attack.mp4) · [原版贴图分层](../references/sovereign-study/layers.png)。均为本地研究参考，不进发布包。三倍慢放取自 0.2.0 和 0.2.9 的换肤实录，剑仍是原版。贴图分格单独缩放。

- [场景](../references/game-assets/scenes/vfx/sovereign_blade.tscn)挂在对应角色节点下。SpineSword 播 idle_loop 和 attack，SwordBone 跟随 blade 骨骼。实际剑身由 ScaleContainer 下的二维贴图、流动着色器、轮廓和粒子组成，另有拖尾、悬停区域和选中框。
- [铸造命令](../references/game-source/MegaCrit.Sts2.Core.Commands/ForgeCmd.cs)找不到未消耗的实体剑牌时生成一张，基础伤害 10，再加铸造量。判定是否生成和增加伤害使用不同的牌堆筛选，后者包含消耗堆。卡牌 UI 另走 NCardSmithVfx。新建场上节点用 forge 音效和前后两层火焰，已有节点用 refine 音效。
- [剑节点](../references/game-source/MegaCrit.Sts2.Core.Nodes.Vfx/NSovereignBladeVfx.cs)按铸造后剑牌 Damage.IntValue 更新。成长比例为伤害除以 200 后限制在 0 至 1，稳定缩放从 0.9 到 2。60 点切换 Hilt2 和配套星芒，充能粒子数量随比例增至 30。Detail 实际判断原始伤害是否达到 0.66，不能推断 132 点有第三形态。两种铸造都会在 0.05 秒内亮橙光并放大到新尺寸的 120%，迸火花，0.30 秒回落，橙光约 0.50 秒淡出。
- 待机沿 Path2D 以每秒 60 路径单位推进，多剑错开。悬停显示牌并暂停轨道推进。小剑按轨道前后换层，成长比例达到 0.6 后停止换层。越大越靠角色右侧并抬高。
- [剑牌](../references/game-source/MegaCrit.Sts2.Core.Models.Cards/SovereignBlade.cs)给储君人物动作约 0.25 秒，随后在伤害前回调发起攻击。剑约 0.08 秒后撤转向，0.05 秒冲向目标，拖尾约 0.20 秒消散，之后恢复待机并插值归轨。单体另挂大斩击和冲击，追踪之刃群攻仍只飞向首个可命中目标，配横向斩击。招架另结算格挡，剑圣加重放。弃牌仍留剑，消耗、变牌或主人死亡时缩小移除，从消耗堆取回可重建。
- 高伤害外观阈值、多剑和群攻按源码记录，本次未重新实测。后续替换建议保留卡牌关联、悬停、音效与结算，分别处理场上剑、命中与卡面反馈。人物沿用 v039。

<a id="breath"></a>
## 白龙吐息 · 动画 v007（已选定并接入）

霸权和葬送的普通、升级牌共用。近远敌从同一处起喷，白龙抬头向右扫射，沿途掀起结晶并依次炸开。按用户要求，游戏版保留战场背景和局部金光，不加夜空或全屏压暗。以下离线稿保留原背景，实际效果见[游戏实录](../assets/game/0.2.11/combat.mp4)。

[近敌原速](../assets/vfx/dragon-breath/v007/near.mp4) · [远敌原速](../assets/vfx/dragon-breath/v007/far.mp4) · [上 v007 下 v006](../assets/vfx/dragon-breath/v007/previous.mp4) · [逐帧预览](../design/GPT-dragon-breath-v007.html)

保留 v006 原有晶体，在扫射路径间插入更多晶片，目标前排补五片。新增晶片破裂时只带一枚小碎片，避免过多碎屑遮挡爆炸。运行 `node tools/vfx/dragon-breath-v001.mjs --v007` 重建。

## 白龙吐息 · 动画 v006（保留对照）

[近敌原速](../assets/vfx/dragon-breath/v006/near.mp4) · [远敌原速](../assets/vfx/dragon-breath/v006/far.mp4) · [上 v006 下 v005](../assets/vfx/dragon-breath/v006/previous.mp4) · [逐帧预览](../design/GPT-dragon-breath-v006.html)

按用户建议试加沿途结晶。沿用 v005 的头颈、激光和爆燃。按光束经过每个落点的时间掀起晶簇，复用陨石的晶片切面和断口。附近爆炸时顶部翻飞，根部回落，小碎晶散开。目标位置的晶簇更大，远敌扫射经过前排时缩小沿途晶体。运行 `node tools/vfx/dragon-breath-v001.mjs --v006` 重建。

## 白龙吐息 · 动画 v005（保留对照）

[近敌原速](../assets/vfx/dragon-breath/v005/near.mp4) · [远敌原速](../assets/vfx/dragon-breath/v005/far.mp4) · [上 v005 下 v004](../assets/vfx/dragon-breath/v005/previous.mp4) · [逐帧预览](../design/GPT-dragon-breath-v005.html)

按用户反馈继续加粗。白芯、金边和内层亮光宽度取 v004 的 1.5 倍，即 v003 的 1.95 倍。外层辉光范围和演出时序保持不变。运行 `node tools/vfx/dragon-breath-v001.mjs --v005` 重建。

## 白龙吐息 · 动画 v004（保留对照）

[近敌原速](../assets/vfx/dragon-breath/v004/near.mp4) · [远敌原速](../assets/vfx/dragon-breath/v004/far.mp4) · [上 v004 下 v003](../assets/vfx/dragon-breath/v004/previous.mp4) · [逐帧预览](../design/GPT-dragon-breath-v004.html)

按用户要求加粗激光。试将白芯、金边和紧邻光束的亮层加宽 30%，外围辉光范围、龙首动作、扫射和爆炸时序沿用 v003。运行 `node tools/vfx/dragon-breath-v001.mjs --v004` 重建。

## 白龙吐息 · 动画 v003（保留对照）

[近敌原速](../assets/vfx/dragon-breath/v003/near.mp4) · [远敌原速](../assets/vfx/dragon-breath/v003/far.mp4) · [半速近远对照](../assets/vfx/dragon-breath/v003/distance.mp4) · [上 v003 下 v002](../assets/vfx/dragon-breath/v003/previous.mp4) · [逐帧预览](../design/GPT-dragon-breath-v003.html)

按用户要求取消下颌独立动作。龙首从探入到退场始终使用完整张口原画，保留 v002 的颈部弯曲、扫射和追爆。运行 `node tools/vfx/dragon-breath-v001.mjs --v003` 重建。

## 白龙吐息 · 动画 v002（保留对照）

[近敌原速](../assets/vfx/dragon-breath/v002/near.mp4) · [远敌原速](../assets/vfx/dragon-breath/v002/far.mp4) · [半速近远对照，上近下远](../assets/vfx/dragon-breath/v002/distance.mp4) · [上新版下旧版](../assets/vfx/dragon-breath/v002/previous.mp4) · [逐帧预览](../design/GPT-dragon-breath-v002.html)

按用户意见统一起喷位置，保留入场张口，取消退场合嘴。颈根先动，颈中段拱起，后颈随龙首向右上方伸展。用曲线驱动颈部网格，头骨保持原形。两种距离均从预览坐标（468，450）向下起喷，再向右扫至目标。远敌扫程更长，光束经过前排时由前排遮挡，最大爆炸只落在目标处。两版终爆时刻均为 530 毫秒，尚未接入游戏。

运行 `node tools/vfx/dragon-breath-v001.mjs --v002` 重建，沿用 v001 原画。新旧对照依赖本地 v001 近敌视频。

## 白龙吐息 · 动画 v001（保留对照）

[近敌原速](../assets/vfx/dragon-breath/v001/near.mp4) · [半速](../assets/vfx/dragon-breath/v001/near.gif) · [远敌原速](../assets/vfx/dragon-breath/v001/far.mp4) · [交互预览](../design/GPT-dragon-breath-v001.html)

用户同意霸权和葬送尝试共用白龙吐息。沿用白龙设定 v012，取[构图 v002](../assets/vfx/dragon-breath/design/v002/dragon-breath.png)的龙首体量和[构图 v003](../assets/vfx/dragon-breath/design/v003/dragon-breath.png)的地面追爆。参考本地普拉顿桑克斯录像的扫射节奏。头颈和六阶段爆燃图由 ImageGen 另绘，参考录像不进入游戏资源。

预览中储君化龙，白龙探首张口，约 220 毫秒起喷，抬头扫向目标。落点经过约 72 毫秒后起爆，530 毫秒到达目标并触发最大爆炸和震屏。近敌沿途四次追爆，远敌收短为两次，前排敌人遮挡光束。光束约 720 毫秒熄灭，储君约 1.1 秒复归，烟尘随后散尽。追爆只作视觉表现，两张牌仍各结算一次。时序尚未对齐实战，预览使用静态敌人和待机参考帧。

运行 `node tools/vfx/dragon-breath-v001.mjs` 重建，依赖本地 v001 目录的 dragon.png、fire.png 和 strike/v007 的战场、人物图集。

<a id="lance"></a>
## 螺旋星矛 · 动画 v007 持续高速钻入

[交互预览](../design/GPT-lance-v007.html) · [八段对照，上新下旧](../assets/vfx/lance/v007/eight-previous.mp4) · [三段原速](../assets/vfx/lance/v007/triple.mp4) · [三段半速](../assets/vfx/lance/v007/triple.gif) · [八段原速](../assets/vfx/lance/v007/eight.mp4)

用户要求取消连续钻击的顿帧。多段在突进时加速到每秒 7.5 圈，接触后持续旋转和推进。中间各段保留冲击环和碎光，减弱震屏，末段加速贯穿。保持前景显示。八段从首击到末击每 10 毫秒检查一次，共 257 次采样，48 帧图集每次向前 3 或 4 帧。单次视频与 v006 哈希一致。以上为离线预览。

**用户选定 v007。** 0.2.10 接入新月长矛、天际钻头，普通和升级共用。按后续要求试加持续火花和空间切割，见[24 段实录](../assets/game/0.2.10/drill24.mp4)和[贯穿慢放](../assets/game/0.2.10/exit-slow.mp4)。游戏版沿矛轴复用光子切割和伽马爆破的裂光帧与局部错位着色器。仅贯穿触发一次，保留星矛自己的起手和爆点。多段钻入期间在接触点持续喷出金白和淡紫火花，末击震屏。离线 v007 保留原样。

tools/game/lance.mjs 从自转模型直接生成 48 帧循环、接触环和两套命中帧。mod/Lance.cs 按游戏修正后的段数分配推进距离，按命中回调触发碎光，旋转时钟独立。目标提前死亡时从当前位置贯穿。实测见[专题 09](09-game.md)。

运行 node tools/vfx/lance-v001.mjs --v007 重建。依赖自转图集，新旧对照另需 v006 三段和八段录像。

## 螺旋星矛 · 动画 v006 前景钻入

[交互预览](../design/GPT-lance-v006.html) · [八段对照，上新下旧](../assets/vfx/lance/v006/eight-previous.mp4) · [三段对照](../assets/vfx/lance/v006/previous.mp4) · [三段半速](../assets/vfx/lance/v006/triple.gif)

按用户要求，整支矛在敌人前方绘制，取消钻入遮挡。为避免矛尖提前穿出，预览将末击前累计推进从 142 调为 62 像素，末击再贯穿。沿用 v005 转速、节奏和直尾迹，单次不变。近远目标和同帧切换已检查。尚未接入游戏，实际推进距离需按目标尺寸调整。

运行 node tools/vfx/lance-v001.mjs --v006 重建。依赖自转图集，新旧对照另需 v005 三段和八段录像。

## 螺旋星矛 · 动画 v005 逐段深入

[交互预览](../design/GPT-lance-v005.html) · [八段对照，上新下旧](../assets/vfx/lance/v005/eight-previous.mp4) · [三段对照](../assets/vfx/lance/v005/previous.mp4) · [单次](../assets/vfx/lance/v005/single.mp4) · [三段半速](../assets/vfx/lance/v005/triple.gif) · [八段原速](../assets/vfx/lance/v005/eight.mp4)

按用户反馈提高凝聚转速，试用每秒 2.6 圈，突进继续加速。单次直接贯穿。多段在目标近侧固定接触点，每段先快速钻进，再缓慢深入，入口光环随深度扩大。末击前累计遮住约 142 像素矛身，末击才从另一侧露尖，随后爆开并贯穿。遮挡和出口位置按预览敌人设置，接入时需适配实际目标。三维造型、直尾迹和命中间隔沿用 v004。仅离线预览，已检查近远目标、一三八段和同帧切换。

运行 node tools/vfx/lance-v001.mjs --v005 重建。依赖自转图集，新旧对照另需 v004 三段和八段录像。

## 螺旋星矛 · 动画 v004 三维自转战斗预览

[交互预览](../design/GPT-lance-v004.html) · [三段对照，上 v004 下 v003](../assets/vfx/lance/v004/previous.mp4) · [单次半速](../assets/vfx/lance/v004/single.gif) · [三段半速](../assets/vfx/lance/v004/triple.gif) · [远敌八段](../assets/vfx/lance/v004/eight.mp4)

将下方 48 帧三维自转序列放回战斗预览。保留直尾迹、星芒、逐段钻入和末段贯穿。凝聚时慢转，突进加速，每次接触停转约 28 毫秒再加速，外围光带同步旋转。预览沿用首击 305 毫秒、段间隔 365 毫秒。已检查近远目标、一三八段及同帧切换。仅供选型，未接入游戏。

先生成下方自转图集，再运行 node tools/vfx/lance-v001.mjs --v004。交互对照还需要造型 v003 的 body.png，视频对照需要动画 v003 的 triple.mp4。

## 螺旋星矛 · 三维自转 v001

[原画与旋转对照](../assets/vfx/lance/spin/v001/compare.gif) · [视频](../assets/vfx/lance/spin/v001/compare.mp4) · [四个角度](../assets/vfx/lance/spin/v001/angles.png) · [逐帧预览](../design/GPT-lance-spin-v001.html)

用户要求先与造型 v003 等大对照。以[三维网格](../tools/vfx/lance-spin.cjs)重建紫色内芯、金带、月牙和尖端，绕长轴自转，用深度缓冲计算遮挡，正交投影和平涂分色。四芒星始终面向画面。金带比原画规整，月牙侧向时变窄。此处为独立预览，战斗合成见上方动画 v004。

运行 node tools/vfx/lance-spin-preview.cjs 重建。依赖 design/v003/body.png。每圈 48 帧，间隔 7.5°，默认 2 秒一圈。透明帧在 assets/vfx/lance/spin/v001/frames，spin.png 为预览图集。已核对 48 帧各不相同、0° 和 360° 渲染一致。

## 螺旋星矛 · 动画 v003 原画直尾

[交互预览](../design/GPT-lance-v003.html) · [三段新旧对照，上新下旧](../assets/vfx/lance/v003/previous.mp4) · [单次与三段](../assets/vfx/lance/v003/compare.mp4) · [三段半速](../assets/vfx/lance/v003/triple.gif) · [远敌八段](../assets/vfx/lance/v003/eight.mp4)

按用户反馈，突进和钻入全程使用造型 v003 的透明矛头。保持原画轮廓，通过沿表面移动的明暗和绕轴光带模拟旋转。尾迹中轴与矛尖共线，保留外围小星。八段预览抽查 109 帧，矛头本地纹理按半透明阈值比较，轮廓一致。近远目标和三种段数已检查。节奏仍为试用值，未接入游戏。

沿用下方透明矛头生成步骤，运行 node tools/vfx/lance-v001.mjs --v003 重建。新旧对照需先有动画 v002 的三段录像。

## 螺旋星矛 · 动画 v002 持续钻入（对照）

[交互预览](../design/GPT-lance-v002.html) · [单次与三段对照](../assets/vfx/lance/v002/compare.mp4) · [单次半速](../assets/vfx/lance/v002/single.gif) · [三段半速](../assets/vfx/lance/v002/triple.gif) · [远敌八段](../assets/vfx/lance/v002/eight.mp4)

用户选用造型 v003，保留弧形尾迹和绕轴星芒。单次直接贯穿。多段接触后用程序绘制旋转金带，保留原画尾部月牙，按段加速、轻颤并逐步深入，末段贯穿。旋转期间金带轮廓与静态原画略有差异。首击 305 毫秒、间隔 365 毫秒均为预览值。已检查近远目标及一、三、八段。动画待确认，未接入游戏。

先运行 node tools/vfx/lance-design-v003.mjs 生成透明矛头，再运行 node tools/vfx/lance-v001.mjs --v002 导出预览。

## 螺旋星矛 · B 平涂直尾 v004（对照）

[同帧对照](../assets/vfx/lance/design/v004/compare.jpg) · [战斗合成](../assets/vfx/lance/design/v004/battle.png) · [透明矛头](../assets/vfx/lance/design/v004/body.png)。按用户反馈用矢量色块重绘金带和紫色内芯，强化深色轮廓，去掉矛身柔光。尾迹中轴与矛尖共线，保留绕轴光带和小星。仅保留对照。运行 node tools/vfx/lance-design-v003.mjs --v004 重建。

## 螺旋星矛 · B 连续螺旋 v003

[同帧对照](../assets/vfx/lance/design/v003/compare.jpg) · [完整战斗合成](../assets/vfx/lance/design/v003/battle.png)。按用户反馈缩小实体矛头，延长尾迹，强化连续旋转感。ImageGen 重绘金带，保留尾部月牙和四芒星。720p 下实体从 452 × 106 缩至 362 × 84，外围螺旋沿弯曲尾迹收束。两版均取 300 毫秒，用户选定此造型。运行 node tools/vfx/lance-design-v003.mjs 从本地 spiral.png 等素材重建。

## 螺旋星矛 · B 修长版 v002

用户偏好 B，要求更修长。[静态对照](../assets/vfx/lance/design/v002/compare.jpg) · [战斗尺寸](../assets/vfx/lance/design/v002/battle.png)。在 720p 预览中将矛身从约 390 × 126 调至 452 × 106，保持尖端位置，螺旋光带和尾迹沿轴同步延长。新比例待确认，多段动画未改。运行 node tools/vfx/lance-design-v002.mjs 重建。

## 螺旋星矛 · 首轮静态造型

[三款对照](../assets/vfx/lance/design/v001/compare.jpg) · 战斗合成 [A 星晶长矛](../assets/vfx/lance/design/v001/A-battle.png) · [B 螺旋钻矛](../assets/vfx/lance/design/v001/B-battle.png) · [C 星环长矛](../assets/vfx/lance/design/v001/C-battle.png)

用户喜欢 v001 的螺旋光带和尾迹小星，不满意矛身与多段推进，先定造型。三款 ImageGen 透明原画存于 assets/vfx/lance/design/v001。运行 node tools/vfx/lance-design-v001.mjs 可重建对照。统一取离线预览 287 毫秒，长度 390 像素。尚未制作旋转或多次钻入动画。

## 螺旋星矛 v001 · 初稿对照

[交互预览](../design/GPT-lance-v001.html) · [单次与三段同步对照](../assets/vfx/lance/v001/compare.mp4) · [单次半速](../assets/vfx/lance/v001/single.gif) · [三段半速](../assets/vfx/lance/v001/triple.gif) · [远敌八段](../assets/vfx/lance/v001/eight.mp4)

按用户同意的方向试做。沿用 v028 握掌碎星，白金矛头配新月弧和绕轴旋转的光带。新月长矛一击贯穿。天际钻头共用同一支矛，按段推进、震屏并扩散冲击环，末段贯穿。八段模拟 X 为 4 时翻倍。首击 305 毫秒、段间隔 365 毫秒均为预览值。交互页已检查远近目标与三种段数。未接入游戏，造型和节奏待选。

运行 `node tools/vfx/lance-v001.mjs` 重建，依赖本地 strike/v007 的 arena 和 poses。

<a id="hammer"></a>
## 锤击 v007 · 长柄碎星锤

[交互预览](../design/GPT-hammer-v007.html) · [近敌原速](../assets/vfx/hammer/v007/near.mp4) · [远敌原速](../assets/vfx/hammer/v007/far.mp4) · [半速](../assets/vfx/hammer/v007/near.gif) · [同步对照，上 v007 下 v006](../assets/vfx/hammer/v007/compare.mp4)

按用户反馈延长柄身中段，保留柄端轮廓。相对 v006，露出的锤柄约长三成，锤头线性尺寸缩小 10%。落点按新尺寸校准，后仰、挥落、地裂时序不变。用户选定 v007。运行 `node tools/vfx/hammer-v001.mjs --v007` 重建，对照需本地 v006 近敌录像。

0.2.9 已接入战火铸就、锻打成型、传承之锤，升级共用。淬炼刀刃没有攻击伤害，按用户决定暂不处理。[游戏录像](../assets/game/0.2.9/combat.mp4) · [半速](../assets/game/0.2.9/hammer.gif)

[导出脚本](../tools/game/hammer.mjs)分别采样锤身、尾光、地裂。[游戏播放](../mod/Hammer.cs)按目标脚下调整轨迹，保持锤身比例。普通速度将预览的 410 ms 蓄势和 130 ms 下砸压至约 245 和 95 ms，落地震屏，余波最多持续 1.2 秒。命中回调锁定落点，伤害按原版时机结算。

## 锤击 v006 · 后仰蓄势

[交互预览](../design/GPT-hammer-v006.html) · [近敌原速](../assets/vfx/hammer/v006/near.mp4) · [远敌原速](../assets/vfx/hammer/v006/far.mp4) · [半速](../assets/vfx/hammer/v006/near.gif) · [按命中对齐，上 v006 下 v005](../assets/vfx/hammer/v006/compare.mp4)

按用户反馈调整。锤体线性尺寸为 v005 的 82%。抬起后从 150 到 410 毫秒向后仰，再用 130 毫秒加速下砸。光带分段、错开收尖，边缘加入光屑。保留落地后的地裂和光柱。预览约 540 毫秒命中，实战时序待核对。运行 `node tools/vfx/hammer-v001.mjs --v006` 重建，对照需本地 v005 近敌录像。

## 锤击 v005 · 碎星神锤

[交互预览](../design/GPT-hammer-v005.html) · [近敌原速](../assets/vfx/hammer/v005/near.mp4) · [远敌原速](../assets/vfx/hammer/v005/far.mp4) · [半速](../assets/vfx/hammer/v005/near.gif) · [按首次落地对齐，上方预览、下方参考](../references/hammer-v005/contact.mp4)

用户选定静态 v003 中间的 B 款。参考[用户提供的战技录像](../references/hammer/玛丽卡石锤.mp4)，约 2.6 秒首次落地，随后地面大范围发亮。试稿让龙娘保持 v028 握掌，由三块星岩承担升空和悬停。约 450 毫秒命中，随后金色裂纹扩散，光柱和碎岩依次升起。三牌仍共用单次攻击，余波仅为视觉表现。未模拟敌人受击、铸造或复制。动画待选，时序未与实战结算校准。

运行 `node tools/vfx/hammer-v001.mjs --v005` 重建。依赖本地造型图和 strike/v007 场景、动作图集。参考录像存在时另导出半速对照，仅供本地研究。

### 静态造型 v003

[三案原图](../assets/vfx/hammer/design/v003/concepts.png)从左到右为裂岩、碎星、月角。内置 ImageGen 使用[提示词](../assets/vfx/hammer/design/v003/prompt.txt)生成。保留下方锻压动画对照。

## 锤击 v004 · 龙角锻锤

[交互预览](../design/GPT-hammer-v004.html) · [近敌原速](../assets/vfx/hammer/v004/near.mp4) · [远敌原速](../assets/vfx/hammer/v004/far.mp4) · [半速](../assets/vfx/hammer/v004/near.gif) · [与 v003 对照，新版在上](../assets/vfx/hammer/v004/compare.mp4)

用户选定静态造型 v002。预览直接取用原图中的锻锤和铁砧，延伸锤颈，稍微下移悬停位置以露出龙角。沿用 v003 的合击、顿挫、震屏和火花。敌人及血条静止，未模拟铸造和复制。动画待确认，尚未接入。运行 `node tools/vfx/hammer-v001.mjs --v004` 从本地造型图和战斗素材重建，包括交互页所需的纹理。

## 锻锤与铁砧造型探索

[静态融合稿 v002](../assets/vfx/hammer/design/v002/concept.png)按用户反馈简化三案。保留厚实锤面、月白龙角和一道暗金星轨，砧台只留大块明暗。内置 ImageGen 使用[提示词](../assets/vfx/hammer/design/v002/prompt.txt)生成。已选定，用于动画 v004。

用户认为动画 v003 偏科幻，先探索古典奇幻造型。[静态三案](../assets/vfx/hammer/design/v001/concepts.png)从左至右为古铁、月白龙角、星图遗物。内置 ImageGen 参考传承之锤的卡面和龙娘设定图生成。[提示词](../assets/vfx/hammer/design/v001/prompt.txt)。三案均未选定，尚未替换动画。

## 锤击 v003 · 天穹锻压

[交互预览](../design/GPT-hammer-v003.html) · [近敌原速](../assets/vfx/hammer/v003/near.mp4) · [远敌原速](../assets/vfx/hammer/v003/far.mp4) · [半速](../assets/vfx/hammer/v003/near.gif) · [与 v002 对齐命中，新版在上](../assets/vfx/hammer/v003/compare.mp4)

用户希望保留可辨认的铁砧，试做上下合击。目标脚下星环展开，尖角铁砧升起。上方压柱带动锻锤垂直落下，铁砧最后上顶 37 像素。约 320 毫秒闭合，停留约 74 毫秒，横光和锻造火花从两侧喷出。锻锤先回升，铁砧随后下沉。三牌共用攻击，预览不模拟铸造、复制和敌人受击。尚未选定或接入。运行 `node tools/vfx/hammer-v001.mjs --v003` 重建，对照需要本地 v002 近敌录像。

## 锤击 v002 · 星门重锤

[交互预览](../design/GPT-hammer-v002.html) · [近敌](../assets/vfx/hammer/v002/near.mp4) · [远敌](../assets/vfx/hammer/v002/far.mp4) · [与 v001 对照](../assets/vfx/hammer/v002/compare.mp4) · [与 Claude 实战对照](../references/hammer-v002/claude.mp4)

用户希望锤形更几何，参考 Claude 打击。试稿改用大块银灰切面和菱形星核。锤柄从身前法阵伸出，约 300 毫秒命中。弧光脱离锤面向前扫出，落点翻起晶片，保留横向火花。两段对照均按首次接触对齐，上方为 v002。尚未选定或接入。运行 `node tools/vfx/hammer-v001.mjs --v002` 重建。Claude 对照依赖本地 references/strike-v021/hit.mp4，仅供研究。

## 锤击 v001 · 巨锤挥砸

[交互预览](../design/GPT-hammer-v001.html) · [近敌原速](../assets/vfx/hammer/v001/near.mp4) · [远敌原速](../assets/vfx/hammer/v001/far.mp4) · [半速](../assets/vfx/hammer/v001/near.gif)

用户同意先试巨锤挥砸。三牌共用 v028 握掌。锤体参考传承之锤的金属包边与星芯，用银白、深紫和淡金重新绘制。巨锤在身后高悬，沿弧线加速，约 340 毫秒命中，停留约 62 毫秒后回弹消散。命中伴随震屏和横向锻造火花。时序仅供预览，尚未接入或选定。

原版三牌均为单次钝击。战火铸就、锻打成型随后铸造，传承之锤随后选择并复制无色牌。预览仅展示共用攻击。运行 `node tools/vfx/hammer-v001.mjs` 重建，依赖本地 strike/v007 的场景和 v028 动作图集。

<a id="pulse"></a>
## 恒星脉冲 v003 · 龙娘残影

[交互预览](../design/GPT-pulse-v003.html) · [龙娘残影半速对照，上开下关](../assets/vfx/pulse/v003/caster.mp4) · [星界脉冲](../assets/vfx/pulse/v003/double.mp4) · [星灭](../assets/vfx/pulse/v003/single.mp4)

沿用 v002 银白淡金配色。按用户要求，波面扫过龙娘时也产生两层残影。按波面半径和角色距星核的距离触发，从手侧逐步显现。取稍早的动作帧向左后方淡出，人物本体和血条不移动。每波独立触发。预览中星界脉冲约 515、885 毫秒，星灭约 660 毫秒便于观察。运行 `node tools/vfx/pulse-v001.mjs --v003` 重建，对照需要 v002 双波录像。

用户选定 v003。0.2.8 按实际命中分波，折射绘制在星核和星环下方，保留人物受光。星界脉冲两波，星灭一波，升级沿用。[实战录像](../assets/game/0.2.8/combat.mp4) · [测试记录](09-game.md)

## 恒星脉冲 v002 · 银白淡金

[同帧换色](../design/GPT-pulse-v002.html) · [半速对照，上 v002 下 v001](../assets/vfx/pulse/v002/palette.mp4) · [星界脉冲](../assets/vfx/pulse/v002/double.mp4) · [星灭](../assets/vfx/pulse/v002/single.mp4)

用户认可空间折射和冲击残影，认为原配色像颜料。v002 保留波面运动、折射、残影位移和时序。波面大块填色改为半透明冷灰，亮色集中在银白前缘和淡金星核。残影混入敌人本色，碎岩改为灰褐色。v003 沿用此配色。运行 `node tools/vfx/pulse-v001.mjs --v002` 重建，配色对照还需 v001 双波录像。

## 恒星脉冲 v001 · 离线试作

[交互预览](../design/GPT-pulse-v001.html) · [星界脉冲原速](../assets/vfx/pulse/v001/double.mp4) · [星灭原速](../assets/vfx/pulse/v001/single.mp4) · [两波半速对照，上方全开，下方关闭折射与残影](../assets/vfx/pulse/v001/compare.mp4)

用户希望结合掌心释放与敌阵恒星爆发，尝试空间折射和冲击残影。v001 沿用 v028，掌心引出星核，在敌阵上方收缩后爆发。白金星核有倾斜光环，月白、冰蓝和淡紫色波面向外扩张。波前压缩画面，波后轻微反向弯折。敌人向外拖出两层淡紫残影，地面抛起碎岩。预览分离血条和意图，保留固定战斗场景。

星界脉冲握掌一次，同一星核连续释放两波。预览暂按 184 和 554 毫秒命中，274 毫秒便于对照残影。星灭原版额外触发一次攻击动画，预览留出较长的聚能时间，暂按 329 毫秒单次命中。两牌共用素材。实际时序、不同敌阵的覆盖范围、星灭的临时降力量反馈和游戏画面采样均待验证。

运行 `node tools/vfx/pulse-v001.mjs` 从本地 strike/v007 的 arena 和 poses 重建。尚未选定，未改动游戏包。

<a id="rift"></a>
## 空间切割 v001 · 已选定并接入

[游戏实录](../assets/game/0.2.7/combat.mp4) · [伽马爆破半速](../assets/game/0.2.7/gamma.gif) · [接入和实测](09-game.md)

[交互预览](../design/GPT-rift-v001.html) · [近敌原速](../assets/vfx/rift/v001/near.mp4) · [远敌原速](../assets/vfx/rift/v001/far.mp4) · [半速对照，上开下关](../assets/vfx/rift/v001/compare.mp4)

用户希望光子切割和伽马爆破共用空间切割，加入掌心引光，试验空间错位。v001 沿用 v028。约 175 毫秒切开，白金切面配冰蓝下缘，短暂停顿后合拢。切线两侧沿相反方向各滑动最多 27 像素，范围在目标附近衰减。365 毫秒时光面已收窄，错位仍清晰。可独立关闭震屏和错位。

运行 `node tools/vfx/rift-v001.mjs` 从本地 strike/v007 的 arena 和 poses 重建，包括供本地浏览器读取像素的 arena.js。预览从固定场景分离血条和意图，仅模拟战斗区域错位。0.2.7 按实际命中回调张开切口，实时采样目标附近画面做错位。近敌光子切割、选牌置顶和远敌伽马爆破均已验证。出牌卡面仍会遮住部分光线。

<a id="starlight"></a>
## 星光射击 v004 · 小星连射（已选定）

[游戏实录](../assets/game/0.2.6/combat.mp4) · [四发半速](../assets/game/0.2.6/quad.gif) · [接入和实测](09-game.md)

[交互预览](../design/GPT-starlight-v004.html) · [三发对照，上 v004 下 v003](../assets/vfx/starlight/v004/compare.mp4) · [单发](../assets/vfx/starlight/v004/single.mp4) · [四发](../assets/vfx/starlight/v004/quad.mp4)

按用户反馈将主星线性尺寸再缩小约 20%，从 v002 的 64% 调到 51%。轨道和尾迹上的小星在命中前淡出，取消命中后沿尾迹散开的星群。沿用 v003 的尾迹宽度、轨迹、预览时序和命中星爆。用户选定本版，0.2.6 已接入。游戏按实际攻击间隔发射，连发期间延长握掌和星盘。运行 `node tools/vfx/starlight-v001.mjs --v004` 重建，对照需要本地 v003 三发录像。

## 星光射击 v003 · 多轨连射

[交互预览](../design/GPT-starlight-v003.html) · [三发对照，上 v003 下 v002](../assets/vfx/starlight/v003/compare.mp4) · [单发](../assets/vfx/starlight/v003/single.mp4) · [三发](../assets/vfx/starlight/v003/triple.mp4) · [四发](../assets/vfx/starlight/v003/quad.mp4)

按用户建议试做小星体、细尾迹和多起点。星体尺寸取 v002 的 64%，尾迹宽度取 52%，长度也略收短。五张牌仍共用一套。单发保留背后越顶，连发依次追加肩上斜射、后上方俯冲、低位掠射。一次握掌，所有弧线收束在同一目标。首击 305 毫秒，后续间隔 155 毫秒，仅供预览，接入时须核对实际结算。尚未选定或接入。

运行 `node tools/vfx/starlight-v001.mjs --v003` 重建。对照视频依赖本地 v002 三发录像。

## 星光射击 v002 · 背后升星

[交互预览](../design/GPT-starlight-v002.html) · [与旧打击 v005 按命中对齐](../assets/vfx/starlight/v002/legacy.mp4) · [与星光射击 v001 对照](../assets/vfx/starlight/v002/compare.mp4) · [单发](../assets/vfx/starlight/v002/single.mp4) · [三发](../assets/vfx/starlight/v002/triple.mp4)

用户偏好早期背后发星的路线，希望加强视觉冲击。v002 参考打击 v005 的弧线，沿用新版 v028。身后浮现断环和刻度，四芒星越过头顶，拖出月白、淡金和灰紫色长尾。命中后星核散开，余光向两侧展开。仍按五牌共用制作。旧打击录像只作路线对照，未复用旧人物动作。离线待选，不改变游戏内单颗陨石绑定。

运行 `node tools/vfx/starlight-v001.mjs --v002` 重建。两段对照均为新版在上，依赖本地 v001 单发和旧打击 v005 录像。连发间隔和震屏仍为试用值。

## 星光射击 v001 · 星象法阵与长尾星芒

[交互预览](../design/GPT-starlight-v001.html) · [近敌单发](../assets/vfx/starlight/v001/single.mp4) · [远敌单发](../assets/vfx/starlight/v001/far.mp4) · [近敌三发](../assets/vfx/starlight/v001/triple.mp4) · [远敌四发](../assets/vfx/starlight/v001/quad.mp4)

用户希望相近卡牌共用一套效果，认可法阵和长尾星星的方向。明耀打击、太阳打击、如此甚好、引导之星共用单发。天穹之力只握掌一次，法阵保持展开，普通三发、升级四发。五张牌的弹体、配色、法阵和命中相同。v001 尚未选定或接入。

试作沿用 v028 和提前握掌的节奏。两道主环带刻度和方位标记，六道辅环带小天体。约 67 ms 展环，205 ms 射出，305 ms 首次命中，星芒在落点停留约 38 ms 后穿出。末发后环轨分散淡去。连发间隔暂设 235 ms，后续按游戏实际段数和结算时点适配。近敌穿出后的余光会掠过相邻敌人，只有选定目标出现命中反馈。

页面支持近远敌、单发和连发、震屏开关、逐帧定位及慢放。背景、敌人、血量和手牌来自静态战场，未模拟出牌遮挡或额外结算，无声。浏览器切换与采样已检查。使用本地 v007 的 arena.png、poses.png 和项目 Canvas、FFmpeg 依赖，在根目录执行 `node tools/vfx/starlight-v001.mjs` 导出录像、半速动图和关键帧。

<a id="dragon"></a>
## 白龙形态 v012 · 迫降与下砸

**用户选定白龙 v012。** 用户确认下砸和迫降共用 v011，均已接入。沿用巨龙近景。头部始终在画外，屈肘后才露出部分星纹翼根。参考图片和视频仅供研究，不进发布包。

### 迫降与下砸 v011 · 陨石地裂

[原速](../assets/vfx/crash-landing/v011/preview.mp4) · [上方 v010、下方 v011 半速](../assets/vfx/crash-landing/v011/compare.gif) · [逐帧切换](../design/GPT-crash-landing-v011.html) · [离地后地面](../assets/vfx/crash-landing/v011/1400.png)

用户提出复用地裂。试稿保留 v010 动作和结晶，两爪下分别绘制单颗陨石 v021 使用的破碎地面，左右宽度和倾角不同。亮边约半秒内熄灭，暗色裂缝和翻起的石板在触地约一秒后开始淡出。迫降单独合成敌人，关闭旧截图的避让遮罩。陨石默认遮罩和时序保持原样。用户选定本版，已随 0.2.3 接入。按用户要求，0.2.4 移除迫降夜色，保留地面投影和结晶。离线预览用静态图模拟复归，游戏直接显现实时待机。见[实战记录](09-game.md)。

运行 `node tools/vfx/landing-preview.mjs --v011` 重建，依赖 v008 原画、原渲染环境和 v010 对照视频。

### 迫降 v010 · 左右错落的结晶

[原速](../assets/vfx/crash-landing/v010/preview.mp4) · [上方 v009、下方 v010 半速](../assets/vfx/crash-landing/v010/compare.gif) · [逐帧切换](../design/GPT-crash-landing-v010.html) · [触地后 100 ms](../assets/vfx/crash-landing/v010/400.png)

用户希望左右结晶的大小、角度和飞溅距离有差异。试稿分别设置两侧晶簇的起点、高宽、倾角、断裂时间和抛出距离。左侧主晶较高，右侧向外铺开，小碎片飞得更远，部分大块延迟断裂并落在近处。白龙动作和命中时机沿用 v009。仅离线预览，待确认。

运行 `node tools/vfx/landing-preview.mjs --v010` 重建，使用 v008 原画和 v009 视频作对照。新增结晶参数仅由本版传入，单颗陨石沿用原参数。

### 迫降 v009 · 前爪掀起结晶

[原速](../assets/vfx/crash-landing/v009/preview.mp4) · [上方 v008、下方 v009 半速](../assets/vfx/crash-landing/v009/compare.gif) · [逐帧切换](../design/GPT-crash-landing-v009.html) · [触地后 100 ms](../assets/vfx/crash-landing/v009/400.png)

用户提出尝试复用单颗陨石的结晶。离线试稿沿用 v008 原画、动作和单次结算时机。两只前爪分别调用 v021 的结晶层，复用晶簇升起、断裂、抛出和回弹。内侧压低收窄，外侧展开。替换原先的放射尖线和散石，减淡气环与烟尘。后足和起飞沿用原效果。尚未接入，待确认。

运行 `node tools/vfx/landing-preview.mjs --v009` 重建。依赖 v008 原画、预览视频和原渲染环境。crush-v019.js 额外提供结晶层入口，陨石本身的绘制流程保持不变。

### 迫降 v008 · v004 体态与分节鳞片

[下沉原画](../assets/vfx/crash-landing/v008/source/04.png) · [上方 v004、下方 v008](../assets/vfx/crash-landing/v008/compare.jpg) · [v007 分节试稿](../assets/vfx/crash-landing/v007/source/04.png)

用户偏好 v004 的形态，认可 v007 参考 battle/v016 尾巴的分节鳞片画法。v008 用 ImageGen 以 v004 实际使用的 v003/source/04.png 为姿势参考，保留细长趾爪、屈肘线条和胸腹离地空间，加入浅紫折线与深紫尾棘。用户确认 v008 下沉稿的画法。触地和起飞沿用 v004 对应姿势，补上分节鳞片与尾棘。动画沿用 v004 的关节、时序和战场特效。新增两帧和连续效果供预览，未接入游戏。

[原速](../assets/vfx/crash-landing/v008/preview.mp4) · [半速](../assets/vfx/crash-landing/v008/preview.gif) · [四版逐帧对照](../design/GPT-crash-landing-v008.html) · [触地](../assets/vfx/crash-landing/v008/source/03.png) · [起飞](../assets/vfx/crash-landing/v008/source/06.png)

在根目录运行 `node tools/vfx/landing-preview.mjs --v008` 重建。使用 v008/source 三张原画及 v004 所列战场、人物和渲染依赖。

### 迫降 v006 · 菱形鳞纹

[原速](../assets/vfx/crash-landing/v006/preview.mp4) · [半速](../assets/vfx/crash-landing/v006/preview.gif) · [上方叠鳞、下方菱纹](../assets/vfx/crash-landing/v006/compare.png) · [三版逐帧对照](../design/GPT-crash-landing-v006.html) · [下沉原画](../assets/vfx/crash-landing/v006/source/04.png)

用户觉得 v005 鳞片细节太多，提出用菱形表示。试稿沿用低伏落地和原时序，用 ImageGen 重画三个关键姿势。局部浅紫菱纹顺着肢体排列，肩肘和腹部保留大块阴影。[浅阴影初稿](../assets/vfx/crash-landing/v006/source/04-light-study.png)留作对照。白龙 v012 设定和游戏包未改，待确认。

运行 `node tools/vfx/landing-preview.mjs --v006` 重建。沿用 v005 的关节坐标，需 v006/source 三张原画、v005/low.png 和 v004 所列渲染依赖。

### 迫降 v005 · 低伏落地与叠鳞

[原速](../assets/vfx/crash-landing/v005/preview.mp4) · [半速](../assets/vfx/crash-landing/v005/preview.gif) · [最低点对照，上旧下新](../assets/vfx/crash-landing/v005/compare.png) · [同一时刻切换版本](../design/GPT-crash-landing-v005.html) · [下沉透明稿](../assets/vfx/crash-landing/v005/source/04.png)

用户希望参考踩地截图左上帧进一步下压，改善原稿偏肌肉的表面。试稿保留 v004 时序，前爪撑地后屈肘，胸甲降至两爪之间，尾根仍高。用 ImageGen 重画触地、下沉、蹬伸三张，肩腿和尾部用成组叠鳞，胸腹用横向甲片。烟尘透明度提高，便于看清轮廓。

运行 `node tools/vfx/landing-preview.mjs --v005` 重建视频、半速动图及最低点截图，依赖同 v004，另需 v005/source 三张原画。慢放仍可见前肘和翼根换帧。仅为离线试稿，尚待确认，未修改白龙 v012 设定或游戏包。

### 迫降 v004 · 连续动作预览

[原速视频](../assets/vfx/crash-landing/v004/preview.mp4) · [半速动图](../assets/vfx/crash-landing/v004/preview.gif) · [逐帧预览](../design/GPT-crash-landing-v004.html) · [离地姿势](../assets/vfx/crash-landing/v004/source/06.png)

用户认可 v003 的改进，要求看动态效果。以下时序为试稿。视频长 2.6 秒，60 fps，开头留 300 ms，以下从人形开始动作计时。

- 0–300 ms，握掌消散，白龙从左上方加速入场。前爪触地时模拟一次全体 21 点伤害，配震屏、碎石和气浪。
- 300–535 ms，前爪撑地停约 54 ms，随后屈肘沉肩，后足落地扬尘。
- 约 800–1300 ms，星纹翼下压，前爪收起，后腿蹬伸，尾部拖后。约 1250–1510 ms 人形在原位恢复。

沿用 v003 两张原画，用 ImageGen 补离地姿势。三张原画按关节变形后切换，近翼另绘。慢放仍能看出尾部和肘部换姿势。双敌截图合成，无声，未模拟卡面遮挡、手牌变化或真实结算。当时尚未接入，后续两牌共用 v011。

在根目录运行 `node tools/vfx/landing-preview.mjs` 重建视频和动图，依赖本地 v007 战场及人物图集、三张姿势和 .godot/rig-analysis 下的 Canvas 与 FFmpeg。加 `--stills` 仅输出检查拼图。

### 迫降 v003 · 触地与下沉

[战场双帧](../assets/vfx/crash-landing/v003/compare.jpg) · [新旧交互对照](../design/GPT-crash-landing-v003.html) · [03 触地透明稿](../assets/vfx/crash-landing/v003/source/03.png) · [04 下沉透明稿](../assets/vfx/crash-landing/v003/source/04.png)

**视频观察。** [兰斯桑克斯踩地与起飞](../references/dragon/lansseax/兰斯桑克斯踩地-起飞动作.mp4)长约 6.99 秒，30 fps，以下按文件首帧为 0 计。约 1.30–1.40 秒俯冲至地面，1.43–1.77 秒身体继续前压，尾部抬高，翼面翻转，烟尘扩散。约 5.7–6.1 秒蹬地振翼，尾部拖后离场。镜头偏后，翼面和烟尘遮住部分足部，无法逐爪确认接触时刻。

**双帧改编，后续沿用于 v004。** 转成朝右侧视。03 前爪张开撑地，后腿和尾尖向后拖。04 前爪基本留在原位，屈肘沉肩，后足收至腹下，尾部上甩。后足落地顺序是设计选择。先前向下卷尾的试稿保留在 source/03-curled-study.png。两帧均按单次群攻设计。制作过渡时还需统一指尖位置和尾部弧线。

**预览范围。** 在根目录运行 `node tools/vfx/landing-close.mjs --v003` 重建。使用双敌战场截图合成，敌人和血条置于龙前。可切换模拟卡面和伤害数字，卡面会遮住部分后腿。交替展示仅看姿势，尚未制作连续动作、冲击特效或实机接入。参考视频时长不作为出牌等待时间。

### 造型记录

**[v012 无环星纹](../assets/character/dragon/design/v012/white-dragon.png)**。按用户要求去掉双翼椭圆环，侧面同步更新，保留四芒星和散星。已选定。

**[v011 星空翼膜](../assets/character/dragon/design/v011/white-dragon.png)**。用户认可 v010 的银白平涂，要求在翼膜加入星空特征。本稿加深翼膜内侧，主翼采用 battle/v016 裙摆的椭圆轨迹和四芒星，沿翼面弧线散布大小星点。副翼星纹较疏。保留作有环对照，尚未接入游戏。

**[v010 银白平涂](../assets/character/dragon/design/v010/white-dragon.png)**。用户希望整体更白、质感接近战斗立绘。以 v009 为底，参考 battle/v016 和人形设定的配色，头颈、胸腹和四肢改为暖白底与浅紫阴影。翼肋合并为较宽的色块，翼内侧和爪尖保留深紫。保留为素色对照。

**[v009 正面与侧面](../assets/character/dragon/design/v009/white-dragon.png)**。用户要求暂不考虑人形龙角，重新按参考图生成。本稿仅使用用户提供的四张古龙截图，保留原图后掠骨角、低头姿势和层叠翼肋。银白与紫色沿用，暂去翼面星纹以观察轮廓。留作对照。

**[v008 正面与侧面](../assets/character/dragon/design/v008/white-dragon.png) · [头部与龙角](../assets/character/dragon/design/v008/head.png)**。用户要求直接用参考图重画。全身按古龙正面、侧面和头部截图重新起稿，角形参考 battle/v016 和人形设定。近照强调外张角根、内收弧线和外挑尖端。近照的角根和颊鳞比全身稿更宽，尚待统一。

**[v007 正面与侧面](../assets/character/dragon/design/v007/white-dragon.png) · [背侧展翼](../assets/character/dragon/design/v007/rear.png)**。按用户要求参考 battle/v016 的龙角。沿用 v006 头型，双角从眉骨上方长出，根部较宽，中段弯曲，尖端外挑，紫白斜纹交替。留作对照。

**[v006 正面与侧面](../assets/character/dragon/design/v006/white-dragon.png) · [背侧展翼](../assets/character/dragon/design/v006/rear.png)**。用户指出 v005 头部太细长。按补充近照调整头脸比例，拓宽额头和颊部，缩短吻部比例，加厚下颌，保留低垂长颈和后掠双角。留作对照。

**[v005 正面与侧面](../assets/character/dragon/design/v005/white-dragon.png)** 保留银白、淡紫平涂和主翼星纹。按参考重画低垂长颈、窄吻长角、外张前肘和长指爪。主翼向两侧展开，副翼向后压低。侧面朝左与参考一致。[背侧展翼](../assets/character/dragon/design/v005/rear.png)用于说明四翼分布，翼根位置是根据可见轮廓推定的。保留作头型对照。

### 旧版造型与动作试作

用户希望减少 v002 的细碎鳞甲，缩小前后肢长度差。[v003](../assets/character/dragon/design/v003/white-dragon.png) 试了极简色块，远侧副翼不清晰。[v004](../assets/character/dragon/design/v004/white-dragon.png) 保留较长后肢，肩背、腿和尾部改用大块甲片，保留骨冠、长爪和四翼。用户此前选定 v004，后续提出修订。 v002 分镜仅供动作参考。

**用户选定的演出方向。** 储君在原位消失，白龙从天而降，落地后飞离，龙娘在原位重现。先确定完整龙形，延续战斗立绘的平涂质感。

**[四翼白龙 v002](../assets/character/dragon/design/v002/white-dragon.png)**。用户偏好传统西幻古龙，同意参考兰斯桑克斯。依据[实机外形](https://game.3loumao.org/434193336)、[背侧造型](https://mail.creativeuncut.com/gallery-43/art/er-ancient-dragon-lansseax-backside.jpg)和[招式资料](https://eldenring.fandom.com/wiki/Ancient_Dragon_Lansseax)重新设计。长吻、骨冠、四翼和独立前爪配银白甲鳞，紫眼和翼膜星纹呼应人形。未提取原作模型或骨骼动画。参考图不进发布包。

**[迫降六格分镜](../assets/character/dragon/design/v002/landing-board.png)** 按行从左向右读。人形散去、俯冲伸爪、双爪触地、屈肘沉肩、振翼离场、原位复归。第三格拟对应唯一一次伤害，第四格用身体下沉和翻石延续重量。制作时需缩短遮挡、确保血条和数字可读，并处理下一张牌提前打出时的人形复归。尚未制作动画或接入游戏。

**迫降 v002 · 旧版巨龙近景。** 按用户意见减弱前大后小的透视。重绘[触地](../assets/vfx/crash-landing/v002/source/03.png)和[下沉](../assets/vfx/crash-landing/v002/source/04.png)。固定战场镜头和前爪落点，龙头始终出画。触地时后爪悬空，尾部下垂。随后屈肘、后爪落地、尾部上扬，翼根随肩背下沉才进入画面。

[两帧合成](../assets/vfx/crash-landing/v002/compare.jpg) · [与旧版 B 交替对照](../design/GPT-crash-landing-v002.html)。沿用双敌截图和模拟出牌遮挡，尚未制作连续动画或接入游戏。后续需统一两帧爪趾、处理尾部翻转和近侧爪与敌人的遮挡。运行 node tools/vfx/landing-close.mjs 重建近景预览。

**迫降 v001 · 旧版对照。** 按 v004 重绘透明关键帧 [03 触地](../assets/vfx/crash-landing/v001/source/03.png)和 [04 下沉](../assets/vfx/crash-landing/v001/source/04.png)。按两只前爪中心配准，屈肘时肩颈下沉、头部前探、尾尖上扬。爪趾轮廓和翼纹仍有帧间差异，制作中间帧时需统一。

[交互对照](../design/GPT-crash-landing-v001.html) · [四格对照](../assets/vfx/crash-landing/v001/compare.jpg)。上排 A，下排 B，左触地、右下沉。B 比 A 大约 23%，翼面更多越出画面，低头时龙吻仍在右边界内。后续转向 v002 近景。使用 1280 × 720 双敌截图合成，暂将敌人和血条置于龙前，出牌卡面与数字仅模拟遮挡。两帧交替不代表正式速度。仓库根目录运行 node tools/vfx/landing-study.mjs 重建预览，依赖本地截图、原版卡图、Canvas、微软雅黑和 ImageMagick。

**后续动作建议。** 体量确定后补俯冲、蹬地、振翼和尾部离场，做原速粗动画。落地时前爪固定，肩颈继续下沉，翼尖和尾部稍晚跟上。先看重量和轮廓，再加地裂、尘浪和震屏。下一次出牌或受击提前到来时优先恢复人形，余波可独立收尾。

**源码与实测。** 0.114.0 储君 AttackAnimDelay 为 0.15 秒。迫降直接进入群攻，下砸在群攻前另有一次 Cast 和逐敌 NSpikeSplashVfx。0.2.5 下砸从施法开始入场，约 0.32 秒触地，迫降约 0.17 秒触地。两者均对齐原命中回调。

**[早期对照 v001](../assets/character/dragon/design/v001/white-dragon.png)** 保留人形鬃毛、双色长角和结饰。

两张牌均对全体造成一次伤害，原版共用脚底重击。已共用白龙坠击，落地力度一致。迫降生成碎屑，下砸临时降低力量，仍按各牌结算。

<a id="shower"></a>
## 流星雨 v002 · 敌方区域连续落星

[原速](../assets/vfx/meteor-shower/v002/preview.mp4) · [半速](../assets/vfx/meteor-shower/v002/preview.gif) · [与 v001 同步对照，新版在上](../assets/vfx/meteor-shower/v002/compare.mp4) · [落地画面](../assets/vfx/meteor-shower/v002/473.png)

**用户决定**去掉轨道，让流星在敌方区域先后落地炸开。画面落点和伤害次数可以分开。原版每敌一次伤害，虚弱和易伤仍按游戏结算。

**选定 v002**沿用握掌和冷蓝夜空。双敌示例布置 17 个独立落点，覆盖敌人前后和空隙。出牌后约 178 至 927 ms 错时落地，448 ms 最大一颗落在敌阵中间。每处有爆光、翻石和烟尘。按前后遮挡绘制，镜头随较大撞击短促震动，整场不停顿。游戏按敌阵宽度缩放，单敌也保留多颗落星。

[区域动画](../tools/vfx/shower-field.mjs)与游戏导出共用落星动画。预览使用固定敌人轮廓，游戏使用前后两层透明序列。[游戏半速](../assets/game/0.2.2/shower.gif)。运行 `node tools/vfx/meteor-shower-v001.mjs --v002` 重建。若保留 v001 原速录像，同时导出对照。

## 对照 · 流星雨 v001 冷蓝流星覆盖敌阵

[原版流星雨插画](../references/game-assets/images/packed/card_portraits/regent/meteor_shower.png) · [原版陨星插画](../references/game-assets/images/packed/card_portraits/regent/falling_star.png) · [原速草案](../assets/vfx/meteor-shower/v001/preview.mp4) · [半速](../assets/vfx/meteor-shower/v001/preview.gif) · [命中帧](../assets/vfx/meteor-shower/v001/280.png)

**原版核对。** 本地 0.114.0 的 ArchaicTooth（古老牙齿）将陨星转化为远古牌流星雨。两张均为 0 能量、2 星辉。陨星单体 8 伤害，附 1 层虚弱和易伤。流星雨对全体各造成一次 14 伤害，再施加各 2 层虚弱和易伤。升级分别增至 12 和 21 伤害。流星雨插画以深紫夜空、右上向左下的蓝色流星、青白背光中的目标和翻起的深色岩层为主。

**早期对照。** 沿用陨星的握掌碎星和短暂银白轨道。轨道隐去时天空转深蓝紫，远景先出现细小流星，前景主流星沿卡面方向斜落。每个目标对应一个主落点，同一拍爆发，全场共用一次顿挫和震屏。青白爆光衬出敌人轮廓，冷色晶片、碎岩和气浪随后散开。小流星不产生额外命中。单敌时仍保留远景流星雨。迫降另留给单次大范围实体坠地。

[预览脚本](../tools/vfx/meteor-shower-v001.mjs)复用 v028 动作帧、陨石岩面和 v018 结晶轮廓。运行 `node tools/vfx/meteor-shower-v001.mjs` 重建。双敌底图、轮廓遮罩和约 270 ms 撞击均为构图试验。未模拟伤害数字或减益，未接入游戏。原版插画仅供本地参考。

<a id="meteor-cards"></a>
## 按画面表现划分攻击特效

**用户决定**按牌在画面中的表现分组。打击、陨星、彗星、碰撞轨迹、轰击全部直接复用同一套 v021。0.2.2 已接入前四张和流星雨 v002，0.2.3 接入迫降 v011，0.2.5 下砸共用。0.2.6 接入星光射击，0.2.7 接入空间切割和轰击。0.2.8 接入恒星脉冲。0.2.9 接入锤击。0.2.10 接入穿刺与钻入。0.2.11 接入白龙吐息。0.2.12 接入三张单体白龙坠击。下表把已确定的选择和其余建议分开，覆盖[储君池 32 张攻击牌](10-card-motion.md#pool)。

分组先看玩家看到什么撞上目标，再看它如何移动、覆盖哪些敌人、命中几次。相同画面可以共用整套素材。主体相近、落点或节奏不同的牌可做变体。星辉、格挡、铸造、减益和生牌按实际结算另叠，不增加一次人物动作。升级默认随原牌，段数等变化读取实际结果。

### 单颗陨石 · 完整共用 v021

一次握掌，一条银白轨道，一颗陨石，一个落点。五张牌使用相同的下压、结晶、飞溅和余波。星费或伤害高低本身不改变造型。

| 卡牌 | 源码类 | 分配状态 | 额外反馈 |
|---|---|---|---|
| 打击 | StrikeRegent | 已选定、已接入 | 无 |
| 陨星 | FallingStar | 已共用、已接入 | 耗星，命中后虚弱、易伤 |
| 彗星 | Comet | 已共用、已接入 | 耗星，命中后虚弱、易伤 |
| 碰撞轨迹 | CollisionCourse | 已共用、已接入 | 碎屑实际生成后入手 |
| 轰击 | Bombardment | 已共用、已接入 | 隐藏本牌大型飞弹和钝击，消耗堆自动打出同样落星 |

**接入差异。** 本地源码中，打击匹配原版斩击，陨星使用星光命中，碰撞轨迹使用钝击。彗星先施放，再创建小型法术飞弹并等待，最后结算伤害。彗星已单独处理原版飞弹的显示和时序，保留原有等待、音效和结算。只扩大打击的斩击匹配范围无法覆盖这四张牌。替换按牌类限定，避免波及同用斩击的太阳打击等牌。

### 其余 27 张 · 按主体和运动方式分组

用户决定相近表现直接共用整套特效，避免逐牌美术差分。只适配实际目标、段数和结算时机。流星雨单独制作，迫降与下砸共用白龙。星光射击五张已共用 v004，空间切割两张已共用 v001。其余未定分组仍为建议。

| 画面表现 | 卡牌 | 源码类 | 共用范围与区别 |
|---|---|---|---|
| 白龙坠击 | 迫降 | CrashLanding | 化龙落地覆盖敌阵，飞离后复归。生成碎屑 |
| 白龙坠击 | 下砸 | CrushUnder | 共用迫降 v011，保留原版临时降力量 |
| 流星雨 | 流星雨 | MeteorShower | 无轨道，敌方区域连续落星。多处爆炸共用一次发动，每敌一段，附虚弱、易伤 |
| 星光射击 | 明耀打击 | ShiningStrike | 共用一次射击。得星和回抽牌堆顶另算 |
| 星光射击 | 太阳打击 | SolarStrike | 共用一次射击。得星另算 |
| 星光射击 | 如此甚好 | MakeItSo | 共用一次射击。回手不重播 |
| 星光射击 | 引导之星 | GuidingStar | 共用一次射击。替换原飞弹时保留结算时序和下回合抽牌 |
| 星光射击 | 天穹之力 | CelestialMight | 握掌一次，按实际段数重复同一射击。普通三段、升级四段 |
| 空间切割 | 光子切割 | PhotonCut | 单次切过，抽牌和置顶另算 |
| 空间切割 | 伽马爆破 | GammaBlast | 与光子切割完整共用。耗星和两种减益由原版处理 |
| 穿刺与钻入 | 新月长矛 | CrescentSpear | 单次贯穿。按持有星费牌增伤 |
| 穿刺与钻入 | 天际钻头 | HeavenlyDrill | 持续高速自转，按实际段数推进，末击贯穿 |
| 白龙吐息 | 霸权 | Hegemony | 与葬送共用 v007，下回合得能另算 |
| 白龙吐息 | 葬送 | Devastate | 与霸权共用 v007 扫射和追爆 |
| 白龙坠击 | 决胜一击 | KnockoutBlow | v011 对准单体，符合击杀条件才得星 |
| 白龙坠击 | 王者之拳 | KinglyPunch | 共用 v011，成长不另做差分 |
| 白龙坠击 | 王者之踢 | KinglyKick | 共用 v011，以前爪落地表现踩踏 |
| 锤击 | 锻打成型 | BeatIntoShape | 与战火铸就共用锻打，铸造量受此前命中影响 |
| 锤击 | 战火铸就 | WroughtInWar | 同组锻打，铸造另算 |
| 锤击 | 传承之锤 | HeirloomHammer | 共用 v007，复制无色牌，无铸造 |
| 恒星脉冲 v003（已接入） | 星界脉冲 | AstralPulse | 全体两波，按波次共用发动 |
| 恒星脉冲 v003（已接入） | 星灭 | DyingStar | 全体一波，保留原版临时降力量 |
| 终端 · 集中连射 | 月面射击 | LunarBlast | [贯穿月环 v003 A](#lunar) 已接入，按实际段数向单体发射脉冲 |
| 终端 · 全场辐射 | 辐射 | Radiate | [脉冲星 v001](#radiate) 已接入，共用恒星脉冲波面，按本回合得星总量发波 |
| 终端 · 分散星尘 | 星尘 | Stardust | 已接入 v001，按实际段逐星飞射 |
| 终端 · 七星齐现 | 七星 | SevenStars | 单独制作，保留七星辨识度，按全体七段结算 |
| 终端 · 成长天体 | 超质量体 | Supermassive | 已接入聚岩坍缩 v003，生牌数控制体量 |

[五张原版卡面对照](../references/royal-five.jpg)仅供本地参考。五张均为单体一次伤害。用户选定三张拳踢牌共用白龙坠击 v011。0.2.12 沿用完整化龙、落地和复归，按选中目标定位，不加夜空。双敌实录中烟尘会覆盖邻敌，只有目标受到伤害。霸权和葬送见[白龙吐息 v007](#breath)。

### 固定生成牌与其他来源

- 君王之剑单独制作。仆从打击、仆从俯冲、仆从捐躯以仆从为主体，分别表现冲锋、俯冲和护卫。碎屑本身不召唤陨石。
- 储君池其余 59 张技能和能力不绑定这套陨石。黑洞被动、倒映反伤等按实际来源另做。随机无色牌保留原版。复制、重放和自动打出的牌按实际牌类取表现。

## 已选定 · 打击 v021 沿用 v018 结晶造型

[与 v018 逐帧对照](../design/GPT-strike-v021.html) · [三版原速](../assets/vfx/strike/v021/three.mp4) · [三版半速](../assets/vfx/strike/v021/three.gif) · [近敌](../assets/vfx/strike/v021/near.mp4) · [远敌](../assets/vfx/strike/v021/far.mp4) · [与 Claude 对照](../references/strike-v021/hit.mp4)

用户更喜欢 v018 的结晶形状，认为 v020 造型有些刻意。v021 直接复用 v018 的 14 片主晶体及其切面、配色、倾角和掀起顺序。断开后晶片沿抛物线落下并回弹。32 片小碎晶沿用原轮廓，主要贴地飞溅。陨石本体保留 v019 的下压和逐层崩解。用户已选定 v021。抽查 v018 近敌七帧与原图一致。

三版录像从上到下为 v021、v018、v020。保留后两版近敌录像，运行 `node tools/vfx/strike-v008.mjs --v021` 重建。运行 `node tools/vfx/compare-claude-v009.mjs --v021` 重建本地参考对照。

## 对照 · 打击 v020 厚晶片翻起

[交互预览](../design/GPT-strike-v020.html) · [三版原速](../assets/vfx/strike/v020/three.mp4) · [三版半速](../assets/vfx/strike/v020/three.gif) · [近敌](../assets/vfx/strike/v020/near.mp4) · [远敌](../assets/vfx/strike/v020/far.mp4) · [与 Claude 对照](../references/strike-v020/hit.mp4)

用户认为 v019 碎片太尖，希望调和 v018 和 v019。[v020](../tools/vfx/stone-v020.js)保留 v019 的陨石下压、分层崩解和回弹。落点先掀起 10 块厚晶片，较大的 6 块沿斜面断开。端部截平，侧面增加灰紫暗面。贴地碎片从 84 减至 56，缩短并加厚。近敌命中前抽查六帧与 v019 一致。此版待选。

三版录像从上到下为 v020、v018、v019。保留后两版近敌录像，运行 `node tools/vfx/strike-v008.mjs --v020` 重建。运行 `node tools/vfx/compare-claude-v009.mjs --v020` 重建本地参考对照。

## 对照 · 打击 v019 触地压碎

[逐帧预览](../design/GPT-strike-v019.html) · [落点慢放，上方 v019、下方 v018](../assets/vfx/strike/v019/contact.gif) · [近敌原速](../assets/vfx/strike/v019/near.mp4) · [远敌原速](../assets/vfx/strike/v019/far.mp4) · [与 Claude 对照](../references/strike-v019/hit.mp4)

用户提出尝试玻璃坠地般的飞溅。[v019](../tools/vfx/crush-v019.js)沿用 v018 起手，近敌命中前抽查六帧一致。接触时先喷出低矮的细晶片，陨石和尾焰沿来向继续下压。九块岩面按高度依次亮起裂缝并分离。大晶片向两侧翻出，岩块沿抛物线落地，短促回弹、滑行后消退。碎块投影随高度变化。轨迹按预览地面设计，未接入游戏物理。此版待选，保留 v018。

运行 `node tools/vfx/strike-v008.mjs --v019` 重建，保留 v018 近敌录像生成对照。运行 `node tools/vfx/compare-claude-v009.mjs --v019` 重建本地参考对照。

## 对照 · 打击 v018 扩大晶片和碎岩飞溅

[交互预览](../design/GPT-strike-v018.html) · [落点慢放，上方 v018、下方 v017](../assets/vfx/strike/v018/contact.gif) · [近敌原速](../assets/vfx/strike/v018/near.mp4) · [远敌原速](../assets/vfx/strike/v018/far.mp4) · [与 Claude 对照](../references/strike-v018/hit.mp4)

用户要求增加结晶和崩解碎片的数量、体量和飞溅距离。v018 将地面晶片从 8 片增至 14 片，原有晶片增高 40%、加宽 42%。小晶片从 13 片增至 32 片，尺寸放大 55%，横向飞行距离乘以 2.15。陨石保留原有 9 块主体，减慢缩小速度，加大抛射弧度，另有 17 块碎岩错时飞出。

沿用 v017 握掌、轨道、光照和命中节奏。抽查近敌命中前六帧与 v017 一致。飞溅可能短暂掠过相邻敌人，远敌右侧部分碎片会飞出画面。仅为表现，不影响目标或伤害。尚未选定。

运行 `node tools/vfx/strike-v008.mjs --v018` 重建，保留 v017 近敌录像生成对照。运行 `node tools/vfx/compare-claude-v009.mjs --v018` 重建本地参考对照。

## 对照 · 打击 v017 先碎星，再显轨

[交互预览与逐帧定位](../design/GPT-strike-v017.html) · [近敌原速](../assets/vfx/strike/v017/near.mp4) · [远敌原速](../assets/vfx/strike/v017/far.mp4) · [上方 v017、下方 v016](../assets/vfx/strike/v017/compare.gif) · [与 Claude 按出牌对齐](../references/strike-v017/play.mp4)

用户认可 v016 晶片，要求减光、轨道偏白，出牌后立即捏碎星象仪，再出现轨道，随后陨石入场。v017 只在本打击预览中重排 v028 帧序播放时间，通用动作和安装包未改。以下时间和亮度为试用值。

| 出牌后 | 演出 |
| --- | --- |
| 0–70 ms | 立即握掌，约 45 ms 收紧，70 ms 掌心散出碎光 |
| 78–111 ms | 银白轨道和刻度显现 |
| 约 116–270 ms | 陨石沿原左倾轨道俯冲，人物受光和投影同步跟随。模拟伤害数字仍在 180 ms 出现 |
| 270 ms 起 | 沿用 v016 的撞击、顿挫、震屏、晶片和余波 |

人物补光、轮廓光、脚下反光和场景溢光强度降至 v016 的 56%。保留掌心原光和晶片本色。已核对近远敌预览和交互对照，抽查 v016 六帧与原图一致。

重建沿用下方两条命令，参数换为 `--v017`，保留 v016 近敌录像生成对照。

## 对照 · 打击 v016 地面晶片

[交互预览](../design/GPT-strike-v016.html) · [落点慢放，上方 v016、下方 v015](../assets/vfx/strike/v016/contact.gif) · [与 Claude 按命中对齐](../references/strike-v016/hit.mp4)

用户提出参考 Claude 落地时掀起的结晶。此版试着把接触处的大星芒换成[分面晶片](../tools/vfx/crystal-v016.js)。地表先亮出一条短裂口，晶片从两侧错时掀起，上半截沿斜面断开并向外翻落。陨石自身的细小星光、崩裂、气浪、光照和镜头沿用 v015。仅供离线比较，尚未选定。

在项目根目录运行 `node tools/vfx/strike-v008.mjs --v016` 重建，保留 v015 近敌录像以生成对照。运行 `node tools/vfx/compare-claude-v009.mjs --v016` 重建本地参考对照。

## 对照 · 打击 v015 陨石与落点照明

[交互预览](../design/GPT-strike-v015.html) · [与 v014 对照](../assets/vfx/strike/v015/compare.gif) · [与 Claude 按命中对齐](../references/strike-v015/hit.mp4)

用户反馈黄光偏亮。v014 的陨石明暗主要画在岩面上，周围缺少溢光。参考样本 fool.tscn 中，巨剑可单独设置泛光，刀波下有移动的地面光影，法阵内外圈和落点也分别叠光。具体强度受演出和画质设置影响。

v015 试着降低人物暖色补光和描边，脚下改为较淡的灰紫反光，保留掌心原光和投影运动。[场景照明](../tools/vfx/light-v015.js)沿陨石前缘、轨迹、撞点和两侧气浪叠加局部光，落点余光比中心闪光消退得慢。预览可独立切换。采用二维合成，敌人没有独立受光遮罩。沿用下方重建命令并传入 `--v015`，对照使用 v014 近敌录像。尚未选定。

## 对照 · 打击 v014 陨石投影

[交互预览](../design/GPT-strike-v014.html) · [上方 v014、下方 v013](../assets/vfx/strike/v014/compare.gif) · [与 Claude 按命中对齐](../references/strike-v014/hit.mp4)

用户希望保留原有星象仪亮度，并让影子在陨石飞行时就可见。v014 在人物补光和投影中遮掉掌心发光区域。扣除震屏位移后，近远敌各抽查 100、160、220、270 ms，掌心中央 28 × 26 像素均与 v011 一致。

投影从入场起渐显，约 70 ms 达到正常浓度。脚下略微照亮，影长和方向跟随陨石相对脚的位置，命中闪光只增强人物受光。保留 v013 顿挫和震屏。近敌轨道掠过头顶，远敌轨道从右上方进入。均为离线试作。沿用下方两条重建命令，参数改为 `--v014`，新旧对照使用 v013 近敌录像。

## 对照 · 打击 v013 光影与命中反馈

[逐项开关、近远敌与慢放](../design/GPT-strike-v013.html) · [与 v011 对照](../assets/vfx/strike/v013/compare.mp4) · [与 Claude 按命中对齐](../references/strike-v013/hit.mp4) · [按出牌对齐](../references/strike-v013/play.mp4)

用户更喜欢 v011 的画面，指定以它为基础试做四项反馈。保留平涂陨石、左倾轨道、夜色和原有余波。以下为 [v013 试用参数](../tools/vfx/impact-v013.js)，尚未选定。

- 光源随陨石移动。人物迎光侧染暖并亮边，脚下按当前姿势向背光侧投影。撞击时光照跳亮，约 340 ms 后退尽。仅模拟储君受光，敌人和场景沿用底图。
- 模拟伤害数字仍在出牌后 180 ms 出现。270 ms 撞击，280 至 342 ms 保持接触画面，随后逐渐追上原时序。数字、光照衰减和镜头继续播放。
- 战斗画面沿右下方向震动，首轮峰值为 1280 × 720 下右移 8、下移 11 像素，反弹后在 202 ms 内归位。完整轨道视图固定。接入时需核对原版受伤震屏及玩家设置，避免叠加。
- 四项全关时，近远敌共 14 个抽查帧与 v011 像素一致。对照上方为离线模拟，下方为 Claude 实战录像。出牌时点按录像估计。仅作本地参考。
- 在项目根目录运行 `node tools/vfx/strike-v008.mjs --v013` 重建预览，保留 v007 底图和帧表、v011 近敌录像。运行 `node tools/vfx/compare-claude-v009.mjs --v013` 从本地参考录像重建对照。

## 对照 · 打击 v012 ImageGen 贴图

[交互预览](../design/GPT-strike-v012.html) · [原始透明图集](../assets/vfx/strike/v012/atlas.png) · [近敌原速](../assets/vfx/strike/v012/near.mp4) · [远敌原速](../assets/vfx/strike/v012/far.mp4) · [新版在上、v011 在下](../assets/vfx/strike/v012/compare.gif) · [与 Claude 按命中对齐](../references/strike-v012/hit.mp4)

用户希望尝试 ImageGen，并扩大冲击波和烟尘。v012 以储君战斗截图中的人物为配色和画风参考，用 ImageGen 生成一张 1254 × 1254 透明图集，含月岩、烟尘、尾焰、气浪、地裂和命中闪光。v011 使用 Canvas 路径绘制这些主体。两版均保留左倾轨道、夜色和约 270 ms 视觉撞击。

- [贴图动画](../tools/vfx/illustrated-v012.js)沿轨道分段绘制尾焰，先合成再统一淡出。九块碎石沿用同一张月岩贴图。轨道、裂缝亮边、碎屑和时序仍由代码控制。
- 两侧气浪先快速外扩，左右高度与速度略有差异。每侧两团烟尘延后展开。近远帧和网页开关已检查。范围扩大后会短暂遮住旁边的敌人，远侧气浪会越出画面。静态场景无法验证实际出牌、敌人受击和连续遮挡。尚未选定或接入游戏。
- 在项目根目录运行 `node tools/vfx/strike-v008.mjs --v012` 重建。保留本地原图集、v007 底图和人物帧表。若存在 v011 近敌录像，同时生成新旧对照。运行 `node tools/vfx/compare-claude-v009.mjs --v012` 生成本地参考对照，勿入发布包。

## 上一轮 · 打击 v011 夜色与平涂

[交互预览](../design/GPT-strike-v011.html) · [新版在上、v010 在下](../assets/vfx/strike/v011/compare.gif) · [近敌原速](../assets/vfx/strike/v011/near.mp4) · [远敌原速](../assets/vfx/strike/v011/far.mp4) · [与 Claude 按命中对齐](../references/strike-v011/hit.mp4)

用户希望战场上方稍暗，陨石及地裂等特效贴近人物的平涂质感。v011 保留 v010 体量、轨道、人物节奏与九块解体时序。以下为离线试作，未选定，未接入游戏。

- 深蓝紫夜色从上方渐淡至地面，约 165 ms 达到最深，370–850 ms 退去。顶部状态栏保持原亮度。预览可单独关闭夜色。
- 陨石先绘成完整月岩，以大块明暗、月坑和少量金色裂隙表现体积。撞击后沿原图切分，碎块继承各自纹理。尾焰、气浪、烟尘和命中形状改用人物附近的灰紫、浅粉、月白与淡金色块。
- 地裂改成不规则掀起的石片、暗色断口与局部亮边。静态战场用遮罩避开脚部，实际接入应将地裂放在角色后层。多人遮挡、连续出牌时的夜色叠加与实战观感仍待验证。
- 已检查近远关键帧、网页同步切换与夜色开关。[平涂绘制代码](../tools/vfx/paint-v011.js)与 v010 共用运动逻辑。运行 `node tools/vfx/strike-v008.mjs --v011` 重建，若已有 v010 近敌录像也会生成上下对照。运行 `node tools/vfx/compare-claude-v009.mjs --v011` 生成本地参考对照。

## 上一轮 · 打击 v010 大型陨石

[交互预览与 v009 同步对照](../design/GPT-strike-v010.html) · [近敌原速](../assets/vfx/strike/v010/near.mp4) · [远敌原速](../assets/vfx/strike/v010/far.mp4) · [半速](../assets/vfx/strike/v010/near.gif) · [完整轨道](../assets/vfx/strike/v010/near-orbit.png)

用户同意先试较大的攻击主体与更长的余波。保留 v009 左倾椭圆和 v007 A 的时序。以下尺寸、分层和节奏均为选型试作。尚未接入游戏。

| 出牌后 | 本次处理 |
|---|---|
| 0–270 ms | 岩体宽约 200 px，接近战斗画面中人物全高。紫灰岩层、金色裂隙、月白前缘和弯曲尾焰沿同一轨道移动。加入局部照明和剥落碎屑 |
| 270–325 ms | 撞击后主体短暂停留，裂隙增亮，地面亮起。停顿只影响岩体，人物与冲击波继续播放 |
| 325–600 ms | 原岩体分成九块，各自旋转抛落。尾焰消退，两侧气浪、碎屑与烟尘接续 |
| 600–1230 ms | 残块和烟尘散去，地面裂纹最后淡出 |

[与 Claude 按命中对齐](../references/strike-v010/hit.mp4) · [按出牌对齐](../references/strike-v010/play.mp4) · [命中后 150 ms](../references/strike-v010/frame-45.png)。对照口径同下方 v009。可见新版此时仍有大块残骸和地面反馈。远敌轨迹可能短暂覆盖近敌，烟尘也可能遮住相邻目标。后续需结合真实出牌遮挡、受击与连续播放判断是否收小。当前照明为局部画面叠加，敌人、血量和手牌静止，无声。

已检查近远关键帧、网页版本切换与完整轨道。用 `node tools/vfx/strike-v008.mjs --v010` 重建，依赖 v007 底图与人物帧表。[绘制代码](../tools/vfx/meteor-v010.js)。用 `node tools/vfx/compare-claude-v009.mjs --v010` 生成仅供本地研究的对照，参考素材不入包。

## 上一轮 · 打击 v009 左倾椭圆轨道

[交互预览](../design/GPT-strike-v009.html) · [近敌原速](../assets/vfx/strike/v009/near.mp4) · [远敌原速](../assets/vfx/strike/v009/far.mp4) · [完整椭圆](../assets/vfx/strike/v009/near-orbit.png)

用户更正为向左倾斜。v009 将长轴改为左上至右下，小行星沿弧线从左上方撞向目标。暂沿用 28° 倾角、0.45 轴比和 v007 A 的时序。近远两种目标均已核对曲线穿过目标，未接入游戏。运行 `node tools/vfx/strike-v008.mjs --left` 重建，依赖同 v008。

### 与 Claude 普通打击对照

[同步播放和逐帧查看](../design/GPT-strike-claude.html) · [按出牌对齐](../references/strike-v009/play.mp4) · [按视觉命中对齐](../references/strike-v009/hit.mp4) · [半速动图](../references/strike-v009/hit.gif)

取米浴 Claude 愚者皮肤本地演示约 03:02 的同名普通打击。按 30 fps 录像估读，瞄准箭头消失约 182.133 秒，数字出现约 182.300 秒，明显落地冲击约 182.367 秒。仅代表画面，不能推断内部结算。储君为近敌合成，模拟数字在出牌后 180 ms，撞击为 270 ms。两段等比例裁切、静音，未改变各自播放速度。命中后约 150 ms，Claude 仍有大幅弧光和地面反馈，储君已主要表现碎块。敌人反应与卡牌遮挡仅实录具备。

运行 `node tools/vfx/compare-claude-v009.mjs` 从本地演示和 v007 底图、动作帧表重建。对照媒体只保存在 references，不进入发布包。

## 旧稿 · 打击 v008 右倾椭圆轨道

[交互预览](../design/GPT-strike-v008.html) · [近敌原速](../assets/vfx/strike/v008/near.mp4) · [远敌原速](../assets/vfx/strike/v008/far.mp4) · [完整椭圆](../assets/vfx/strike/v008/near-orbit.png)

用户较喜欢 v007 A 的时序，要求以储君为中心，椭圆延伸至屏幕外并穿过目标。小行星从上方沿轨道高速划过，撞击后崩裂。v008 的右倾方向已由 v009 更正，仅保留对照。

- 暂取长轴右上倾 28°、短长轴比 0.45。以 1280 × 720 预览中的人物中心 (320, 385) 为椭圆中心，按目标反求半轴。近远两条曲线均已数值检查穿过目标。全轨道模式中的矩形、中心标记和虚线只供核对。
- 约 180 ms 模拟结算，270 ms 撞击并握掌碎星。天体前缘接触时亮起裂纹，原有岩块分离翻转，尾迹先退、碎片随后消散。可选模拟数字，敌人和 UI 静止，无声。尚未测试实际战场遮挡与出牌打断。
- [轨道与绘制](../tools/vfx/orbit-v008.js)和[导出脚本](../tools/vfx/strike-v008.mjs)共用 v007 的 arena.png、poses.png。缺失时先重建 v007，再运行 `node tools/vfx/strike-v008.mjs`。媒体在 assets/vfx/strike/v008，仅存本机。

## 上一轮 · 打击 v007 巨型星环时序对照

[同步对照](../design/GPT-strike-v007.html) · [原速](../assets/vfx/strike/v007/compare.mp4) · [半速](../assets/vfx/strike/v007/compare.gif) · [结算帧](../assets/vfx/strike/v007/180.png) · [峰值帧](../assets/vfx/strike/v007/270.png)

用户希望兼顾大幅挥击前的压迫感、命中冲击和余波，要求对比两种时序。星环造型和时序均待选。与 v006 的 A/B 编号无关。

| 出牌后 | A 延迟命中 | B 先接触再爆发 |
|---|---|---|
| 0–110 ms | 星环展开、回提 | 相同 |
| 180 ms | 模拟伤害数字出现，环仍在上方 | 同时出现数字和环缘接触火花 |
| 180–270 ms | 末段快速挥落 | 沿接触方向继续压入 |
| 270–330 ms | 冲击峰值，主环短暂停住 | 相同 |
| 330 ms 后 | 继续压低，弧线、碎片和地面余波消散 | 相同 |

两版均将 v028 原序列约 360 ms 的碎星采样移至 270 ms，区别于安装包约 150 ms 的压缩起势。只调整预览时钟，未暂停游戏。伤害数字 6 模拟 0.2.0 打击约 180 ms 的结算，页面可关闭。敌人、血条、手牌静止，无声。高速模式、实际出牌遮挡、受击反馈和连续打断仍需接入后验证。

页面共用 [绘制代码](../tools/vfx/ring-v007.js)，可按 10 ms 步进。近远两组均已离线比对，180 和 240 ms 两版有差异，110、270、330、440、620 ms 采样像素一致。运行 `node tools/vfx/strike-v007.mjs` 导出本地底图、人物帧表、近敌对照录像和动图，依赖同下方 v006。

## 上一轮 · 打击 v006

[交互对照](../design/GPT-strike-v006.html) · [半速动图，依次为 A、B、C](../assets/vfx/strike/v006/compare.gif) · [防御 v004 实战片段](../assets/vfx/strike/v006/guard.mp4)

| 方案 | 比较重点 | 原速 |
|---|---|---|
| A 贯星 | 从掌心贯穿刻度，检查远距离时能否读清飞行方向 | [近](../assets/vfx/strike/v006/A-near.mp4) · [远](../assets/vfx/strike/v006/A-far.mp4) |
| B 坠彗 | 斜上方入场，检查尾迹与敌方意图的遮挡 | [近](../assets/vfx/strike/v006/B-near.mp4) · [远](../assets/vfx/strike/v006/B-far.mp4) |
| C 星盘合相 | 在目标处收环，检查与防御天球的辨识度 | [近](../assets/vfx/strike/v006/C-near.mp4) · [远](../assets/vfx/strike/v006/C-far.mp4) |

三案共用 v028、同一战场与约 180 ms 命中时点。预览前置 300 ms，按 0.2.0 基础打击的起势压缩公式采样。目标位置固定，敌人、手牌、数值不动，未模拟实际受击、打断或快速模式。防御直接截取旧实战作参照。尚未决定采用哪案。

在仓库根目录运行 `node tools/vfx/strike-v006.mjs` 重建。依赖本地 0.2.0 的 idle.png、combat.mp4、.godot/game-build/motion-frames/attack 透明帧和 rig-analysis 的 Canvas、FFmpeg。输出位于 assets/vfx/strike/v006，媒体按项目规则仅存本机。选型后再接实际目标、命中回调并离线实测。

## 保留与重做范围

| 对象 | 本轮处理 |
|---|---|
| 防御 v004 | 保留现有天球画面和主动翻掌与天球同步的节奏，作为实战回归对照。其他格挡来源共用，连续触发刷新 |
| 打击 v005 | 完整重做。已由 v021 替换，旧星轨保留作对照 |
| 其他出牌、命中、资源、状态、剑和仆从 | 按本页重新规划。尚未替换的项目继续显示原版反馈，逐项验证后再切换 |
| 已选人物与星象仪 | 暂按动作资产边界保留十种动作、八环星象仪及动作内合成内容。若要改动作内的碎星、翼光或死亡消散，单列重导任务，避免外层重复叠加 |
| 卡面、数值、牌堆操作、战斗队列 | 沿用游戏。已有 UI 能说清的抽牌、选牌、数值变化可只补来源反馈 |

### 现状核对

- [Motions.cs](../mod/Motions.cs) 已负责主动作选择。角色播放透明序列时，手和星象仪随画面移动。待机 Spine 的挂点不能代表此时的掌心。需要贴手的效果建议从动作导出脚本同步输出逐帧坐标和可见性，按实际播放时间采样。远处命中直接跟随目标节点。
- [BattleEffects.cs](../mod/BattleEffects.cs) 已有角色前后层。Guard 在换肤储君实际获得正数格挡时播放，并匹配同帧、同对象的原版盾。翻掌与天球分别判断。
- 旧打击通过 AttackCommand.WithHitFx 匹配特定原版斩击，再由回调取得命中目标。普通速度实测约 0.15 秒握碎、0.18 秒命中，只有基础打击压缩起势。其他牌需要分别测时，不能套用该间隔。旧匹配也无法覆盖所有伤害来源。
- 原版君王之剑有独立模型和铸造反馈。替换前先核对其出现、强化、出剑、回收和消失，避免两把剑同时显示。当前联机仍未实测。

## 按一次出牌拆分工作

| 时机 | 做什么 | 何时不播 |
|---|---|---|
| 出牌 | 沿用当前主动作，按牌选择一次发动效果 | 生成、抽到、回手、被动到账不重播人物 |
| 支付或获得资源 | 得星、耗星留给 UI 计数器，得能保留原版 | 零变化不播。胜券在王的支付与获得分别保留 |
| 作用到目标 | 区分单体、全体、随机、多段、友方。命中与格挡、减益等结果分开 | 没有命中的段数不补画。完全格挡仍可有接触及抵挡反馈 |
| 建立持续状态 | 按所属角色、能力或剑登记，叠层更新已有实例 | 短期效果到期清除，重复叠层不无限增加常驻对象 |
| 后续结算 | 被动、延迟、反伤、自动出牌按真实来源处理 | 被动不抢主动作。真正另打出的子牌重新查表 |
| 结束 | 确认终局后再判断长处决，移除残留 | 普通击杀、复活、阶段切换不提前进入终局 |

建议逐卡配置只记录需要的发动、目标、命中、常驻及原版替换项。[专题 10](10-card-motion.md) 继续维护唯一的逐牌动作和结算表。未配置的无色、跨角色和模组牌保留原版特效，避免误伤其他角色。

### 格挡分四种情况

1. **主动获得格挡**。基础防御原样保留。其他直接防御共用 v004，群星荟萃按受益者是否为换肤储君决定。
2. **被动或延迟得格挡**。共用 v004。流光溢彩下回合、群星之子耗星、创世之柱生牌、招架强化后的剑均不重复翻掌。
3. **挡住来伤**。单独处理抵挡反馈，不重播获得格挡。完全挡住不触发人物受击。
4. **破盾并掉血**。破盾可叠加反馈，人物沿用 v023，避免同次伤害重复受击。恰好耗尽格挡且未掉血的边界也要测。

## 制作清单

### 攻击牌的 32 个入口

制作分组统一见[按画面表现划分攻击特效](#meteor-cards)。每张牌的主动作和结算仍查[逐牌表](10-card-motion.md#pool)。

### 其余 64 个入口

| 入口 | 数量 | 工作内容 |
|---|---:|---|
| 翻掌立盾 | 11 | 手动出牌直接给自己格挡时触发 |
| 双手调星 | 26 | 复用星辉、能量、铸造、牌堆、增减益与友方目标反馈。大爆炸作为多项同时结算样例 |
| 展臂觉醒 | 19 | 区分能力建立、持续存在、实际触发 |
| 响指召令 | 3 | 下去！、护驾！！！、冲锋！！只处理号令与实际变化的牌，取消或零张时不预演仆从执行 |
| 前指遣使 | 3 | 仆从打击、仆从捐躯、仆从俯冲分别补执行者及攻击、护卫、俯冲结果。人物继续共用 v036 |
| 君王之剑 | 1 | 新生成、已有剑强化、召回、持有、出剑与回收分开。适配群攻、重放、附带格挡、目标增伤 |
| 碎屑 | 1 | 保留状态牌操作，无独立发动效果 |

第一版能力特效只新增虚空形态。其余[常驻候选](10-card-motion.md#powers)留待后续版本。长期效果不得盖住人物、意图、血条和伤害数字。

## 按结算机制安排回归测试

| 测试组 | 范围 | 通过条件 |
|---|---|---|
| 1 | 新打击、保留防御 | 同一战斗对照近远目标、连续出牌、受击打断。一次命中只出现一套反馈，防御 v004 与 0.2.0 一致 |
| 2 | 星辉、格挡分流、单体减益 | 陨星、收集光辉、胜券在王、群星之子、黑洞联动。能分清支付、获得、格挡和被动伤害 |
| 3 | 群攻、多段、随机和逐卡攻击 | 星界脉冲、月面射击、辐射、星尘、七星覆盖零段、变段、换目标和提前击杀。补齐其余攻击入口，铸造交下一批 |
| 4 | 铸造及君王之剑 | 淬炼刀刃、战火铸就、铸墙、征召上前、追踪之刃、剑圣、招架。核对生成与强化、单群切换、重放和附加格挡 |
| 5 | 号令及三种仆从 | 分别验证变化与打出。多张变化、未打出、仆从捐躯获得格挡时无重复反馈 |
| 6 | 补齐技能、能力和常驻 | 对照专题 10 逐项登记已替换、共用、沿用游戏 UI 或无需新增。验证叠层、到期、延迟、重进战斗、队友归属 |
| 7 | 长处决 | 约 10 秒，通用、剑、星辉三类暂拟。另测最终击杀归属、跳过和结算界面时序，未验证前不接管结算 |

### 实现注意事项

- **事件与归属**。用 CardPlayStartedEntry 确认出牌者。StarsModifiedEntry 只有角色和增减量等信息，不能据此推断是哪张牌。BlockGainedEntry 的 CardPlay 可空。DamageReceivedEntry 可提供实际承受者、结果和可空来源牌。严禁简单归给最近一张牌。铸造和状态移除需另查对应命令或状态变化。
- **命中去重**。同一段、同一目标只由一个入口播放接触效果。攻击回调可负责接触，伤害记录补充实际结果。黑洞和反伤等独立伤害另算。若改为批量读取历史，应按新增记录处理，不能只取最后一条。高段数时可合并高亮，保留目标与结算次数。
- **分层与时间**。人物身后、身前和目标局部各自定位。动作打断时停止未发生的起手，已结算的目标反馈独立收尾。普通与快速模式均跟随游戏，不为等画面拖慢结算。战斗结束、节点释放和复活时清理对应实例，保留已选死亡序列的正常播放。
- **替换与回退**。逐项确认所属角色、来源、目标和替代素材可用后，再隐藏对应原版视觉。保留数值、音效和其他角色表现。无法可靠匹配时保留原版。无需把全屏特效烘进每张人物图集。
- **每批留证**。先在战斗实际尺寸看预览，再在独立离线档记录出牌、发动、命中或到账时间及录像。普通速度和快速模式分别核对。联机单列，单人结果不推断联机通过。

**当前进度与下一步建议**

四张单颗陨石和流星雨已随 0.2.2 实测。五张牌已共用白龙坠击 v011，当前普通包为 0.2.12。连续出牌、受击打断和快速模式仍需专项检查。

### 星光射击 · 五张共用一套

2026-12-08 核对[六张原版卡图](../references/star-cards.jpg)和本地卡牌代码。上排依次为明耀打击、太阳打击、如此甚好，下排为引导之星、轰击、天穹之力。卡图仅供本地参考。

以明耀打击为制作样例。五张牌共用同一套起手、弹体、颜色、轨迹、命中和余波，升级也沿用。天穹之力按段复播，人物只握掌一次。得星、抽牌和回手保留各自结算。轰击已在 0.2.7 复用单颗陨石 v021。
