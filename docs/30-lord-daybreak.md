# 碎星开天 · Lord 处决

[项目](../README.md) · [前作流程](29-execution-workflow.md) · [原画输入和提示词](../tools/execution/dawn/prompts/) · [人物镜头](../tools/execution/dawn/shots/) · [本机素材](../assets/character/execution/dawn/)

**用户委托**　黑白原装 Lord、碎星、星轨、夜空裂开与破晓。人物表演、命中、声音、动态结算与独立预览一并制作。用户已观看并认可整体方向，提出[第二轮修订](31-lord-space.md)。不修改游戏、存档、安装、工坊或 Astra 的原片。

## v156 审片入口

**第二轮导演修订的永久对照。**　[本地放映室](../design/GPT-execution-dawn-v156.html) 可以逐格、变速、同步对照并切换声轨。成片 1920 × 1080，24 帧每秒，立体声 48 kHz。命中含高反差黑白切换和短促闪白。

| 片目 | 时长 | 看点 |
| --- | ---: | --- |
| [处决片《碎星开天》](../assets/character/execution/dawn/v156/print/film.mp4) | 21.04 秒 | 从示例战场到示例奖励。第 420 格悬停，第 476 格点击，包含完整退场。 |
| [短片《燕归》](../assets/character/execution/dawn/v156/edit/short.mp4) | 25.50 秒 | 独立的星象仪序幕、套印与尾声。看她把一只纸燕从剑里放回王城。没有游戏界面。 |
| [处决人物](../assets/character/execution/dawn/v156/print/acting.mp4) · [短片人物](../assets/character/execution/dawn/v156/edit/acting.mp4) | 17.71 / 23.42 秒 | 中性底，保留人物、实物剑和必要的手部补画。移去天象、水光、动态打光、数据和没有人物的套印格。无声。 |
| [版画命中](../assets/character/execution/dawn/v156/print/impact.mp4) · [星象仪版](../assets/character/execution/dawn/v156/edit/imprint.mp4) | 各 2.54 秒 | 同一组手腕与睁眼动作。前者投影模拟敌影，后者让星象仪落入自己的倒影。 |
| [回眸到退场](../assets/character/execution/dawn/v156/print/finale.mp4) · [整版循环](../assets/character/execution/dawn/v156/print/loop.mp4) · [人物循环](../assets/character/execution/dawn/v156/print/portrait.mp4) | 6.83 / 6 / 3 秒 | 整版和人物循环无声。题签的金剑只铸合一次。 |
| [纸燕段](../assets/character/execution/dawn/v156/edit/bird.mp4) · [三倍时长](../assets/character/execution/dawn/v156/edit/bird-slow.mp4) | 9.29 / 27.88 秒 | 反打、折翼出剑、停在手上、飞向钟塔。 |

[初剪与终剪同速](../assets/character/execution/dawn/v156/review/early-final.mp4) · [人物与合成同格](../assets/character/execution/dawn/v156/review/unlit.mp4) · [开天四倍慢放](../assets/character/execution/dawn/v156/print/sword-slow.mp4) · [命中四倍慢放](../assets/character/execution/dawn/v156/print/impact-slow.mp4) · [关键帧](../assets/character/execution/dawn/v156/print/frames/) · [五条无损母版](../assets/character/execution/dawn/v156/masters/)

[独立 Godot 预览](../design/GPT-execution-dawn-v156.cmd) 从本机运行，也可[下载独立目录包](../assets/character/execution/dawn/v156/Lord-Daybreak-v156-r2.zip)后完整解压，双击 START.cmd。使用本机 Godot 4.5.1。左右键换牌，Tab 中英，L 跳到回身，H 保持结算。指针放到牌上可看放大和反光，点击或按空格退场，R 重播，Q 关闭。样例战场和奖励是离线截图，敌影是替代图，五张卡用项目卡图和示例数字。没有启动、接入或安装游戏。

[重建流程](../tools/execution/dawn/README.md) · [本机制作底稿包](../assets/character/execution/dawn/v156/Lord-source-v156.zip) · [本机放映包](../assets/character/execution/dawn/v156/Lord-screen-v156.zip) · [接入准备用的索引与贴图流](../assets/character/execution/dawn/v156/stream/) · [资产登记表](../assets/catalog.json)。媒体在本地，Git 保留制作方法与登记信息。

![天裂和镜湖](../assets/character/execution/dawn/v156/print/frames/265.png)

## 导演笔记 · 2026-12-15

**本轮创作决定**　暂题《碎星开天》。Astra 用手勾住光，Lord 用剑分开夜。她的剑身有两道能让光透过的断隙。她把三段碎星合在一起，完整的天空反而一分为二。先让水里的世界破晓，第一束光从下往上照在她脸上，再让天上涌出的光追上倒影。让发梢、耳坠和披肩晚半拍被风抬起。命中把一道裂口和它的倒影排成一道星孔。让每次扩大景别都和一个明确的动作有关。

**开拍前实看**　Windows 媒体引擎静音离屏 1× 播放，按媒体时间看连续画面，另从原片解码逐格核对。实播时间表和参考分板只存在本机 `.godot/lord/play/`。另用视频理解工具看《开天》与实机的画面及声音。参考素材不进入制作输入。时间为本地源片，各自从 F000 起计。

- 《开天》30 fps。3.5–5.5 秒最密的星带在人物左边，旋转中心在她右下、接近地平线。F177–180 的黑缝已经在切断星线，F181 开始有局部暖光，远端仍黑。F210–267 的裂边一面抬起、一面压下，隔着缝的星轨逐渐卷向背面。地面早有反照，到 F279 才看见落地光柱。最重要的是快切与慢开的落差，缝内还要有一层独立运动的远景。远景留足时间，中途切回同一股风中的人。
- Astra 24 fps。对照 impact/v015/direct/astra.mp4、echo/v001/full.mp4 和 0.2.65 实机。实机放大七星+ 后仍能清楚看到她眼睛。acting.mp4 仍有日轮与牵幕，另看了 salute、skyward、focus、tug、swish、release、zephyr 的原始表演。tug 原片 F15 指尖拢起后，F29–36 肩、肘、袖先后越过画面，头发才翻到右侧。swish F15–18 留最后一眼。全片 F171–175 换印很快，F176–182 回暗最后停稳，F193 洗掉射线，F199–204 的大块黑比小图案更容易看清。声音里低音落下很快，亮铃之间有整段空气。Lord 的收剑、风与破晓需要自己的节拍。
- Claude 三套 30 fps。普通先贴地，等衣料掠过突然看见近脸。塔罗先把牌举起给足时间，再急推到眼。射击双臂的长斜线在眼睛特写里仍有一段，放开后才换另一侧。逐格复查三套 F159–198、221–260、162–201。首击后地面先动再停，第二击焦点移远，长条一帧抽离，剩下的细图仍有运动。收尾从头发或道具让开开始。借这个疏密规律，避开同样的放射中心和画格分配。
- 白龙 v020 的 dive 与 flight。俯冲局部 F20–26 横姿停得久，F36 才明显逼近，F44–45 才横扫。远景云涡一开始就很亮，几乎没有留出第二次曝光的空间。保留它的近大远小，另给人的神态和选择留时间。
- v002、battle/v016、望月星逸与 Astra 近镜对读。近侧黑白结饰、鬓发分面、眉压和下颌比衣服花纹更值得守住。实播碎星环绕、暖白铸造、银白贯穿和次元斩，参照锻造卡组。《铸剑者》沿刃看去的专注和《征召上前》松弛的指尖可以放在同一个人身上。沿用晶体断隙、金紫星形护手、镂空和暖白合拢，空间错位只保留一条主轴。

## 原片与版本

内置 ImageGen 生成关键画，逐张 JSON 登记输入顺序与完整提示词。视频沿用本机 ComfyUI、MiniMax H3 FL2VA INT8、Turbo 8 步、res_multistep、1024 × 576、24 fps，种子和引导画格逐镜记录。独立的 take.py 复用旧图生成器及 FFV1、Real-ESRGAN 实现，输入表和输出目录均指向 dawn。相同种子不承诺像素相同，复剪使用归档。

- v001 首尾试镜。coil 扭身蓄势、zenith 右上伸剑。收势眼角有绿底，视线偏平，另画 v002 reach 比较。
- 本机工作文件与可审片段按版本分开。参考片仅在上述审片阶段读取。

## 先拍出剑到风起

以下是本机试放和逐格观察。候选编号指素材批次，后面的版本可以选用前面的原片。暂时都没有声音和命中。

| 素材 | 取舍 |
| --- | --- |
| [rise-a](../assets/character/execution/dawn/v001/raw/rise-a.mp4) 和 [rise-b](../assets/character/execution/dawn/v001/raw/rise-b.mp4) | 同种子。首尾版 F14–17 的晶体变弯，F18 之后多出一层白影。F18 加 pass 引导，剑更贴镜头，中段仍只有三个主要姿势。 |
| [两片天空](../assets/character/execution/dawn/v001/sky/proof.mp4) | 左边露出天外的云层和城，右边只见金光。左版更容易看清远近。水先亮，天后亮。裂边还是太直，星轨靠近边缘时弯得少。 |
| [v003 四秒试剪](../assets/character/execution/dawn/v003/gesture/preview.mp4) · [表演](../assets/character/execution/dawn/v003/gesture/acting.mp4) · [三倍慢放](../assets/character/execution/dawn/v003/gesture/slow.mp4) | draw 伸向镜头，cast 翻到右上，orbit 绕肩，tide 收剑，answer 侧脸。cast 第二格过早伸直。orbit 原片 F22 才能看见完整靴尖。tide F6–29 靴尖出画，先用侧脸插镜跨掉，结果错过天幕展开，另拍。抬眼后才拉起流苏这几格保留。 |
| [v005 横掠](../assets/character/execution/dawn/v005/gesture/preview.mp4) | flight 原片 F10 加横剑原画 skim。F8–18 之间护手的纵轴、拳的缩小和下颌抬起都更清楚。直接套前稿时间，天缝比剑锋早到，合成须改对位。 |

复跑第一轮时先以 take.py 渲染相应镜头，再用 firmament.py 输出到新目录。assembly.py 的 --variant 0 和 1 分别为上述两份试剪，输出帧号零起。旋转星线按球面方位和曝光时间绘制，另一个世界同时取样两次，水面看见的将来比天空最多早 13 格。framing.py 给 breath 的两张输入增加 24% 取景余量。所有自写合成使用本机离屏 OpenGL，额外包 moderngl 5.13.0、glcontext 3.2.0 安装在本工程 .godot/lord/py 中。

### 第二轮 · 门外有城

- [v007 两种星旋](../assets/character/execution/dawn/v007/sky/side.mp4)。换球面角度，左侧宽带上移，星轨在裂口近处卷向背面。右版弯得好，裂边的三角切面太整齐，画面边缘还拉长了城里的云。v009 缩薄切面、压小角度、改远景投影并把星仪塔移到切口右侧。水面先接到亮光，领先至多 15 格。
- [v009 第二剪](../assets/character/execution/dawn/v009/gesture/preview.mp4) · [纯表演](../assets/character/execution/dawn/v009/gesture/acting.mp4) · [三倍慢放](../assets/character/execution/dawn/v009/gesture/slow.mp4)。[climax.py](../tools/execution/dawn/climax.py) 的 0 对应试剪第 12 格。上下镜头均按 24 fps 剪。给出剑留加速度，握拳掠过后才闪线。+30 到 +52 看抬眼，竖瞳在原片从 (651,256) 移到 (588,161)，每次改景别均一起投影。+53 回到留足边界的 breath，风把头发从一侧托向两侧。背影逐渐暗下，天门继续展开。试剪尾端保留了光城，尚未处理命中转场。
- [星孔误稿](../assets/character/execution/dawn/v006/keys/align.png) 把虚像画成第三只眼，流苏叠到了前景。改为 sighting 和 resolve 只拍脸，前景另按原版晶体三段的范围、间隙、星孔、金紫护手绘制并按相机投影。初试第二段侧转过头，手腕也切到镜内。收紧角度、手移到画外，保留握剑近景给手指。

### 第一条通片 · 靴尖、手指、星孔

| 素材 | 试放观察与处理 |
| --- | --- |
| [v010 抬剑闭眼版](../assets/character/execution/dawn/v010/choice.mp4) · [分板](../assets/character/execution/dawn/v010/blink/overview.jpg) | 三段晶体沿各自的平面投影。按已有贴图轮廓重绘剑面和镂空，第一道缝在局部 F07 靠拢，第二道在 F11。sighting 的瞳心和原片一起投影，保留慢慢合眼，试剪剪去中间多等的六格。resolve 重新睁眼时，瞳孔里的星轨独立旋转。 |
| [v011 纯水与倒影](../assets/character/execution/dawn/v011/entry/side.mp4) · [v012 两种倒影](../assets/character/execution/dawn/v012/entry/side.mp4) | 试放选择 v012 右侧。靴尖在 alight F4 到达 (711,467)，接触在试剪 F011，第二圈小波晚约 8 格。第一版脸与波纹争同一位置，改为 19–32 格让倒影慢慢浮出来，等波纹散开后再看眼睛。大脸版会挡住星光，留中景。战场示意图来自本机 .godot/game-build/run-20261211-131418/battle.png，黑白装。裂片按原战场坐标透视取样。 |
| [v013 连续试剪](../assets/character/execution/dawn/v013/story/show.mp4) · [三倍慢放](../assets/character/execution/dawn/v013/story/slow.mp4) · [剪辑表](../assets/character/execution/dawn/v013/story/cut.csv) | 24 fps，280 格，还没有命中、结算或声音。这里的灰底 acting.mp4 仍有一小段带天空的铸造插镜。首轮看出 arc 转身时上边的剑锋、左下的发梢在画内断掉。aperture.py 投影四条胶片边缘的实际人物色，另找到 beckon 有 5 格角尖露边、resolve 有 17 格底边问题。重设镜头的转动中心、焦距和角度，给握剑与铸造之间补了一道掠过星孔的暖光。修改后复核无原片矩形边缘露出。 |
| [v014 远景对照](../assets/character/execution/dawn/v014/arch/side.mp4) · [v015 浪冠](../assets/character/execution/dawn/v015/swell/show.mp4) | 试剪第 164 格起。右侧使用高清原片，增加裂壁上尚未照亮的一层。黎明将尽时保留水上的夜色、天门里的星仪塔。v014 反冲的水花有一排太整齐的竖峰，黑星和日光争了十几格。v015 让两股水在抵达高点时向两侧翻开，黑星最后几格才落到剑尖。 |

试剪命令在工程根目录执行。先完成相应的 take.py 生成和高清处理。输出目标使用新目录。v013 选 edit.py 默认参数加 --width 1024 --acting --slow。v014 和 v015 依次用 --rev 4 或 5，加 --start 164 --width 1280 --refine .865 --quality 11 --slow。分板编号沿用整条片，不从零重起。使用 1× 媒体时钟取样看实际播放，暂停检查用原视频逐格解码，尤其看反光有没有脱离剑、镜头有没有裁断原画。工具只能显示各时刻的采样画面，记录要和人眼连续观看区分开。

### 命中原画

第一轮的俯视 downbeat 表情最贴角色。仰视 crown 太疏离，plumb 画成远侧手执剑，补画 fall 让黑袖从胸前压下。verge 的眼睛睁得过圆，另画 still。breach 与 billow 画出剑尖和波面从相切到炸开的两格。riven 留一整条横向白纸给动态目标，另做逐格套印。

### 试放 · 版画和回眸

- [v015 主片](../assets/character/execution/dawn/v015/clean-cut/show.mp4)及[去特效](../assets/character/execution/dawn/v015/clean-cut/acting.mp4)。rev 5，1280 × 720，高清原片比例 .865，24 fps。四条底片边界复检通过。三倍速慢看 F160–183。伸臂后拳头有几格几乎不动，刀光先于剑尖抵达。另试新原画 lens。
- [v015 试印](../assets/character/execution/dawn/v015/press/show.mp4)、[v016 套印](../assets/character/execution/dawn/v016/press/show.mp4)、[v017 动画版](../assets/character/execution/dawn/v017/press/show.mp4)、[v018 快推版](../assets/character/execution/dawn/v018/press/show.mp4)。对应 printshop.py --variant 1 至 4，后两份用 --refine 1 --width 1280。动态目标取自本项目旧版甲虫示例轮廓，重新做灰阶，不依赖参考作品。v015 在背景外沿拉出了直条，目标出现晚，倒影位置也太近。v016 提前到 F12，影子偏左下，两个节拍在 F21 和 F33。v017 的 incise 去掉 F2–3 腕部断开的两格，turnprint 给二十格，v018 给十四格。
- [硬切与补拍](../assets/character/execution/dawn/v018/transition/ink.mp4) · [推镜快慢](../assets/character/execution/dawn/v018/transition/push.mp4) · [三倍慢放](../assets/character/execution/dawn/v018/transition/slow.mp4) · [连到回眸](../assets/character/execution/dawn/v018/transition/flow.mp4)。screening.py 制作以上同速对照。连看版选二十格，F41 小背影入画，F45 抵达全身，最后几格的发尾翻卷有独立节拍。肩头的结饰连接黑白与彩色，原来亮度阈值太低，浅色发束几乎全白，改按发束的紫灰色分界抽版。
- [结算底片](../assets/character/execution/dawn/v017/choices/poses.jpg) · [Godot 初排](../assets/character/execution/dawn/v019/letter/versions.jpg)。coda.py 默认两人像两底色，追加 --jpg --width 1280 生成排版用帧，v018 加 --edition 2 --versions 1 --poses daylight。横持剑可以把视线从脸一路带到左下，竖剑在侧边刚好和卡边相切。深色星盘比浅色版更能读出碎星。初排在卡面放大时压住了提示，改为移到右下。多段明确标总伤害和段数。数据仅为独立演示值。卡框运行 intaglio.mjs，用 --strike 生成带金色落水印的第二版。卡面用 assets/cards/game/ 中的 .big.webp，另用独立铜版遮罩让反光随角度变化。

### 从星孔退到手腕，再让护手掠过镜头

- [v019 和 v020](../assets/character/execution/dawn/v020/sweep/side.mp4) · [原来的伸肘与新镜头](../assets/character/execution/dawn/v020/sweep/old.mp4) · [放慢看手](../assets/character/execution/dawn/v020/sweep/acting-side.mp4)。rev 6 和 7 用 parallax。加 lens 透视原画后近大远小的变化够大了，F170 附近手软、星光正好压住交接。另一次 glance 在中间停太久。v021 补 rake、drift 引导，reprise 用四个姿势。按每一格护手中心和星孔坐标投影，靠近相机时的最大倍率从 1.39 回到 1.22，减小反光。握紧的手留在镜内，剑锋越出下沿。
- [v023 / v024 转肩同速](../assets/character/execution/dawn/v024/torque/side.mp4) · [v024 去特效](../assets/character/execution/dawn/v024/torque/acting.mp4)。旧 arc 的 F135 换边时多出一条流苏，脸也虚。v022 新画 bearing 和 pivot，发结固定在同一侧。左版 torsion 在原片第 14 格加 pivot，收腕时能看见袖筒，剑尾一度和袖口连在一起。右版 portico 只有首尾两张，手离脸略远，手腕和剑尾更容易认，选右版。拍摄从眼睛中心向后退，经过完整竖剑回到 counter。两版都通过 aperture.py。
- 复剪 v023 用 edit.py --rev 8，v024 用 --rev 9。两者均为 --start 118 --stop 208 --width 1280 --refine .865 --quality 11 --acting --slow --interval 3。全片 F135 起转身，F153 counter，F164 reprise，F175 flight。F176 为天裂的局部零格，直到 F279 才切版画。

### 声场与第一条完整放映拷贝

- [v022 初配](../assets/character/execution/dawn/v022/sound/sketch.mp4)与[v024 第二版](../assets/character/execution/dawn/v024/sound/sketch.mp4)的剪辑均到人物循环第一轮末尾。水滴升调太显眼，第一击轻，第二击前的上滑音很像电子哨。第二版增加短水花、纸面接触、合成元音和低频，收短滑音。另存 [v024 各分轨](../assets/character/execution/dawn/v024/sound/stems/)。脚本 score.py --version 1 或 2，第二版追加 --stems。全为本机合成，不含样本或参考片录音。立体声 48 kHz，每格 2000 采样。剑的两次吸合在 F93、97，出手 F177，水先到 F195，印刷落点 F301、313。
- v021 是无声的 Godot 试放。v025 首次导出 1920 × 1080 主片、独立人物、独立版画、回眸与 72 格结算。issue.py 的 main 9、printing 3、end 2、quality 97、detail .865。人物线保留 280 格主片、8 格下压、20 格推肩、36 格回眸和 72 格循环，合计 416 格。去掉非人物版画格，不单独补帧。人物版星孔一段可直接看眼睛表演。版画人物直接采用黑白动画原片。
- 视窗录制时，1920 × 1080 的常规窗口被桌面限制到 1886 × 1061。增加 --record --canvas=1920，独立视口固定成像大小。结算牌、提示、角度、底片共用 144 格周期。实采第 401 格与 545 格比较，8 位 RGB 的单通道最大差 2，平均绝对误差 0.000134。影片线和演示数据分开制作，演示用黑白装战场、甲虫示意轮廓、已选卡面与示例数值。

### 裂口的厚度与光的来路

- [v025 首轮全片](../assets/character/execution/dawn/v025/print/film.mp4) · [底片](../assets/character/execution/dawn/v025/print/acting.mp4)。首轮连看后重新对照《开天》。原版能看到云层远近，但星线太细，裂边在远处显得像同一张纸。v026 / rev 10 加三层不同曝光时长的旋转星带，淡出挡脸的部分。v027 / rev 11 把裂壁分成两层，让近一层朝暗面翻，背后露出亮金色纹理。[初版与双层](../assets/character/execution/dawn/v027/sky/side.mp4) · [只换裂壁](../assets/character/execution/dawn/v027/sky/depth.mp4)。
- v029 / rev 12 保留两层，压低平行金线。F198 的星光原先离剑尖约 40 像素。按每个动作剖面的剑尖和护手坐标重新投影，让光先在剑尖亮起，F201–205 沿剑回流。F238–241 收腕时剑身转动再亮一次。补远景靴尖倒影，按仰角和人物高度校正水面位置。
- [v030 退潮与迎浪](../assets/character/execution/dawn/v030/sky/runup.mp4)选右，rev 13。光柱触水后，近岸的薄浪越来越快，先到画面下沿，再露出黑星。1280 宽的 F279 星孔中心约 (750,440)，F280 的竖瞳约 (744,422)。黑星和剑尖贴在一起时切入版画。上述天空版均从 F164 起放 116 格。
- [v028 版画重拍](../assets/character/execution/dawn/v028/bridge/accelerando.mp4) · [接色分板](../assets/character/execution/dawn/v028/bridge/bridge.jpg)。原收尾从肩后拉近时，发扣和披肩不能贴住彩色片。register.py 取实际彩色转身第一格的轮廓重做末关键画 seal，用 transfer 重拍 39 格。coda.py edition 3 令彩色初始构图和墨线同框再由左向右显色。[v031 同速](../assets/character/execution/dawn/v031/bridge/ab1.mp4)的右版把最后一次停留移到全身，肩前那束头发顺势吹进彩色画面。选 printing 6、end 3。

### 黎明的水滴

- 复查 v025 的 F062–063 与 F103–108，原画上很淡的嘴线在几个转码和高清处理之后几乎看不见了。v032 bid 把视线降到指尖，wish 增加半翻掌的姿势。[首尾与增加中间引导的纯表演](../assets/character/execution/dawn/v035/gesture.mp4)选右。invite 的袖摆很好，但目光先落下了。unfurl 实拍里第 18 格手指捏在一起，第 20 格指尖拧得太紧。剪接时在第 18–19 格接到第 22 格，给翻掌安排一次放手。镜头保持 29 格。
- [第一滴水](../assets/character/execution/dawn/v032/water/show.mp4) · [两种水滴慢放](../assets/character/execution/dawn/v035/dew.mp4)。右侧缩小反光和亮斑，先能看清一颗倒映着晨光的水珠，再到手上变成星。用 study.py 在原始 1024 × 576 上测量两只眼睛、指尖和水晶位置。F051 手指合上、F053 张开、F064 交给剑尾晶体。F066 星光进剑尾，经过 F072–076 手指遮挡，被 F081 的护手接走。[接光](../assets/character/execution/dawn/v034/relay/show.mp4)用 fold 的手，v034 touchstone 是额外的第 14 格引导。原片绿幕中途变过青绿色，改用逐帧实测的幕色。
- [v033 再抬眼](../assets/character/execution/dawn/v033/eye/slow.mp4)的 intake 呼吸更清楚。observe 的第 10 格嘴再张开、第 14 格眼睛又张开，接微距显得重复，另加闭眼原画 blessing。v036 试验了虹膜下缘的倒影，天空越过眼线露到了上眼皮。[v037 四倍慢放](../assets/character/execution/dawn/v037/pupil/comp.mp4)右版用未打光的原片颜色分离眼睛，眼睑遮住上部星轨，局部减少肤色抖动。

- pause 的后半段保持闭眼，F118 切到睫毛和星孔，F121 起睁眼。F112 一度能从孔里先看见嘴，改沿眼线左侧斜向上走，避开唇线。[v037](../assets/character/execution/dawn/v037/shutter/show.mp4)。[星孔内壁同速对照](../assets/character/execution/dawn/v039/pearl/three.mp4)中间的反光太硬，选右。v039 用 edit.py --rev 23 --start 19 --stop 164 --width 1440 --refine .865 --quality 11 --acting --slow，[前段](../assets/character/execution/dawn/v039/necklace/show.mp4) · [人物](../assets/character/execution/dawn/v039/necklace/acting.mp4)。

### 让剑从镜头前面过去

- F165–166 的剑尾在 reprise 里从拳头一边瞬间翻到另一边。v040 新画 pitch，让拳头遮住剑尾。tangent 的 8、16 格用 pitch 和 lens，sail 改用 pitch 和新原画 overhang。[左 reprise、中 tangent、右 sail](../assets/character/execution/dawn/v040/three.mp4) · [四倍慢看握拳](../assets/character/execution/dawn/v040/hands.mp4)。三个同样的区间 F153–187 都用未高清的底片，分别为 edit.py --rev 23、24、25。逐次测量护手和星孔的投影，不依赖预设剑光。
- sail 的护手到近处后在画面宽度的 54.6%、50.7%、46.6% 之间退了三格。rev 26 把摄影机背向运动的时间提前，修正这个跳动，亮光分两格扫过护手和星孔，保留星孔黑色的一个瞬间。[同速](../assets/character/execution/dawn/v040/clock.mp4) · [四倍慢看](../assets/character/execution/dawn/v040/trail.mp4)。暂选后者右版。

### 从星孔退到抬颏的近景

- 之前 F135–139 要把中景放到两倍多，眼睫、发结和嘴线很虚。v041 的 north、east 给了这段独立近景。crossing 原片 22 格里取 0、2、4、6、9、15，按眼睛中心调镜头。F133–138 的晶体完全独立，人物底片不含前景遮挡。[v041 原速](../assets/character/execution/dawn/v041/gate.mp4) · [看退镜](../assets/character/execution/dawn/v041/watch.mp4) · [看脸](../assets/character/execution/dawn/v041/close.mp4)。rev 26 / 27。同速右版的眼神读得清，F139 回到原镜头会跳小。
- [v042 再退一层](../assets/character/execution/dawn/v042/zenith/show.mp4)。rev 28，星孔比前一条提早两格离开眉毛。新主画 azimuth 把肘部提得更高，summit 强调纤细的唇线，接过 F139 的画面。zenith 原片第 9 到第 10 格举剑的手腕落得太快。heave 的表情成了张口呼喊，和设想的轻轻吸气不符。保留观察，另拍。

### 剑的弧线和吸气停顿

- [v043 转肩](../assets/character/execution/dawn/v043/roll.mp4)在留给中间引导的姿势上补了 meridian。armspan 比 zenith 手腕连续，中间一小段出现两股流苏。另画 lintel，只留一根白坠子。riband 改在第 16 格插入，手腕接近袖口时手指线变淡。[衣袖](../assets/character/execution/dawn/v043/cuff.mp4)。
- [v044 三种曝光](../assets/character/execution/dawn/v044/exposure.mp4)左到右为 rev 29、32、33。冷光从胸口推到眼睛，中版太满，选右侧较窄的。sail 在 F165 用原片第 2 格替掉第 3 格，手指分界更清楚。leeward 里嘴又张成小圆形，画 silent，加在第 8 格拍 stillpoint。[停顿](../assets/character/execution/dawn/v044/pause.mp4) · [v044 rev 34](../assets/character/execution/dawn/v044/poise/show.mp4)。
- 画 west 确定手腕落下一半时的姿态，comet 第 14 格 lintel、第 21 格 west。F139–152 在 39 格中取 0、4、6、8、10、12、14、16、18、20、22、25、30、38，重测护手与剑尖方向。上一个 riband 在峰值附近停得太久，手腕落下以后又停了四格。选 comet，流苏慢半拍，右肩和手一起到位。[v044 / v045 同速](../assets/character/execution/dawn/v045/arc.mp4) · [四倍慢放无光](../assets/character/execution/dawn/v045/arm.mp4)。对照从 F118 至 187，右为 rev 35，未高清。

### 星轨掠过开口，侧光穿过天壁

- [v046 同速](../assets/character/execution/dawn/v046/streak.mp4)两栏均未高清。rev 34 / 36，左侧原来的线分布太均匀，右侧用第二组分布控制星带方向和曝光。watershed.glsl 的相位随镜头速度一起积分，轨迹在球面上算，极心在剑的右下。rev 37 可以同时启用新星线和 comet。
- [v047](../assets/character/execution/dawn/v047/sunbeams.mp4)右版调整裂口两侧的切线方向。向阳的内壁有暖金反照，朝观众一面是暗的。solstice.glsl 从太阳投出斜向的光，落在距裂口较远的夜色中，随主光柱升起退开。rev 38，宽 1280，高清比例 .865。
- [v049 三版](../assets/character/execution/dawn/v049/three.mp4) · [同区间慢放](../assets/character/execution/dawn/v049/three-slow.mp4)。左中右依次是 rev 38、39、40。从星图上翻下来的薄晶体用转动的局部坐标投影。v048 有两片深色棱片几乎遮住太阳，尖角也很像纸飞机。v049 让它们留在裂壁附近，翻到有光的一面就隐入天光，选右。三版起格均为 F164。[v049 主片](../assets/character/execution/dawn/v049/primary/show.mp4) · [去光](../assets/character/execution/dawn/v049/primary/acting.mp4)。1920 × 1080，无声，F000–279。

### 人物线条复检

- v049 F158–164 的嘴线在高清处理里消失了几格，F164 前后的竖瞳和虹膜浓淡也不一致。[局部原速](../assets/character/execution/dawn/v051/face.mp4) · [局部五倍慢放](../assets/character/execution/dawn/v051/eyes.mp4)。慢放依次为 v049 原片、v050 补唇线与瞳孔、v051 重勾双眼。选后者，rev 42。pencil.py 按 1024 × 576 的原始画幅登记两眼和嘴角，先按画面着色找到虹膜，再敷半色和补竖瞳。着色发生在绿幕分离后、照明前，人物版同步。

### 剑尖反照和回卷的风

- 旧 orbit 在 F184 一带侧脸太早转走，耳边的线和披肩混在一起。v050 新画 horizon 作中间姿势，apogee 的第 8、9 格肩膀跳动。v051 以 horizon 为切点分拍 eastwind、lee。lee 在开头两格有残影，改取 eastwind 后接 apogee 的后半。[三版同速](../assets/character/execution/dawn/v052/three.mp4) · [放慢](../assets/character/execution/dawn/v052/three-slow.mp4)。选右侧，rev 44。原片边界检查还发现 F194 有靴尖贴边，rev 45 从这一格起取 apogee 的 25、27、29、31、33、35、38 并重测剑尖。[复查侧脸](../assets/character/execution/dawn/v052/profile.mp4) · [收势](../assets/character/execution/dawn/v052/balance/show.mp4)。
- [v053 四版同速](../assets/character/execution/dawn/v053/panorama.mp4)。无新光、逆光、逆光与稍近机位、收敛亮度。选最右，rev 48。F231 前后晶体正好与裂口相叠，又试 [v054 三版](../assets/character/execution/dawn/v054/three.mp4)。[晶体特写慢放](../assets/character/execution/dawn/v054/edge.mp4)对比 rev 48 和 49。选 rev 49，firstlight.frag 在剑身与天光重合时保留冷紫背光面，收腕时才让远端发亮。远景中段人物最大相对放大 12.4%，到黑星出现时恢复原大小。F255 之后由靴尖到双角的金色反照呼应了侧脸。

### 倒影先斩，城与星孔

- 重新比对 Astra F161–203 和愚者 overgrowth F159–198。原来 v025 F292–297 的甲虫在大幅黑底上占比太小，F304–312 又只是星盘错位。改成第一击从水下破开，目标和倒影上一下两条时间线。[v055 同速](../assets/character/execution/dawn/v055/pulse.mp4) · [四倍慢放](../assets/character/execution/dawn/v055/pulse-slow.mp4)。左版为 variant 6，右为 7。第 7 版倒影被扰动抹花了，[第 8 版](../assets/character/execution/dawn/v055/counter/show.mp4)让倒影分别向两侧张开，F297 的白星从底下穿出。
- 新印版 eclipse、mercy、armillary，新拍 [edict](../assets/character/execution/dawn/v055/raw/edict.mp4)。F304–312 的短暂安静里，把侧脸、目标和倒挂的王城装在同一道水线两侧。[v056 三版](../assets/character/execution/dawn/v056/trial.mp4)左到右 6 / 9 / 10。第 9 版紫色套印线切断眼睛，10 的纯白脸有些抢，左下两版都能看见边缘拉长。[v057](../assets/character/execution/dawn/v057/trial.mp4)左到右 10 / 11 / 12。第 12 版收掉环线，套印在鼻梁下，侧脸仍然有些挨着盘面。
- [v058 第 13 版](../assets/character/execution/dawn/v058/quiet/show.mp4)侧脸往外留了几厘米，睁眼中间加一格过渡，瞳孔金色，流苏在半开眼后才向后扬。该镜头的 9 张取格为 0、2、4、6、10、12、14、17、21。人物原片从 416 增至 425 格。取格表见 printshop.py，倒影、落水与人物套色分别见 afterimage.glsl 和 diptych.glsl。

### 让负形撞进白纸

- pierce 用白色星孔把翻面的天空推开，四个角上保留裂开的高架水道和星仪塔。[v058 第二击比较](../assets/character/execution/dawn/v058/impulse.mp4) · [六倍慢放](../assets/character/execution/dawn/v058/impulse-slow.mp4)。左到右 variant 13 / 14 / 15。15 的亮金第二层遮住了塔，14 的留白末尾有方角。v059 / 16 用弧线开口，先打黑白再套紫金，第二击中心的三块也被白色抹去。[和旧版同速](../assets/character/execution/dawn/v059/second.mp4) · [五倍慢放](../assets/character/execution/dawn/v059/second-slow.mp4)。见 daybreak.glsl。
- 正转侧时旧 incise 缺少半屈肘的一格，v060 新画 plunge，第 7 格引导 staccato。[v061](../assets/character/execution/dawn/v061/fall.mp4)左到右 17 / 18 / 19。18 在第 8、9 格切回 incise，手肘突然抬高，选 19 整段补拍，镜头最后追护手。[v062](../assets/character/execution/dawn/v062/catch.mp4) · [五倍慢放](../assets/character/execution/dawn/v062/turn.mp4)。左到右 19 / 20 / 21。后两版修正镜头转动露出底片边缘，减少金色套印面积。选右，护手和星孔从白色手指下面亮出。见 accent.glsl。
- [结算的三种神态](../assets/character/execution/dawn/v061/table.jpg)左到右 after、solace、dawn。通过 portrait.py 把三张原画套入同一张卡与同一光照，实际 Godot 隐藏窗口 1600×900 渲染，第二行是悬停放大。中间一张眼神更清亮。v061/exhibit 仅用来比较三张静态构图，不是放映版。

### 从水里听见破晓

- [v063 第三次配音](../assets/character/execution/dawn/v063/sound/trial.mp4) · [v064 第四次配音](../assets/character/execution/dawn/v064/sound/trial.mp4)。同一条 1280 × 720 听审片，前段取 v049、051、052、054，命中取 v062，收尾暂借 v025。先静音看剪接，再对视频声道比较。第三版能分清四指传音和两次吸合，布料像近处的砂纸声，结尾偏尖。选第四版。把布料带宽收到 174–3991 Hz，近景降低，版画揭纸时才贴耳，声像从剑的方向扫到另一边。减弱高音的尖峰，加稍晚滚开的远雷。
- F011、019、051 轻敲弦上的三个音 F198、204、218 倒序再现。F066 入柄，70.5、72.1、73.88、75.14 四指依次开响，到 F081 才有护手的余音。F177 前的吸气声急停，F181–184 抽掉长尾。F239 剑尖和上升气流，F269 水声越过镜头，F275–279 再停。反射在 F296.71 先断开，F301 与 F313 是两张印版重合的音头。F320 听到几乎无声的白纸。F365 护手、F376 卡面、F426 余光。点击后的短句另按点击帧为原点制作。见 [声音标记](../assets/character/execution/dawn/v064/sound/cues.csv)、[分轨](../assets/character/execution/dawn/v064/sound/stems/)和 [undertone.py](../tools/execution/dawn/undertone.py)。
- 两条立体声均在本机合成，不采样参考作。每帧 2,000 对采样，48 kHz。音乐和音效共用时间线，score.py --version 4 --stems 输出主轨 528 帧、退场 24 帧及示范拼接。听审演示在 F476 点击，dub.py 沿用这次的时间。

### 回头看，夜还留在剑的那一边

- [v065 同速比较](../assets/character/execution/dawn/v065/side.mp4)。左起第 3 版 regard、4 版 aubade、5 版补星孔后的 aubade。后两版在开眼前接过新的 72 帧连续表演 halcyon。同一段风隔着三层发束，星孔本应有一段时间透出后面的发色。回看[星孔慢放](../assets/character/execution/dawn/v065/window.mp4)，按实拍 1024 × 576 的星孔中心记发束上沿、下沿、转折和斜率，绿幕分离时补。见 denouement.py、matte.frag。aubade 取 36 帧跳过了第二次张嘴，第一次还像在说话，决定另拍。
- [v066 同速](../assets/character/execution/dawn/v066/side.mp4)第 5、6、7 版，[双眼二倍慢放](../assets/character/execution/dawn/v066/return.mp4)左 5 右 7。原来只有一眼的星光，改为双眼的浅金折射，在竖瞳旁边打光，给虹膜下半部加半色，由原片的紫色和开合度控制。新增自剑尖至护手的反照，约在循环第 30–49 格，避开闭眼的几格。选第 7 版光照。见 limning.glsl。

- [v067 三条回眸](../assets/character/execution/dawn/v067/side.mp4) · [慢放](../assets/character/execution/dawn/v067/side-slow.mp4)。左为上一条 aubade，中间 dormant 在第 18 格就停住了，后半连发梢都几乎静止。右边 horizonturn 在第 22 格用 calm 引导，保留肩头白色披风的抛物线，剑在呼气时移动，落到肩后才睁眼。选右，end 9。原片有多格连着保持同一姿势，按两个曝光一组抽取主要段落，36 格不变。

### 晶体的断面

- [v068 比较](../assets/character/execution/dawn/v068/focus.mp4) · [看接缝](../assets/character/execution/dawn/v068/focus-slow.mp4)。旧版的铸造光线先被声音盖过了。rev 50 先保留镜头，改用三维棱体。按碎星原造型分出两道斜切面，左端等距，中段和尖端分别从镜头前的上下方旋入。按朝向在同一片晶体里映出星空和远处的云。翻到侧面时断面仍有厚度。中间版的剑尖太亮，第二道缝吸合时像白纸条。
- 右侧 rev 51 改到更近的机位，镜头循着铸造光前行，短暂看见断面。保留迎光的那一面和星孔下的冷色。旧版只在接缝处做高光，新版多了一颗同形的暖白星。F096 剑尖到得太早，F102 又看不全，选用 [v069](../assets/character/execution/dawn/v069/abut.mp4) 右版 rev 52，左和中分别为 49 和 51。[四倍慢放](../assets/character/execution/dawn/v069/abut-slow.mp4)。让两端先错开一格，F093、F097 才落亮，第二次反震后拉回能看清整柄剑的机位。见 [glazier.py](../tools/execution/dawn/glazier.py)、ingot.glsl、prism.frag。

### v070 放映拷贝

- [带声音的成片](../assets/character/execution/dawn/v070/print/film.mp4) · [只留表演](../assets/character/execution/dawn/v070/print/acting.mp4) · [Godot 逐格回放](../assets/character/execution/dawn/v070/print/godot.mp4) · [命中](../assets/character/execution/dawn/v070/print/impact.mp4) · [两圈海报](../assets/character/execution/dawn/v070/print/loop.mp4)（旧交互入口已随缓存整理退役）。演示 1920 × 1080，24 fps，505 帧。成片前 341 帧用合成底片，从回头起用 Godot 实际渲染的图像。Godot 回放全程取逐格实录，两条视频都在导出时按样本贴回声音。固定步进时鼠标按 F420 移入，F476 点击。人物版 425 帧，除去版画中没有表演的镜头，保留末尾的一轮呼吸。
- 复现参数为 issue.py --main 52 --printing 21 --end 9 --detail .865 --width 1920 --quality 97 --sound assets/character/execution/dawn/v064/sound。v070 原交互说明留档。打开独立预览，R 重播，I 重看命中，L 直达结算，H 保持或恢复定时离开。上下音量，左右换牌，Tab 换语言，F 全屏，左键、空格、回车、Esc 提前离开，Q 退出。启动脚本指定片版。实装前，五张牌的数字都是演示值，开场画面和末尾奖励画面也是本机离线接入用的样张。
- [对片](../assets/character/execution/dawn/v070/audit/measurement.json)以 8 位 RGB 每个通道的绝对误差平均值比较 Godot 和合成底片，同版 22 格 0.924，开场动态取景 14 格 0.699，套入目标 27 格 1.521。回看中 F319 已经留白，不投目标。首次录屏退出遇到一次对象未释放提示，两次缩短重跑没有复现。独立程序的实际交互、保留停顿和流式读片另测，不能拿固定步进的读数估算实机流畅度。

### v071–080 水珠与倒影

- 闭唇重拍接星。v071 pearldiver 数不清小指，重画 pinky 作中间原画。新拍的 evoke 在手腕转动时挤指，plenary 在掌心向前时把小指变成了食指。[v074 前后](../assets/character/execution/dawn/v074/watch.mp4)。v075 fan 把拇指放在画面右边，五指张开，接在捏住水珠之后。[v079 二次补拍前后](../assets/character/execution/dawn/v079/offer.mp4) · [只看手，三倍慢放](../assets/character/execution/dawn/v079/actor-slow.mp4)。右侧 liberate，第 21 格引导 pinky，第 34 格引导 fan。两次引导之间第 28–31 格有两张手指重叠的侧面，剪掉，用 26 接 32。F051 指间水珠亮起，到 F059 翻掌。按目光和指尖重新跟踪，见 [pickup.py](../tools/execution/dawn/pickup.py)。这组使用 rev 54。
- 独立电影版增加了一个故事。天亮之前，一星光封在浑天仪里，她在倒影中看见自己。天裂之后，浑天仪的倒影先断开，星孔开出纸燕。开头提前 48 格，正片和处决用相同的 F000–340 时间表。结算起不用文字和牌，延长她送燕归去的片段。保留两种发行拷贝，实时版仍按游戏中需要替换战场和对象的方式制作。
- [v077 三种开场](../assets/character/execution/dawn/v077/compare.mp4) · [慢放](../assets/character/execution/dawn/v077/compare-slow.mp4)。左是最初的 8 环几何体，前两秒没有人。另画了 v073 pool / waken 引导 22 格 emerge。中、右先睁眼，拉远才显出球面。中间版给眼里的四芒星太大。选右侧 style 4，反光跟随虹膜，长发在前景遮住一部分。v075/lens 用旧映射时能看到一圈矩形暗角，留作失败样张。见 [chamber.py](../tools/execution/dawn/chamber.py)、reliquary.frag、prelude.frag。首帧碎裂中心为 (0.532, 0.669)，接靴尖。虚拟目标也是这件浑天仪，[三种套印](../assets/character/execution/dawn/v078/press/study.jpg)，中间的第二种围绕竖轴转动，相对第一种看得出向内坍缩，第三种在外沿做闭运算使环糊在一起。

### v081–091 纸燕与指间的水珠

- 电影版的最后一个动作是松开手。先让纸燕从四芒星孔里自己折出翅膀。她停了一下，抬眼跟着它飞，再俯视云海，递出空着的那只手。小燕回旋，在她掌心留一道与开头同形的水光。全程不在实时版加时。
- [v084 三条折纸飞行](../assets/character/execution/dawn/v084/three.mp4) · [三倍慢放](../assets/character/execution/dawn/v084/three-slow.mp4)。用 paperwing.py 的三维三角面分别计算折痕、外翅、尾尖与翅根的相位，投影和遮挡用深度缓冲，旋转受上升、盘旋、靠镜的路径控制。白纸版在明亮背景看不见。选中间的靛金色，靠镜后从左边飞出。[v084 飞向镜头](../assets/character/execution/dawn/v084/fork/promise-3.mp4)。肩上的长发在燕子出现之前穿过了星形镂空，按格跟踪发梢再抠。v072 原片是 listenwing 和 sanctuary，vernal.py 负责取格、眼神、手臂和镜头。
- [v086 远景三版](../assets/character/execution/dawn/v086/journey.mp4)。早期剑尖碰到画框，飞行轨迹不碰手。v083 breathing 原画换成蓝调高空，最后一道光由掌心亮起。[v087 第五版](../assets/character/execution/dawn/v087/flight/flight-5.mp4)用 v080 的 escapement，56 格。第 32 格燕子低过手背，右下保持看得见碎星的剑尖。见 outlook.py、valley.frag。另试过 v085 blessing 连接近景和远景，收剑时反向竖起来，v091 votive 用中间姿势 descent，第 16 格下端的剑柄第 17 格直接变空手。两条均弃。
- [v088 取星](../assets/character/execution/dawn/v088/offer.mp4)。第一版的水珠贴在掌面上。新方案先露出托起的水珠，再让水珠从指间穿出。[v090 两条剪法](../assets/character/execution/dawn/v090/reprise.mp4) · [手部慢放](../assets/character/execution/dawn/v090/hands.mp4)。rev 56 选用两条原片。plenary 只到 F051，liberate 从 F052 开始，中间用同一张 pinky 原画对接。改了水珠落点与脸颊的光。F042–043 一根指尖与鬓发仍有短暂重合。

### 交互版与压缩测试

- v025 同一段 477 帧，比较全部预解码和预取 5 个后续曝光的方式。测试窗口 1280 × 720，画面源 1920 × 1080，Compatibility，使用 Godot 自带 Dummy 出声设备和测试母线录音。旧方式与新方式的 Godot 静态内存峰值分别为 655.45 和 180.06 MiB，图像相关显存为 521.32 和 87.29 MiB。取图和提交中位从 20.005 降到 2.176 毫秒，第 95 百分位从 27.36 降到 3.76 毫秒。测试程序对比 20 处声音标记，最大混音时差从 100.001 降至 18.154 毫秒。不能据此推断真实音箱延迟、游戏本体的负载或游戏线程中的耗时。
- v089 取 51 张跨景别的原画比较 6 组压缩。新文件按帧顺序写成一个 lord.bin。文件头为 492 个小端 UInt32 长度，依次存 449 幅底片和紧随对应帧的 41 张 PNG 取样场，最后为两张装饰图。颜色帧支持 JPEG 和 WebP。材质、纹理上传和文件游标留在主线程，工作线程单独解图。见 presspack.py、theater/indexed.gd 和 paper.gd。无需检查或修改游戏目录。
- v092 field 在 v070 上约 165 MB，JPEG 4:4:4，平均 PSNR 41.36 dB。v093 light 约 120 MB，混合 WebP，40.47 dB，有些金线偏软。两包都通过独立测试的 54 项。GPU 空闲复测 rest92 与 rest93 都是 477/477 格、无丢样，最大混音时差分别 35.062 与 20.537 毫秒。与本机 H3 生成重叠的一次压力测试分别缺 158 和 24 帧，最大偏差达 450 和 158 毫秒。两次显卡负载并不相同，不作为两种压缩法实时性能的排名。这组结果保留作资源竞争风险记录。
- [v094 成片](../assets/character/execution/dawn/v094/print/film.mp4) · [表演](../assets/character/execution/dawn/v094/print/acting.mp4) · [Godot 实录](../assets/character/execution/dawn/v094/print/godot.mp4)。参数沿用 v070，主片由 52 更新到 56。两圈 72 帧结算相同相位逐像素差在 0–2 之间。电影版在此基础上分片，前导提前 48 格，正片 F017–279 直接取画，印版 F280–340 用旋转浑天仪取代甲虫。

### 燕归第一剪

- v095/keys/transfer 在同一张画里交代双手。距观众较近的一手继续放下碎星，另一侧的手已经上抬，几乎碰到领扣。第 21 格引导 gratitude，把这支手和肩膀的运动放在一起。她眨眼之后开口，持续约半秒。v097 salute 改用第 16 格引导，连续弧线更清楚，也收住了话头。[三条同速](../assets/character/execution/dawn/v097/three.mp4) · [慢放](../assets/character/execution/dawn/v097/three-slow.mp4)。左边是两张天空画化入，远塔短暂叠出两个。中、右同用一张背景抬升视角，按高度把天顶的暖色变冷，等切全身才换美术层。
- [v096 《碎星开天·燕归》24 秒第一剪](../assets/character/execution/dawn/v096/edit/short.mp4) · [无特效表演](../assets/character/execution/dawn/v096/edit/acting.mp4) · [回头和纸燕](../assets/character/execution/dawn/v096/edit/bird.mp4) · [命中](../assets/character/execution/dawn/v096/edit/imprint.mp4)。这一版用上面的左版，供比较。[第 7 版收剑](../assets/character/execution/dawn/v098/edit/bird.mp4) · [同速并排](../assets/character/execution/dawn/v098/comparison.mp4) · [放慢](../assets/character/execution/dawn/v098/slow.mp4)。选右边。原图的笑意很淡，手动跟踪 14 组侧脸唇线的两端和竖瞳中心，握剑的手和眼睛分别跟踪。第 6 版描线有两格重影，重新定倾角和笔锋。第 7 版用原睫毛和巩膜。见 corona.py 和 matte.frag。
- 电影版剪表与实时版共用帧号。序幕为 -48 至 -1。F341 开始回眸，377 之后看向剑柄，400 飞出，443 放下剑，472 全身，505 燕过手掌。查成片时统一加 48 格。第一遍声音见 [madrigal.py](../tools/execution/dawn/madrigal.py)、[声音标记](../assets/character/execution/dawn/v096/mix/cues.csv) 与 [分轨](../assets/character/execution/dawn/v096/mix/stems/)。原混音在 F363 至 375 渐隐，灯光和卡牌无关。纸张折角压过翅根约一格才跟上，下拍按相位数值对齐，掌心的水光用 F051 的水滴基频。

### v099–101 光里还要有暗面

重看《开天》原速，逐格对照 187、207、227、247、267，和本片 v094 的 195、205、231、238、247、254、265、274。裂口本身可以亮，但同一层光从头铺到尾，到了要掀开天空的那一刻反而少了一次变化。参考片给我的提醒是，裂边上还有一层背光面，在中段就可以看到离镜头近和远的两重空间。Lord 这边要解决的是从水中更早出现的反照，到天裂中看清高架水道和观星台之间的光序。

- [v099 并排](../assets/character/execution/dawn/v099/three.mp4) · [慢放](../assets/character/execution/dawn/v099/three-slow.mp4)。左边是原先的 rev 56。rev 57 增加深处晚开的另一层裂缝，两侧相向漂移，天穹的切面朝向不同，迎光时才能看清暗紫色的转折。rev 58 断层中还有一片沿弧线延伸的流云。中间版的金边像整齐的两根平行线，右边仍然偏匀。
- [v100 三版](../assets/character/execution/dawn/v100/three.mp4)。左 58，中 59，右 60。收剑向下时，光束只有中段最亮，靠左下仍是暗部，等上层翻起来，才照到靠近我们的切面。rev 59 的王城清楚，rev 60 的光把云层、塔身和太阳挤到同一个亮度，留作失手对照。
- [v101 三版](../assets/character/execution/dawn/v101/three.mp4) · [慢放](../assets/character/execution/dawn/v101/three-slow.mp4) · [56 对 62 细看门内](../assets/character/execution/dawn/v101/porch.mp4)。左 59，中 61，右 62。第 61 版把漏光收回第一次透出的 8 格左右，让云海在正面金光里显出来。第 62 版上层先翻起，刃口两侧的星轨受到不同程度的挤压，晨光扫过邻近的星河。选右。见 sweep.py、cut.glsl、cloven.frag、lucent.glsl、penumbra.glsl。

### v102–107 海面起身

把 F051 指尖那颗水珠放到天空下方，让水面也向上劈出一道光。F269 两束光第一次碰到。F273 开始收声，剑尖指向的地方显出一颗黑色的四芒星。这里要让人看清浪扑向镜头，也要看清她脚下仍然是空的。

- v102 取一颗星和两幅水花原画做 [直出去的尖浪](../assets/character/execution/dawn/v102/raw/thunder.mp4) 和 [翻浪](../assets/character/execution/dawn/v102/raw/bore.mp4) 两张 22 格动片。[v103 同速三版](../assets/character/execution/dawn/v103/three.mp4) 左保留 rev 62 的光束，右边两版将负片的浪头与倒影分开投影。rev 63 的箭形与剑光连在一起，64 能看出水的动势，但空气与水之间的交界太薄。
- [v104](../assets/character/execution/dawn/v104/three.mp4) 中、右两版把水边的立体起伏、倒影和朝镜头扑来的运动分开，两层网格各 1024 × 64，变形后按相机的深度渲染本体和镜像。两版都过于整齐，水边左侧最后会撞到缓冲区边界。[v105 慢放](../assets/character/execution/dawn/v105/three-slow.mp4) 放宽可投影范围，左右分时升起，右侧 rev 69 还加了 bore。第 275 帧左边抬得太高，像踩在水上。
- [v106 比较](../assets/character/execution/dawn/v106/three.mp4) 选中间 rev 70，主浪向画框右角退出，左边压下，倒影先留下，中心的逆光被黑星遮住。[v107 三条机位](../assets/character/execution/dawn/v107/three.mp4) · [慢放](../assets/character/execution/dawn/v107/three-slow.mp4)。左边不动，中间 rev 72 起伏一次，右边 rev 73 加倍并加水沫，震波经过时观星塔和发梢有一瞬间都软了。选中间，保留 F269 震动后 F273 已经逐渐稳住的剑尖和背影。见 [deluge.py](../tools/execution/dawn/deluge.py)、[tidal.py](../tools/execution/dawn/tidal.py) 与 quiver.frag。

### v108–114 对指与发束

- [《燕归》第二剪](../assets/character/execution/dawn/v108/edit/short.mp4) · [尾声](../assets/character/execution/dawn/v108/edit/bird.mp4)。rev 72，printing 21，结算用 end 9。电影版的回头、纸燕和收剑使用 v096 的 promise、v098 的 pledge-7，再接 v096 的 farewell，最后 11 格淡到暖白。星落水到印版连起来看，水面越过画框的声音比四芒黑星早约 6 格。
- [v109 补线三版](../assets/character/execution/dawn/v109/remeasure.mp4)。从取星的表演原片开始检查到 F037，慢放时手指在浅色头发上有虚影。按 plenary 的 6、8、10、12、14、16 和 18 格测每根手指转折处的中心和宽度，让相邻两次曝光共用笔迹。先只补靠上方的一根，再顺着手背向下描。右边 75 指尖像尖刺，在关节处加短弧收笔。[v110 四倍慢放](../assets/character/execution/dawn/v110/remeasure.mp4) 第 76 版指缝里还有一处小色块。[v112](../assets/character/execution/dawn/v112/tips.mp4) 第 77 版把发束遮住了一小块。第 78 版重新画发束下缘，耳尖出现了一点缺口。
- [v114 逐帧比较](../assets/character/execution/dawn/v114/tips.mp4) · [原速](../assets/character/execution/dawn/v114/hand/show.mp4) · [只看人物](../assets/character/execution/dawn/v114/hand/acting.mp4)。逐帧左起 72、75、79，选 79。指尖、发束和耳廓在 [suture.py](../tools/execution/dawn/suture.py) 和 suture.frag 中随原画投影，先校正遮挡，最后打光。两根手指之间还有一瞬间的细线，下一格已经分开。

### v115–119 送燕入塔

第二剪在她伸手时就隐去了。把同一张伸手原画接在 escapement 的最后一格之后，另画 [exhale](../assets/character/execution/dawn/v111/keys/exhale.png) 作尾，拍了 [homeward](../assets/character/execution/dawn/v111/raw/homeward.mp4)。去掉相同的首格后，从 38 格中挑 36 格。她合上眼睛，手臂放下来，头发一直朝右上方吹。以剑格作为最后四芒星的圆心，和起头那一星扣在一起。

- [v115 三种归途](../assets/character/execution/dawn/v115/sky.mp4)。左边一只燕飞向塔头，中间从塔后再飞出八只，右边两只追过镜头。远处的燕群像一些黑点。[v116](../assets/character/execution/dawn/v116/sky.mp4) 用了浅金折纸和深色背线，飞动看清了，但第一眼已经不看她了。选独燕。用 v115/chord-2 的 [分轨](../assets/character/execution/dawn/v115/chord-2/stems/) 和 [cue 表](../assets/character/execution/dawn/v115/chord-2/cues.csv)。[madrigal.py](../tools/execution/dawn/madrigal.py) 的 --version 2 在指尖、远塔、剑格三次回应水滴，最后两次更轻。
- [v117 色块和线](../assets/character/execution/dawn/v117/sky.mp4) · [v118 三个套色](../assets/character/execution/dawn/v118/sky.mp4) · [慢放](../assets/character/execution/dawn/v118/sky-slow.mp4)。选中间第 11 版，头发和云层用浅金，衣服印深紫，发束阴面加斜纹。收剑、头发和远景分别测边，以免最前面的头发上多出一条云边。见 [pilgrims.py](../tools/execution/dawn/pilgrims.py) 和 release.frag。镜头继续运动，最后一格仍能看清合眼的侧脸和剑形。[带声看最后 92 格](../assets/character/execution/dawn/v118/sound-11.mp4)。
- [v119 第三剪](../assets/character/execution/dawn/v119/edit/short.mp4) · [表演](../assets/character/execution/dawn/v119/edit/acting.mp4) · [完整送燕](../assets/character/execution/dawn/v119/edit/bird.mp4) · [送燕慢放](../assets/character/execution/dawn/v119/edit/bird-slow.mp4)。1920 × 1080，24 fps，含片头共 612 格 25.5 秒。主片 rev 79、套印 21。以原处决帧号计，F528–563 是新增的放手。Godot 拷贝仍直接接回眸和结算。

### v120–121 四芒星里看到什么

- [v120 星孔同速](../assets/character/execution/dawn/v120/three.mp4) · [四倍慢放](../assets/character/execution/dawn/v120/three-slow.mp4)。F139 至 180，左边 rev 79 的近景星孔被画成了黑色。F169 的孔宽约 380 个原片像素。中间 80 挖出镂空，露出衣带。右边 81 直通星空。80 的两道白滚边太清楚，像把孔塞满了。81 经过腰前时看穿了身体。慢看 F142–145，紫色护手与星孔在四格里相连，挖掉一小片护手。
- [v121 三种处理](../assets/character/execution/dawn/v121/gem.mp4) · [四倍慢放](../assets/character/execution/dawn/v121/gem-slow.mp4) · [表演对照](../assets/character/execution/dawn/v121/gem-raw.mp4)。左 79，中 82，右 83。中间的腰带压暗一档，孔壁沿法线显示正面和背面的视差，右边从中心线起能看到更亮的星轨。选中间。按 comet、stillpoint、sail 和 flight 的曝光表逐格标星孔内部一点，抠出这一片连通区域，在高清底片上估计边界距离。在护手可能与星孔相连的地方另看颜色、方向和半径。视差方向越过镜头前后交换。脚本见 [through.py](../tools/execution/dawn/through.py) 与 bore.frag。孔中的衣带和头发只有很小一段，按原片的姿势单独描出。

### v122–124 从靴尖到手心

过去靴尖上有一滴很小的水，从 F019 开始听见它落下，画面里下一次能看见它已经是在手边。这里试着把这两件事接起来。

- [v122](../assets/character/execution/dawn/v122/three.mp4) · [慢放](../assets/character/execution/dawn/v122/three-slow.mp4)。F013–016 靴尖把一线水面提起来，细颈断开，水滴落下，水珠里藏着清晨的云。左晃一次就隐去，中间斜飞，右边绕着圆弧出来。三版在切镜时都短暂看不到水。
- [v123](../assets/character/execution/dawn/v123/three.mp4)。用水珠的位置、大小与速度把水面接到她面前，三条分别掠过脸、绕过脸、从倒影上方向左飞。先前水珠最后几格跟着靴尖往上跳，改用离开靴尖时的位置单独计算。中间那条弧线开始看得出在水上滑，切到近镜头时碰了一下发束。试片用 1536 × 864，edit.py 增加宽度检查，防止误填 1552 得到奇数高度。
- [v124](../assets/character/execution/dawn/v124/three.mp4) · [慢放](../assets/character/execution/dawn/v124/three-slow.mp4)。回落提前一格到 F019，涟漪上多一瞬间的压痕。右侧的水珠飞近镜头后突然缩小，看起来像另一颗。选中间的 rev 91。反射光在她眼下经过，F034 在画面左下方离水，F035 横过她的袖口左侧。见 [wishing.py](../tools/execution/dawn/wishing.py)、well.frag、pickup.py 与 undertow.frag。

### v125–128 指尖与呼吸

- [v125 四种呼吸](../assets/character/execution/dawn/v125/three.mp4) · [只看脸](../assets/character/execution/dawn/v125/checks.mp4)。F035–063。左上第 91 版的嘴在动作最急时突然张开。第 93 版全程闭口，第 94 版由开至合，第 95 版接到水滴时吸气，出手前合上。闭口版在静止时好看，配上掌心的亮起略显木然。选第 95 版的呼吸。
- [v126 视线](../assets/character/execution/dawn/v126/checks.mp4) · [v127 视线](../assets/character/execution/dawn/v127/checks.mp4) · [实际景别](../assets/character/execution/dawn/v127/three.mp4)。沿两眼量出瞳孔、下眼睑和眼角的角度。96 跟得太多，像是忽然看向另一个方向。第 97 版稍微抬起向左，在最下端有一点虹膜的颜色沾到眼白。98 和 99 都收在瞳孔周围，差别是 98 放弃这次跟视。选 99，吸气后她先看一眼接到的光，手扬起来时才回看剑柄。见 [intake.py](../tools/execution/dawn/intake.py)、poise.glsl。口型和视线收在无光照的原片中。
- [v128 处决](../assets/character/execution/dawn/v128/print/film.mp4) · [人物表演](../assets/character/execution/dawn/v128/print/acting.mp4) · [《燕归》第四剪](../assets/character/execution/dawn/v128/edit/short.mp4) · [短片人物](../assets/character/execution/dawn/v128/edit/acting.mp4)。主片 99、套印 21、结算 9。短片从睁开眼、星象仪、水面到掌心的 1 倍复看中，F019 的声响与水珠落回一致。结算里握着剑柄的四指在一整圈 72 格内相对稳定，发梢运动从指缝后方过去。

### v129–130 星孔的投影

- [v129 同速](../assets/character/execution/dawn/v129/three.mp4) · [脸部逐格](../assets/character/execution/dawn/v129/study.mp4)。F157–185。左边第 99 版有一道冷光在眼上收拢。中间第 100 版的斜光从握柄的手扫过眼睛，右边第 101 版用剑上的镂空在脸上投出星形。第 170 格最亮时两版都看不清瞳孔，右版还能看到一只眼睛被星光整个吃掉。
- [v130 原速](../assets/character/execution/dawn/v130/three.mp4) · [脸](../assets/character/execution/dawn/v130/study.mp4) · [晶面](../assets/character/execution/dawn/v130/hilt.mp4)。按两只眼睛的连线测出眼眶，保留原来的上下眼线与虹膜深色。两眼吃光相差一格。第 102 版只有斜光，103 和 104 在斜光里带上星形，晶面朝向变化时取两处真实星空作反射。[选右侧 104](../assets/character/execution/dawn/v130/f104/show.mp4)。星角从耳尖、颊侧向上飞，和近处的剑孔刚好相反。见 [silver.py](../tools/execution/dawn/silver.py) 与 silver.frag。

### v131–132 银河停在剑尖

- [v131 八星](../assets/character/execution/dawn/v131/three.mp4) · [慢放](../assets/character/execution/dawn/v131/three-slow.mp4)。104、105、106。把片头的八星排进较近的一组轨道，让远处的星轨在她肩膀静下来时加速，再让最前方的星停在空中。镜头仍向后退，因此画面里还有很明显的径向运动。105 的一颗金星停在握剑的手下方，误读成提早射出的金光。106 的浪头压下来，裂口附近也一起暗下去，黑缝一度辨认不清。
- [v132 原速](../assets/character/execution/dawn/v132/three.mp4) · [剑尖慢放](../assets/character/execution/dawn/v132/tip.mp4)。左 107，八星在剑锋亮的时候淡出。中 108 和右 109 加大裂隙两侧相向的拉力，越近的星轨越密，切线两侧有一条很窄的冷光。选 109。先是刀刃稍稍挥过头留下黑色的斜线，紧接着两边的星轨冲到裂口附近。F192 后等到水面的反射先亮起，星轨再渐渐松开。见 [overcrank.py](../tools/execution/dawn/overcrank.py) 与 starfall.glsl。

### v133–134 披光

- [v133](../assets/character/execution/dawn/v133/three.mp4) 和 [背影](../assets/character/execution/dawn/v133/back.mp4)。113 以前的背影主要在边缘有光，F229 从暖色的面部特写切到背后，长发的明面是一整片灰褐色。把朝向天裂和天顶的发束分开取样，迎光一侧很快照亮，背面取星空的蓝紫。110 在发束上显出颜色，111 加了一道从剑尖扫回来的金光。双角有一刻太亮，披肩也有杂线。
- [v134 三版](../assets/character/execution/dawn/v134/three.mp4) · [背影](../assets/character/execution/dawn/v134/back.mp4)。112、113、114 都把补光主要放在长发上，让角纹、白披肩和衣服上的结保留原来的明度层次。选中间的 113，星光和天光在长发上各占一面，剑光收回时能看清头发顶层和下面的阴面。见 [locks.glsl](../tools/execution/dawn/shaders/locks.glsl)。

### v135–139 收腕的四指与剑尾

- [v135 无光照放大](../assets/character/execution/dawn/v135/fold135.jpg)。breath 的第 6–16 格，腕下有一圈绿幕绕着剑尾，原片第 18 格后变成一块紫红色。115 只补菱形剑尾，仍有原来的笔迹，116、117 在袖口和指节之间重新画了握剑的手。以袖口两点、露出的剑柄和护手为基准，在柄的局部坐标里画折起的四指和腕骨。手背随原画的腕转动，指关节跟剑柄转。保留较饱满的第 116 版。
- [v136 剑格放大](../assets/character/execution/dawn/v136/rig136.jpg) · [剑尖和剑柄](../assets/character/execution/dawn/v136/geo136.jpg)。原先剑格上有几帧会变成三个不相连的小点，快速下落时手掌与护手连线的延长线和实际剑锋最多偏了约 11 度。118 试补衣袖，119 和 120 用露出握柄的位置和实际剑尖反算晶体平面上的透视。119 使用已选贴图，120 重新计算断缝与晶面。取前者的剑格、后者的切面。
- [v138 原速](../assets/character/execution/dawn/v138/three.mp4) · [慢放](../assets/character/execution/dawn/v138/three-slow.mp4)。左 121，手臂和剑尖共用一拍二。中 122 和右 123，让手腕在肩膀保持的另一格仍然转动一点。122 的第一次曝光曾在计算最后一个切线时越界，v137/f122 是 12 格的废片，正确对照用 v138/axis。122 下落略早，123 在接近水平时有一点沉头。第 124 版在二者之间，剑尖落后约 0.79 格。第一道反光与剑尖的亮星按新画的护手和尖端重定位。
- [v139 收剑与开天](../assets/character/execution/dawn/v139/free/show.mp4) · [表演](../assets/character/execution/dawn/v139/free/acting.mp4)。白袖口的外轮廓有几格仍有细小缺口，在 124 版按袖口四角和移动方向补画完整袖口，经过手腕时遮住剑尾。见 [hold.py](../tools/execution/dawn/hold.py)、pommel.frag、terminal.glsl 与 herald.py。mineral.glsl 是铸造特写和这段远景共用的切面、护手及镂空计算。

### v140–143 裂口照进眼睛

- [v140 三版](../assets/character/execution/dawn/v140/three.mp4) · [眼睛慢放](../assets/character/execution/dawn/v140/watch.mp4)。第 124 版两眼有光点，但侧脸在天裂前仰起时，瞳孔里没有与她目光同向的线。按人物片测出各格虹膜中心和长轴角度，再把正在打开的同一片天穹投进弧形镜面。第 125 版发白，第 126 版把高光收窄成一弧一线。先向下划过竖瞳，再等迎面而来的晨光照到外眼角。见 [cornea.py](../tools/execution/dawn/cornea.py)、cornea.frag。
- [v141 跟近和后退](../assets/character/execution/dawn/v141/three.mp4) · [v142 三种距离](../assets/character/execution/dawn/v142/three.mp4) · [慢放](../assets/character/execution/dawn/v142/three-slow.mp4)。原来 127 机位远，侧脸的反光不够清楚。128 光来后推进，耳坠不再入画。129 从近景退出去，130 加大推进幅度，131 从大特写开始，会切掉眼睫。选右侧 132，从能看见嘴唇和耳坠的位置切进，跟脸靠近，让天光从下往上接过视线。最后退开，看她合唇，耳坠也回到画面里。天裂的宽度和开口方向接前后两个远景。
- v143 采用主片 132、套印 21、结算人物 9、短片尾声 7 和 11。保留了 v128 同速作比较。

### v144 结算的小金剑

- [第五剪](../assets/character/execution/dawn/v143/edit/short.mp4) · [v143 处决片](../assets/character/execution/dawn/v143/print/film.mp4) · [人物](../assets/character/execution/dawn/v143/print/acting.mp4)。按实际速度播放。F177–228 的停顿现在有三个落点，剑尖、地上的裂光和眼里亮起的线。转为金色后，手里的剑跟着腕子滑落，背后的光还在往上走。转身的最后一小段，手和剑停住后发梢才扫过手指。
- [七星三种题签](../assets/character/execution/dawn/v144/impression.mp4) · [题签慢放](../assets/character/execution/dawn/v144/type-slow.mp4) · [单独看中间版](../assets/character/execution/dawn/v144/seven.mp4)。取同一段 136 格 Godot 视口，悬停从第 75 格到第 104 格。上面比较全景，下面看实际字号。左边细金线平静，中间用一枚缩小的金剑，右边画日出和片名字母。右边排英文牌名时像是又多了一个标题。选中间。与下方实剑相向，三截金箔按原来晶体的次序归位，反光只走一次。缩小卡牌时不重播进场动画。见 [engraving.gd](../tools/execution/dawn/theater/engraving.gd)、[metaltype.py](../tools/execution/dawn/metaltype.py)。v143 及以前默认原装金线，命令行用 `--seal=0`、`1`、`2` 试三版。

### v145–149 听审

- 同一幅 [v143](../assets/character/execution/dawn/v143/print/film.mp4) 画面换音轨。[v145](../assets/character/execution/dawn/v145/sound/trial.mp4) 把脚尖和水滴拉近，在侧脸放了一次很轻的呼吸。F019 那一滴像卡通的气泡，单独听很清楚，和脸一接，太淘气了。[v146](../assets/character/execution/dawn/v146/sound/trial.mp4) 把剑孔穿过两只眼的时间写成小和弦，又给了侧脸第二个音。衣发在动时，这些音很容易和原有的晶体声混起来。
- [v147](../assets/character/execution/dawn/v147/sound/trial.mp4) 让水滴的腔音更短，削弱一部分混响，上滑的音程收窄。[v148](../assets/character/execution/dawn/v148/sound/trial.mp4) 再把近水声收一半，用玻璃泛音补，结果像多了两下琴音。选 [v149](../assets/character/execution/dawn/v149/sound/trial.mp4)，F006 后收掉一部分铸造、玻璃与乐队，到 F019 落滴只留下 37%，F030 恢复。保留 v147 较弱的换气声，第二滴的滑音放在 34 ms 附近。单声道折叠后仍能辨出 F011、019 的两次水响。
- 见 [timbre.py](../tools/execution/dawn/timbre.py)、[处决声音标记](../assets/character/execution/dawn/v149/sound/cues.csv)、[短片声音标记](../assets/character/execution/dawn/v149/chord-9/cues.csv)。处决 `score.py ... --version 9 --stems`，短片 `madrigal.py ... --version 2 --source assets/character/execution/dawn/v149/sound --stems`。混音前分轨在两者各自的 stems 目录中。第九版主片合成峰值 −1.42 dBFS，均方根 −22.78 dBFS，主限幅器最大降幅 2.35 dB。

### v150–151 最后一片黑纸

- [v150 原速](../assets/character/execution/dawn/v150/side.mp4) · [九倍慢放](../assets/character/execution/dawn/v150/edge.mp4)。上行是战场样张对应的岩甲虫，下行是短片里的星象仪。套印 21 的直线轮廓在 F316–318 剩下两块方形，较像截断。22 给每条切边刻了白色的短线，23 在裂片上加星孔。两者都开得太深，慢放时有锯齿感。F313 和 F314 的干净反相必须保留。
- [v151 原速](../assets/character/execution/dawn/v151/side.mp4) · [九倍慢放](../assets/character/execution/dawn/v151/edge.mp4)。套印 24 留了较少的刻痕，星孔开得早，中心的白光直通上下。25 把开孔中心固定在中段，让 F317 只留一格完整的四芒星。26 不刻边，连贯但太平。选中间的 25。刻痕和露底都作用于落版时的覆盖率，中心主体仍可以换。见 [gouge.glsl](../tools/execution/dawn/shaders/gouge.glsl) 和 [woodcut.py](../tools/execution/dawn/woodcut.py)。

### v152 成片与第一次异地重剪

- [处决片](../assets/character/execution/dawn/v152/print/film.mp4) · [《燕归》](../assets/character/execution/dawn/v152/edit/short.mp4) · [人物与合成](../assets/character/execution/dawn/v152/review/unlit.mp4) · [独立预览](../design/GPT-execution-dawn-v152.cmd)。主片 132，套印 25，回眸 9，金剑题签 1，音乐 9，短片尾奏 2。收掉旧版开场过重的水腔音，留下铸剑的两个脆响。两种结尾在金剑归位后分开。
- [逐文件复验记录](../assets/character/execution/dawn/v152/review/rebuild.json)。把底稿和工具复制为独立制作包，另解到本机空目录，不带原缓存和成片。重做混音、双版画面、独立预览、卡牌和退场。636 个输出文件的 SHA-256 与原版相同，506 格全段和 206 格循环的未压缩 Godot 视口流也一致。比对的是同机复剪，不代表在不同驱动或重新推理后仍然逐字节一致。
- [Godot 计时](../assets/character/execution/dawn/v152/review/runtime/summary.json)。独立窗口 1280 × 720，OpenGL，Dummy 音频驱动，显示到 F476 共 477 格，未跳格。记录的 20 个声音位置都相差固定的 66 对采样，主轨与退场声各自对齐。这里测量的是引擎内部总线，未测声卡与外接设备延迟。

### v153–155 不握剑的手

- [v153 原速](../assets/character/execution/dawn/v153/three.mp4) · [局部慢放](../assets/character/execution/dawn/v153/tips.mp4)。F236–243，左手先被一束长发遮住，随后白裙抬起。F238、239 白袖口还看得清，指尖却和裙身的浅色连在一起。按高清原片的腕骨与裙摆弧线作图。左 132 是现有画面，中 133 补指缝，右 134 试让手指完全张开。后一版的直线太硬，看起来像在用力抓布。
- [v154 三稿](../assets/character/execution/dawn/v154/proof.jpg) · [v155 原速](../assets/character/execution/dawn/v155/three.mp4) · [六倍时长](../assets/character/execution/dawn/v155/tips.mp4)。保留原来的手指外缘，靠拢中间两指，拇指比其余指尖略早离开布面。v155 左 135，中 137，右 138。137 让肤色与布料分得更清楚，又能在指尖离开后自然消失。见 [freehand.py](../tools/execution/dawn/freehand.py)、[flutter.frag](../tools/execution/dawn/shaders/flutter.frag)、[hem.py](../tools/execution/dawn/hem.py)。

## v156 导演留稿

**选择**　保留 v152 剪接与音乐，只把左手换成主片 137。[无损差异表](../assets/character/execution/dawn/v156/review/retake-v152.json) 显示处决主片、无天象的人物片和未投影底片各只有 F236–243 的八格发生变化。压缩视频相邻帧会受编码影响。两条片的完整母版、人物母版和空版均为 1080p RGB FFV1，有声母版用 48 kHz 双声道 PCM。相邻 JSON 含剪接来源、逐格校验值和 PCM 校验值。

**戏眼**　手先把碎掉的剑收拢，剑再把完整的夜空分开。F093、097 两个断面接上。F118–132 从剑孔里读她的决定。F164 开始转肩，F169、170 星形越过两眼，F177 刀锋停住。天光迟到。F195 第一缕先落在水上，F206 切回眼睛，F229 再看她的背影。到 F279，真正被照亮的天空和倒影之间剩下一枚黑色的四芒星。这里给了出剑之后四秒多时间。

**版画**　F280 切入眼睛，F284 转到正面，F292 剑锋压到水上。F296 倒影先分开，F301 正印，F304–312 人物重新睁眼，F313 反印。F317 星孔在仅剩的一条黑纸中间闪过，F319、320 留白，随后从最远处推回她身后。F341 进入回身画面，F365 金剑题签，F377 人物进入三秒循环。整版烫金、倾角与人物每六秒回到同相位。[完整逐格表](../assets/character/execution/dawn/v156/exhibit/reel.csv) · [处决声标](../assets/character/execution/dawn/v156/sound/cues.csv) · [短片声标](../assets/character/execution/dawn/v156/swallow/cues.csv)。

**另一条结尾**　《燕归》有自己的开场和收束。星象仪中的眼睛睁开，摄影机退到水面。短片进入共同主段后比处决片多 48 格。F328–388 版画落在星象仪上。F448 左右，一只金线纸燕从剑格的四芒星中脱出，F553 手心的水滴变成天光，F587 纸燕抵达钟塔，F605 剑尾最后亮起。动机来自片头那一小滴水。曾试过用一整群鸟把天际填满，最后选用单只，观众能一直跟着她的目光走到远处。

**看片记录**　实速用媒体时钟离屏播放并按时间取连续画面，另做慢放与逐格原始解码。声音从电影文件分段解码听审。最终版与 Astra、Claude 三套及《开天》的同段实速画面反复比较，参考分板不随成片交付。与 Astra 相比，Lord 在挥过镜头后仍连续给了远景、近景和第二个远景，自己进入结算的时间也更晚。与参考游戏长时间留在场地中的机位相比，眼睛和手腕在起势与收势各有回应。命中采用先打倒影、再打本体的两次落版。保留各自的运动节奏，不把不同作品强行贴到相同长度。

**仍可挑出的地方**　模型画格的精度会随景别变化。快速过镜时，护手从近大到远小的几格透视很急。迎风的背影和回身时，发梢与领口有少量线条轻颤，逐格看比原速更明显。个别原片按一拍二选格，运动节奏也不等同于每秒 24 个全新姿态。多人、实际卡牌和战场抓图、真实声音设备、设置和退出后的游戏状态都留到用户确认后再验证。

### v156 独立放映与交互复核

- [放映室 r2](../assets/character/execution/dawn/v156/Lord-Daybreak-v156-r2.zip) 完整解压后用本机 Godot 4.5.1。五个样例可换牌，牌的本地化名、伤害、段数、溢出、回合与图像都能传入。已预留 [bind_play](../tools/execution/dawn/theater/edition.gd) 和战场、目标纹理入口。点击时从当刻的牌心退场，牌还没出现则用画面中心。H 可让人物保持循环。无人操作时从第 22 秒开始收束，23 秒左右露出奖励页。成片模拟了一次较早的点击。
- [逐张底片](../assets/character/execution/dawn/v156/review/runtime/unpack156r2.txt)、[可寻址包](../assets/character/execution/dawn/v156/review/runtime/check156b.txt) 和[解压到带空格路径的独立副本](../assets/character/execution/dawn/v156/review/runtime/booth-r2-156-case.txt) 各通过 59 项。覆盖交互、语言、数据迟到、跳过、手柄按键事件、重播、计时、换底和退出。1366 × 768 英文「天穹之力+」另抓 8 格，和修订前画面逐字节相同。[悬停](../assets/character/execution/dawn/v156/review/runtime/english-0096.png) · [转场](../assets/character/execution/dawn/v156/review/runtime/english-0133.png)。
- [索引](../assets/character/execution/dawn/v156/stream/reel.json) 对应 162,384,265 字节图像流，含 449 张画面、41 张投影图和两张印版。用同一帧的独立渲染作对照，RGB 每通道 0–255 范围内，战场 14 格、命中目标 27 格、对照画面 22 格的平均绝对差依次是 [0.699、1.521、0.912](../assets/character/execution/dawn/v156/comparison/measurement.json)，[压缩流为 0.917、2.483、1.520](../assets/character/execution/dawn/v156/field/measurement.json)。差值最大的目标格是 F315。主片交付和无损母版均不从这份 JPEG 流取材。
- 第一次 [WASAPI 记录](../assets/character/execution/dawn/v156/review/runtime/win156/present.csv) 在 9.5 毫秒时计了 123 毫秒，跳过 F001。早先三次 Dummy 测试都没暴露这个问题。r2 把实时起点移到本次重播，使用单调时钟，在短时延误下给单格姿态保留一次显示机会。窗口挂起过长时允许追帧。离线出片仍走 24 fps 固定步长。
- Windows 隐藏窗口 1280 × 720，WASAPI 48 kHz，进程内静音，仅测自己的内部总线。[修后第一遍](../assets/character/execution/dawn/v156/review/runtime/win156b/summary.json) · [第二遍](../assets/character/execution/dawn/v156/review/runtime/win156c/summary.json) · [第三遍](../assets/character/execution/dawn/v156/review/runtime/win156d/summary.json)。F000–476 三遍各显示 477 格，录到的主轨 20 处与退场声各差固定 66 对采样，未丢采样。20 个画格记录位置与混音游标最大差 32.49、29.40、31.06 毫秒，均小于一格。读数包含写完画格的时间，未减去驱动报告的 10 毫秒延迟。实际输出到扬声器与显示屏的延迟没有测量。
- 计时核对保留一次分析失误。早先 Dummy 的一次测试把实际经过的秒数当成退场声的采样位置，导致互相关窗口不够长。换用点击时内部总线记录的采样数，并检查窗口长度、相关系数取值与另一段取样位置。现有表格用修正算法。[分析脚本](../tools/execution/dawn/timing.py) · [操作和复剪](../tools/execution/dawn/README.md)。

### v156 从交付底稿复剪

1. 本机打包后在另一空目录校验解压。除校验清单本身，制作包核对 679 项。内有 85 份原画记录、65 个镜头的实际工作流与无损 RGB、48 个经过高清处理的镜头。图像生成提示不能锁定每次推理，本次从留档素材开始，未重新抽取原画或 H3 动作。
2. 按 [复剪说明](../tools/execution/dawn/README.md) 重做声音、画面、短片、预览流、悬停、退场、成片与投影核对。[重建清单](../assets/character/execution/dawn/v156/review/rebuild.json) 中的 636 个输出逐字节相同，Godot 的 506 格全片与 206 格循环原始视口流也各自相同。这一结论限同机、同依赖和留档底稿。
3. [母版比对](../assets/character/execution/dawn/v156/review/rebuild-masters.json) 另核对 2,553 格 RGB 和 2,234,000 对立体声采样，逐格和逐采样一致。两条有声 MKV 各有 60 字节不同，三条无声 MKV 各 44 字节不同，都在文件头的前 718 字节内。放映室的 66 个封面与浏览条文件、人物对照的 9 个输出也一字不差。一次提前运行人物对照时，去投影底片尚未生成，重跑时等五条母版全部核毕。请按说明中的先后顺序执行。
4. [成片声音位置](../assets/character/execution/dawn/v156/review/sync-delivery.json) 把处决、Godot 录制、短片、两版命中与结算六条 MP4 各自解码，用原始 WAV 的左右声道共同求相关，在每个声音标记前后各找一格。计入不同片版共 196 个窗口，峰值位置偏移均为 0 对采样，最低相关 0.997078。AAC 末包有少量填充。声音波形会因有损编码而变化。
5. 完整工程保留最初的 v156 交互包供比较，当前使用 r2。制作包里的导演笔记止于打包前，复验结果以本页与放映包内的记录为准。放映包打开 design 下的 HTML。如需交互，完整解压其中的 Lord-Daybreak-v156-r2.zip 后运行 START.cmd。
