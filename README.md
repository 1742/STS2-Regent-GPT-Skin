# GPT 储君美化

《杀戮尖塔 2》储君（Regent）的纯外观 Mod。常态为托着星象仪的紫白礼装 Astra，战斗中可变成无面剪影 Lord（E2）。保留原版玩法与结算。

## Lord 虚空形态

**本机版 0.2.93**　[完整四包](build/void-093/GPTRegent-0.2.93.zip) · [校验表](build/void-093/SHA256SUMS.txt) · [长连段实机](build/void-093/long.mp4) · [安装和回退](docs/development/game.md#本机版-0293)

Lord 的单体多段、普通技能、主动防御和能力各有三种[候选作图](docs/vfx/void-lord.md#selection)。同组每轮各用一次，优先衔接前一笔，跨轮避免连出同一种。单体单段保留从定圆到奇点的演化。单体多段新增持续涡线，星尘的洛伦兹轨迹、辐射的振型和大椭圆反射都能延续到长连段后半程。四包 ZIP 为 250.22 MiB。

**0.2.92**　[完整四包](build/void-092/GPTRegent-0.2.92.zip) · [校验表](build/void-092/SHA256SUMS.txt) · [六套草稿对比](build/void-092/drafts.png) · [出牌实机](build/void-092/drafts.mp4) · [构建、安装和回退](docs/development/game.md#本机版-0292)

Lord 的白纸拱廊上会随机浮现六套[数学草稿](docs/vfx/void-lord.md#drafts)。连牌逐层显稿，画满五层后下一笔换页，中断后再起笔也会换页。每轮六套不重复，上一轮最后一页和下一轮第一页也会错开。草稿颜色已调浅，前景作图和变身保持原样。

**0.2.91**　[完整四包](build/void-091/GPTRegent-0.2.91.zip) · [校验表](build/void-091/SHA256SUMS.txt) · [实机录像](build/void-091/E2-game.mp4) · [构建、安装和回退](docs/development/game.md#本机版-0291)

Lord 的 19 种主作图在游戏内实时绘制，命中、过渡与草稿按需读取。J 变身时分步准备首笔，双曲圆盘和 7,600 粒砂复用固定网格。人物 PCK 内的作图资源约 5.21 MiB，四包 ZIP 为 250.21 MiB，解压后 256.51 MiB。[优化与实测](docs/development/live-ink.md) · [数学特效与衔接](docs/vfx/void-lord.md)

单人战斗首次打出 **虚空形态、创世纪、封印王座、剑圣** 之一时，统一播放 J「异常扩散」，切换至白纸拱廊与数学作图。继续打出这四张牌不会重播变身。战斗结束恢复 Astra。选人、商店、篝火与手势均固定为 Astra，旧服装偏好失效。

RitsuLib 的「GPT 储君美化 → 外观 → Lord 第二形态」默认开启，需同时开启「自定义战斗特效」，下场战斗生效。变身和随机失同步含快速闪烁。常态下「按攻击牌」让君王之剑、锻打成型、战火铸就使用《碎星开天》，其余攻击使用《执月遮幕》。仍可固定或关闭处决。Lord 形态暂不播放处决。

### 历史版本与设计对照

**0.2.90 分块播放版**　[完整四包](build/void-090/GPTRegent-0.2.90.zip) · [校验表](build/void-090/SHA256SUMS.txt) · [构建与验证](docs/development/game.md#本地测试版-0290) · [与早期实时试验的同帧对比](build/void-live/compare.mp4)

[双套装旧版选人录像](design/select/transition.mp4) · [中文发布介绍](发布展示/介绍.md) · [English introduction](发布展示/Introduction.md)

**0.2.88 试验版 · 演示作图回接**　[左侧演示、右侧实机，按动作对齐](build/void-088/compare.mp4) · [约 62 秒完整实机原速](build/void-088/E2-game.mp4) · [试验四包](build/void-088/GPTRegent-0.2.88.zip) · [实测和回退](docs/development/game.md#试验版-0288)

现在从原演示程序分层导出作图、墨粒、命中星芒与衔接，游戏根据真实目标和伤害事件组合。恢复四套手势、尺规刻度和五层显稿。演示中的段数和落点仅作对照。含局部快速闪烁。

**本机版 0.2.87**　[实机录像，约 46 秒，无声](build/void-087/E2-game.mp4) · [完整四包](build/void-087/GPTRegent-0.2.87.zip) · [20 项校验](build/void-087/SHA256SUMS.txt) · [构建、实测与回退](docs/development/game.md#本机版-0287)

单人战斗开启人物特效后，Astra 和 Lord 都能在打出「虚空形态」时触发 J「异常扩散」。E2、白纸拱廊和数学作图持续到本场结束。再次打出照常叠加原版效果，场景不重播。形态内隐藏换装按钮，下场沿用原有外观设置。联机保留星翼。变身与随机失同步含局部快速闪烁。

以下为历轮设计和离线对照。不同版本的范围、段数和过渡见[实机映射](docs/vfx/void-lord.md#runtime)。

**Astra → E2 · 素描与失同步**　[同帧切换](design/character/void-lord/residue-v001/index.html) · [六路同步](design/character/void-lord/residue-v001/six.mp4) · [原版对照慢放](design/character/void-lord/residue-v001/compare.mp4) · [四版近景](design/character/void-lord/residue-v001/near.mp4) · [36 秒完整战场](design/character/void-lord/residue-v001/arena.mp4) · [分镜](design/character/void-lord/residue-v001/frames.png) · [时序与复测](assets/character/lord/void/residue-v001/README.md)

**选定 J「异常扩散」**。Astra 先切换为 E2，故障从掌心向外扩散，沿途的暗林先变成素描，再显出白纸拱廊。交互预览默认循环 J，完整战场的 00:30 起为 J。实机前景离线合成，含局部快速闪烁。

**Astra → E2 · 六种变身**　[同帧切换与近景](design/character/void-lord/rewrite-v001/index.html) · [六路同步](design/character/void-lord/rewrite-v001/six.mp4) · [分组慢放](design/character/void-lord/rewrite-v001/compare.mp4) · [36 秒完整战场](design/character/void-lord/rewrite-v001/arena.mp4) · [分镜](design/character/void-lord/rewrite-v001/frames.png) · [制作与复测](assets/character/lord/void/rewrite-v001/README.md)

首轮 A–F 对照。从暗林中的 Astra 与掌心八环切到白纸拱廊，接 E2 待机和八色随机失同步。每版变身 2 秒，固定战场机位。C 和 D 保留作下一轮的对照。

[数学特效目录](docs/vfx/void-lord.md) · [相邻出牌速查](docs/vfx/void-lord.md#pairs)　按出牌方向整理 19 种表现、30 对已演示衔接，附样片时间与过渡画法。

**技能、防御与能力 · 九种作图**　[同帧切换](design/character/void-lord/rules-v001/index.html) · [三路同步慢放](design/character/void-lord/rules-v001/compare.mp4) · [54 秒战场](design/character/void-lord/rules-v001/arena.mp4) · [九宫格](design/character/void-lord/rules-v001/frames.png) · [时序与复测](assets/character/lord/void/rules-v001/README.md)

每组三种候选共用相同的前后攻击。技能改变曲线，防御收拢墨粒，能力改变草稿的空间结构。沿用 E2 待机与随机失同步。实机前景合成，含局部快速闪烁。

**混合出牌 · 从共弦到奇点**　[按牌预览](design/character/void-lord/relay-v001/index.html) · [24 秒战场](design/character/void-lord/relay-v001/arena.mp4) · [八处衔接慢放](design/character/void-lord/relay-v001/slow.mp4) · [分镜](design/character/void-lord/relay-v001/frames.png) · [时序与复测](assets/character/lord/void/relay-v001/README.md)

两轮各五张。第一轮让 A+ 椭圆经 D 分区转成 G 洛伦兹轨迹，第二轮把 B 牛顿迭代接回共弦圆，凸包散成 F 墨粒后再卷入涡线。每张只落笔一次，末尾收至奇点。实机前景合成，含局部快速闪烁。

**随机多段 G / H 与椭圆放大 A+**　[同帧切换](design/character/void-lord/wander-v001/index.html) · [两组随机七段](design/character/void-lord/wander-v001/pairs.mp4) · [椭圆大小对照](design/character/void-lord/wander-v001/ellipse.mp4) · [36 秒完整战场](design/character/void-lord/wander-v001/arena.mp4) · [分镜](design/character/void-lord/wander-v001/frames.png) · [复测](assets/character/lord/void/wander-v001/README.md)

G 从洛伦兹吸引子引出轨迹，H 从上一击落点接出布朗桥。两版共用选敌次序，保留 E2 手势、待机、随机失同步和逐层显稿。A+ 将短半轴从 148 增至 358 像素。实机前景合成，含局部快速闪烁。

**数学演出 A–F · 单体多段与群攻**　[同帧切换](design/character/void-lord/six-v001/index.html) · [18 秒上下对比](design/character/void-lord/six-v001/pairs.mp4) · [36 秒完整战场](design/character/void-lord/six-v001/arena.mp4) · [分镜](design/character/void-lord/six-v001/frames.png) · [时序与复测](assets/character/lord/void/six-v001/README.md)

单体四段比较椭圆反射和牛顿迭代，群体单段比较拉格朗日插值和沃罗诺伊分区，群体七段比较驻波和克拉德尼图形。各组共用同一段 E2 手势、待机、随机失同步与草稿场景。含局部快速闪烁，实机前景合成。

**白纸拱廊 · 从共弦圆到奇点**　[交互对比](design/character/void-lord/singularity-v001/index.html) · [24 秒战场](design/character/void-lord/singularity-v001/arena.mp4) · [首轮慢放](design/character/void-lord/singularity-v001/slow.mp4) · [分镜](design/character/void-lord/singularity-v001/frames.png) · [时序与复测](assets/character/lord/void/singularity-v001/README.md)

前两张共弦作圆，第三张连点成凸包，第四张卷成涡线，第五张收束至目标。沿用 E2 手势、逐层显稿和随机失同步。暂停后切换「演化至奇点」即可对比纯画圆版。含局部快速闪烁，实机前景合成。

**白纸拱廊 · 共弦圆连续作图**　[交互预览](design/character/void-lord/chord-v001/index.html) · [24 秒战场](design/character/void-lord/chord-v001/arena.mp4) · [手部半速](design/character/void-lord/chord-v001/slow.mp4) · [分镜](design/character/void-lord/chord-v001/frames.png) · [时序与复测](assets/character/lord/void/chord-v001/README.md)

E2 保持在场，抬腕作圆、落笔命中。连续出牌时共用指尖和敌人两个定点，白纸上逐层显出透视网格、拱券、花窗和尺寸注记。可切换手部近景、草稿和随机失同步。实机前景合成，含局部快速闪烁。

**白纸拱廊 · 尺规作图攻击**　[交互预览](design/character/void-lord/tangent-v001/index.html) · [24 秒战场](design/character/void-lord/tangent-v001/arena.mp4) · [半速回放](design/character/void-lord/tangent-v001/slow.mp4) · [分镜](design/character/void-lord/tangent-v001/frames.png) · [时序与复测](assets/character/lord/void/tangent-v001/README.md)

本轮试验第二轮 C 的指尖切线，搭配 E2 待机与随机失同步。近、远目标轮换，可关闭出手消隐，含局部快速闪烁。实机前景合成。

**第二轮战场试色**　[六版对照](design/character/void-lord/scenes-v002/index.html) · [待机](design/character/void-lord/scenes-v002/idle.png) · [失同步](design/character/void-lord/scenes-v002/glitch.png) · [C 尺规作图示意](design/character/void-lord/scenes-v002/construction.png) · [原画与复测](assets/character/lord/void/scenes-v002/README.md)

本轮比较深红、深蓝、白纸草稿、黄昏、青绿与原景暗林。白纸版另试用拱廊的辅助线作圆，从指尖引切线命中敌人。均为静态试稿，未选版。

**C 被覆写的现实 · 随机局部异变**　[交互预览](design/character/void-lord/c-v001/index.html) · [24 秒战场](design/character/void-lord/c-v001/arena.mp4) · [四种局部变形](design/character/void-lord/c-v001/details.png) · [制作与复测](assets/character/lord/void/c-v001/README.md)

上一轮 C 的暗林试验。八个区域随机出现横向错位、重复折叠、原景回流或局部折射，主要变形避开 E2 失同步。含局部快速闪烁。试验参数未定稿。

**变身场景试稿**　[四版战场](design/character/void-lord/scenes-v001/index.html) · [E2 待机](design/character/void-lord/scenes-v001/idle.png) · [D6 失同步](design/character/void-lord/scenes-v001/glitch.png) · [场景源图和动态设想](assets/character/lord/void/scenes-v001/README.md)

变身时切换战场的静态选景。无限回廊、静止之海、被覆写的现实和空白王庭共用同一帧 E2 与战斗前景。场景及后续动态尚未定稿。

**E2 平涂待机与随机失同步**　[交互预览](design/character/void-lord/e2-v001/index.html) · [24 秒完整战场](design/character/void-lord/e2-v001/arena.mp4) · [同步近景](design/character/void-lord/e2-v001/near.mp4) · [暗林分镜](design/character/void-lord/e2-v001/dark.png) · [明沙分镜](design/character/void-lord/e2-v001/sand.png) · [时序与复测](assets/character/lord/void/e2-v001/README.md)

选用 E2 原版平涂。沿用 Lord 待机轨道，在 E2 自身轮廓上做 D 的八色随机失同步。样片前 12 秒为暗林，后 12 秒为明沙，含局部快速闪烁。样片使用实机背景合成。

**E 系列画风试装**　[战场四版对照](design/character/void-lord/forms-v003/index.html) · [720p 原尺寸](design/character/void-lord/forms-v003/scale.png) · [暗林](design/character/void-lord/forms-v003/dark-line.png) · [明沙](design/character/void-lord/forms-v003/sand-line.png) · [原画与复测](assets/character/lord/void/forms-v003/README.md)

保留 E 的造型和站姿，分别试画 E2 原版平涂、E3 黑白剪纸、E4 极简矢量。四版静态对照与上一轮 E 动态试稿保留供比较。

**E 黑白待机与随机闪现**　[交互预览](design/character/void-lord/e-v001/index.html) · [24 秒完整战场](design/character/void-lord/e-v001/arena.mp4) · [同步近景](design/character/void-lord/e-v001/near.mp4) · [暗林分镜](design/character/void-lord/e-v001/dark.png) · [明沙分镜](design/character/void-lord/e-v001/sand.png) · [时序与复测](assets/character/lord/void/e-v001/README.md)

上一轮使用 E 作为第二形态的常驻立绘。双脚落地，呼吸、发束、双臂、衣摆与尾巴连续运动。只闪现 D 失同步，每次从八种配色中随机抽取一种。F 空间断层和 G 正负反演保留在静态试稿。实机背景合成，含局部快速闪烁。可调频率、慢放或只看 E。未改游戏或发布包。

**D 失同步配色**　[八版同步对照](design/character/void-lord/e-v001/colors/index.html) · [双背景半速视频](design/character/void-lord/e-v001/colors/compare.mp4) · [战场原速连播](design/character/void-lord/e-v001/colors/arena.mp4) · [暗林定格](design/character/void-lord/e-v001/colors/dark.png) · [明沙定格](design/character/void-lord/e-v001/colors/sand.png)

对照页用同一段 16 帧失同步试色，仍可指定 D1–D8 单独查看。D6 为连续光谱，D8 为分段变色。

**第二轮黑白试稿 E–H**　[战场试装](design/character/void-lord/forms-v002/index.html) · [720p 原尺寸对照](design/character/void-lord/forms-v002/scale.png) · [暗林](design/character/void-lord/forms-v002/dark-line.png) · [明沙](design/character/void-lord/forms-v002/sand-line.png) · [原画和复测](assets/character/lord/void/forms-v002/README.md)

Lord 的主题转向操控时空与规则。以前轮 D 去掉故障色后的造型为基础，试画 E 绝对黑白、F 空间断层、G 正负反演和 H 无重力。D 的错色留作短暂闪现，B 的斜切可供动态特效参考。新稿采用实机背景静态合成，未定稿，未接入游戏。

**第一轮立绘试稿 A–D**　[四版战场对照](design/character/void-lord/forms-v001/index.html) · [720p 原尺寸对照](design/character/void-lord/forms-v001/scale.png) · [暗林近景](design/character/void-lord/forms-v001/dark-line.png) · [明沙近景](design/character/void-lord/forms-v001/sand-line.png) · [透明原画与复测](assets/character/lord/void/forms-v001/README.md)

以 Astra 为常态，试画无面剪影 Lord 的四个方向。A 黑日、B 切线、C 空洞、D 失同步均未定稿。B 把双剑抽象成两道切面。对照页使用实机背景静态合成，可切回 Astra 或 G3。尚未决定双剑去留和变身条件，游戏与发布包保持原样。

**上一轮 G3 动态预览**

[原位变身](design/character/void-lord/g3-v001/entry.html) · [9 秒样片](design/character/void-lord/g3-v001/entry-direct.mp4) · [待机与随机闪现](design/character/void-lord/g3-v001/glimpse.html) · [30 秒样片](design/character/void-lord/g3-v001/glimpse-shift.mp4) · [原画和制作源](assets/character/lord/void/g3-v001/README.md)

原位变身样片使用无翼双剑 G3。掌星聚光后，Astra 在原脚点通过青红错位切成 G3，全程保留战场。待机以 G3 为主，A 双镜和 B 隙中眼偶尔闪现，D 只作切换。[制作与复测](docs/character/void-anomaly.md)记录这版样片和待验证项。闪现代号沿用旧版，与本轮试稿分别编号。

## 0.2.86 · 单人战斗悬浮换装

[完整四包 ZIP](build/compat086/GPTRegent-0.2.86.zip) · [20 项校验](build/compat086/SHA256SUMS.txt) · [ZIP 校验](build/compat086/zip.sha256) · [构建、实测与回退](docs/development/game.md#本机版-0286)

单人战斗时，把鼠标移到 GPT 储君身上，点击角色右上方的拼贴按钮。按钮显示即将换上的 Astra 或 Lord。动作没播完时会显示 WAIT，再点一次可以取消。选牌瞄准、暂停或处决时按钮隐藏，不占用 Alt 快捷键。

选择只在本场生效。下一战仍按选人页或皮肤切换器的设置开场。切到哈基米或游戏默认后，GPT 的按钮随人物撤下。支持有、无切换器两种配置。动作贴图在打包时预处理，Lord 防御和能力附图按需读取。

0.2.86 的回退材料包括 [0.2.85 安装备份](backups/installations/before-086-wardrobe/)及[回退 ZIP](build/compat085/GPTRegent-0.2.85.zip)。工坊仍为 0.2.82。

## 0.2.85 · 双外观局内切换

[完整四包 ZIP](build/compat085/GPTRegent-0.2.85.zip) · [20 项校验](build/compat085/SHA256SUMS.txt) · [ZIP 校验](build/compat085/zip.sha256) · [构建与实测](docs/development/game.md#本机版-0285)

启用 Skin Changer 后，在选人页或局内暂停菜单的角色外观中直接选择 Astra 或 Lord，原换装按钮隐藏。旧的 GPT 人物项对应 Astra。关闭切换器后恢复原换装按钮、淡场与独立偏好。卡图仍按切换器的分组选择。

局内切换重新挂接战斗人物、星翼和环绕剑。切到哈基米或游戏默认时，撤回 GPT 的牌框、费用角标、计数器、牌堆和结束回合按钮。未增加新形态。2026-12-28 已安装本机，四包 20 个文件通过 SHA-256 核对。[安装前备份](backups/installations/before-085-compat/)保留 0.2.84。工坊仍为 0.2.82。

## 0.2.84 · 皮肤切换器兼容

[完整四包 ZIP](build/compat084/GPTRegent-0.2.84.zip) · [20 项校验](build/compat084/SHA256SUMS.txt) · [ZIP 校验](build/compat084/zip.sha256) · [复测记录](docs/development/game.md#本机版-0284)

在皮肤切换器里选择 GPT 人物时，已启用的 GPT 文本与界面生效。切到哈基米、游戏默认或其他储君皮肤时，GPT 让出称呼、介绍、对白、牌框、费用角标、正文图标和战斗界面。卡图仍按切换器的分组选择。没有启用切换器时，两个扩展仍可独立使用。

本版仅更新文本和界面扩展，人物与卡面沿用 0.2.83 四包中的文件。2026-12-28 已安装本机，20 个文件通过 SHA-256 校验。[安装前备份](backups/installations/before-084-compat/)保留 0.2.83。工坊仍为 0.2.82。

## 0.2.83 · 防御动作与特效

[完整四包 ZIP](build/defense-083/GPTRegent-0.2.83.zip) · [文件校验](build/defense-083/SHA256SUMS.txt) · [压缩包校验](build/defense-083/zip.sha256) · [双外观画廊](design/vfx/index.html#particle-wall) · [构建和复测](docs/development/game.md#本机版-0283)

五张专属防御牌已定稿。宇宙冷漠采用 30 帧 A 版，Astra C1 和 Lord 各自保留执笔动作，共用护罩和碎岩。两套外观都已在隔离游戏里验证收招和星象仪衔接。基础防御、群星斗篷、收集光辉、流光溢彩、君权自授和星星点点沿用天球。

修正虚空形态的合翼衔接后，ZIP 为 261,376,105 字节，比上一版候选包增加 868,122 字节，比 0.2.82 四包增加 17,255,867 字节（7.07%）。2026-12-28 已安装到本机，四包 20 个文件通过 SHA-256 核对。[安装前备份](backups/installations/before-083-defense/)保留了 0.2.82。工坊仍为 0.2.82，普通发布包与回退包未改动。

| 防御牌 | 选定表现 | 双外观素材 |
| --- | --- | --- |
| [粒子墙](design/vfx/index.html#particle-wall) | 棱晶重壁 B，保留人物青光和星象仪层级修正 | [Astra 实录](design/vfx/particle-wall/v001/astra/preview.mp4) · [Lord 实录](design/vfx/particle-wall/v001/lord/preview.mp4) |
| [铸墙](design/vfx/index.html#bulwark) | 逆向斜列 A2，整齐晶刃与增强暖光 | [Astra 实录](design/vfx/bulwark/v002/astra/preview.mp4) · [Lord 实录](design/vfx/bulwark/v002/lord/preview.mp4) |
| [倒映](design/vfx/index.html#reflect) | 碎镜留影 E，星尘四芒星沿弧线返回 | [双外观实录](design/vfx/reflect/v001/E-star-pair.mp4) |
| [所向无敌](design/vfx/index.html#invincible) | 星翼环护第八轮，保持待机，翼膜在腰前交叠。虚空形态由常驻翼展开和收回 | [Astra 虚空实录](design/vfx/invincible/v002/astra/void.mp4) · [Lord 虚空实录](design/vfx/invincible/v002/lord/void.mp4) · [三种触发并排慢放](design/vfx/invincible/v002/pair-replay.mp4) |
| [宇宙冷漠](design/vfx/index.html#cosmic) | 低头批阅 v002 · A 版，取纸落笔，护罩挡住碎岩 | [Astra 实录](design/vfx/cosmic/v002/astra/preview.mp4) · [Lord 实录](design/vfx/cosmic/v002/lord/preview.mp4) · [收招慢放](design/vfx/cosmic/v002/return.mp4) |

四组素材共 481 张贴图、5 份索引，已从制作源逐字节重建。倒映实时绘制。画廊 29 项均为双外观实录。所向无敌用 0.2.83 的 PCK 和测试 DLL 在隔离游戏中验证了手动出牌、升级牌自动打出和虚空形态。正式 DLL 已编译，完整 ZIP 已回读校验。本机安装后尚未启动游戏试玩。

## 0.2.82 · Steam 工坊当前版本

2026-12-28 已更新[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，[Steam 回执](build/workshop-082-vfx/steam-confirmation.log)的 ManifestID 为 884958349828129556。上传时本机 20 个文件与上传目录一致，客户端回查公开可见性、大小和中英文标题、简介均符合预期。[更新说明](build/workshop-082-vfx/workshop.json) · [本机更新前备份](backups/installations/before-082-vfx/)

[完整四包 ZIP](build/GPTRegent-0.2.82.zip) · [20 个文件校验清单](build/workshop-082-vfx/SHA256SUMS.txt) · [ZIP 校验值](build/workshop-082-vfx/zip.sha256)

沿用 0.2.81 四包结构和 ZIP 压缩级别。压缩后 244,120,238 字节，比上一版增加 14,723,584 字节（6.42%）。解压后 252,763,160 字节。人物和卡面更新至 0.2.82，界面和文本沿用上一包。ZIP 回读、95 对卡图与 267 帧特效校验通过，尚未实机试玩此包。

[战斗特效画廊](design/vfx/index.html) · [打击原画「敕落」v006](assets/cards/basic/strike_regent/v006/source/art.png) · [卡面画廊](design/cards/index.html#strike_regent) · [定稿与重建](docs/vfx/README.md#落星与陨石系列)

| 触发牌 | 定稿 | 画面 |
| --- | --- | --- |
| 打击 | 落星 v002 | 星象仪四角星从目标正上方的屏幕外落下，沿途留下悬浮星屑 |
| 陨星、碰撞轨迹 | 单颗陨石 v021 | 椭圆轨道、落地后继续下压、结晶分层崩解 |
| 彗星 | 长夜贯星 v004 | 蓝白晶核沿原轨道飞行，光丝与星屑延迟消散 |
| 轰击 | 天降重炮 v006 | 左上方直线冲击，熔金长尾，右侧岩板向外低飞后碎裂 |

后三种共用本体光照 v001 和人物受光 v003。打击使用较弱的人物受光。卡面选用 A「敕落」，[手牌图](assets/cards/game/strike_regent.small.webp)和[详情图](assets/cards/game/strike_regent.big.webp)已导出，实机套框待核验。

[旧版特效清理与重建核对](docs/vfx/README.md#旧版清理验证)已完成，当前画廊与选定效果保持一致。

## 0.2.81 · 上一版安装与上传记录

[完整四包](build/GPTRegent-0.2.81.zip) · [20 个文件校验清单](build/workshop-081-lord/SHA256SUMS.txt) · [Steam 工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228) · [本次安装前备份](backups/installations/before-081-lobby/) · [旧备份核对](build/workshop-081-lord/backup-review.md)

2026-12-26 最终包合入 Lord 战斗、商店、选人星象仪、处决收尾和联机换装修复。本机 20 项与上传目录一致。[Steam 上传回执](build/workshop-081-lord/steam-confirmation.log)记录 ManifestID 1268161548683483263。客户端回查大小 238,014,556 字节，简中和英文标题、简介均未变。下文 build/lord-081 目录保留换装修复前的构建。

[套装按钮](src/GPTRegent/AppearanceSelect.cs)在单人和多人使用同一规则。没有皮肤管理器时与简介框可见左边缘对齐（扣除贴图左侧 10 个界面单位的透明留白），显示皮肤切换器时在下拉框正上方居中，间距 12 个界面单位。保留原版列表输入设置。

游戏 0.115.0 离线档 40004，房主加三名模拟队友。[单人](build/outfit-lobby/solo-edge/game.log)和[四人](build/outfit-lobby/host-edge/game.log)均通过框边对齐检查。此前的居中布局测试中，[切换器 1.0.48 单人](build/outfit-lobby/solo-managed-align/game.log)和[切换器四人](build/outfit-lobby/host-managed-align/game.log)水平中心偏差均为 0。四组通过按钮两端点击与设置重读，两组多人通过四个头像悬停和点击。[左对齐截图](build/outfit-lobby/host-edge/select.png) · [居中截图](build/outfit-lobby/host-managed-align/select.png)。单人启动日志出现 Invalid Task ID，真实远端客户端与 Steam 邀请待验证。

## 处决结算人物 · 本机 0.2.81 已安装

[《碎星开天》放映室](design/execution/index.html#lord) · [1080p 有声全片](design/execution/lord/v334/Marquee.mp4) · [无面板收尾](assets/execution/lord/v334/selected/clean.mp4) · [完整实机](assets/game/0.2.81/lord.mp4) · [发布展示](发布展示/08-碎星开天结算.jpg)。有声剪辑沿用追踪之刃示例，实机为七星+，两版均含快速闪白。

Lord《碎星开天》已合入[人物抠图](tools/execution/settlement/lord-edge.cjs)、[握剑手与护手](tools/execution/settlement/lord-hand.cjs)、[双侧刃线与断口](tools/execution/settlement/lord-blade.cjs)。[收尾半速对比](build/lord-blade/landing/compare.mp4) · [结算循环对比](build/lord-blade/compare.mp4) · [完整结算预览](build/lord-blade/full.mp4)。对比均为上旧下新。F200–242 从 H1 重绘，前 200 帧保留原视频数据。F243 起 96 帧保留 WebP Q84，与选定预览逐字节一致。本轮仅更新 GPTRegent.pck 的 lord.layers 和 lord.start.ogv。[更新前备份](backups/installations/before-lord-081-blade/)。

离线档 40004 使用最终 PCK、视频与隔离测试 DLL，单独设置伤害门槛 0。[实机收尾](build/lord-blade/landing/live.png) · [结算](.godot/game-build/run-20261226-184105/execution-275.png) · [悬停](.godot/game-build/run-20261226-184105/inspect.png) · [奖励](.godot/game-build/run-20261226-184105/rewards.png) · [连续播放日志](.godot/game-build/run-20261226-184215/game.log)。两轮七星+ 均通过，14 伤害、4 溢出，回星后领取 18 金。早期单独替换人物层时主菜单出现 Invalid Task ID，最终两轮未重现，退出仍有资源释放警告。

Astra《执月遮幕》沿用原抠图。[循环预览](build/astra-edge/astra.mp4) · [编码前与工坊对照](build/astra-edge/compare.png)。54 帧重新编码与 0.2.80 上传包逐字节一致。个别发束交叠处有细碎杂边。预览均不含鼠标视差、实时卡牌和数值。

## Lord 战斗与商店 · 本机 0.2.81

[皮肤切换器选人实机](design/character/081/preview.mp4) · [Lord](.godot/game-build/run-20261226-164656/select.png) · [Astra](.godot/game-build/run-20261226-164656/outfit-switched.png)。0.2.81 本机包已补上 Lord 选人预览的掌心星象仪。两套外观共用星象仪动画，切换时重新对齐各自的手掌。使用皮肤切换器 1.0.48 优先加载，在隔离档 40004 验证了往返切换、重选角色和快速切回。仅更新人物 DLL，[修正前备份](backups/installations/before-lord-081-preview/)。

[本机四包](build/lord-081/GPTRegent-0.2.81-local.zip) · [校验清单](build/lord-081/SHA256SUMS.txt) · [安装前备份](backups/installations/before-lord-081/) · [重建步骤](docs/development/game.md)。2026-12-26 已安装，20 个文件校验通过。相对 0.2.80 更新人物包的 DLL、PCK、JSON 和 lord.start.ogv，卡图、界面、文本保留 0.2.78。四包解压后从 247.28 MiB 降至 226.99 MiB。此为联机修复前的本机包，保留原上传目录和 dist 发布文件。

[商店实机](design/character/081/merchant.mp4) · [假商人](.godot/game-build/run-20261226-163253/fake-merchant.png) · [转入战斗](.godot/game-build/run-20261226-163253/fake-fight.png) · [虚空形态连续出牌](build/lord-081/checks/f00545.jpg)。Lord 商店保留托肘抚颏，身体、头发、裙摆和七节尾骨共用新版待机。战斗与商店共用图集。已移除旧站姿和动作序列，单独保留星象仪。Astra 与 Lord 的常驻星翼均随上背运动。

用同一份 PCK 和隔离测试 DLL 在 0.115.0 离线档 40004 通过 Lord 十动作、连续出牌、月光投影、普通商店、假商人转战斗与两套虚空形态检查。首轮房间检查结束后从篝火返回菜单时出现一次 `RestSiteSynchronizer.LocalOptionHovered` 越界，复测未重现。日常 Mod 组合、联机和右侧站位待实测。

## 人物演示与复建

[人物与动作](design/character/index.html) 默认播放 0.2.81。Lord 与 Astra 同屏展示十个战斗动作和商店待机，支持逐帧、变速和历史版切换。实机区收录两套虚空形态、选人预览与普通商店。制作过程见[人物手册](docs/character/README.md)。

Lord 使用 [LordRig](tools/rig/lord-study/LordRig.cs.txt) 的 62 个关节和 68 个网格或贴片。24 秒待机连续运行，攻击和施法叠加实时动作，披肩随左上臂抬起，七节尾骨等长。死亡时从髋部带动屈膝，靴子与小腿同向。常驻星翼跟随上背，倾角取躯干的一半。

保留 [Lord 定稿导出](build/lord-flow-c1/export/)、[衔接检查](build/lord-flow-c1/check.json)、[连续出牌测量](build/lord-live/chain.json)和逐项制作脚本。2026-12-26 在独立目录重建并核对了 Spine 三文件、lord.bin、rig.json.gz 和人物 PCK，随后移除淘汰稿和临时演示。已发布的 Astra 资源与旧包备份保持原样。

## Astra C1 · 0.2.80 工坊更新

[四包合集](build/c1-local/GPTRegent-0.2.80-C1-local.zip) · [20 个文件校验清单](build/workshop-080-c1/SHA256SUMS.txt) · [安装前 0.2.79 备份](backups/installations/before-c1-080/)。2026-12-26 已安装并更新[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，ManifestID 4722360582588448830。人物包 0.2.80，另三包仍为 0.2.78。四包内容从 264.40 MiB 降至 247.28 MiB。保留上次发布版 Astra 资源及[原上传目录](build/workshop-078-unified/)，未替换 dist 发布文件。

商店已选定 [v006 托肘抚颏](assets/character/astra/merchant/v006/export/)。[普通商店](.godot/game-build/run-20261226-010143/shop.png) · [假商人](.godot/game-build/run-20261226-010333/fake-merchant.png) · [开场待机](build/c1-local/checks/f00001.jpg) · [号令回位](build/c1-local/checks/f00709.jpg)。隔离副本 40004 同源测试构建通过房间、假商人转战斗、选人切换、十动作、白龙迫降和月光检查。正式 DLL 不含测试入口。

0.2.79 的旧立绘子图层会与 C1 重叠。新 PCK [移除 28 个旧条目](build/c1-local/removed.txt)，替换商店图集及骨架。DLL 去掉旧 Astra 图集与网格，保留星象仪定位数据。C1 与 Lord 共用动画时钟和星象仪帧，Astra 使用 C1 图层，白龙入场直接淡出 C1，月光地面投影使用 C1 轮廓。保留历史源稿和备份。

本机重建从 build/unified/content 与 build/c1-motion 的 parts、live 导出开始。在项目根目录按顺序执行 [resources.py](tools/rig/c1-study/local/resources.py) 加 `--prepare`、Godot 4.5.1 `--headless --path build/c1-local/import --import`、无参数 resources.py、[pack.py](tools/rig/c1-study/local/pack.py)（OpenCV）、[build.ps1](tools/rig/c1-study/local/build.ps1) 和 [package.py](tools/rig/c1-study/local/package.py)。隔离检查另用 build.ps1 -Smoke。默认发布构建不启用 C1。

C1 已选定[调整后比例](build/c1-motion/live/fit/before-after.png)。整体缩至 98%，以 720p 为基准上移 5 px，头部相对身体放大 5%。十个动作共用实时骨架和脚底锚点。保持待机时钟连续，双膝跟随腰胯，尾巴使用七节等长骨。双袖和手势使用拆件，星象仪、翼与消散粒子分层显示。未改发布包。

[切换前后半速对照](build/c1-motion/live/returns/comparison.mp4) · [实机原速](build/c1-motion/live/returns/full.mp4) · [角色近景](build/c1-motion/live/returns/close.mp4) · [捕获记录](.godot/game-build/run-20261226-003536/bones.csv)。隔离副本离线档 40004 通过连打及十动作检查。防御、能力、君王之剑、号令、遣使回位时右膝和尾尖相邻骨架更新的最大位移分别约为 0.05 和 0.14 px（720p）。死亡不再应用预览构图的 0.8 倍缩放，沿用原比例上浮并消散。退出仍有资源释放警告，长局、快速模式和多人待验证。

保留单动作拆件及舞台输入，运行 `python tools/rig/c1-study/live/bones.py`、`./tools/rig/c1-study/live/build.ps1` 和 `./tools/rig/c1-study/live/record.ps1`。在 [live](tools/rig/c1-study/live/) 下使用 check_chain.py、check_returns.py 检查录制目录，export.py 传入录制目录和 --returns 导出原速及近景，returns.py 依次传入 [旧录制](.godot/game-build/run-20261226-002624/) 和新录制目录生成对照。只用于本机测试。

[上一阶段实时混合连打](build/c1-motion/live/chain/full.mp4) · [角色近景](build/c1-motion/live/chain/close.mp4) · [下半身半速](build/c1-motion/live/chain/legs.mp4) · [比例试调实机](build/c1-motion/live/fit/full.mp4)。三人并排参考只留本机。

[C1 实机录像](build/c1-motion/live/full.mp4) · [角色近景](build/c1-motion/live/close.mp4) · [捕获日志](.godot/game-build/run-20261226-000708/game.log)。v0.115.0 隔离副本、离线档 40004，使用本机 0.2.78 测试资源。游戏状态驱动 C1 临时透明序列，十动作检查通过。测试脚本模拟拖牌区域和输入，崇拜取消保留卡牌且不加星，手动与自动各加 2 星。完全格挡不触发受击，部分格挡实扣 3 血后触发。退出时有资源未释放日志，原因待查。任意时点连打、实时骨架混合和长期性能待验证，正式包未改。

复测前先生成上述临时骨架所需的单动作和出牌衔接帧，在根目录运行 `node tools/rig/c1-study/stage.mjs idle guard command power dispatch sweep death hurt --live` 和 `node tools/rig/c1-study/stage.mjs queue --live`。使用 [测试构建](tools/rig/c1-study/live/build.ps1) 和 [隔离录制](tools/rig/c1-study/live/record.ps1)，再用 [导出脚本](tools/rig/c1-study/live/export.py) 传入录制目录。测试 DLL 依赖本机帧目录，不可发布。

已选定 C1 待机第四稿。十种人物动作均有预览，化龙不另做人物动作，保留白龙特效。预览器中的「迫降施法」仅作旧试验留档。正式接入时检查迫降、下砸的入场人物帧，避免闪回旧立绘。当前发布包不变。

[出牌衔接试验](build/c1-motion/queue/index.html) · [全身原速](build/c1-motion/queue/full.mp4) · [下半身半速](build/c1-motion/queue/legs.mp4)。攻击与施法分别预演拖牌取消、自动释放和同类三连。用现有 v069、v080 的状态和星象仪驱动 C1 临时骨架，按试设的正常速度时间表触发。510 帧双脚均与同期待机重合，尾骨等长。尚未实机验证，未覆盖异类切换和快速模式。生成单动作后运行 `python tools/rig/c1-study/sequence.py` 重建。

已认可[连续动作试验](build/c1-motion/flow/index.html) · [全身原速](build/c1-motion/flow/full.mp4) · [下半身半速](build/c1-motion/flow/legs.mp4)。前倾时攻击、后移时受击、转移重心时施法。把待机重心和七节等长尾骨延续到三段动作，保留受击撤步。六个起止帧的腰胯、双膝、脚位和尾尖均与同期待机关节重合。生成单动作后运行 `python tools/rig/c1-study/flow.py` 重建。

[待机第四稿](build/c1-motion/idle.mp4)仅调整龙尾。用[七节等长尾骨](tools/rig/c1-study/idle_tail.py)沿鳞片中心布置关节，尾根跟随腰胯，逐节延迟旋转。为避开裙摆略抬尾根。预览器勾选「关节与脚位」可查看骨链。[第三、四稿局部对照](build/c1-motion/idle-tail.gif) · [全身对照](build/c1-motion/idle-tail.mp4) · [骨架对照](build/c1-motion/idle-tail-rig.mp4) · [检查脚本](tools/rig/c1-study/compare-tail.py)。未接入游戏。

[待机第三稿](build/c1-motion/idle-v3.mp4)让肩胸与腰胯同向前移，头部跟随，保留第二稿的下半身轨迹。24 秒循环内腰胯、胸部和头部横向总行程分别约为 29、32 和 35 像素。[第二、三稿原速对照](build/c1-motion/idle-v2-v3.mp4) · [肩腰局部](build/c1-motion/idle-follow.gif) · [导出和轨迹检查](tools/rig/c1-study/compare-follow.py)。仍为预览。

死亡动作已选悬浮消散第三稿。[待机第二稿](build/c1-motion/idle-v2.mp4)在 24 秒循环内安排三轮左右重心转移和五次呼吸，膝盖先于腰胯移动，外裙与内衬错开跟随，尾尖延迟摆动。720 帧中双脚关节固定，预览坐标下腰胯横向总行程约 29 像素。[第一、二稿对照](build/c1-motion/idle-compare.mp4) · [下半身对照](build/c1-motion/idle-legs.gif) · [导出和循环检查](tools/rig/c1-study/compare-idle.py)。待机仍为试稿，未接入游戏。

[悬浮消散第三稿](build/c1-motion/death.mp4)将左腕末段转角减小 22°。[第二、三稿左腕对照](build/c1-motion/death-left-wrist.gif)。沿用 Astra C v042 的 162 帧、30 fps 时序。受击后闭眼后仰，双腕放松，发梢和裙摆随离地动作错开飘动。星象仪提前离掌，星环先碎，人物从脚边向上消散。[原速对照](build/c1-motion/death-v042.mp4) · [袖口与手腕慢放](build/c1-motion/death-wrists.gif) · [左臂](tools/rig/c1-study/drift.mjs) · [消散与粒子](tools/rig/c1-study/dissolve.mjs)。仅供预览，未接入游戏。

[君王之剑第二稿](build/c1-motion/sweep.mp4)按 Astra C v049 的 45 帧、50 fps 制作。右手收至胸前再向外拂出，手掌和手环保持原尺寸，前臂与袖口沿臂轴缩短。左手持续托住八环星象仪。[同步对照](build/c1-motion/sweep-v049.mp4) · [右臂慢放](build/c1-motion/sweep-hand.gif) · [直掌与袖口脚本](tools/rig/c1-study/sweep.mjs)。仅供预览，未接入游戏。

[前指遣使第二稿](build/c1-motion/dispatch.mp4)按 Astra C v048 改为右手屈肘后从胸前指出，左手托举星象仪。左袖向外抬起，右袖在前，右手环沿用待机裁片。C1 临时骨架为 30 fps，未接入游戏。[原速对照](build/c1-motion/dispatch-v048.mp4) · [双袖和手环慢放](build/c1-motion/dispatch-sleeves.gif) · [对照导出脚本](tools/rig/c1-study/compare-dispatch.py)。

[响指召令第二稿](build/c1-motion/command.mp4)按 Astra C v047 由右手在肩侧捏合、弹开，左掌持续托住星象仪。复用原版手型和 C1 常态手环，[右袖脚本](tools/rig/c1-study/snap.mjs)分开绘制袖口前片和内衬。[原速对照](build/c1-motion/command-v047.mp4) · [右手慢放](build/c1-motion/command-wrist.gif)。C1 以 30 fps 在 F15 显示弹开，原版为 50 fps、起手后 0.48 秒。仅作动作预览。

[防御第二稿](build/c1-motion/guard.mp4)只换用 v044 翻掌和八环成盾，39 帧关节位置与初稿一致。[防御对照](build/c1-motion/guard-v044.mp4)。[叠轨敕落第五稿](build/c1-motion/attack.mp4)保留第四稿人物动作，直接用原版 v069 第 27 轮星象仪相对手腕的位置和绘制结果。[攻击对照](build/c1-motion/decree-v069.mp4)按 C1 时长缩短原版蓄力。重建攻击特效与拨轮共用 Dial.cs 和原版 Astra C 数据。两段均为预览。

[拨轮第四稿](build/c1-motion/skill.mp4)调整左袖前片与内衬，保留第三稿右袖。[星象仪](tools/rig/c1-study/Dial.cs)直接调用原版 v080 绘制代码，按原预览 60 fps 时间表在 1.25 秒松手，改用 C1 左掌定位。重建含施法的舞台需要 .NET 10 和 build/astra-c 下的 rig.json 与 atlas.rgba。导出后运行 [compare-wheel.py](tools/rig/c1-study/compare-wheel.py) 更新[原速对照](build/c1-motion/wheel-v080.mp4)和[慢放](build/c1-motion/wheel-v080.gif)。[第二、三稿右袖对照](build/c1-motion/wheel-sleeve.gif) · [双臂与手势](tools/rig/c1-study/wheel.mjs)。仅预览单次手动施法，未接入游戏。

[叠轨敕落第四稿](build/c1-motion/attack-v4.mp4)直接沿用待机手环，保留第三稿袖口滑动和第二稿关节轨迹。[第二、三稿手袖对比](build/c1-motion/sleeve.gif)。[原版 v069 与第二稿的分段同步慢放](build/c1-motion/attack-v069.gif)。蓄力略后仰，落掌前送，左手由[独立手袖绘制脚本](tools/rig/c1-study/decree.mjs)控制。预览器 F19–27 可检查收指与翻腕。动作试稿尚未接入游戏。

已选定 C1 平涂第三版第六轮外裙配色。保留本机 [第六轮源文件备份](build/c1-motion-v6/source/) 和 [原始立绘](design/character/081/astra.png)。[全动作预览](build/c1-motion/index.html)提供 10 种主动作、能力无翼版和白龙迫降施法段。[六种出牌并排](build/c1-motion/cards.gif) · [出牌及死亡连播](build/c1-motion/sequence.mp4) · [24 秒待机](build/c1-motion/idle.mp4)。新增动作由 [临时动作参数](tools/rig/c1-study/actions.py) 和 [骨架脚本](tools/rig/c1-study/rig.py) 驱动。按下方三步不带参数运行即可完整重建。迫降只预览人物 26 帧，尚未接白龙。新增出牌为单次演出试稿，未接拖牌取消、连续出牌或实机结算。游戏沿用战斗 C 版。

[第六轮外裙调色](build/c1-motion-v6/tone.jpg)左为第四轮，右为当前试稿。恢复第四轮裙片与摆动，降低紫色明暗反差，金边从腰扣向裙角渐暗。逐帧预览和动作视频已更新，未接入游戏。

[第五轮对比](build/c1-motion-v6/no-panel.jpg)左为第四轮，右为去掉近侧外裙片的试稿。保留腰扣和垂褶内衬，补全外露尾根。下方逐帧预览及动作视频已更新。

[第四轮裙摆对照](build/c1-motion-v6/hem.jpg)左旧右新。B 方案外裙片的金边改为弧形，内衬下沿加垂褶并延迟摆动。[服装动作](build/c1-motion-v6/garment.mp4)与下方逐帧预览已更新。

[第三轮 B 方案](build/c1-motion-v6/panel.jpg)将近侧外裙片挂在腰间金扣下，末端独立摆动。[预览器](build/c1-motion/index.html)勾选「服装检查」可在原帧隐藏头部、双臂、龙尾和特效。领肩遮挡处用临时补画。[常态、受击和展臂](build/c1-motion-v6/garment.png) · [服装动作对照](build/c1-motion-v6/garment.mp4)。仅用于检查裁片，未定稿。

[C1 平涂第三版](design/character/081/astra.png)进入粗拆件与临时骨架试验。[逐帧看受击和能力](build/c1-motion/index.html) · [并排预览](build/c1-motion/preview.gif) · [无翼展臂](build/c1-motion-v6/plain.mp4)。[第二轮前后对照](build/c1-motion-v6/review.jpg)从左到右为受击 F06、F09 和能力 F32，上旧下新。[原尺寸拆件](tools/rig/c1-study/parts.mjs)补全裙下腿部和内衬，重画眼睑、肩袖、后发与尾尖。独立二维关节按半尺寸坐标驱动，复用星翼与星象仪绘制程序，未接入游戏。保留本机 build 下的原图，在根目录依次用项目 Python 运行 [rig.py](tools/rig/c1-study/rig.py)、Node 运行 [stage.mjs](tools/rig/c1-study/stage.mjs)、项目 Python 运行 [export.py](tools/rig/c1-study/export.py)。

[04 稿二维站姿草模](design/character/astra/pose-04/index.html)提供均衡站立、前后错步和偏胯微屈三种方案，头部回正，隐藏长发和裙摆以便看清关节。可在浏览器拖动、叠加原图、导出透明 PNG。关节位置按原画估算，尚未绑定。运行 `node design/character/astra/pose-04/preview.cjs` 可重建[三姿对比](design/character/astra/pose-04/compare.png)。

保留仅以[设定图](design/character/astra/design.png)生成的[第 04 稿](assets/character/astra/battle/studies/design-04/astra.png)和[提示词](docs/character/astra-04-prompt.txt)。目前仅供静态参考，游戏仍使用战斗 C 版及原有骨架与动作。

## 0.2.78 工坊版 · 顶栏头像与统一设置

[四包合集](build/unified/GPTRegent-0.2.78-unified.zip) · [校验清单](build/unified/SHA256SUMS.txt) · [替换开启](build/unified/test-1/reset-zhs.png) · [替换关闭](build/unified/test-stock/reset-zhs.png)。2026-12-25 已安装本机并上传[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，ManifestID 为 8747381687595015987。四包 20 个文件校验通过，简中和英文名称、简介与上传前一致。[安装前备份](backups/installations/before-unified-078/) · [上传配置](build/workshop-078-unified/workshop.json)。顶栏沿用选人 v003 探头头像，地图标记不变。人物、界面、卡面共用 RitsuLib「GPT 储君美化」一页，文本包没有设置项。外观下的「替换篝火休息按钮」默认开启，下次进入篝火生效。隔离副本 40004 两种状态均从 30 回到 52 HP。

## 0.2.78 工坊选人界面更新

Astra 和 Lord 共用铜橙底的 [Astra 探头头像](assets/select/portrait/v003/source/astra.png)。简中和英文简介支持滚动，遗物说明保留在面板内。2026-12-24 已上传至[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，[四包校验](build/workshop-078-portrait/SHA256SUMS.txt)。普通安装包未变。

## 工程备份

在项目根目录用项目 Python 执行 `tools/inventory/check.py --record`，校验并保存当前清单。0.2.67 至 0.2.78 的工程快照共用 `backups/projects/objects/`，旧清单保存在各版本的 `snapshots/`。0.2.67 原始分卷已移除，清单内的 2,987 个文件已验证可恢复。版本范围和恢复命令见[恢复手册](docs/development/assets.md#从备份恢复)。

## Mod 内容

- **两套可切换外观。** Astra 穿紫白礼装，在王城露台登场。Lord 穿黑白原装，在日蚀圣所登场。两套各有 10 种战斗主动作，以及对应的商店、篝火造型和遗物手势。
- **18 组战斗特效。** 覆盖储君牌池全部 32 张攻击牌。代表演出包括白龙化身、七轨落星、月面射击、君王之剑的追踪群攻和虚空形态星翼。
- **单人处决。** 手动打出攻击牌，预计伤害达标且能结束战斗时，Astra 播放「执月遮幕」，Lord 播放「碎星开天」。自动出牌、重复施放、被动和反伤不触发。悬停放大结算卡图，点击或按 Esc 退场，也可以等待自动退场（Astra 22 秒，Lord 30 秒）。影片含快速闪白。[Lord 有声剪辑](design/execution/index.html#lord) · [Astra 实机](assets/game/0.2.65/astra.mp4) · [触发条件与设置](docs/development/game.md#单人处决)
- **95 张新卡面与配套界面。** 包含储君池 91 张和衍生牌 4 张，以及香槟金牌框、头像、地图标记、能量与星辉计数器、结束回合按钮和三个牌堆。
- **悬停彩蛋与双语文案。** [四档额度表情与亮绿切角充值卡](design/expressions/quota-live.html)已定稿并通过离线实测，已收录到本机 0.2.68 普通包。篝火「重置 / Reset」随语言切换卡面，沿用原版回血。26 张手牌可触发表情。商店与篝火有八张日常插画。简体中文和英文均有角色文本与部分先古之民对白改写。

## 0.2.78 分层视差优化版

2026-12-23 已安装本机并更新[Steam 工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，ManifestID 为 3525356211346626944。四包 20 个文件与[工坊上传清单](build/workshop-078-compact/SHA256SUMS.txt)一致。仅更换人物 PCK 和两段循环视频，回退时一并恢复[优化前三个文件](backups/installations/before-compact-078/GPTRegent/)。

[交互预览](build/compact/preview.cmd) · [同步对照视频](build/compact/compare.mp4) · [四包校验](build/compact/SHA256SUMS.txt)。按 1 / 2 选择 Astra / Lord，Tab 对比原版，空格暂停循环，Esc 退出。使用示例牌和伤害数据。四包从 374,070,980 字节降至 277,261,660 字节。背景改为 1080p24 Theora Q8，人物为透明 WebP Q84，重复帧共享数据。保持原有视差幅度、画面裁切和眼部处理。

用项目 Python 运行 `tools/execution/settlement/layers.py --compact`，再追加 `--pack build/local-078/content/GPTRegent/GPTRegent.pck` 运行一次。输出在 `build/compact/`。新 PCK 与两段新 `*.loop.ogv` 必须配套，后者只包含背景。预览在 Godot 4.5.1 中运行，尚未在完整游戏内验证。

## 0.2.78 分层视差初版（优化前）

[初版人物 PCK](backups/installations/before-compact-078/GPTRegent/GPTRegent.pck) 曾安装到本机，四包 20 个文件核验通过。Astra 从 F240 起播放 54 帧分层循环，Lord v334 从 F243 起播放 96 帧。人物随鼠标移动，背景反向平移，卡图与文字独立跟随。入场时两层分别等比放大 2.1% 和 1.5% 留出边缘。已用 Godot 4.5.1 加载新包验证整轮、跨帧回环、四角裁切、卡图放大和回星定位。下方 0.2.78 ZIP 为未加视差的基线。

2026-12-23 已更新[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，Steam ManifestID 为 8038824514416381197。[四包文件校验](build/workshop-078/SHA256SUMS.txt) · [双语更新说明](build/workshop-078/workshop.json)。多人处决默认关闭。

从项目根目录用项目 Python 运行 [layers.py](tools/execution/settlement/layers.py)，再运行同一脚本加 `--pack build/local-078/content/GPTRegent/GPTRegent.pck`。输出在 `build/layered/`。无分层资源的包继续播放原循环影片。最初无视差版可从 [0.2.76 发布包](dist/0.2.76/GPTRegent-0.2.76.zip) 提取 `GPTRegent/GPTRegent.pck`。[上一版局部变形测试备份](backups/installations/before-layered-078/GPTRegent/GPTRegent.pck)。

## 0.2.78 视差改动前的本机基线

[本机四包](build/local-078/GPTRegent-0.2.78.zip) · [文件校验](build/local-078/SHA256SUMS.txt) · [升级前备份](backups/installations/before-0.2.78/) · [预判实测](build/forecast-077/report.md) · [触发与回退](docs/development/game.md#多人处决测试)

四包清单升至 0.2.78，沿用多人提前处决测试版 DLL。RitsuLib 的「GPT 储君美化 → 处决动画」中单人默认开，多人默认关。多人开启后，本机储君的手动攻击轮到执行时才判断能否结束战斗。预计达到门槛且能击杀最后主敌时，处决直接接管本机攻击演出，结算卡使用真实伤害。队友出牌不触发。0.2.78 隔离副本[双人排队检查](build/local-078/queue-162916/game.log)通过，实际异机联网待验证。

## 0.2.77 工坊性能版

[Steam 工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228) · [0.2.77 原包](build/local-077/GPTRegent-0.2.77.zip) · [工坊文件校验](build/workshop-077/SHA256SUMS.txt) · [构建参数](docs/development/game.md#gpu-人物与特效缓存测试)

2026-12-23 已将 0.2.77 上传到原条目。该版沿用单人处决，不包含 0.2.78 的多人预判。

人物改用 GPU 绘制，所有人物共享 96 MiB 特效纹理缓存和最多 12 个解压分段，按需读取，无后台预读。沿用下方 GPU 特效缓存测试包的程序和素材，四份清单统一升至 0.2.77。隔离副本通过双角色、四角色连续出牌检查，真实联机待验证。

Astra 和 Lord 的[商店立绘](docs/character/rooms.md#商店)缩放从 0.324 调至 0.306，脚底位置不变。已修复 Skin Changer 1.0.48 下多人宝箱手臂显示为原版的问题。两套服装通过[离线手势检查](docs/character/rooms.md#手势)，真实联机待复测。下方 0.2.76 发布包尚未包含这些改动。

## 0.2.76 普通安装包

**0.2.77 之前的 GPU 人物与特效缓存测试版**　[四包 ZIP](build/gpu-fx-076/GPTRegent-0.2.76-gpu-fx-test.zip) · [实机对照](build/gpu-fx-076/report.md) · [构建和验证](docs/development/game.md#gpu-人物与特效缓存测试)。在上一版 GPU 人物绘制基础上，全体角色共享 96 MiB 特效纹理缓存，最多保留 12 个解压分段，继续按需读取，不加后台预读。真实联机与其他显卡待验证。

**上一版 GPU 人物绘制测试包**　[四包 ZIP](build/gpu-076/GPTRegent-0.2.76-gpu-test.zip) · [实机报告](build/gpu-076/report.md) · [构建和验证](docs/development/game.md#gpu-人物绘制测试)。通用攻击与技能保留原动作解算，GPU 负责人物和星象仪的逐像素绘制。两套外观共 1,570 帧，每通道差异最多 1/255。普通构建默认仍用 CPU。

**上一版 CPU 优化测试包**　[四包 ZIP](build/performance-076/GPTRegent-0.2.76-perf-test.zip) 沿用 0.2.76 的资源，仅更新人物 DLL。通用攻击与技能起手直接计算掌心位置，逐帧绘制时跳过全透明的采样区域。两套外观 1,570 帧 RGBA 对照一致。[离线对照方法](docs/development/game.md#连续出牌性能对照) · [本机报告](build/performance-076/report.md)。

本机、安装包和工坊共用同一套美术资源。0.2.76 普通包共 243.78 MiB。Astra 与 [Lord v334](docs/execution/lord-redesign.md#本机游戏包) 使用游戏内置 Theora Q8，42 张命中帧并入正片，保留实时敌影和结算交互。星翼和护盾使用 WebP Q90。95 张卡面复用原 WebP，大小图解码后像素一致。

四包源码集中在 [src/](src/)，目录名与 Mod ID 一致。双语资源在 [文本包](src/GPTRegentText/localization/) 内。四包按需启用，互相没有前置依赖。[升级前的本机备份](backups/installations/before-0.2.76/)。

| 目录 | 内容 |
| --- | --- |
| [GPTRegent](src/GPTRegent/GPTRegent.json) | Astra、Lord、动作、特效、处决、选人、头像、地图标记、房间、手势与悬停彩蛋 |
| [GPTRegentCards](src/GPTRegentCards/GPTRegentCards.json) | 95 张插画和详情图。可搭配其他人物 |
| [GPTRegentUI](src/GPTRegentUI/GPTRegentUI.json) | 牌框与角标、正文图标、能量和星辉、三个牌堆、结束回合按钮 |
| [GPTRegentText](src/GPTRegentText/GPTRegentText.json) | 每种语言 16 项角色文本、34 条先古对白。简中和英文，历史线沿用原文 |

使用皮肤切换器时，人物和卡图分开选。完整卡图要在储君、其他（misc）和先古（ancients）组选择「GPT 储君 · 卡面」。界面和文本通过游戏 Mod 列表单独启停，改完重启。从 0.2.84 起，切换储君人物时两个扩展自动跟随。没有切换器时建议同时只启用一套人物。

**双立绘不需要 Skin Changer。** 0.2.85 启用切换器时直接选择 Astra / Lord，关闭时使用选人页的「外观」按钮。小人预览跟随换装，只播放待机。

RitsuLib 可选。「GPT 储君美化」管理悬停、特效和处决，「GPT 储君界面」管理牌框和战斗界面。[兼容性测试与构建](docs/development/game.md#四包测试版)

**卡面开关**　未启用 Skin Changer 时，在 RitsuLib 的「GPT 储君卡面」里切换「自定义卡面」，重新打开卡牌页面即可。首次使用沿用旧版卡面偏好，未设置过则默认开启。没有 RitsuLib 也能单独使用卡面包。启用 Skin Changer 后，此设置页隐藏，改在「卡牌总览」各分类的「皮肤优先级」中选择，之前的开关状态会保留。

## 0.2.76 安装与使用

1. 退出游戏，将旧版同名目录移出 `mods/`。订阅工坊或手动将安装包内上表四个目录并列解压到游戏的 `mods/`，避免重复安装。
2. 启动游戏，进入储君选人界面，在角色说明上方点击「外观」切换。首次默认 Astra，此后沿用上次选择。
3. 可选装 RitsuLib，在人物、卡面、界面各自的设置页调整表现。[设置与实测](docs/development/game.md#玩家设置)
4. 在「单人处决」中选「从不」「跟随外观」「执月遮幕」或「碎星开天」。默认跟随外观，沿用旧版「按卡牌」的存档值。固定动画可跨外观播放。工坊版最低伤害默认 100，已保存的设置（含 0）优先。原 0.2.76 安装包默认 0。门槛按最后目标扣除格挡后的多段累计伤害计算，包含溢出。

[0.2.76 安装包](dist/0.2.76/GPTRegent-0.2.76.zip) · [工坊公开条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228) · [0.2.71 回退包](backups/releases/0.2.71/GPTRegent-0.2.71.zip)。清单最低游戏版本为 `0.114.0`，`0.115.0` 有单人离线回归记录。联机特效归属仍待完整验证，多名储君同场时可能串特效。[游戏接入](docs/development/game.md) · [联机测试范围](docs/development/game.md#联机待实测)

**历史版本 0.2.74 处决兼容性** 仅 Windows x64 游戏进程尝试播放处决。其他平台自动跳过处决预加载和预判。若随包的 `GPTRegentVideo.dll` 无法加载、解码失败或取帧超时，本次游戏会停用处决，重启后重试，保留玩家设置。致命攻击时若视频尚未就绪，该次使用常规战斗表现。Windows 隔离测试已验证两套处决完整播放、结算和奖励领取，跨平台实机表现待验证。

**[战斗特效画廊](design/vfx/index.html)**　29 项，Astra 与 Lord 各 42 段，可切换外观对照。超质量体、星界脉冲（含星灭、辐射）、空间裂隙、碎星重锤、螺旋长矛和星光连射已移除战场压暗层。保留流星雨、七星、月面射击、单颗陨石和君王之剑群攻的夜幕。

**开发构建默认使用 H.264。发布时另按[工坊构建](docs/development/game.md#0276-工坊构建)打包。** 在仓库根目录运行 `./tools/game/build.ps1`，四包并列输出至 `.godot/game-build/skin/`。战斗资源默认使用[三项存储优化](docs/development/assets.md#战斗资源存储)。动作图集逐页压缩，特效贴图分段压缩，播放时按需加载并复用纹理。两套处决默认使用 [H.264 高画质方案](docs/execution/review.md#打包前核对)，1080p、24 fps、CRF 16，构建时优化 43 张接触 JPEG，保留全部原图、动态敌影、结算卡与回星交互。Lord 仍用 v333。两套外观通用攻击和技能只走实时动作，图集省去 276 帧。[安装文件摘要](dist/0.2.76/SHA256SUMS.txt) · [独立重建与比对](docs/development/assets.md#隔离重建)

0.2.69 的离线档 40004 使用同一资源包和独立测试 DLL 验证双套受击、技能取消、手动与自动拨轮、技能接普攻、Lord 撤手后防御和处决跳过、结算卡放大、回星与奖励。[完整播放帧记录](build/local069/.godot/game-build/run-20261218-123517/draws.csv) 覆盖游戏帧 247–282 的全部 36 帧白柱改动，至第 542 帧退场。

## 开发者入口

**[Lord《碎星开天》v334 发布版](docs/execution/lord-redesign.md)**　[放映室逐帧观看](design/execution/index.html#v334) · [完整有声剪辑](design/execution/lord/v334/Marquee.mp4)（本机，18.125 秒）· [制作素材](assets/execution/lord/v334/redesign/)。可分别查看终幕拼贴、开天命中与云开海报。放映室使用样例数据，本机游戏包使用当局数据。

早期命中试剪的对照视频、试映稿和两份独立工程压缩包已清理。保留[后续镜湖试剪](assets/execution/lord/v334/studies/impact-peak/mirror/)使用的素材、音轨和脚本。重建时仍需保留 [Horizon 着色器](assets/execution/lord/v334/studies/horizon/)。

**[处决解码 A / B / C 实验](tools/game/ffmpeg/README.md)** 仅供本机 Windows x64 对照。A 版复用 H.264 影片和精简 FFmpeg 库，B 版用 dav1d 解码 AV1，C 版用 Godot 原生播放器解码 Theora。[性能与画质对照](tools/game/ffmpeg/theora.md)。本地默认构建已选 A 版，需随包携带解码库和许可文件。默认启用 [43 张接触帧 JPEG 优化](tools/game/ffmpeg/contacts.md)，用 `-OptimizeContacts:$false` 输出原图对照。0.2.74 随附 FFmpeg 许可和源码，处决不再依赖 Media Foundation。

**龙娘双语文案已接入本机版。** 两套外观共用[选人介绍与事件](docs/localization/README.md)和[九位先古之民的 34 条对白](docs/localization/ancients.md)。催回合保留「有这时间不如多做两道题」，历史线沿用原文。此次改写已收录到本机 0.2.68 普通包。

**《碎星开天》v333 旧版。** [制作目录](assets/execution/lord/v333/)收录源镜头、动态层、音轨和游戏成片。白柱落下和命中时，背景不再向落点收缩或向外扭曲，保留镜头震动和水面倒影。[完整影片](assets/execution/lord/v333/final/film.mp4) · [白柱选段](assets/execution/lord/v333/column.mp4) · [复剪方法](docs/execution/lord-rebuild.md#v333-白柱)。自 0.2.69 起使用 v333。

**[人物与动作](design/character/index.html)**　Lord 黑白原装与 Astra C 紫白礼装并排展示十种战斗动作，可切换 0.2.67 对照。待机时双脚站稳，重心随呼吸转移，裙摆错开跟随。受击屈膝后撤并抬尾，完全格挡不触发。通用攻击「叠轨敕落」保持低尾，每张牌落掌一次。通用技能「拨轮」支持手动、自动和关闭特效。专属动作单独分派。

[人物定稿清单](tools/inventory/character.json) · [动作与分派](docs/character/motion.md) · [素材重建与隔离测试](tools/orbits/README.md) · [商店与篝火](docs/character/rooms.md)。自 0.2.69 起使用两套定稿，通用攻击使用 v069 第 27 轮，通用技能使用 v080。

**商店、篝火与战斗共用 A2 框和气泡动画。** 悬停角色 200 毫秒后，插画从左下四芒星展开，移开后淡出。房间内轮播四张 v009 日常插画和四张 v005 梗图。[实机截图](design/expressions/daily/a2-live.png) · [八张插画与入场预览](design/expressions/daily/index.html)

**战斗悬停已接入 C 版气泡入场。** A2 框从左下角展开，换牌直接切图，移开后淡出。[思量、得意、开心](design/expressions/index.html#hand)换用现版画风新稿，其余 11 张沿用原画。[隔离实机](design/expressions/hover-bubble/live.mp4) · [四分之一速](design/expressions/hover-bubble/slow.mp4) · [制作与验证](docs/expressions/README.md)。已收录到本机 0.2.68。

打开 [分类演示总览](design/index.html) 可查看各类定稿与实机样例。重建从 [资产清单与恢复手册](docs/development/assets.md) 开始。正式制作文件主要保存在本机，Git 中的 [选版与校验工具](tools/inventory/) 负责定位和核对。先恢复依赖，再用 [构建脚本](tools/game/build.ps1) 在独立目录打包。四包代码集中在 [src](src/)，子目录名称与游戏 Mod ID 一致。

| 制作类别 | 设计与制作方法 | 资产清单 |
| --- | --- | --- |
| 人物 | [设定、绑定与动作](docs/character/README.md) · [双套对照](design/character/index.html) | [外观与共用素材](tools/inventory/character.json) |
| 特效 | [制作手册](docs/vfx/README.md) · [逐卡映射](docs/vfx/mapping.md) · [演示](design/vfx/index.html) | [特效与共用素材](tools/inventory/vfx.json) |
| 卡面 | [画风与导出](docs/cards/README.md) · [逐张构图](docs/cards/composition.md) · [画廊](design/cards/index.html) | [95 张选版](tools/inventory/cards.json) |
| 选人 | [分层与动态场景](docs/select/README.md) · [场景演示](design/select/index.html) | [场景与图层](tools/inventory/ui.json) |
| UI | [界面手册](docs/ui/README.md) · [实机预览](design/ui/index.html) | [框体与图标](tools/inventory/ui.json) |
| 悬停 | [表情与日常](docs/expressions/README.md) · [预览](design/expressions/index.html) | [悬停图组](tools/inventory/ui.json) |
| 处决 | [导演与画风](docs/execution/README.md) · [放映室](design/execution/index.html) · [Astra 复剪](docs/execution/astra-rebuild.md) · [Lord 复剪](docs/execution/lord-rebuild.md) | [Astra](tools/inventory/astra.json) · [Lord](tools/inventory/lord-cut.json) |
| 游戏文本 | [角色、事件与界面用语](docs/localization/README.md) · [先古之民](docs/localization/ancients.md) | [中英文文本表](src/GPTRegentText/localization/) |
| 开发与发布 | [制作流程与目录](docs/development/README.md) · [游戏接入与回归](docs/development/game.md) · [Claude 研究笔记](docs/development/claude.md) · [本机反编译资料](../sts-2-fool-claude-skin-references/) · [发布展示](发布展示/) | [工程与发布素材](tools/inventory/project.json) |

## 制作与参考

项目使用 GPT 和 GPT Image 辅助制作。整体风格参考米浴与 Claude 的 [愚者皮肤 Mod](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。GPT 形象参考 B 站 ZipZipPipe（BV1tE9XBbErS），平涂风格参考魔芋板栗（BV1DJnZ6TEmE）。白龙、选人动作和传承之锤分别参考《艾尔登法环》的兰斯桑克斯、普兰顿桑克斯和玛丽卡石槌。

请勿直接复用本项目的美术资产。
