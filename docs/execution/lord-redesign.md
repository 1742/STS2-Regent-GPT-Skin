# Lord《碎星开天》v334 重设计

**[进入放映室逐帧观看](../../design/execution/index.html#v334)**　[原片](../../design/execution/lord/v334/Marquee.mp4) · [v333 游戏版对照](../../design/execution/index.html#lord) · [制作手册](README.md)

## 2026-12-22 · 当前试剪 Marquee

金色条幅从战场上展开。闭眼的特写与横剑拼在一起，剑光掠过，画面恢复原色。她挥剑后，天幕留下一道细线。裂口张开，露出敌人与水中倒影。白场过后，剑锋和长发先后掠过镜头，她回头看向观众。

![云开结算海报，左侧为金瞳特写和牌名，右侧为卡图](../../design/execution/lord/v334/H-7.png)

**含快速闪白与黑白反相。** 放映室是 1080p、24 fps 的离线试剪，战场、敌影和结算信息均为示例。[本机游戏包](#本机游戏包)使用当局数据。下表按 v334 全片从 F000 计数，放映室里的独立选段各从 F000 开始。

| 全片位置 | 镜头 | 观看重点 |
| --- | --- | --- |
| F000–051 | [终幕拼贴](../../design/execution/lord/v334/Marquee-frames.jpg) | 标题留出十格，剪影、眼睛和剑依次入场。 |
| F052–127 | [横剑转彩](../../design/execution/lord/v334/Marquee-clip.mp4) | F058 睁眼。镜头随举剑越顶，经过背后，落到左肩。入场短片止于 F109。 |
| F128–157 | [开天与镜湖](../../design/execution/lord/v334/impact-B.jpg) | 掠刃直入版画，切痕贯穿，镜头稍退。裂口从中间露出敌影。 |
| F158–199 | [两次命中](../../design/execution/lord/v334/impact-B-hit.mp4) | F168 第一次爆发，黑白反相后金瞳亮起，F190 第二次爆发，F197 切白。命中选段从 F117 左肩近景开始。 |
| F200–242 | [云开回眸](../../design/execution/lord/v334/H-7.mp4) | 长发扫过时背影已开始转肩，金瞳与握剑贴纸从发束后露出。 |
| F243–434 | [结算海报](../../design/execution/lord/v334/H-7.png) | 每轮 96 格，共展示两轮。可从 F339 回看第二轮的眨眼、发丝与裂日刻度。 |

## 本机游戏包

2026-12-22 已安装 0.2.75 人物包的独立测试版。只有 `GPTRegent.dll` 改动，Astra 媒体、人物 PCK、解码库和另外三个包沿用本机版本。[人物安装包](../../build/lord-v334-local/GPTRegent-0.2.75-Lord-v334-Marquee.zip)内含 FFmpeg 许可及源码。退出游戏后可用[原安装备份](../../backups/installations/before-lord-v334-20261222/GPTRegent/)中的同名 DLL 回退到 v333。工坊与普通发布包保持原样。

[导出器](../../tools/execution/lord/v334/game.py)以黑白两次渲染计算开场的战场透过率。F154–157 将实时敌影投到张开的切口。[镜湖合成](../../tools/execution/lord/v334/mirror.frag)在 F158–167 只让倒影分开，F168–175 沿用 Marquee 原片的两侧金色爆发和反相，圆盘中央投射当局敌影。第 7 秒附近没有竖直落剑。到 F176–199 才接回 v333 游戏流 F320–343 的金瞳与第二次命中。

F200 起从 H-7 重绘无示例信息的收尾，F230 起叠加[实时结算](../../src/GPTRegent/Execution/marquee_panel.gd)。卡图在 1280×720 画布上从高 147 放大到 224，停在右侧，保留上方的结算数字。前段共 243 帧，其中 9 张接触帧独立插入。F243 起循环 96 帧，主音轨只播一次，30 秒自动退出。

在已有 0.2.75 四包构建结果的工程根目录运行以下命令。初次构建先执行 `./tools/game/build.ps1`，准备 Astra 和 v333 媒体。导出器也可读取已校验的 `build/h264-repro/reference/lord.bin`。仅在选用 `LordMarquee` 时切换到 v334。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/execution/lord/v334/game.py
if ($LASTEXITCODE) { throw '导出失败' }
dotnet build src/GPTRegent/GPTRegent.csproj -c Release --artifacts-path build/lord-v334-local/local/artifacts -p:LordMarquee=true -p:Smoke=false '-p:GameData=F:/Steam/steamapps/common/Slay the Spire 2/data_sts2_windows_x86_64' --ignore-failed-sources
if ($LASTEXITCODE) { throw '人物包构建失败' }
```

用 `build/lord-v334-local/local/artifacts/bin/GPTRegent/release/GPTRegent.dll` 配合普通四包构建的 GPTRegent 目录。测试时另编译 `-p:Smoke=true` 到隔离目录。0.115.0 离线档 40004 已通过七星+ 完整播放、卡图放大、点击退场和打击+ 提前 Esc 退场，两次均恢复音乐并领奖。音频走 Dummy 驱动。

## 制作文件

| 位置 | 内容 |
| --- | --- |
| [开场原画与复剪底片](../../assets/execution/lord/v334/redesign/marquee/source/) | Finale.png 是带透明通道的横剑人物。Air、amethyst、02a-paper 供重画参考。B-H7.mp4 提供横剑到结算的画面和声音。 |
| [命中原片](../../assets/execution/lord/v334/redesign/impact/) | ink-B 与 seam6 保留开天、命中至白场的早期剪辑。后续选用的 B 版过渡已合入 B-H7，另有[过渡选段](../../design/execution/lord/v334/impact-B-hit.mp4)。 |
| [云开 H-7 分层素材](../../assets/execution/lord/v334/redesign/ending/H-7/) | art 有人物、贴纸来源和背景，rush 有转身与循环的 95 张透明帧，edit 有声音与时间表。 |
| [预览](../../design/execution/lord/v334/) | 整片、开场短片、分镜、命中与[结算海报](../../design/execution/lord/v334/H-7.png)。均为本机素材，按清单恢复。 |

**版本边界**　[v333 白柱版](../../assets/execution/lord/v333/final/film.mp4)供游戏打包，白柱段为 F255–290。[v334 重设计素材](../../assets/execution/lord/v334/redesign/)供 Marquee 复剪，禁止直接覆盖游戏成片。当前试剪为 435 帧，游戏版为 534 帧。

[早期试作](../../assets/execution/lord/v334/studies/)保留分段脚本和试验副本。修改命中或收尾后需重新合成 B-H7，核对后更新开场目录中的底片。早期推理缓存移至本机 backups/production/lord/lord-v334-runs。外部画面、音频与混合对照留在 references/lord-rise，不进入制作清单或发布包。

### 画风与构图

**波普漫画拼贴与限色丝网印刷。** 角色从容闭眼，先让人读到谢幕主题，再把视线引向眼睫和剑。主条幅用黑色粗衬线体压在亮金底上，写 GRAND FINALE。紫色窄条反复排 THE LAST ACT，下方深色条写 CURTAIN CALL。眼部斜切贴纸只标 LORD。

- **空间**　从战场左侧人物向外展开透视条幅与棋盘格。网格以线为主，少量金色实格提示纵深。战场逐渐隐入深蓝紫底，星点与轨道从发束空隙透出。四角留空，避免厚纸边和实色底板封住画面。
- **人物**　[透明横剑原画](../../assets/execution/lord/v334/redesign/marquee/source/Finale.png)用白底、墨黑剪影和局部紫色半调网点。肤色留白，眼睫保持锐利，发束靠黑白形状分层。网点落在刘海、袖口和刃面，眼周留白。全身剪影、眼部特写和握剑分开入场。
- **碎星**　黑金四芒星剑格，白刃上缘留细金线，下缘用浅紫晶面和少量网点。保留黑星和两道斜断口。金色集中在条幅与剑格，给转入彩色镜头的剑光留出亮度。

### 节奏与复剪

帧号从 0 起算，1080p24。F08 起条幅展开。相对上一稿，剪影前增加 10 帧（约 0.42 秒），主标题位置稳定，棋盘格和地网继续移动，星标旋转，一道亮点沿标题上缘滑过。F23 切剪影，F24 眼部斜条切入，F27 横剑入场。特写展开后剑光扫过，镜头推进。F51 借亮场预露彩色画面，F52 起接 B-H7 的 F85。全片 435 帧，短片 110 帧。

在项目根目录运行 [复剪脚本](../../tools/execution/lord/v334/marquee.py)。[Canvas 分层动画](../../tools/execution/lord/v334/marquee.cjs)读取 v333 战场 F000、v016 待机与 Finale.png。音效使用共用分轨。B-H7 提供横剑至收尾的画面与后段声音。素材见 [execution.lord.v334.redesign.marquee](../../tools/inventory/lord-cut.json)，需恢复本机备份并具备 Node.js、项目 Python 和 Georgia、Arial 字体。保留 [人物提示词](../../assets/execution/lord/v334/redesign/marquee/source/Air.txt)和[改剑提示词](../../assets/execution/lord/v334/redesign/marquee/source/Finale.txt)供重画参考。

```powershell
& 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe' -B tools/execution/lord/v334/marquee.py --check
```

`--check` 在临时目录复剪并逐文件核对摘要，去掉它会更新全片、短片与分镜。

## 2026-12-21 · 历史试剪与收尾交接

接片直接用[从出水到白场的 seam6 有声试剪](../../assets/execution/lord/v334/studies/impact-peak/mirror/ink-B-lake-seam6.mp4)，共 233 帧，1080p24，约 9.71 秒。它已包含升空、举剑和挥剑，前面无需再拼 181 帧的旧试片。看[命中选段](../../assets/execution/lord/v334/studies/impact-peak/mirror/ink-B-lake-seam6-hit.mp4)与[末尾 16 帧](../../assets/execution/lord/v334/studies/impact-peak/mirror/seam6-ending-check.jpg)。挥刀后直切痕贯穿画面，缓慢后拉 6 帧、停 1 帧，再接紫金天倾和 v333 倒影，保留两次爆发间的硬切。

下一轮从末尾白场接[正面微侧、冷漠振刀方案](../../agent-mails/2026-12-21-lord-rise-ending-chiburi.md)。其中的分镜与时长是探索起点。下文的压剑微笑与此前的[回眸](../../assets/execution/lord/v334/studies/poster/B-study.md)、[拂剑](../../assets/execution/lord/v334/studies/poster/D-study.md)只留作对照。海报和游戏接入尚未完成。

本机素材按 [execution.lord.v334.redesign.impact](../../tools/inventory/lord-cut.json) 登记。仅接收尾时直接读取 seam6。需要从已有的 ink-B 复剪时，在仓库根目录运行下方命令，会重新生成同名预览。省略 `--short` 会生成较慢的 8+2 版。

```powershell
& 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe' -B assets/execution/lord/v334/studies/impact-peak/mirror/swing-seam8.py --short
```

## 前半段原片 · 水面升空至星空横斩

[有声试片](../../assets/execution/lord/v334/redesign/water-g-sky-swing.mp4) · [分镜](../../assets/execution/lord/v334/redesign/water-g-sky-swing-frames.jpg) · [首帧](../../assets/execution/lord/v334/redesign/water-idle.png) · [悬停帧](../../assets/execution/lord/v334/redesign/air.png)

这段独立试片共 181 帧，1920 × 1080，24 fps，约 7.54 秒，止于横斩后的背面定势。seam6 从掠刃开始改接版画。游戏继续使用 v333。

| 试片帧 | 画面与取材 |
| --- | --- |
| 000–029 | B 版涟漪水面上直接放置 v016 待机立绘，左侧朝右，无人物倒影。使用 G 调色短版，双脚离水后逐渐过渡到悬停时的淡紫色。 |
| 030–094 | 接 v333 审片 F075–139。保留闭眼悬停、抬手触光和剑刃前的眼神。 |
| 095–180 | 从眼部特写接 v304 透明表演 F035–120。越顶绕背到横斩继续用 K03A 的星空，保留剑光和金色裂口，去掉漩涡星轨。 |

这段原片的音轨暂用 v333 审片 F045–225。升空转正时发饰会短暂重复，后续精修时再看。

### 本机复剪

按[资产清单](../../tools/inventory/lord-cut.json)恢复本机素材与项目依赖后，从仓库根目录运行下方命令。指定一个新的输出文件名，脚本会在临时目录重建中间片并复用音轨。

```powershell
& 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe' -B tools/execution/lord/v334/assemble.py build/lord-rise/sky.mp4
```

[复剪脚本](../../tools/execution/lord/v334/assemble.py)使用归档的 39 帧原始序列、[调色表](../../tools/execution/lord/v334/water_grade.py)和[天空着色器](../../tools/execution/lord/v334/lake_sky.glsl)。复剪无需启动生成模型。重新探索动作时可用 [H3 工作流](../../tools/execution/lord/v334/water-g-rev.api.json)，种子 3207516，1536 × 864，从空中向水面生成后倒放。视频、原画和帧序列随本机资产快照保存。

## 全片目标与早期构想

以下保留原始制作简报，涉及入场、星轨和收尾的早期提案以本轮选择为准。

**本轮目标是做出一支能从头看到尾、带声音、能在隔离游戏副本中体验的新版 Lord 处决。** 从最后一张攻击牌打出、战场切入，到取剑、开天、敌影命中、压剑微笑、动态结算、回星退场和交还奖励，整段都在范围内。只改 Lord，保留 Astra。可以从海报开始找画风，做出满意的方向后主动往下推进，直到整支动画连起来。

## 为什么要重做

订阅者和作者都觉得现版太长。v333 到 8.5 秒已经横斩，12.58 秒才出现敌影，17.5 秒进入结算循环。白柱落水之后又切眼睛、握剑、压腕，观众容易以为她还要再出一次手。倒影和本体的命中版画本身只有 1.75 秒，值得保住它的巧思。

本地 Claude 三段研究回放约 7.8～10 秒进入循环。新版可以先朝 **9～10 秒进入可交互结算** 试剪。这个数不含停留和回星，也不必卡准。宁可让开天多喘半秒，也别用全片倍速换数字。现版无操作到第 30 秒才自动退场，也要从玩家重复观看的角度重新体验这段等待。

## 想让玩家记住的那一眼

她刚刚一剑劈开了天。剑锋从眼前压下去，露出她看向镜头的脸。她微微一笑，像是对自己刚才那一剑颇为满意。

如果玩家只截了这一帧，没看前面的动画，能不能从她的神态和画面里的剑痕，猜到刚才发生了什么？

### 用户已经选定

- **人物**用 Lord 黑白原装。从容、自信，微笑里略带得意。给她一点俏皮的余地，别把得意画成轻蔑或邪笑。
- **画风**保留黑金配色，大胆往 Claude 处决的波普平面设计靠。喜欢它的人物魅力、干净利落的构图和有趣的图形设计。用 Lord 自己的造型和视觉元素来表达。
- **收尾选 C「剑锋掠镜」**。极近的剑锋掠过，剑身映眼，压剑露脸，抬眼微笑。海报是这次动作自然停住的姿势。剑最后露多少、手在哪里、镜头多近，都可以试。
- **整体重设选 B**。保留越顶绕背、开天和倒影版画的设计意图，重新设计入场、开天到命中的衔接、收尾和海报。**她只挥了一剑，天空和敌人就一起断了。** 开天是最初想做这支片的理由，给它留出足够的表现力。

## 先看什么

读[用户写的 Claude 处决分析](../../发布展示/处决动画教程/Claude%20的处决动画是怎么做的？.md)，结合[三支回放](../../references/execution/claude/index.html)、[射击收尾](../../发布展示/处决动画教程/shot-turn.webp)和[三张海报](../../发布展示/处决动画教程/posters.jpg)。留意战场上的人如何接进镜头、哪里快哪里停、挥出去的动作如何落到敌人身上，最后怎样一转身就成了海报。外部作品只供研究。

原速看 [v333 有声审片](../../assets/execution/lord/v333/final/film.mp4)（含快速闪白），再按需看[去光表演](../../design/execution/lord/acting.mp4)、[倒影版画](../../design/execution/lord/reflection.jpg)、[现版帧表](lord.md)和[本机审片分析](../../build/lord-v333-review/index.html)。角色造型用 [Lord v002 设定](../../design/character/lord/design.png)和[战斗 v016](../../assets/character/lord/battle/v016/source/idle.png)。旧版解释当初怎样做，新的创作选择以本文为准。

## 从出牌到回星

下面是一条可以直接试的路线。镜头怎么分、用什么工具、哪些素材复用或重做，交给你判断。哪个环节最不确定就先试哪个。尽早把各段串成一条有声粗剪，哪怕有些镜头还用草图代替。带着上下文看，才知道该把制作时间花在哪儿。

**入场 · 从战斗中的她出发。** 旧木刻开场是为了弥补起手和战场站位没有接上。现在可以重新想这个接点。试试掌心星象仪闪光，一条金线切开战场，碎开的色块还在前景时，底下的她已经伸手取剑。也可以让镜头穿过星环。木刻、波普拼贴都可用，注意别让观众等一张插画展示完才看到人。

**起手 · 取剑，横斩。** 亮刃托住眼睛、越顶绕背和白发掠肩是现版值得利用的表演。可以复剪或重做接头，压掉重复悬停和触光等待。试着让眼神有一小拍安静，随后横斩干脆出手。镜头再快，也要看清她在做什么。

**开天与命中 · 一剑的后果。** 保留连续落剑与拉远。她手已放下，天还在裂，金色王城和镜湖才显现。尝试压暗星轨，简化水纹，把最亮的金色留给裂口。可以在远景构图还没变时骤然切成黑金版画，让裂口的光落在水线上，先断倒影再断本体。也可以把白柱、黑星转金眼压成很短的过渡。白柱是否保留尚未决定，凭原速观看时哪一版更像同一剑来选。

**收尾 · 剑锋掠镜。** 命中闪白接近景剑锋，眼神先在刃上出现，再由压剑动作揭开面孔。让头发和披肩带一点惯性。她抬眼时，图形、卡牌和数字顺着动作落定。约一秒半是个起点，重点是让玩家看清她的自信和那一点得意。黑白复色可留可舍。

**结算与回星 · 让玩家决定停多久。** 最后一姿自然进入动态海报。发梢、呼吸、眨眼和剑上反光可以挑着用。循环要经得起停留，卡图能悬停放大，点击或按键可主动跳过或离开。保留回星和真实奖励交接，现有实现合适就沿用。看看快速跳过、看完整段和放手等待是否都顺畅。

**声音贯穿全片。** 让纸声或星环、指尖取光、剑锋、天裂和水面建立节奏。横斩前可以短暂抽静，把最重的一响留给真正的命中。重新对齐动作与音轨，留意循环不重复落牌声、提前退出不拖尾。可从[声音与回星手册](sound.md)里的原分轨开始。

## 海报和全片的视觉语言

**下面是讨论过的灵感，镜头、背景和剑的位置都还没定。** 挑有意思的去试，也可以带回来一个我们完全没想到的方向。

- **靠近她。** 试试略微仰视的胸像，身体侧转，目光回到镜头。白发大胆出画，一束压住大字，另一束绕过肩膀。也可以把镜头拉开，让握剑的手和身体姿态讲出同一种从容。
- **让剑决定版面。** 可以让剑格逼近镜头，剑刃斜贯前景，也可以只留下压到画面边缘的一线亮色。想象压剑前后两张画，视线能否顺着剑刃自然移到眼睛？
- **让背景有一个好记的形状。** 比如被斜切错开的巨大金日，或被白发截断的超大 DAYBREAK 字样。也可以从镜湖水线、倒悬王城、碎掉的四芒星出发。试试大块墨黑、明亮金黄、象牙白和一点人物自身的紫色。网点、套印、贴纸按需要选，留些安静的地方给脸。
- **把结算一起设计。** 试排一张真实卡图、卡名、伤害、溢出和回合数。可以把伤害做成醒目的第二个焦点。换张颜色很跳的卡，想象它悬停放大，看看角色和信息还读不读得清。左右布局、顶栏、字体和旧版坐标都可以改。预览可用示例数据，后续游戏里要能替换。

## 怎么判断下一步做什么

**优先看正常游戏大小、原速连续播放的感受。** 静音看一次，能不能跟着她的手和眼睛读懂这一剑？开声再看，最重的一拍落在哪儿？连续看几次，哪里会想按跳过？如果拿掉一层图形、一个停顿或一次闪白反而更帅，就敢于删。允许试错和推翻草案，不规定候选数量、迭代轮数或制作顺序。

**如果只能靠放大、叠图或量像素才能说明两版的差别，就保存当前选择，继续推进全片。** 战场交接看动势和视线是否连贯，别追旧版脚点、眼位、剑尖或字距的逐像素重合。正常观看可见的跳切、手形错误、遮脸、命中错位、循环跳动、音画脱节和交互故障值得修。只有定位这些具体问题时才需要逐帧查。

## 包体、接入与交付

- **兼顾体积。** 0.2.74 随包 Lord 专用媒体约 76.6 MiB，其中正片 53.5、循环 7.7。审片 MP4 约 99.4 MiB，不能直接拿它算安装体积。先从镜头长度、全屏纹理运动和循环设计省空间，再比较编码。旧片实测 H.264 CRF 19 合计约 58.4 MiB，仅供参考。新片以实际观感和随包资源总量评估，不为凑一个数字牺牲剑锋和版画，也不用反复刷画质指标。
- **在独立目录制作和测试。** 按[项目手册](README.md)、[Lord 复剪](lord-rebuild.md)和[游戏交接](review.md)取用现有源片、透明层和分轨。时长变了，同步更新战场遮罩、敌影与倒影、循环、音轨和退出时机。保留真实牌面、伤害和原版结算。用隔离副本与离线档 40004 验证，别覆盖正式包、原素材，不发布工坊。
- **让用户第一眼就能看完整片。** 交付一条可直接播放的有声演示，含从战场出发、完整演出、结算停留与退场。附可复现的制作文件、隔离测试版本或入口，简述新版到命中和结算的时间、实际媒体体积、验证结果和仍需用户判断的取舍。真正有价值的备选镜头可以附上。若某个环节确实受阻，继续完成其余部分，清楚标出临时镜头、模拟交互和未实测项。
