# Lord《碎星开天》· v314 版画铸剑

<a id="v329"></a>
## v329 · 铺纸接回正片

用户已选定 v328。沿用其笔触与配音，接回 v323 全片。[完整有声版](../assets/character/execution/dawn/v329/final/film.mp4) · [入场抽帧](../assets/character/execution/dawn/v329/entry.jpg) · [复剪与检查脚本](../tools/execution/imprint/film329.py)

1920 × 1080，24 fps，534 帧，22.25 秒。F000–007 留出静态战场，F008–023 铺纸落墨，F024 对应 v323 F000，F027 起恢复原片画面。按 v328 的 1536 × 864 画布重做前景合成，升至 1080P。从 F036 起直接复用 v323 F012 至结束的 498 帧视频，逐帧解码一致。按 v328 的纸面声和 v323 的混音重建 48 kHz 立体声，已核对时间戳、音画长度和来源元数据。保留原片，未接入游戏。

<a id="v328"></a>
## v328 · 笔触扫过战场

用户偏好 v327 B 的画法，无需给战斗人物留白。本版取消左侧人物的专用遮罩，延长中间一笔，从右向左扫过储君。笔锋之间仍有飞白。保留 B 的纸纹、落墨路径、金刃显色和 16 帧铺版时长。音频包与 B 一致。静态战场预演，未接入游戏。

[有声试片](../assets/character/execution/dawn/v328/entry.mp4) · [左 v327 B 右 v328，先原速后半速](../assets/character/execution/dawn/v328/compare.mp4) · [过程](../assets/character/execution/dawn/v328/steps.jpg) · [复现脚本](../tools/execution/imprint/brush328.py)

<a id="v327"></a>
## v327 · 铺纸落墨

用户希望先用与版画相近的纸色涂过战场，留间隙或镂空，再用笔触画出版画。两条 6 秒有声预演都从 v314/cuts/F000.png 起，先留 8 帧战场，提前 16 帧开始铺纸，v323 在第 1 秒起播。原片未改，尚未接入游戏。

- [A 斜刷飞白](../assets/character/execution/dawn/v327/A.mp4) 从左侧起笔，几道交错的宽笔触之间露出战场。[过程](../assets/character/execution/dawn/v327/A-steps.jpg)
- [B 留出战场人物](../assets/character/execution/dawn/v327/B.mp4) 先铺上方、右侧和下缘，保留左侧战斗小人的位置，等版画的侧脸成形后再收黑。[过程](../assets/character/execution/dawn/v327/B-steps.jpg)

[并排对照](../assets/character/execution/dawn/v327/compare.mp4) 左 A 右 B，先原速再半速，无声。浅纸和墨迹分别按笔触轨迹露出，笔锋和纸纹逐帧保持一致。墨色从闭眼的线条扩展到头发与侧脸，金刃最后显色。加了轻微的纸面摩擦声，接原片声音。用项目 ComfyUI Python 运行 [ink327.py](../tools/execution/imprint/ink327.py) 复现。

<a id="v326"></a>
## v326 · 版画叠入战场

用户觉得 v325 的预警与闭眼版画、缓缓取剑的动作不搭，希望直接将版画铺到战场上。本轮用 v314/cuts/F000.png 模拟战场，将 v323 的浅色版画和金刃叠入画面，手牌和血条先退，战斗小人留在发束前方，与侧脸短暂同框。用 v323 原音，未加额外警报或文字。

[原速有声 6.5 秒](../assets/character/execution/dawn/v326/entry.mp4) · [半速无声](../assets/character/execution/dawn/v326/slow.mp4) · [同框](../assets/character/execution/dawn/v326/together.jpg) · [抽帧](../assets/character/execution/dawn/v326/steps.jpg) · [预演脚本](../tools/execution/imprint/overprint326.py)

试片头 20 帧留作看清战场。以 v323 F000 为基准，F−4 起压暗、褪色和铺版，F001 起随金光淡出小人，F007 起完全回到原片画面。实际额外占用 4 帧，约 0.17 秒。人物遮罩仅适用这张战场截图，未接入游戏，未改动 v323。

<a id="v325"></a>
## v325 · 王命预警

用户觉得 v324 缺少重击将至的警报感。本次对照射箭和塔罗的战场合成开头，参考人物留在原地、强图形抢先进入战场的节拍。未取用其画面或声音。

[有声试片](../assets/character/execution/dawn/v325/entry.mp4) · [先 v324 B 后 v325，各 5 秒](../assets/character/execution/dawn/v325/compare.mp4) · [分解](../assets/character/execution/dawn/v325/proof.jpg) · [预演脚本](../tools/execution/imprint/edict325.py)

试片先留半秒静态战场，再用 12 帧预警。掌心和金刃星孔相接，朱红令旗向右上方展开，暂用 FINAL DECREE。第 0、5 帧两次金属声，声尾压低后让原片金光接手。v323 在试片第 1 秒起播，未改动原文件。此版是独立候选，人物遮罩和坐标只针对战场截图，未接入游戏。

<a id="v324"></a>
## v324 · 战场到版画

用户认为 v323 动画本身已可用，待定战场如何过渡到首帧。两版各 5 秒，v323 F000 均在试片第 1 秒，负帧号代表提前铺版的时间。战场来自 v314/cuts/F000.png，用于预演。原片和游戏未修改，尚未测试动态战场、不同画幅和角色站位。

- [A 收星](../assets/character/execution/dawn/v324/A-entry.mp4) 从 F−8 开始，战场逐渐收进四芒星，最后将掌心对准剑身星孔。
- [B 横印](../assets/character/execution/dawn/v324/B-entry.mp4) 从 F−5 开始，沿剑身从右向左印出黑金版画，转场后半与原片扫光重叠，F005 起完整显示 v323。

[上 A 下 B 分解](../assets/character/execution/dawn/v324/steps.jpg) · [本机预演脚本](../tools/execution/imprint/press324.py)。试片沿用原片前 4 秒声音，未配单独转场音效。

<a id="v323"></a>
## v323 · 缩短悬停和抬手间的等待

用户希望缩短入场，尤其是悬停到抬手，保留 v322 对照。本次从原有素材复剪，未重新生成。入场 126 帧缩为 90 帧，24 fps 下由 5.25 秒缩至 3.75 秒。全片 510 帧，21.25 秒，待审。

[有声开头](../assets/character/execution/dawn/v323/entry.mp4) · [同起点无声对照，左 v322 右 v323](../assets/character/execution/dawn/v323/compare.mp4) · [完整有声版](../assets/character/execution/dawn/v323/final/film.mp4) · [v322 原片](../assets/character/execution/dawn/v322/final/film.mp4)

| 段落 | v322 帧数 | v323 帧数 | 剪辑 |
| --- | ---: | ---: | --- |
| 破画 | 28 | 22 | 保留扫光与金箔破裂，纸边退开后提前进入推镜 |
| 推近悬停 | 39 | 29 | 保留侧脸出画的速度，压短全身亮相后的减速 |
| 抬手引剑 | 39 | 20 | 镜头继续前进时抬手，缩短指尖悬在护手上方的时间 |
| 伸手触光 | 20 | 19 | 去掉起始近似重复帧，最后 19 帧原速 |

入场音效从 v322 的 PCM 混音重剪，气流处交叉淡化，未改变音高。v323 F090 起与 v322 F126 起的 420 帧逐帧解码一致，已核对 v322 完整成片 SHA-256 未变。用项目 ComfyUI Python 运行 [compact323.py](../tools/execution/imprint/compact323.py) 可复剪，CUT 表使用 v322 零基帧号。

<a id="v322"></a>
## v322 · 从引剑接回触光

用户认可 v321 的效果，要求试拍 K04 到 K05 并接回原片。[完整有声试片](../assets/character/execution/dawn/v322/final/film.mp4) 共 546 帧，1920 × 1080，24 fps，22.75 秒。[开头 7.5 秒](../assets/character/execution/dawn/v322/entry.mp4) · [接点抽帧](../assets/character/execution/dawn/v322/seam.jpg) · [独立原片](../assets/character/execution/dawn/v322/raw/starlight322.mp4)。未接入游戏。

本机 MiniMax H3 一次正向生成，1536 × 864，22 帧，无中间引导。起点为 v314/director/K04.png，终点为 v314/cuts/F029.png，含原片星空和触光。画面中碎片从下沿退出，白星留在指尖下。接点附近星光增亮，随后原片继续推近。

| 成片帧 | 来源 |
| --- | --- |
| F000–027 | v319 破画连剪 |
| F028–066 | v320 穿过版画 |
| F067–105 | v321 抬手引剑 |
| F106–125 | v322 原片 F001–020，两端共用的关键帧各只保留一次 |
| F126–545 | 从 v312 F029（v310 F019）起直接复制视频包，420 帧解码逐帧一致 |

入场临时音效沿用 v312 的碎裂声，另配气流和晶体分音。触光接点起使用 v312 原混音对应的 PCM，整段重新编码 AAC，核对了音画时间戳和来源元数据。新入场比 v312 长 97 帧，未整体变速，节奏待审。

在有原始素材的工作副本用项目 ComfyUI Python 运行 `tools/execution/dawn/take.py starlight322` 和 `tools/execution/imprint/rejoin322.py`。[镜头参数](../tools/execution/dawn/shots/starlight322.json) · [接片与验证](../tools/execution/imprint/rejoin322.py)

<a id="v321"></a>
## v321 · 抬手引剑

用户认可 v320 的效果，继续试下一段。沿用本机 MiniMax H3，从 v314/director/K03A.png 正向推至 director/K04.png（采用 K04b 的修订手型）。一次生成，未加中间引导，1536 × 864，24 fps，39 帧，无声。未接入正片。

[三段连播](../assets/character/execution/dawn/v321/joined.mp4) 依次保留 v319 的 28 帧、v320 的 39 帧和 [v321 原片](../assets/character/execution/dawn/v321/raw/starcall321.mp4) 的 39 帧，未变速。[带帧号原速和半速](../assets/character/execution/dawn/v321/review.mp4) 的帧号按段重置。[抽帧](../assets/character/execution/dawn/v321/contact.jpg) 可见推近和抬手集中在前半段，掌下的白星到末尾才亮。[右手局部](../assets/character/execution/dawn/v321/hand.jpg) 中 F014、F018 指尖分别和剑身、护手重叠，未修订。

用项目 ComfyUI Python 依次运行 `tools/execution/dawn/take.py starcall321` 和 `tools/execution/imprint/beckon.py`。[参数](../tools/execution/dawn/shots/starcall321.json) · [连播脚本](../tools/execution/imprint/beckon.py)

<a id="v320"></a>
## v320 · 穿过版画

用户已选定 v319 破画。本轮用本地 MiniMax H3 正向生成一条，首帧 v314/raw/K02.png，尾帧 v314/director/K03A.png，保留完整场景，无中间引导。1536 × 864，24 fps，39 帧，无声。未调用即梦，未接入正片。

[连播](../assets/character/execution/dawn/v320/joined.mp4) 先重放 v319 选定的 28 帧，再完整播放[本轮原片](../assets/character/execution/dawn/v320/raw/throughprint.mp4)。[原速及半速](../assets/character/execution/dawn/v320/review.mp4) 分段显示帧号。[全段抽帧](../assets/character/execution/dawn/v320/contact.jpg) 中右侧肖像先出画，发束稍后退出，人物向画中靠近。[面部对照](../assets/character/execution/dawn/v320/faces.jpg) 可见前半段眼线偏圆，未追加面部合成。待用户审片。

复现用项目 ComfyUI Python 执行 `tools/execution/dawn/take.py throughprint` 和 `tools/execution/imprint/throughprint.py`。[生成参数](../tools/execution/dawn/shots/throughprint.json) · [连播脚本](../tools/execution/imprint/throughprint.py)

<a id="v319"></a>
## v319 · 破画连剪

用户已选定 v319 用于 K01A 到 K02。

用户反馈 v318 剪辑版在断剑与揭开星空之间还有停顿。按 v318 破画方向的原始帧号，取 F000–013、F024、F026–038，将断口亮起直接接入纸层退开。左上纸边的运动连续减速，保留前段扫光和后段面部修订。共 28 帧，24 fps，约 1.17 秒，比上版少 5 帧。未插帧或重新生成。

[试片](../assets/character/execution/dawn/v319/cut.mp4) · [接点逐帧](../assets/character/execution/dawn/v319/seam.jpg) · [左 v318 右 v319](../assets/character/execution/dawn/v319/compare.mp4) 从同一帧起播，两遍原速后半速，HOLD 仅用于对照等待。[复剪](../tools/execution/imprint/continuous.py)

<a id="v318"></a>
## v318 · 金箔破画

用户反馈 v317 的破画像黑幕右移。用内置 imagegen 参考 K01A 和 K02 补画[断口中间帧](../assets/character/execution/dawn/v318/keys/rupture.png)，保留右侧木刻侧脸，让黑金纸片从左下断口向不同方向掀起。沿用 v317 分辨率、种子与反向拍法，调整提示词，在生成 F022 加一张引导，对应倒放 F016。只跑一次本机 MiniMax H3，未调用即梦。

[原速](../assets/character/execution/dawn/v318/reveal.mp4) 共 39 帧，1536 × 864，24 fps。F008–013 由沿刃光点转入纸面开裂，F014–023 接近停顿，随后纸层退开。[原速与半速并排](../assets/character/execution/dawn/v318/compare.mp4) 左 v317 右 v318，两版均未补脸。[剪辑版](../assets/character/execution/dawn/v318/cut.mp4) 在停顿处少留 6 帧，按原始 F026 起的前景遮挡和明暗局部合成 K02，[面部对照](../assets/character/execution/dawn/v318/faces.jpg) 上原始下修订。均无声，未接入正片，待审。

[绘图记录](../tools/execution/imprint/rupture.image.json) · [H3 参数](../tools/execution/dawn/shots/rupture.json) · [剪辑脚本](../tools/execution/imprint/rupture.py)。在有原画的新工作副本用项目 ComfyUI Python 依次运行 `tools/execution/dawn/take.py rupture` 和 `tools/execution/imprint/rupture.py`，并排版需 v317/rgb/refold.mkv。

<a id="v317"></a>
## v317 · 从露脸一端生成

用户指出 v316 远景人物的脸变形。本机 H3 用 K02 为首帧、K01A 为尾帧，1536 × 864，39 帧、24 fps，8 步。反转帧序得到[破画原速](../assets/character/execution/dawn/v317/unfold.mp4)。[原速与半速对照](../assets/character/execution/dawn/v317/review.mp4) 右侧依次为 v316、v317 和 K02，按相同帧号取景，露出时间不同。

这条纸带逐步退开，约 F024 露眼，F029 后龙角露全。刘海和脸型更接近原画，眼线、发饰仍偏软。另存[局部合成版](../assets/character/execution/dawn/v317/detail.mp4)，仅 F023 起按纸带遮挡和头部位置叠入 K02 的局部，未替换长发、动作或大版画。[三版局部对照](../assets/character/execution/dawn/v317/detail.jpg)。两版均为试片。

复现顺序为 [refold 镜头参数](../tools/execution/dawn/shots/refold.json) 对应的 `tools/execution/dawn/take.py refold`、`tools/execution/imprint/refold.py` 和 `tools/execution/imprint/refold_detail.py`。遮挡位置只适用于这一条。

<a id="v316"></a>
## v316 · 刃下王城本机破画试片

用户偏好 A，先在本机预览。直接输入 v314/raw/K01A.png 和 K02.png，未加中间帧。离线 MiniMax H3 FL2VA Turbo 8 步，1024 × 576、24 fps、39 帧，1.625 秒，无声。未操作即梦队列，也未接入成片。

[原速](../assets/character/execution/dawn/v316/raw/goldleaf.mp4) · [两遍原速后半速，段末各留 9 帧](../assets/character/execution/dawn/v316/review.mp4) · [全段抽帧](../assets/character/execution/dawn/v316/contact.jpg) · [F010–017](../assets/character/execution/dawn/v316/break.jpg)

F007–011 金光亮起，F012–014 纸面掀开、前景护手放大、星空人物显露，之后主要是纸带和发丝的余势。右侧闭眼肖像稳定，断刃与王城金箔分开的过程很短。待审。

用项目 ComfyUI Python 从仓库根目录运行 `tools/execution/dawn/take.py goldleaf` 和 `tools/execution/imprint/replay.py`。[首尾帧、提示词与种子](../tools/execution/dawn/shots/goldleaf.json) 随项目保存，重拍请另用空目录。

## v315 · 刃下王城首尾帧试验

2026-12-16。用户偏好 A，先试 K01A → K02 的破画转场。即梦网页 Seedance 2.0 mini 首尾帧模式，4 秒、16∶9、720P，0 积分畅用。提交一条，平台对参考图的版权审核未通过，未出片，余额仍为 750。尚无法判断模型的转场表现。[提示词](../assets/character/execution/dawn/v315/prompt.txt) · [审核记录](../assets/character/execution/dawn/v315/result.txt)

[审片](../design/GPT-execution-imprint.html) · [内嵌预览](../assets/character/execution/dawn/v314/index.html) · [A 九格](../assets/character/execution/dawn/v314/review/routeA.jpg) · [B 九格](../assets/character/execution/dawn/v314/review/routeB.jpg) · [制作步骤](../tools/execution/imprint/README.md) · [上一轮](41-lord-corona.md#v313)

## 用户已定

v302 的取剑、抬眼、越顶与挥剑表演继续用，允许替换开头的一部分。v310 开天、命中、回眸与结算沿用。v312 和 v313 留作对照。v314 是静态提案，尚未选稿或补拍。没有调用即梦和视频生成模型，没有改游戏或旧片。

## 从战场进入她的世界

回看 v312、v313 和 v302，三种包装退去时右手已伸出。Claude 塔罗与射箭在图形结束后还给了人物和所在空间独立的亮相机会。本轮只借用这个节奏观察。参考片画格仅作本机研究，未用作生成输入或成品素材。

战场先留在掌心周围的四芒星开口里，再收进剑上的星孔。两案都让人物先闭眼垂手，之后才让剑响应。审片页按 A、B 切换，左右键翻格。九格用于比较构图，相邻格不代表等长时间。

| 镜位 | A 刃下王城 · 推荐 | B 剑作冠冕 |
| --- | --- | --- |
| K01 | 巨大的侧脸上方留白收紧，发束穿过剑尖。王城倒挂在金刃下，提前埋入开天后的世界。水平轴也呼应 v310 F243 的横剑。 | 两角托起竖剑护手。星孔压在脸的中轴，头发向两边打开，轮廓接近王印。 |
| K02 | 沿斜缝翻开金箔，护手逼近镜头，王城剥成两道金纸。印刷白发和远处淡紫发束在同一条曲线上。 | 星孔向四边打开，金色纸背和晶体将人物框在中央。形状读得快，剑的三段崩解较含蓄。 |
| K03 | 三分之四正面，右臂垂在尾巴之前，略低头。一腿自然弯曲，向左回卷的尾巴平衡右侧衣发。 | 侧前低机位，抬颏，前后错腿，头发与尾巴同向横展。侧影开阔，进 K04 需多走一段绕回正面、垂首的动作。 |

**K04 共用。** 她抬起无披肩一侧的右臂，掌心向下，肘仍弯着。初稿一指被相邻手指压成了灰影，修订稿 K04b 重画了手，五指更易区分。画面左下先接住剑柄，剑尖尚在右侧。沿用项目碎星原贴图，从两道斜缝拆出三段，给朝上的切面留一点金箔。合成初试光斑盖住指尖，剑身也过早连成直线。现稿把光心压回柄上，降低泛光，拉开右侧晶体。后续推进时剑身从下边缘出画，保留掌下白星作为视觉锚点。

## 接回点和素材

以下均按 24 fps、零基帧号，依据 v312/edit.json、v304/actor.mkv 和实际解码画面。K05 是原片截帧。

| v312 | v302 / v304 | 观察 |
| --- | --- | --- |
| F027 | F007 | 腕部余量大。仍在 v312 重做的光池中，作备选。 |
| **F029** | **F009** | **推荐**。面容、指尖和星光同框，原片剪辑已回到 v310 F019。脚本核对两版此格解码值相同。 |
| F031 | F011 | 下沿开始截断指尖，手部动作交代不足。 |

再看 F038 的面部、F044 的剑光与 F051 的抬眼。接点能否在运动中隐藏剑身出画、维持发束方向和肩臂速度，还需选稿后验证。K02 的人物与道具是同张概念画，纸张变形和断缝比例有夸张，未来分层应以干净 K03 人物和原剑为准。K03 B 的侧面发隙有少许半透明色边，尾根被长发遮挡。两案的 K03 导演稿对原画有二次取景，不能把合成稿中的碎片送进人物参考。

[生成与分镜索引](../assets/character/execution/dawn/v314/index.json) · [分层](../assets/character/execution/dawn/v314/layers/) · [原始生成](../assets/character/execution/dawn/v314/raw/) · [透明稿](../assets/character/execution/dawn/v314/alpha/) · [纯色稿](../assets/character/execution/dawn/v314/green/)

前序依据见 [38 设定图重绘](38-lord-folio.md)、[39 七帧](39-lord-seven.md)、[40 八帧与人物表演](40-lord-brace.md) 和 [41 正式合成](41-lord-corona.md)。沿用 v299 八帧中的 F000、F021、F070 作为人物上色、右手和衣装参考。生成输入以各提示记录为准。
