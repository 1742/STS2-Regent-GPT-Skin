[项目入口](../README.md) · [早期参考工程](03-claude-reference.md) · [储君战斗特效](11-battle-vfx.md)

# 愚者处决研究 · 1.0.0

## 储君处决试作进度

2026-12-14　Astra 人物 v015、命中 v015 闪星直切白场、掌心结算 v003 与回星 v001 已接入。[整套制作流程](29-execution-workflow.md)汇总镜头、音效和退场。[0.2.65 带声实机](../assets/game/0.2.65/astra.mp4)含快速明暗翻转。[出牌预判](09-game.md#execution-063)与[回星实测](09-game.md#execution-065)见实战专题。各路线独立编号，以下保留制作阶段的对照。

- **命中节奏试剪**　用户认可[眸中日蚀 v010](26-astra-impact.md) 的美术，喜欢[v012 D 回光](27-astra-cadence.md)，希望延长入瞳和反相。[反相试剪](28-astra-totality.md)保留 D 的两击和人物段，当时建议 v014 F「全蚀」，入瞳、反相、收星各 6、6、3 帧。[本地审片页](../design/GPT-execution-impact-v014.html)含 D–G 与 2–8 帧试验。黑白闪切为主，金线减闪备选，仍有白场。
- **Astra 人物演出**　用户对[执月遮日与天幕垂落 v015](25-astra-film.md) 的人物、运镜、遮日、牵幕、甩袖和收尾海报比较满意。本轮原样保留。[前期交接](24-astra-eclipse.md)含参考帧和简模试验。
- **白龙**　用户已确认 v011 的动作和切点。最新[近身俯冲 v020](#白龙近身俯冲-v020) 以首帧统一天空和色调，放大迎面俯冲的白龙，去掉掌中黑球。用户更喜欢参考片的人物特写，本路线暂存，命中暂借 Astra 版本。
- **早期 Astra 试片**　用户认可[拉远归掌 v020](#拉远归掌-v020) 作为[流程样片](../tools/execution/fl2va-v020.md)。接入时计划用实际斩杀卡牌名替换左下角标题，在右侧展示卡牌。

<details>
<summary>历版预览与制作记录</summary>

**白龙**　[白龙近身俯冲 v020](../design/GPT-execution-dragon-v020.html) · [白龙日蚀风暴整帧重绘 v019](../design/GPT-execution-dragon-v019.html) · [白龙日蚀风暴与横扫拖尾 v018](../design/GPT-execution-dragon-v018.html) · [白龙六帧引导 H3 试片 v017](../design/GPT-execution-dragon-v017.html) · [白龙第一批六张原画 v016](../design/GPT-execution-dragon-v016.html) · [白龙 F125–126 展臂对照 v015](../design/GPT-execution-dragon-v015.html) · [白龙近身 F125 原画 v014](../assets/character/execution/dragon/v014/f125.png) · [白龙日珥 v013 初稿（偏好）](../assets/character/execution/dragon/v013/first.png) · [白龙 H3 试片 v012](../design/GPT-execution-dragon-v012.html) · [白龙 v011 动作与切点已确认，命中待定](../design/GPT-execution-dragon-v011.html#cut) · [白龙俯冲转腕 v010](../design/GPT-execution-dragon-v010.html#wrist) · [白龙横扫转腕 v009](../design/GPT-execution-dragon-v009.html#wrist) · [白龙手背朝外 v008](../design/GPT-execution-dragon-v008.html#wrist) · [白龙左爪转腕 v007](../design/GPT-execution-dragon-v007.html#wrist) · [白龙翼下掠镜 v006](../design/GPT-execution-dragon-v006.html) · [白龙低机位俯冲 v005](../design/GPT-execution-dragon-v005.html) · [白龙横飞转俯冲 v004](../design/GPT-execution-dragon-v004.html) · [白龙弧线俯冲 v003](../design/GPT-execution-dragon-v003.html) · [白龙屈臂横旋 v002](../design/GPT-execution-dragon-v002.html) · [四翼白龙预演 v001](../design/GPT-execution-dragon-v001.html) · [简模与 H3 记录](#四翼白龙预演-v001)

**Astra**　[Astra 出手原画 v001](../assets/character/execution/keyframes/v001/sweep.png) · [拉远归掌 v020](../design/GPT-execution-fl2va-v020.html) · [星归掌心 v019](../design/GPT-execution-fl2va-v019.html) · [日蚀去闪光 v018](../design/GPT-execution-fl2va-v018.html) · [日蚀缩小 v017](../design/GPT-execution-fl2va-v017.html) · [黑底日蚀 v016](../design/GPT-execution-fl2va-v016.html) · [八环收放 v015](../design/GPT-execution-fl2va-v015.html) · [暗场日蚀 v014](../design/GPT-execution-fl2va-v014.html) · [八环日蚀 v013](../design/GPT-execution-fl2va-v013.html) · [双段命中 v012](../design/GPT-execution-fl2va-v012.html) · [星蚀命中 v011 与贴纸对照](../design/GPT-execution-fl2va-v011.html) · [八环扩张 v010](../design/GPT-execution-fl2va-v010.html) · [高速旋转 v009](../design/GPT-execution-fl2va-v009.html) · [拨环命中 v008](../design/GPT-execution-fl2va-v008.html) · [展臂对照 v007](../design/GPT-execution-fl2va-v007.html) · [碎岩入镜 v006](../design/GPT-execution-fl2va-v006.html) · [掠崖上摇 v005](../design/GPT-execution-fl2va-v005.html) · [三套远景](../design/GPT-execution-scene-v001.html) · [战场入镜 v004](../design/GPT-execution-fl2va-v004.html) · [五图推镜 v003](../design/GPT-execution-fl2va-v003.html) · [八环动态分镜](../design/GPT-execution-board-v003.html) · [试片记录](#拉远归掌-v020) · [早期试镜](../design/GPT-execution-v001.html) · [造型探索](23-animation-style.md)

</details>

## 参考资料

2026-12-12 核对本机工坊 3841341540 的四个包、游戏日志、普通版演示录像与三套影片。**普通版起手有两次交接。** 先让战场截图碎开，露出已经播放的影片。接着用影片内三帧贴身掠过的衣料，把脚边近景接到仰视脸部。第一处能在 Godot 脚本中读到，第二处要看影片本身。

[本地逐帧页](../references/execution/claude/index.html) · [普通实机录像](../references/execution/claude/overgrowth-game.mp4) · [射击离线回放](../references/execution/claude/shot.mp4) · **含快速闪光**。研究文件留在本机 `references/`，不进发布包。本文没有变更储君动作、游戏设置或战斗逻辑。

## 先看普通版的 1.4 秒

在逐帧页打开「普通」，点「40 鞋尖近景」，按右键走到 F46。左侧 F 是离线合成帧号，右侧 A 是预制起手片的帧号。以下均用从零起算的 A，30 fps。[连续 30 帧](../references/execution/claude/overgrowth-footwork.jpg) · [整段分镜](../references/execution/claude/overgrowth-opening.jpg)

| A 帧 | 画面与动作 | 镜头线索 |
|---|---|---|
| 0–15 | 人站在画面左约四分之一处，手在胸前，脚底裂线向外辐射。后方柱廊升起。 | 人物位置基本不动，背景已经在动。实机最早的一部分被战场遮住。 |
| 16–22 | 头顶先出画，视线被压向鞋尖。 | 地面裂线和倾斜柱廊向外滑，脚底高度几乎不变，靴子变大。 |
| 23–31 | 鞋边出现椭圆尘环，扩到近景，裙边被带起来。 | 双脚没走出完整一步。尘环先快后慢，鞋面仍在逼近，制造蹬地的感觉。 |
| 32–38 | 近脚鞋尖冲出下边缘，远脚仍在画内，能看见裙内侧。 | 前后脚大小拉开，地面压向底边，近景停两拍。 |
| 39–41 | 裙褶、浅色衣料、腰间深色块快速掠过，背景几乎全被挡住。 | 0.10 秒的遮挡让上下两种构图接得很顺。 |
| 42–55 | 已是压着书封俯视的近脸，发尾向右，眼内星光亮起。 | 此处已换到低角度近景。眼光和发丝接住急停后的余势。 |
| 56–92 | 闭眼、转书脊、手离封面、亮页扇开、侧手展开，光线从书里伸出。 | 镜头逐渐退到半身，给下一动作腾出空间。 |
| 93–119 | 探手取光，前景扫亮，接全身高举的姿势。 | 大动作集中在头十帧左右，高位保持时衣摆与头发继续摆。 |
| 120–144 | 下挥、脸、单眼、光迹、白场。 | A131 附近脚本还会从影片取眼部纹理。白场盖住切回敌人剪影的时刻。 |

**量一下推进有多快。** 在 1920×1080 的 A 段转码片中，逐帧限定鞋面区域，取两只浅色靴子最左到最右的像素跨度。A15、20、23、28、30、32、36 依次约为 65、119、229、289、386、613、937 px。A15 到 A36 只隔 0.70 秒，跨度增至约 14 倍。变化最快的是最后几帧。这个量受透视、遮挡和脚姿影响，不能反推真实焦距或摄影机轨迹。逐帧页下方的曲线可以点回原画面。

**能确认到哪一步。** 单看 [A 段](../references/execution/claude/overgrowth-parts/a.mp4) 就有遗迹、尘环、贴地推进、翻书和眼光。游戏里用全屏 `VideoStreamPlayer` 播放，战斗 Spine 无需做这组近景。成片无法区分原作者用了哪些手绘、三维、生成视频或后期合成工具。[工坊说明](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540&l=schinese)提及部分立绘与表情短片用过 AI，没有指明这段处决的源片制作方法。

## 塔罗的崖沿遮挡

2026-12-13 复核[塔罗 A 片](../references/execution/claude/tarot-parts/a.mp4)，帧号从零起算，30 fps。A8–14 能看到浮台下方和大片竖向断面。A15–17 裙摆与白靴迅速变大，崖沿仍挡住鞋底。A18 突然看清台面、鞋影和地砖金线，地面向画面右上方倾斜。A32–35 视线沿人物向上，A36–45 发丝遮住大半画面，随后才落到脸上。

普通版让视线先下压到鞋尖，再从衣料中向上穿出。塔罗多了一次从崖外看见侧壁、再越过崖沿的视角变化。仅凭画面无法分离浮台升高、机位下降和剪辑各自的贡献。两套变化都已在 A 片内，战斗视野只需在交接时对齐人物。

## 三套影片怎样接入战场

本机 `ClaudeFoolIcons.pck` 的 `claude_fool/show/` 只有以下三套，各有 `a.ogv`、`c.ogv`、`loop.ogv` 和两段 WAV。另有 16 段 `cutin_live` 悬停短片。地图有四套配色，找不到对应 A 片时回退到 overgrowth。旧普通和塔罗的六段 OGV 与本次包里的 SHA-256 逐一相同。旧的两段合成录像保留原样，未验证新版所有叠层是否完全相同。

| 入口 | 实时开场 | A 片与实时命中 | 收尾 |
|---|---|---|---|
| [普通](../references/execution/claude/overgrowth.mp4) | A 从开场就在底下播放，战场在上面碎开 0.70 秒 | 约 4.83 秒，开书取光，接实时光斩 | 成片接循环，叠结算信息 |
| [塔罗](../references/execution/claude/tarot-opening.jpg) | 先对位 0.78 秒，碎片覆盖 A 开头约 0.60 秒 | 约 6.10 秒，拈牌抛出，接实时卡面 | 绿幕人物、动态底图、海报切件 |
| [射击](../references/execution/claude/shot-opening.jpg) | 先锁定 0.50 秒，靶环覆盖 A 开头约 0.45 秒 | 4.40 秒，取弓拉满，接实时箭线 | 绿幕人物、橙金海报、当次牌面 |

普通版把截图的推近中心定在「人物脚点的横坐标、地平线的纵坐标」。默认地平线比脚点高 20% 屏高。0.70 秒内按平滑曲线推近最多 **7%**，叠加逐渐衰减的上下振动，初始振幅为屏高的 0.5%。着色器把屏幕坐标投到地面平面，在地面计算不规则裂缝、位移和发光。整屏另算一层 Voronoi 碎片，逐块亮边后透明，露出影片。设置中的镜头后期还会影响辉光、色散等。

塔罗和射击先截取独立人物图，缩到 48×54 估身高。按目标高度除以当前高度，对位缩放基数限制在 0.75–1.50。塔罗目标脚点为 (23.4%, 57.5%)、身高 30%。射击为 (23.1%, 62.3%)、身高 31.8%。射击在开场前 30% 时间内完成主要挪位，靶环分 18 扇区，相邻环错半格，外侧先翻开。人物层延后让位，影片首姿已经在下面。

**射击片留有剪辑记录。** [meta.json](../references/execution/claude/shot-parts/meta.json) 记录 24 fps 源片、选段 4–139、分段速度与 132 个输出帧对应的源帧号。前段速度曲线从 1.45 降到 1.15，再到 1.0，另有分区加速。最终以 `a_shown` 为准。A89 切到眼睛，A93 对应源帧 106，恰好是脚本取眼神的 3.10 秒。A114 切回侧面，最后亮星充满屏幕。这张表只适用于射击。

## 触发与命中

- 今天本机的 `godot.log` 启动记录显示普通阈值为 1。`claude_fool.log` 里「愚蠢射击」15 伤、「愚蠢射击+」31 伤均进入射击演出，「打击」11 伤进入地图演出。核对时本机设置已为普通 66、塔罗 66、射击开。作者默认分别为 77、66、开。
- DLL 在 `Hook.BeforeAttack` 预判，当前游戏可调用 `CreatureCmd.GetDamageResultsPreview`。常规路径须预计结束整场战斗，按同一张牌对单个目标累计的最大伤害比较，正阈值要求严格超过，0 取消门槛。塔罗连带打出的牌优先归塔罗。另有等待游戏确认胜利的事后路径。
- `Kill.IsShot` 检查 15 个牌 ID 或 `Shoot` 标签，含「全力射击」「不喜欢你」「取箭神技」。射击与普通共用门槛。射击开关关闭或专用影片及切件未就绪，回到地图演出。
- 进入演出时取同帧战场与敌人轮廓，必要时用隐藏敌人前后的截图做差。画面接管后就释放暂缓的攻击，底下继续结算。**视觉命中不再发伤害**。默认演出等点击，最长 12 秒，随后约 1.33 秒退场。
- [射击命中逐帧](../references/execution/claude/shot-hit.jpg)用 48 帧实时段，局部帧 0–3 白场与黑白星芒，4–9 入射，10 双环，11 发出 `struck`，12–16 穿孔定格，17–23 推起，24–36 每两帧推进到右上星点。目标中心在 (64%, 50%)，终点在 (72%, 13%)。收尾海报用 36 个 PNG、49 个布局项，人物 C 片与循环片单独抠绿。

### 两次放射与画面拼贴

2026-12-13 按用户圈出的三张截图复核 [普通命中](../references/execution/claude/overgrowth-hit.jpg)、[塔罗命中](../references/execution/claude/tarot-hit.jpg)与本机脚本。[塔罗六格](../references/execution/claude/tarot-impact-beats.jpg)按行取合成片 F228、234、237、239、246、254。下表是 `_apply_hit` 内的局部帧号，30 fps，开启闪帧。合成回放可能重复或跳过一帧。

| 局部帧 | 放射中心与动作 |
|---|---|
| 11–16 | F11 命中白帧。敌人身上（宽 64%、高 50%）依次闪过黑白、反相、双色、完整放射。普通版的光斩与塔罗的牌沿同一斜线切开剪影。 |
| 17–23 | 切回暗场，地面裂纹和环扩开，塔罗的牌先飞向远星。剪影最后两帧压扁。 |
| 24–36 | F24 白底黑线，放射中心已换到右上远星（宽 72%、高 13%）。F25 恢复配色并出现画面拼贴。敌人每两帧换一次位置，翻转、缩小，飞向远星。 |
| 37–44 | 主放射线撤掉。F41–42 黑底白星，F43–44 恢复彩色底，远星闪完接白场。 |

**图形来源**　`STYLE_CODE` 的 `scatter`、`act_bits` 和 `marks` 绘制随距离放大的符号、刻度与轨迹，夹在不同粗细的放射线之间。左上四格从当场战场画面不同区域采样，左下斜条取另一张纹理，两者按亮度压成三色。普通版取 A 片眼部。塔罗和射击的 `_card_set` 有牌图时会先填入纹理，A 片取眼部的逻辑只在纹理尚空时执行。仅凭变量名 `_eye` 容易误认。

**对 Astra 的建议，未定稿**　用户所说的贴纸指嵌进放射画面的符号与拼贴。v011 B 的独立图标偏离这个方向。两条主环交会时先在敌人身上放射，短暂露出暗场，再让远处星核牵引剪影，沿星轨展开第二次放射。可把龙娘眼神、指尖拨环和本场战斗剪成星轨间的窄幅画面。

### 复核入口

1. `ClaudeFool.pck` 内 `scenes/creature_visuals/fool.tscn` 的内嵌脚本。1.0.0 行号约 24356 起为演出，28834 起为监听。依次查 `_which`、`_start`、`play`、`play_tarot`、`CRACK_CODE`、`AIM_CODE`、`_process`、`_apply_hit_shot`、`_fz_place`。DLL 查 `Kill` 和 `Schema`。旧快照不含完整新版逻辑。
2. 本次用 Godot 4.5.1 在独立项目回放射击分支，记录 `SHOT READY true` 与 48 帧 HIT。合成 F164 可见命中白帧。战场和遮罩取旧演示截图，卡图取本地「愚蠢射击」，等待时间、文字与战斗数字均非本局记录。没有新开游戏。三个回放均为 30 fps，播放器预热和切段会影响合成帧号。

## 处决表演方向

**用户决定**　处决画风以 [Lord 设定 v002](../design/character/v002.png) 和 [Astra 设定 v003](../design/character/v003.png) 为准。先做 Astra，沿用[角色气质](01-character.md#角色气质)。星环起手试镜 v001 的人物动作太少，绘制风格偏离设定。后续静态造型研究 v001 的眉眼神情也不理想。两者都留作探索记录。现用战斗立绘和动作保持不变。

**下一步建议**　让战斗立绘 v017 提供切入时的站位、手势和朝向。用设定 v003 右侧胸像核对新镜头的五官、发束、用色与明暗。先想清楚她为何出手、怎样行动、神态如何变化，再进入制作。Claude 的影片用于研究动作、运镜、入场遮罩、命中与收尾循环。[历次造型探索](23-animation-style.md)

**神态参考**　按用户指定的[《望月星逸》原图](../design/character/GPT-望月星逸.png)把握她认真注视对方的感觉。画面观察是眉头舒展、眼神有明确落点、双唇微启。允许保留自然的柔和感，避免用压眉、眯眼、抬下巴来强调威严。原图的手势和头部角度不限定分镜。

**分镜建议，未定稿**　她先看向对手，视线停稳，肩背和重心随之转正。出手时眉眼仍然放松，视线跟到最后一刻，确认结果后才收势。让星轨回应她的动作。先看去掉特效后的全身动作能否传达这份认真。

## 白龙近身俯冲 v020

[新旧对照与六张原画](../design/GPT-execution-dragon-v020.html) · [俯冲横扫](../assets/character/execution/dragon/v020/dive.mp4) · [接命中，含快速闪光](../assets/character/execution/dragon/v020/flight.mp4) · [原画提示词](../assets/character/execution/dragon/v020/prompt.md) · [H3 提示词](../assets/character/execution/dragon/v020/video.txt)

**用户反馈**　v019 镜头移动时天空变化过大，后续原画逐张偏紫。希望沿用首张的色调，去掉掌中黑球，强化巨龙迎面迫近的体积感。

**试作**　用内置 ImageGen 参考 v019 首帧重画 F82，后五张都直接参照新 F82。低机位基本固定，保留右上日蚀和左上极光，让龙翼掠过日蚀，前爪直接握住日珥。F118 开始以近景突出前臂和头部，F125 贴近镜头，F126–127 展臂横扫。沿用 v019 的 H3 时序，六张原画对应模型帧 0、24、36、49、52、55。F128、129 的光幕分别下移 96、55 像素衔接横扫，F131 起接原有四角星和命中。未选定，未接入游戏。

**实测**　本地 H3 INT8 Turbo 8 步，种子 30261，推理用时 225.14 秒。原片 56 帧，俯冲和对照各 46 帧，接命中 89 帧，均为 24 fps，四段视频均已完整解码。把两版俯冲缩至 320 × 180，取左上角从 (4, 9) 起的 40 × 40 像素，比较 F83–118 与各自首帧的 RGB 平均绝对差，v019 为 39.85，v020 为 3.09（0–255）。该数值只反映这块天空的变化。逐帧看，侧身转俯冲时 F106 附近有短暂停顿，近景仍有少量云边变化。

**复跑**　在项目根目录执行 `./tools/execution/dragon-cels.ps1 -StormVersion v020 -Destination .godot/fl2va/replay20`，输出目录须为新目录。加 `-Raw assets/character/execution/dragon/v020/raw.mp4` 可跳过推理。

## 白龙日蚀风暴整帧重绘 v019

[新旧对照与六张原画](../design/GPT-execution-dragon-v019.html) · [俯冲横扫](../assets/character/execution/dragon/v019/dive.mp4) · [接命中，含快速闪光](../assets/character/execution/dragon/v019/flight.mp4) · [原画提示词](../assets/character/execution/dragon/v019/prompt.md) · [H3 提示词](../assets/character/execution/dragon/v019/video.txt)

**用户反馈**　喜欢 v018 的天空，白龙和背景画风有差异，日蚀和加宽的日珥有合成感，局部可见黑点。

**试作**　沿用 v018 六个姿势和天空布局，用内置 ImageGen 逐张重绘整幅画面。云边、翼缘与爪尖共用暖色反光，把日蚀刻度改为有云带遮挡的日冕。F82 同时作为视觉参考和首帧。按 v017 帧号、分辨率、种子和步数重新运行 H3。F82–127 直接从新片取帧，不抠天空或另行加宽日珥。F128–130 沿用程序光幕，F131 起接既有四角星和日蚀命中。未选定，未接入游戏。

**实测**　推理 225.94 秒，六张原画均为 1672 × 941。24 fps，原片 1024 × 576 共 56 帧，俯冲与新旧对照各 46 帧，接命中共 89 帧。将解码帧和光幕统一成 RGBA，避免 FFmpeg 拼接时重置时间戳。四片已解码检查。已在 Chrome 检查 V 原位切换、C 并排对照、逐帧、慢放、原画和窄屏布局。放大对照 F82、125、127，旧版爪下直边和光芯黑点在这些位置已不可见。新版云层更简洁，细碎星点减少，远景细节仍有软化。

**复跑**　执行 `./tools/execution/dragon-cels.ps1 -PaintedStorm -Destination .godot/fl2va/replay19`。加 `-Raw assets/character/execution/dragon/v019/raw.mp4` 可跳过推理。使用新的输出目录。

## 白龙日蚀风暴 v018

[新旧对照页](../design/GPT-execution-dragon-v018.html) · [俯冲横扫](../assets/character/execution/dragon/v018/dive.mp4) · [合成预演，含快速闪光](../assets/character/execution/dragon/v018/flight.mp4) · [天空原画](../assets/character/execution/dragon/v018/storm.png) · [提示词](../assets/character/execution/dragon/v018/prompt.md)

**用户方向**　强调天空异象，占满远景，增强日珥厚度和挥动的拉丝感。

**试作**　保留 v017 的 H3 视频，按行估计旧天空颜色，在白龙与日蚀之后合成 ImageGen 的云涡、极光和金边云海。天空底图随镜头移动，叠加星芒、流星和云间亮度变化。按日珥轨迹增加白热光芯、焰边和弧形拖尾。合成版使用 F127 垫底扩展三帧光幕，比 v017 多两帧，F131 接四角星，F132 起沿用旧版日蚀命中。单张天空底图没有独立的云层流动，原有远景模糊和局部抠像边缘仍可见。未选定，未接入游戏。

**实测与复跑**　俯冲和对照各 46 帧，合成 89 帧，24 fps。FFmpeg 解码、浏览器同帧对照、近身慢放与窄屏布局检查通过。执行 `node tools/execution/dragon-storm.mjs .godot/fl2va/storm-replay .godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe`，使用新的输出目录。

## 白龙六张原画引导 H3 v017

[同帧对照页](../design/GPT-execution-dragon-v017.html) · [俯冲横扫](../assets/character/execution/dragon/v017/dive.mp4) · [合成预演，含快速闪光](../assets/character/execution/dragon/v017/flight.mp4) · [左简模右 H3](../assets/character/execution/dragon/v017/compare.mp4) · [H3 原片](../assets/character/execution/dragon/v017/raw.mp4)

**本次试验**　按用户要求尝试用第一批原画生成视频。沿用 v011 动作时序，截取 F82–127。用 v013 初稿作为 Qwen 视觉参考，v016 的 F82、106、118、125、126、127 依次送入 MiniMaxH3AddGuide，对应 H3 的第 0、24、36、49、52、55 帧。未输入简模渲染。使用[本地 FL2VA 工作流](../tools/execution/fl2va-dragon-cels.api.json)，INT8、Turbo 8 步、种子 30261。仅做离线样片，未选定或接入游戏。

**文件实测**　RTX 4060 8 GB，推理 229.77 秒。原片 1024 × 576、56 帧。取第 0–36、37、39、41、43、45、47、49、52、55 帧还原动作时长，不混帧。俯冲版 1280 × 720，和简模对照版均为 46 帧。合成版 F128–129 用最后一张生成帧垫在光幕后，F130–168 暂沿用 v020 日蚀命中，共 87 帧。四片均为 24 fps，已用 FFmpeg 解码检查。复跑旧版合成后，两片 SHA-256 与 v011 一致。

**观察**　近镜眼睛、爪中日蚀和横扫保留，侧身转向镜头时远侧翼与身体重叠，翼缘细节偏软。原片常有连续两帧相近的情况。对 256 × 144 灰度图计算相邻帧平均绝对差，调整取帧后 F121→122 由 3.00 升至 14.39，较小变化移至 F118→119。F125→126、F126→127 分别约为 23.86、31.86。

**复跑**　从项目根目录执行 `./tools/execution/dragon-cels.ps1 -Destination .godot/fl2va/replay17`。追加 `-Raw assets/character/execution/dragon/v017/raw.mp4` 可跳过推理。每次使用新输出目录。

## 白龙第一批原画 v016

[六帧对照与展臂慢放](../design/GPT-execution-dragon-v016.html) · [原画目录](../assets/character/execution/dragon/v016/) · [输入顺序和提示词](../assets/character/execution/dragon/v016/prompt.md)

**用户决定**　沿用 v013 初稿的日珥画风，画齐第一批。动作与切点沿用 v011。

**本次试作**　用内置 ImageGen 将 F82 拉回远景，补画 F106 侧身压低、F118 转向镜头和 F127 横扫。F125、F126 分别沿用 v014、v015 原图。六张均为 1672 × 941。按 C 对照 v011 无光简模。前三张到 F125 间隔依次为 24、12、7 帧，仅 F125–127 连续，以 3 fps 循环检查这三张。F128–129 的光幕仍留给后期。

**观察与验证**　掌中日蚀中心在 F125–127 依次约为画面宽度的 23%、32%、59%。F118 的脸比简模更早转正，F127 掌中日蚀略低。已检查六个简模帧号、原图尺寸、切换、慢放与窄屏布局。暂未用这批原画跑 H3，未接入游戏。

## 白龙展臂原画 v015

[F125–126 逐帧对照](../design/GPT-execution-dragon-v015.html) · [F126 原图](../assets/character/execution/dragon/v015/f126.png) · [生成提示词](../assets/character/execution/dragon/v015/prompt.md)

**试作**　沿用 F125 原画的造型与背景，参考 v011 的 F126 带光和无光两张渲染。龙头掠过上沿，左肘展开，爪中日蚀向右下移，日珥转为接近水平。两张原画均为 1672 × 941。对照页可按空格原位切换，已检查电脑和窄屏布局。

**观察**　小日蚀中心从画面宽度约 23% 移到 32%，相对简模 F126 的约 35% 略靠左，另一只前爪大半被遮挡。尚未与 F127 连播或用于 H3。

## 白龙近身原画 v014

[F125 原图](../assets/character/execution/dragon/v014/f125.png) · [生成提示词](../assets/character/execution/dragon/v014/prompt.md)

**试作**　参考 v011 第 125 帧、用户偏好的 v013 第一稿和白龙设定 v012，表现展臂前一瞬。原图 1672 × 941，保留左侧斜向日珥、爪中的小日蚀和右上角日轮。脸与前臂比简模更近、更大，尚未与 F124、F126 做连续性测试，未送入 H3。

## 白龙日珥蓄势原画 v013

[日珥初稿](../assets/character/execution/dragon/v013/first.png) · [修订稿](../assets/character/execution/dragon/v013/prominence.png) · [生成提示词](../assets/character/execution/dragon/v013/prompt.md)

**用户偏好**　更喜欢第一张 `first.png`。后续原画以第一张为优先风格参考，动作与切点仍按 v011。

**试作**　以白龙设定 v012 和动作预演 v011 的 F82 为参考，用内置 ImageGen 试画悬空蓄势。将镜头拉近，表现四翼星纹、爪中的微型日蚀与右侧日轮。修订稿收短日珥下端，补上两道回环与淡紫电弧。两图均为 1672 × 941，构图与原镜头有差异，未用于 H3。

## 白龙 H3 引导试片 v012

[同帧对照页](../design/GPT-execution-dragon-v012.html) · [左简模右 H3](../assets/character/execution/dragon/v012/compare.mp4) · [H3 原片](../assets/character/execution/dragon/v012/raw.mp4) · [合成预演](../assets/character/execution/dragon/v012/flight.mp4) · [近身至命中](../assets/character/execution/dragon/v012/cut.mp4)

**用户方向**　以已确认的 v011 引导本地 H3。v012 只做试片，v011 仍是动作基准。合成预演含快速闪光。

**本次试验**　使用 [FL2VA 工作流](../tools/execution/fl2va-dragon-cut.api.json)，INT8、Turbo 8 步、种子 30261。将[白龙设定 v012](../assets/character/dragon/design/v012/white-dragon.png)作为图像输入送入 Qwen 视觉编码器，不作为视频帧或额外的 VAE 参考。使用 MiniMaxH3AddGuide 分别锚定 v011 带雷光、未叠加光幕的 F0、13、25、38、51、60、65、75、86、97、106、113、118、121、124、125、126、127、129。F118 后将引导间隔加倍，原片 F140 对应简模 F129。恢复原速时保留 F0–118，再取 F120、122 直至 F140 的偶数帧，不混帧。

**文件实测**　RTX 4060 8 GB，推理 829.35 秒。原片 1024 × 576、141 帧。同帧对照 130 帧，不含后期。合成版放大到 1280 × 720，F126–129 使用 v011 光幕，F130–168 暂接 v020 日蚀，近身短片截取合成版 F103–168。四片均为 24 fps，经 FFmpeg 解码检查。Chrome 验证切片、逐帧、原片时间映射、四分之一速回放与窄屏布局。

**观察**　F125 仍后掠，F126–127 连续展开。对照视频两侧各缩至约 160 × 90 后计算相邻帧的平均绝对灰度差，F125→126 和 F126→127 左侧分别约 15.9、24.4，右侧约 16.1、24.4。F116→117 的变化量右侧只有 2.5，低于左侧的 7.9，收翼处仍有短暂停顿。胸颈、肘腕的简模折面保留，翼膜纹理和近镜爪尖稍糊，和设定图的流畅轮廓还有距离。

**复跑**　从项目根目录执行 `./tools/execution/dragon-flight.ps1 -Cut -RunH3 -Destination .godot/fl2va/flight-replay12`，合成试片在新目录的 h3 子目录。已有 v011 带光轨 PNG 序列时可用 [dragon-h3.ps1](../tools/execution/dragon-h3.ps1) 的 `-Frames` 指向该目录，`-Destination` 指定新输出目录。加 `-Raw assets/character/execution/dragon/v012/raw.mp4` 可跳过推理，重做对照和合成。

## 白龙横扫切日蚀 v011

**用户确认**　采用 v011 作为白龙动作预演基准。保留低机位弧线俯冲、近镜展臂横扫和 F129 满屏切点，省去后续旋转与飞远。F130 起的 v020 日蚀仅作衔接参考，白龙专属命中待定。

[近身至命中](../assets/character/execution/dragon/v011/cut.mp4) · [完整预演](../assets/character/execution/dragon/v011/flight.mp4) · [逐帧对照](../design/GPT-execution-dragon-v011.html#cut) · [随龙侧视慢放](../assets/character/execution/dragon/v011/profile.mp4) · [纯动作](../assets/character/execution/dragon/v011/guide.mp4) · [Blender 工程](../assets/character/execution/dragon/v011/flight.blend)

**用户方向**　认可 v010 侧视动作。横扫要等到镜头跟前才突然展开，展臂转身时用大面积光效覆盖画面并转入命中，无需继续拍摄完整旋转和远去。

**试作**　沿用低机位和俯冲路径，后掠姿势从 F123 延长到 F125，F126–127 集中展臂，F128 光带扩张，F129 四角星和金光覆盖画面。Blender 简模及纯动作在 F129 截止。光幕由 [dragon-cut.mjs](../tools/execution/dragon-cut.mjs) 后期合成。F130–168 暂接 v020 的甲虫日蚀、放射和白场，仅用于判断转场，未决定白龙专属命中设计。无归掌、循环或游戏接入。主片和短片含快速闪光。

**实测**　用 `./tools/execution/dragon-flight.ps1 -Cut -Destination .godot/fl2va/flight-replay11` 复跑。加载工程后传入 `-P tools/execution/check-dragon-flyby.py -- --cut` 检查，F118–125 保持后掠，F61–129 的雷光、火花与拖影未检出和四翼、头胸网格交叉。24 fps，主片 169 帧，近身短片 66 帧，纯动作 130 帧，四分之一速侧视 112 帧。

## 白龙俯冲转腕 v010

[第 120 帧对照](../design/GPT-execution-dragon-v010.html#wrist) · [随龙侧视慢放](../assets/character/execution/dragon/v010/profile.mp4) · [左 v009 右 v010](../assets/character/execution/dragon/v010/wrist.mp4) · [完整预演](../assets/character/execution/dragon/v010/flight.mp4) · [去光效版](../assets/character/execution/dragon/v010/guide.mp4) · [Blender 工程](../assets/character/execution/dragon/v010/flight.blend)

**原片观察与用户推测**　原片 4.5–5.1 秒雷光仍斜向上，约 5.2 秒开始向画面右侧展开。强光和遮挡使掌心与纵深方向难以判断。用户提出在俯冲时就转腕、掌心朝下、剑尖朝后的解释，本版试作该动作。

**穿插复查**　v009 旧检查仅覆盖主体、中心线和发光线。扩大检查范围后发现右前翼 F121、右后翼 F122 起与旧拖影相交。v010 提前收翼，调整左前肢轨迹，逐条截短会穿过身体的拖影并收细末端。

**本次试作**　保留低机位和龙身轨迹。F106–116 转腕，F118–123 雷光长端向龙尾后掠，近镜再展开，F127 横扫。侧视短片的相机随龙身旋转，画面左为尾部，右为头部，仅用于判断相对方向，不代表世界水平。侧视与主镜头均会有投影重叠。两段对照片均为四分之一速。仅为 Blender 离线预演，未选定，未接入游戏。

**实测**　运行 `./tools/execution/dragon-flight.ps1 -Trailing -Destination .godot/fl2va/flight-replay10`，用 Blender 加载工程后传入 `-P tools/execution/check-dragon-flyby.py -- --trailing`。F118–123 雷光方向与龙身局部后方的点积最低 0.965。F61–183 的整帧检查覆盖雷光主体、火花和两层拖影，未检出与头胸、四翼的网格交叉。已检查对照页逐帧、慢放、同帧切换和窄屏显示。

## 白龙横扫转腕 v009

[第 128 帧对照](../design/GPT-execution-dragon-v009.html#wrist) · [八分之一速局部对照](../assets/character/execution/dragon/v009/wrist.mp4) · [完整预演](../assets/character/execution/dragon/v009/flight.mp4) · [去光效版](../assets/character/execution/dragon/v009/guide.mp4) · [Blender 工程](../assets/character/execution/dragon/v009/flight.blend)

**用户反馈**　俯冲时手背朝外，旋转横扫时转腕，掌心翻回朝下。

**本次试作**　F123 近身，F124–128 配合落肘转腕，随后以地面为准保持掌心朝下。沿用 v008 的低机位、飞行轨迹与横扫时机。短片左 v008、右 v009，跟随前爪裁切 F119–131，放慢到八分之一速。对照页保留全景四分之一速和逐帧查看。Blender 离线简模，未选定，未接入游戏。

**实测**　运行 `./tools/execution/dragon-flight.ps1 -PalmDown -Destination .godot/fl2va/flight-replay09`，用 Blender 加载工程后传入 `-P tools/execution/check-dragon-flyby.py -- --palmdown`。F64–123 手背朝外，F124–128 手背朝向逐帧转向上方，F128–178 手背方向与世界上方向的点积最低为 0.96。肘腕连续性、光效与头胸四翼的穿插检查通过。已检查对照页逐帧、慢放、同帧切换和窄屏显示。

## 白龙手背朝外 v008

[第 122 帧对照](../design/GPT-execution-dragon-v008.html#wrist) · [四分之一速局部对照](../assets/character/execution/dragon/v008/wrist.mp4) · [完整预演](../assets/character/execution/dragon/v008/flight.mp4) · [去光效版](../assets/character/execution/dragon/v008/guide.mp4) · [Blender 工程](../assets/character/execution/dragon/v008/flight.blend)

**用户反馈**　俯冲时左爪就应手背朝外。v007 虽然修了近镜的肘腕位置，俯冲时仍能看见四根深色爪尖朝着镜头。

**本次试作**　从蓄势开始重做左爪手背与指节，爪尖向掌心收拢，掌侧试加一根短拇指。手背朝向跟随龙身和腕部转动。沿用 v007 的低机位、轨迹和 F127 横扫时机。局部对照短片单独跟随左爪裁切，左 v007、右 v008，F108–131。仅为 Blender 离线简模，未选定，未接入游戏。

**实测**　运行 `./tools/execution/dragon-flight.ps1 -Dorsal -Destination .godot/fl2va/flight-replay08`。用 Blender 加载 v008 工程后传入 `-P tools/execution/check-dragon-flyby.py -- --dorsal`。F64–130 手背朝向相机一侧，四根长指的指节都比各自爪尖靠近镜头。F64–178 手背在龙身局部空间没有逐帧突翻。v007 的肘腕与光效穿插检查通过。已检查对照页逐帧、慢放、同帧切换和窄屏显示。

## 白龙左爪转腕 v007

[第 126 帧对照](../design/GPT-execution-dragon-v007.html#wrist) · [四分之一速局部对照](../assets/character/execution/dragon/v007/wrist.mp4) · [完整预演](../assets/character/execution/dragon/v007/flight.mp4) · [去光效版](../assets/character/execution/dragon/v007/guide.mp4) · [Blender 工程](../assets/character/execution/dragon/v007/flight.blend)

**用户反馈**　v006 近镜处的左爪看起来突然反握。截图对应 F126，约 5.25 秒。

**修订**　调整左前肢从收臂到横扫的路径，先落肘，再让腕部向外展开。四指和爪尖共用同一旋转坐标系。保留 v006 的运镜、龙身轨迹与 F127 横扫时机。短片左旧右新，截取 F118–136。对照页按 C 切新旧版本，也可切回本地参考片。仍为离线预演，未接入游戏。

**实测**　运行 `./tools/execution/dragon-flight.ps1 -Wrist -Destination .godot/fl2va/flight-replay07`。用 Blender 加载 v007 工程后传入 `-P tools/execution/check-dragon-flyby.py -- --wrist`。F126–131 左爪在画面中持续领先肘部。F61–183 光刃主体和中心线与头胸、四翼网格无交叉。已检查对照页逐帧、局部慢放、同帧切换和窄屏显示。

## 白龙翼下掠镜 v006

[与本机原片逐帧对照](../design/GPT-execution-dragon-v006.html) · [完整预演](../assets/character/execution/dragon/v006/flight.mp4) · [去光效版](../assets/character/execution/dragon/v006/guide.mp4) · [Blender 工程](../assets/character/execution/dragon/v006/flight.blend)

**用户要求**　相机与龙的相对位置、出剑和起旋时机参考本机视频。光刃留在翼下，冲到镜头前出剑旋转。

**原片观察**　[本机录像](../references/dragon/Fortissax/弗尔桑克斯飞天雷刃.mp4)为 30 fps，含强闪光。约 2.7 秒能清楚看到斜向雷光，约 5.1 秒龙已逼近画面上沿，5.2–5.3 秒光刃由斜向转横，5.5–5.7 秒龙身从右侧掠过，随后光迹向远处延伸。按画面估计时刻，未反求游戏相机参数。

**试作**　v006 共 195 帧，24 fps，8.125 秒。保持低机位和 25 mm 焦距，独立设置仰角和左右转向。先仰拍，接近时镜头回落，掠过时向右摇。左爪从胸前收至右肩下方，F125 仍斜举，F127 横扫，F132 掠镜，F137 龙胸离镜头最近，随后横旋远去。近处龙头和翼尖会出画。保留白龙与金白光迹，未加入原片玩家、烟尘或场景。只做简模预演，未跑 H3，未接入游戏。

**复跑与实测**　用新目录运行 `./tools/execution/dragon-flight.ps1 -Flyby -Destination .godot/fl2va/flight-replay06`。重开成品后运行 [Blender 检查脚本](../tools/execution/check-dragon-flyby.py)，F61–183 光刃中心线与发光主体均未与四翼、头颈和胸部网格相交。检查不含火花、残光或二维投影重叠。F127 复渲像素与留档一致。对照页按 C 并排播放，使用同一时间轴，已测慢放、暂停步进、切换与窄屏。原片单独从本机读取，未复制到资产目录。

## 白龙低机位俯冲 v005

[四秒预演](../assets/character/execution/dragon/v005/flight.mp4) · [去光效版](../assets/character/execution/dragon/v005/guide.mp4) · [与 v004 同步播放](../assets/character/execution/dragon/v005/compare.mp4) · [逐帧页](../design/GPT-execution-dragon-v005.html) · [Blender 工程](../assets/character/execution/dragon/v005/flight.blend)

**用户要求**　摄像机留在低处，不一直跟随白龙。白龙俯冲到镜头前再旋转。

**试作**　采用完全固定的低机位，19.5 mm 广角，仰角 17°。以山脊和日蚀作为静止参照，白龙升向远处，在高空向画面左侧横飞，转弯后陡冲到镜头前。保留左爪在右肩旁的蓄势，近身后向白龙自己的左侧横旋。远处蓄势的角色比 v004 小，近处翼尖和光刃会短暂出画。未跑 H3，未接入游戏。

**复跑与实测**　用新目录运行 `./tools/execution/dragon-flight.ps1 -Low -Destination .godot/fl2va/flight-replay05`。重开工程验证 96 帧相机位置、朝向和焦距均固定。F38 至 F66 龙胸与镜头距离由 26.04 缩至 8.48 个场景单位。F55 龙身下俯 68°，F60 左爪仍在右肩旁。F62–80 横旋时龙胸在画面中部。F65 复渲像素与留档一致。逐帧页已验证三段播放、慢放、步进、窄屏和 C 键同帧切换。

## 白龙横飞转俯冲 v004

[四秒预演](../assets/character/execution/dragon/v004/flight.mp4) · [去光效版](../assets/character/execution/dragon/v004/guide.mp4) · [与 v003 同步播放](../assets/character/execution/dragon/v004/compare.mp4) · [逐帧页](../design/GPT-execution-dragon-v004.html) · [Blender 工程](../assets/character/execution/dragon/v004/flight.blend)

**用户反馈**　v003 的动作方向正确，但下降轨迹仍显得直。要求先朝画面左侧飞出一段，再拐向镜头，增大俯冲弧度和角度。

**试作**　保留右肩蓄势与近身左旋。白龙在高处向左横飞，龙头先转，身体倾侧入弯，尾巴跟随。机位从高处俯视提前降至龙头下方，接住迎面陡冲。光刃和翼尖在接近时会短暂出画。未跑 H3，未接入游戏。

**复跑与实测**　用新目录运行 `./tools/execution/dragon-flight.ps1 -Hook -Destination .godot/fl2va/flight-replay04`。重开工程测得 F38、F53、F60 胸部横坐标分别为画宽的 64%、27%、42%。F42–46 向左飞行时高度几乎不变，F55 龙身下俯 68°，高于 v003 的 56°。F60 龙身水平朝向与相机方位相差约 3°，左爪仍在右肩旁。F55 复渲像素与留档一致。逐帧页已验证三段播放、慢放、步进、窄屏和 C 键同帧切换。

## 白龙弧线俯冲 v003

[四秒预演](../assets/character/execution/dragon/v003/flight.mp4) · [去光效版](../assets/character/execution/dragon/v003/guide.mp4) · [与 v002 同步播放](../assets/character/execution/dragon/v003/compare.mp4) · [逐帧页](../design/GPT-execution-dragon-v003.html) · [Blender 工程](../assets/character/execution/dragon/v003/flight.blend)

**用户纠正**　白龙在空中面朝画面左侧，镜头俯视。左前爪越过胸前，在自己的右肩旁竖举，直接以更陡的角度俯冲。接近后再向白龙自身左侧旋转。下降曲线按偏向画面左侧理解。

**试作**　镜头随白龙上升并越过它，露出下方碎裂的环形石台。白龙从画面右上沿弧线冲向左下，镜头随之下降。F60 近身后才展臂，F65 光刃转平。白龙正对镜头时，自身左转表现为头向画面右侧转。俯视角度下有几帧龙头会遮住部分光刃。保留 v002 对照，仅做 Blender 预演，未跑 H3，未接入游戏。

**复跑与实测**　用新目录运行 `./tools/execution/dragon-flight.ps1 -Cross -Destination .godot/fl2va/flight-replay03`。重开工程停在 F38，24 fps，共 96 帧。F42 镜头下俯 43.4°，F55 龙身下俯 56°。F42 到 F60 胸部从画宽 63.3% 移到 35.6%。逐帧检查 F36–60，左爪一直在右肩一侧。F60–80 龙身绕竖轴连续左转 390°。F55 复渲像素与留档一致。逐帧页已验证三段播放、慢放、步进、窄屏和 C 键同帧切换。

## 白龙屈臂横旋 v002

[四秒预演](../assets/character/execution/dragon/v002/flight.mp4) · [去光效版](../assets/character/execution/dragon/v002/guide.mp4) · [与 v001 同步播放](../assets/character/execution/dragon/v002/compare.mp4) · [逐帧页](../design/GPT-execution-dragon-v002.html) · [Blender 工程](../assets/character/execution/dragon/v002/flight.blend)

**用户纠正**　参考中的四肢较长。2.5–3.6 秒的斜线雷光来自龙屈臂竖举的光刃，俯冲后沿水平方向回旋。v001 把这两个动作处理成弧形星轨和绕龙身纵轴翻滚，偏离所需动作。

**本次试作**　保留白龙 v012 的四翼与星纹，延长前后肢。用固定长度的肢段分开表现肘、腕和爪的运动。在 24 fps 的四秒预演中，F26 开始屈臂，F38 在肩侧竖举，F49 俯冲，F61–83 光刃与地面平行。龙身绕世界竖轴旋转，尾尖延迟跟随，镜头保持地平线。颜色沿用 Astra 金白色，时长与原片没有逐秒对齐。此次只校正 Blender 动作，未跑 H3，未接入游戏。

**复跑与检查**　运行 `./tools/execution/dragon-flight.ps1 -Sweep -Destination .godot/fl2va/flight-replay02`，使用新目录。[动作参数](../tools/execution/dragon_sweep.py)与[通用场景](../tools/execution/dragon-flight.py)分开管理。不带 `-Sweep` 仍生成 v001。重开工程停在 F38，F65 复渲像素与留档一致。逐帧页按 C 在同帧切换版本，双版对照左旧右新。已测播放、逐帧、慢放、版本切换与窄屏宽度。旋转经过镜头方向时光线透视缩短，局部会遮住前爪，可切去光效版检查。

## 四翼白龙预演 v001

[星轨预演](../assets/character/execution/dragon/v001/flight.mp4) · [无光轨版](../assets/character/execution/dragon/v001/guide.mp4) · [H3 试片](../assets/character/execution/dragon/v001/h3.mp4) · [同帧对照](../assets/character/execution/dragon/v001/compare.mp4) · [逐帧页](../design/GPT-execution-dragon-v001.html) · [Blender 工程](../assets/character/execution/dragon/v001/flight.blend)

**用户方向**　先试用 Blender 简模辅助生成白龙的空中动作。按用户补充的四翼四肢结构建模，外形取自[已选白龙 v012](../assets/character/dragon/design/v012/white-dragon.png)。本地片段《弗尔桑克斯飞天雷刃》用于观察升空、悬停、侧身俯冲与镜头跟随。未导入参考模型、纹理或影片。此版只预演龙形飞行，未做人形化龙、日蚀命中、复归或游戏接入。

**本次试验**　以 Blender 5.3.1 后台生成独立工程，1280 × 720、24 fps、96 帧。F0–24 腾空下拍，F25–42 日轮前展翼，F43–56 前倾收翼，F57–73 绕身体纵轴翻滚俯冲，F74–95 越过镜头并拉升。轨迹、侧倾与转头分别控制。后翼翼展取前翼的 76%，拍动延迟约 3.4 帧。前爪带出的金色光弧按世界坐标留轨，单独放在 04 集合，引导片不含光弧。

**工程操作**　打开后停在 F32。空格播放，数字小键盘 0 切换相机。01 集合内有头身、长尾、四翼、四肢共十件网格，每件按两帧间隔烘焙 49 个绝对形态键，含末尾插值用 F96。02 集合有飞行根节点和相机，03 为天空、日轮与浮岩。动画无需外部贴图或 Python 驱动。工程没有可手摆的骨骼控制器。若要改翼展、头颈或飞行曲线，在[生成脚本](../tools/execution/dragon-flight.py)中修改后重建，确保独立的光轨和相机跟着更新。

**复跑**　在仓库根目录运行 `./tools/execution/dragon-flight.ps1 -Destination .godot/fl2va/flight-replay`，使用新目录。默认生成工程、带光轨和无光轨两组 PNG 与 MP4。加 `-RunH3` 可用本机 ComfyUI 运行[引导工作流](../tools/execution/fl2va-dragon-roll.api.json)并编码对照视频。默认路径见[脚本](../tools/execution/dragon-flight.ps1)。FL2VA INT8、Turbo 8 步、种子 30261，1024 × 576，56 帧。首尾为 F25 和 F80，中间锚定 F40、50、56、60、64、68、73、76。H3 输入只有这十张无光轨图和提示词。对照左侧取相同区间的 Blender 画面，右侧为 H3 原输出。

**文件实测**　重新打开 flight.blend，F25、F65 的 RGB 解码值分别与留档帧一致。默认命令复跑的 flight.mp4 和 guide.mp4 的 SHA-256 均与留档一致。H3 单次推理记录 282.75 秒。四片均通过 FFmpeg 解码，Chrome 已测播放、变速、逐帧、同帧切换和窄屏宽度。

**动作观察**　H3 保留起始展翼和总体转向，呈现的依然是简模的造型和色块。在 F70–73 附近，快速掠镜表现为相邻两张近似停住，随后跳到下一姿势。两片缩至 160 × 90，取 8 位灰度相邻帧平均绝对差，F70→71、71→72 分别为 Blender 43.70、51.92，H3 1.92、72.50。F78–79 的后翼轮廓在 H3 中变成连续色带。简模本身在近处仍有明显多边形折面，转侧时两对翼互相遮挡。

**后续建议，未定稿**　把易变形的高速翻滚留在三维时间线上，先在展翼、收翼、侧脸三处做赛璐璐造型修正。若继续使用 H3，优先试短段姿势之间的翼尖和尾部余动。预演还没有确定为处决方案。

## 转肩拨环原画 v001

[查看原画](../assets/character/execution/keyframes/v001/sweep.png) · [绘制提示词](../tools/execution/keyframes-v001.md)

**用户方向**　先画出手一帧。以 [Astra 设定 v003](../design/character/v003.png) 为画风参照，保留认真柔和的神态。

**本次试稿**　取转肩后指尖擦过主环的一瞬。低机位，近手向右上伸，后手向左下展开，宽袖扫过前景。用大块浅紫发束和白袖表现转动惯性。星轨用于标示接触位置和构图，未校准八环几何。静态候选，未选定，未改动 v020。

## 拉远归掌 v020

**2026-12-13 用户结论**　v020 合格，留作[完整制作流程参考](../tools/execution/fl2va-v020.md)。后续接入时左下角显示实际斩杀卡牌名，右侧展示同一张卡。此处仍保留样片原貌。画风过于精细，需回到设定图的赛璐璐平涂。起手和收尾都需要更有冲击力的角色动作。现阶段讨论方向，动作分镜尚未确定。

**逐帧观察**　v020 整片 F94 仍有脸，F100 已转到双手。触环、加速、扩张一路到敌人，肩背和重心都在画外。回看参考普通 A96、108、122、130，能看到近处的手、全身蓄势、冲向前景的衣袖和眼睛。塔罗 C0、12、26 的卡牌从盖满镜头到头侧，再到身前。射击 C4、14、28 从满屏头发到回头，再到收势。普通 C5–20 的大块发束扫过后露出回身姿势。以上参考帧按各段从零计数，30 fps。

**下一轮建议，未定稿**　保留认真柔和的眼神。先画出准备、发力、收势三张剪影，确认看得清肩线变化、手的路径和衣发惯性。再拿同一姿势按 v003 的发束分面、袖口色块、金边亮面画一张彩稿，核对与海报的协调性。通过这两项再做动作短片。避免直接用 v020 的精绘成帧当下一版画风母稿。

[循环海报](../assets/character/execution/fl2va/v020/loop.mp4) · [命中至归掌](../assets/character/execution/fl2va/v020/ending.mp4) · [整片](../assets/character/execution/fl2va/v020/joined.mp4) · [逐帧对照 v019](../design/GPT-execution-fl2va-v020.html) · [合成脚本](../tools/execution/fl2va-v020.mjs)　整片和命中段含快速闪光，单看循环可以跳过。

**用户方向**　归掌时镜头再拉远，双角完整入画，循环借鉴参考片的横栏设计。参考录像中，塔罗和射击的白色顶栏在人物背后，左下的斜题签在人物前面。

**试片设计**　F0–168 保留 v019 的战场、日蚀、放射与三帧白场。F169–206 从近脸拉到胯上，随收指、睁眼让八环落到掌前。白色月相栏从上方滑入，角尖叠在栏前。「星归掌心」题签从左侧入画，与袖后移动的星纹斜带呼应。F207–358 循环两次呼吸，八环、日轮刻度和斜带各走完一轮。横栏文案、题签和布局为本版尝试，未选定。参考作品只用于观察构图。

**本机复跑**　v019 的空掌画稿本身裁掉了角尖。本次用 v007 的 gather 和 unfold 作参考，补画[归掌远景](../assets/character/execution/fl2va/v020/settle.png)。用 [fl2va.py](../tools/execution/fl2va.py) 分别运行 [return-wide](../tools/execution/fl2va-return-wide.api.json) 和 [vigil-wide](../tools/execution/fl2va-vigil-wide.api.json)。前者从 v005/intent.png 拉远到 v020/settle.png，后者首尾都用 settle.png。沿用 MiniMax H3 FL2VA INT8、Turbo 8 步、1024 × 576、各 39 帧。复用两段原片时在仓库根目录执行 `node tools/execution/fl2va-v020.mjs .godot/fl2va/review20`，使用新输出目录。合成使用本机 Georgia、Arial 和 Microsoft YaHei 字体。[共享合成](../tools/execution/fl2va-ending.mjs) 处理人物遮罩、掌心跟踪和白场，各版独立设置轨迹与背景。

**文件实测**　1280 × 720，24 fps，无声。整片 359 帧，收尾 140 帧，循环 152 帧。按输出分辨率测量循环使用的 38 张人物原帧，两侧角尖均距画面顶部约 56 px。按 v019 同法测循环首尾灰度平均绝对差约 4.98，片内最高约 5.43。共享逻辑拆分后重渲 v019 三片，SHA-256 均与留档一致。Chrome 已测播放、逐帧、变速、循环、V 切整片、E 切海报和 C 同帧对照 v019，390 与 1280 px 宽下无横向溢出。细发仍有少量抠像痕迹。未接入游戏，未测试结算界面。

## 星归掌心 v019

[命中至归掌](../assets/character/execution/fl2va/v019/ending.mp4) · [整片](../assets/character/execution/fl2va/v019/joined.mp4) · [独立海报循环](../assets/character/execution/fl2va/v019/loop.mp4) · [逐帧播放](../design/GPT-execution-fl2va-v019.html) · [合成脚本](../tools/execution/fl2va-v019.mjs)　命中含黑白闪帧，独立海报跳过闪光段。

**用户方向**　沿用 v018 命中，研究爆开后的白场交接与收尾。v019 的镜头、白场时长和海报样式为试作，尚未选定。

**参考观察**　普通、塔罗、射击的本地回放在命中结束时均能看到白场，紧跟着是收尾影片。普通先露发丝，塔罗和射击带出人物与海报。脚本中开启闪帧时，48 帧命中末三帧显示白色，随后切到 VID_C，有等待条件时从 C 末尾转入 HOLD。关闪帧或缺片时另有分支。旧回放以 30 fps 计，播放器交接可能增减白帧。

**本版分镜**　按 24 fps，从零起算。

| 整片 | 画面 |
|---|---|
| F0–162 | 复用 v018 的生成与合成参数，保留战场、拨环、日蚀、碎裂和放射。 |
| F163–168 | 放射退去时铺白，F166–168 保持暖白 0.125 秒，去掉旧版黑底星芒。 |
| F169–206 | 白场渐退，F177 完全露出近景。闭眼收指，镜头拉远，星点在掌前重组为两主六辅八环。日轮回到身后，配月相刻度和星图。 |
| F207–358 | 动态海报，发丝、眨眼和呼吸播放两遍，八环和底图走完一轮。独立片 152 帧，末尾回到循环起点。 |

**本机生成与复跑**　使用已有的空掌画稿 [intent](../assets/character/execution/fl2va/v005/intent.png) 和 [gather](../assets/character/execution/fl2va/v007/gather.png)。MiniMax H3 FL2VA INT8，1024 × 576，Turbo 8 步，两段原片各 39 帧。归掌工作流 [return](../tools/execution/fl2va-return.api.json) 从 intent 至 gather，循环工作流 [vigil](../tools/execution/fl2va-vigil.api.json) 首尾均为 gather。使用 [fl2va.py](../tools/execution/fl2va.py) 离线跑图，参数与 [v007](../tools/execution/fl2va-v007.md) 相同，按对应端点设置 `--first` 与 `--source`。复用留档影片时从仓库根目录运行 `node tools/execution/fl2va-v019.mjs .godot/fl2va/review19`，输出目录应为新目录。人物遮罩、眼部保护与手部轨迹仅为本轮影片校准。

**文件实测**　1280 × 720，无声，整片 359 帧约 14.96 秒，收尾预览 140 帧约 5.83 秒，海报 152 帧约 6.33 秒。三段解码通过，重渲染 SHA-256 一致，复跑 v018 两片校验未变。循环片缩至 320 × 180 后按 8 位灰度算相邻帧平均绝对差，首尾约 6.85，片内最高约 7.27。预览页按 V 切换整段与短片，按 C 对照旧版尾部，按 E 单看循环。发丝边缘仍有细微抠像痕迹。未叠加战斗数字或结算文字，未接入游戏或测试退出逻辑。

## 日蚀去闪光 v018

[末尾 3 秒](../assets/character/execution/fl2va/v018/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v018/joined.mp4) · [逐帧对照 v017](../design/GPT-execution-fl2va-v018.html) · [合成脚本](../tools/execution/fl2va-v018.mjs)

**用户方向**　去掉日蚀合相时轮缘的闪光。本版关闭日轮左上角的四角光斑、局部辉光和横向光带，保留日冕、刻度及中心星芒。尺寸、时序沿用 v017。

**文件实测**　24 fps，无声，含黑白闪帧。短片 F42 按 C 可对照 v017。两段均可解码，v017 和 v018 重建校验与留档一致。未接入游戏。

## 日蚀缩小 v017

[末尾 3 秒](../assets/character/execution/fl2va/v017/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v017/joined.mp4) · [逐帧对照 v016](../design/GPT-execution-fl2va-v017.html) · [合成脚本](../tools/execution/fl2va-v017.mjs)　含快速明暗变化与黑白闪帧。

**用户方向**　缩小日蚀和敌人。试作将日轮、金边、刻度、甲虫及裂开的碎片按 v016 宽高的 80% 绘制，合相时占画面积约为原来的 64%。中心、四角星、八环收放、碎片飞行距离和放射范围不变。比例尚未选定。

**文件实测**　无声，24 fps，整片 174 帧，短片 72 帧。用 `node tools/execution/fl2va-v017.mjs .godot/fl2va/review17` 在新目录复跑。两段均可解码，重复渲染 SHA-256 一致，v013–v016 八段重建校验与留档一致。逐帧页停在短片 F42 按 C 可对照合相尺寸。仅演示单只甲虫，未接入游戏。

## 黑底日蚀 v016

[末尾 3 秒](../assets/character/execution/fl2va/v016/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v016/joined.mp4) · [逐帧对照 v015](../design/GPT-execution-fl2va-v016.html) · [合成脚本](../tools/execution/fl2va-v016.mjs)　含快速明暗变化与黑白闪帧。

**用户方向**　日蚀背景暗到看不出紫色。整片 F130–150（短片 F28–48）的天空与暗盘使用中性黑灰，远处星点压暗，保留日轮暖光、甲虫与八环的配色和 v015 的收放时序。F151 起沿用原有放射与收尾。尚未选定。

**文件实测**　无声，24 fps，整片 174 帧，短片 72 帧。用 `node tools/execution/fl2va-v016.mjs .godot/fl2va/review16` 在新目录复跑。两段均可解码，重复渲染 SHA-256 一致，v013–v015 六段重建校验与留档一致。逐帧页停在短片 F42 按 C 可对照合相底色。仅演示单只甲虫，未接入游戏。

## 八环收放 v015

[末尾 3 秒](../assets/character/execution/fl2va/v015/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v015/joined.mp4) · [逐帧对照 v014、v011](../design/GPT-execution-fl2va-v015.html) · [合成脚本](../tools/execution/fl2va-v015.mjs)　含快速明暗变化与黑白闪帧。

**用户方向**　切到敌人后，四角星和八环逐渐缩到中心消失。日蚀完成后两者再迅速放大，八环越过屏幕边缘。v015 尚未选定。

**试作参数**　F130 起中心星光和八环一起收拢，环面缩至甲虫身前时露出后半圈。F143–145（短片 F41–43）中心星、辉光和八条轨道全部隐去，保留日轮金边和边缘闪光。F146 从中心重新展开，F149–150 剪影裂开，F151 开始全屏放射。环面随半径增大转向镜头，F154（短片 F52）八条轨道均已出画。收尾不再补画椭圆轨道。

**文件实测**　无声，24 fps，整片 174 帧，短片 72 帧。用 `node tools/execution/fl2va-v015.mjs .godot/fl2va/review15` 在新目录复跑。两段均可解码，重复渲染 SHA-256 一致。共用绘制函数调整后复跑 v012–v014 的六段影片，均与留档一致。逐帧页按 C 对照 v014，按 E 对照 v011，按 V 切换本版长短片。仅演示单只背石甲虫，未接入游戏，归掌与循环待做。

## 暗场日蚀 v014

[末尾 3 秒](../assets/character/execution/fl2va/v014/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v014/joined.mp4) · [逐帧对照 v013、v011](../design/GPT-execution-fl2va-v014.html) · [合成脚本](../tools/execution/fl2va-v014.mjs)　含快速明暗变化与黑白闪帧。

**用户方向**　日蚀时用暗色背景，敌人炸开后再铺放射线。担心少一次爆发。本版试用局部冲击和全屏放射表现两拍，尚未选定。

**试作参数**　保留 v013 的 F0–129 和 F152 起的彩色拼贴与收尾。整片 F130 起在暗色星空上收紧八环，F132–133（短片 F30–31）停两帧，日轮边缘闪亮，八环略微回弹。F144 双盘同心。F149–150（短片 F47–48）甲虫与暗盘沿八道缝隙裂开。F151（短片 F49）第一次出现全屏黑白放射，下一帧铺开彩色拼贴。

**文件实测**　无声，24 fps，整片 174 帧，短片 72 帧。用 `node tools/execution/fl2va-v014.mjs .godot/fl2va/review14` 在新目录复跑。两段均可解码，重复渲染 SHA-256 一致。提取共用日蚀绘制函数后复跑 v013，两段校验与留档一致。逐帧页按 C 对照 v013，按 E 对照 v011，按 V 切换本版长短片。仅演示单只背石甲虫，未接入游戏，归掌与循环待做。

## 八环日蚀 v013

[末尾 3 秒](../assets/character/execution/fl2va/v013/strike.mp4) · [战场到原位爆开](../assets/character/execution/fl2va/v013/joined.mp4) · [逐帧对照 v011、v012](../design/GPT-execution-fl2va-v013.html) · [合成脚本](../tools/execution/fl2va-v013.mjs)　含快速明暗变化与黑白闪帧。

**用户方向**　喜欢 v011 的双圆合相。八环围绕敌人，日蚀后原地爆开。调整拼贴位置，降低画面与特写的清晰度。当前试片尚未选定。

**试作参数**　沿用 v010 的 F0–129。两次放射和收尾星芒共用中心（682, 354）。下表帧号从零起算。

| 整片 | 短片 | 画面 |
|---|---|---|
| F130–135 | F28–33 | 星核对接甲虫身前的星芒，第一次放射，亮盘和八环出现。 |
| F136–148 | F34–46 | 暗盘从右侧合入亮盘。八环以两条主环和六条辅环分前后绕行。F144 双盘同心，金边左上闪光，星核重新增亮。 |
| F149–165 | F47–63 | 第二次放射，甲虫剪影沿八个方向原地碎开。左上战场三格、左下眼神与右上指尖压为三色，缩小采样，放射线压过拼贴边缘。 |
| F166–173 | F64–71 | 黑底白星转回金色余光，位置保持不变。 |

**文件实测**　24 fps，无声。整片 174 帧，7.25 秒。短片 72 帧，3 秒。用 `node tools/execution/fl2va-v013.mjs .godot/fl2va/review13` 在新目录复跑。两段均可解码，重复渲染 SHA-256 一致。抽出[共用绘制函数](../tools/execution/fl2va-impact.mjs)后复跑 v012 两段，校验与留档一致。逐帧页实测按 E 对照 v011，按 C 对照 v012，按 V 切换本版长短片。只演示单只背石甲虫，未接入游戏，归掌与循环待做。

## 双段命中 v012

[末尾 3 秒](../assets/character/execution/fl2va/v012/strike.mp4) · [从战场到远星](../assets/character/execution/fl2va/v012/joined.mp4) · [逐帧对照 v011](../design/GPT-execution-fl2va-v012.html) · [合成脚本](../tools/execution/fl2va-v012.mjs)　含快速明暗变化和黑白闪帧。

**用户方向**　试做两次放射，中间短暂回到暗场。拼贴画面和刻度符号融进放射线。v011 B 的独立图标不再沿用。v012 尚未选定。

**试作参数**　保留 v010 的 F0–129，画面为 1280×720。下表帧号从零起算。

| 整片 | 短片 | 画面 |
|---|---|---|
| F130–139 | F28–37 | 星核接剪影，双主环交会，F134 在甲虫身上（760, 365）第一次放射。沿两条切线错开四块剪影。 |
| F140–146 | F38–44 | 7 帧暗场，岩块浮起，八环向内收，甲虫被压扁，远星亮起。 |
| F147–165 | F45–63 | F147 黑白闪帧，第二次放射中心移到（991, 134）。甲虫沿弧线翻转缩小。左上三格取自开场 F0，斜条取自 F80 眼神和 F105 指尖。分色后与月相、刻度、网点一起展开。 |
| F166–173 | F64–71 | 远星在黑底上闪烁，金色星轨收尾。 |

**文件实测**　无声，24 fps。整片 174 帧，7.25 秒。短片 72 帧，3 秒。用 `node tools/execution/fl2va-v012.mjs .godot/fl2va/review12` 在新目录复跑。两段均可解码，重复渲染校验一致。抽出共用甲虫轮廓后重建 v011 四段，SHA-256 均与留档一致。逐帧页按 C 对照 v011 星蚀，按 V 切换新版短片和整片。单只甲虫为手绘简化轮廓，未接入游戏实时目标，未制作归掌与循环。

## 星蚀命中 v011

[左右同步对照](../assets/character/execution/fl2va/v011/compare.mp4) · [A 星蚀全段](../assets/character/execution/fl2va/v011/joined.mp4) · [逐帧切换](../design/GPT-execution-fl2va-v011.html) · [合成脚本](../tools/execution/fl2va-v011.mjs)　含快速明暗变化。

**用户方向**　保留 v010 边加速边扩张的八环。试做命中，对照独立贴纸与星图两种处理，尚未选版。

**参考观察**　愚者普通、塔罗和射击的命中段都短暂停住剪影，再铺开放射条纹与前景图形。三套命中图只用于观察时序，没有带入试片。

**试作**　沿用 v010 的 F0–129。按开场左侧背石甲虫的外形重绘剪影。F130–132 反色停三帧，给甲虫留一道纸白剪边。八环向星核交会，暗面掠过圆盘，F144 星芒展开。甲虫沿八道切线碎开，壳顶、眼睛和足尖等位置的亮点连成星座。B 在同一动作上加月牙、王冠、环行星和八芒星，随碎片飞出画面。建议保留 A，让视线从剪影自然落到星座。

**文件实测**　24 fps，无声。A 全段 174 帧，7.25 秒。两版短片和并排对照均从 F102 开始，72 帧，3 秒。逐帧页按 C 同帧对照 A 与 B，按 V 切换短片与 A 全段。用 `node tools/execution/fl2va-v011.mjs .godot/fl2va/review11` 在新目录复跑。v010 两段与 v011 四段重建影片的 SHA-256 均与留档一致。只演示单只甲虫，未接入游戏实时目标，归掌和循环待做。

## 八环扩张 v010

[末尾 2.5 秒](../assets/character/execution/fl2va/v010/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v010/joined.mp4) · [与 v009 对照](../design/GPT-execution-fl2va-v010.html) · [合成脚本](../tools/execution/fl2va-v010.mjs)

**用户方向**　星象仪旋转时逐渐扩大半径，再提高转速。

**试作参数**　F102 触环后八条轨道向外展开，F109 转速达到待机的 30 倍，F129 半径增至初始的 2.25 倍。扩张只作用于轨道，星核和线宽沿用原有尺寸。缩短高速拖影并扩大手指遮挡的采样范围。F130 反色命中，镜头推进和命中时刻沿用 v009。按 C 可在 F124 对照同一构图。

**文件实测**　整片 148 帧，约 6.17 秒，短片 60 帧，24 fps，无声。用 `node tools/execution/fl2va-v010.mjs .godot/fl2va/review10` 在空目录复跑。已核对 v009 两段重建影片的 SHA-256 与留档一致。新参数仅用于离线试片，未选定，未接入游戏。

## 八环高速旋转 v009

[末尾 2.5 秒](../assets/character/execution/fl2va/v009/strike.mp4) · [战场到命中](../assets/character/execution/fl2va/v009/joined.mp4) · [与 v008 对照](../design/GPT-execution-fl2va-v009.html) · [合成脚本](../tools/execution/fl2va-v009.mjs)

**用户方向**　延长拨环后的高速旋转。试片加了 12 帧（0.5 秒），具体时长尚未选定。

**试片实测**　F102 触环，F109 达到待机的 18 倍转速。全速保持 21 帧（0.875 秒），v008 为 9 帧。手部收势和镜头对中放缓，八环和星尘按原速度继续运动。最后推近速度不变，F130 切反色，沿用 18 帧命中。整片 148 帧，约 6.17 秒，短片取 F88–147。24 fps，无声，未接入游戏。按 C 对照同一时刻。可用 `node tools/execution/fl2va-v009.mjs .godot/fl2va/review09` 在空目录复跑。

## 拨环命中 v008

[战场到命中](../assets/character/execution/fl2va/v008/joined.mp4) · [末尾两秒](../assets/character/execution/fl2va/v008/strike.mp4) · [逐帧对照](../design/GPT-execution-fl2va-v008.html) · [合成脚本](../tools/execution/fl2va-v008.mjs)

**用户方向**　指尖拨动星象仪，八环高速旋转后直接切入分镜的反色命中画面。去掉 v007 的抬眸、收手和展臂。保留 v006 拨环之前的垂眸和掠崖上摇。

**本轮试作**　整片 136 帧，约 5.67 秒。短片从整片 F88 开始，共 48 帧。均为 1280 × 720、24 fps，无声。含一次从暗到亮的切换，对照页默认不循环。

| 整片 | 短片 | 画面 |
|---|---|---|
| F0–102 | F0–14 从垂眸开始 | 沿用 v006 的场景与掌心定位。整片 F102 指尖触环。 |
| F103–117 | F15–29 | 沿用 H3 手部原片。环速按平滑曲线升至待机 18 倍，用多次取样保留转动拖影。运镜将星核对到 (654,338)，末帧把亮点拉成四角星。 |
| F118–135 | F30–47 | 同点切至暖白底深紫四角星。头三帧定住，随后金轨回转，十六块带切面的紫色碎片向外散开。 |

**范围与复现**　速度、触环至反色的 16 帧间隔和反色持续时间为试作参数。命中沿用[分镜 v003](../assets/character/execution/storyboard/v003/return.png) 的抽象构图。未取实战敌人轮廓，尚未做归掌、结算循环或游戏接入。从仓库根目录执行 `node tools/execution/fl2va-v008.mjs .godot/fl2va/review08` 可在空目录复跑，已验证 v006 重建影片哈希保持一致。

## 抬眸展臂 v007

[新段](../assets/character/execution/fl2va/v007/gesture.mp4) · [从战场开始](../assets/character/execution/fl2va/v007/joined.mp4) · [逐帧与原片对照](../design/GPT-execution-fl2va-v007.html) · [画稿与复现](../tools/execution/fl2va-v007.md)

**用户方向**　接 v006 拨环，视线从掌心抬起，看向前方。短暂停在映有星轨的眼睛，再拉回半身，收手到腰际，双臂打开。星核始终随托掌，背后八环投影展开。人物动作与运镜用本机 H3，星象仪和星流另行合成。

**试片实测**　新段 88 帧，约 3.67 秒。合片 210 帧，约 8.75 秒。均为 1280 × 720、24 fps、无声。前 122 帧逐帧解码摘要与 v006 一致。对照页默认看新段，按 C 看整段，V 看对应原片。

| 新段 | 合片 | 动作 |
|---|---|---|
| F0–18 | F122–140 | 上手撤开，镜头从指尖移向垂眸侧脸，星象仪随掌出画。 |
| F19–30 | F141–152 | 短暂眨眼后抬眸，金色星轨在虹膜中旋转。 |
| F31–49 | F153–171 | 拉回半身，托掌重新入画，另一只手收在腰侧。 |
| F50–87 | F172–209 | 两臂沿对角线展开，衣袖与发尾扬起。F55 起投影从星象仪处展开，两条主环和六道辅环绕到身后。 |

**制作取舍**　[首次拉远试验](../assets/character/execution/fl2va/v007/spread.mp4) 仅在中间引导收手姿势，模型很快跳过。成片改用收手稿衔接两段。拉远时对五帧唇形做了局部修正，快速移镜中仍有短暂的面部和手指细节变软，展臂时指尖一度靠近右侧画边。新段未选定，尚未做交会命中、归掌和结算循环。未接入游戏。

## 碎岩入镜 v006

[成片](../assets/character/execution/fl2va/v006/joined.mp4) · [逐帧与两版对照](../design/GPT-execution-fl2va-v006.html) · [推进原片](../assets/character/execution/fl2va/v006/dive.mp4) · [复现与剪辑](../tools/execution/fl2va-v006.md)

**用户方向**　撤掉扩散的星环换景。战场岩块碎裂上浮时，底下的坍缩战场影片已经开始播放。镜头下探和拉近交给视频模型，改善 v005 石台两侧笔直的轮廓。

**试片实测**　1280 × 720、24 fps、122 帧，约 5.08 秒，无声。按 V 看推进原片，按 C 对照 v005。旧版前半段按关键动作近似对齐，鞋尖以后的镜头逐帧对齐。

| 成片帧号 | 画面与来源 |
|---|---|
| F0–15 | 截图下的 MiniMax H3 影片从第一帧开始推进。角色周围率先露出，地面裂口分开，碎岩往外上方漂浮。 |
| F16–25 | 紫色天光照亮断层，碎块退尽。衣发被风带起，镜头沉到崖外。 |
| F26–39 | 越过原片 F26–27 的遮挡和重影，沿破碎岩壁向鞋尖逼近。 |
| F40–45 | 鞋面露出，缩短原片末尾停顿，F45 用共用鞋尖画稿接 v005 上摇。 |
| F46–121 | 保留原有上摇、垂眸、拨环。F66 仰拍，F85 看掌心，F102 指尖触环。 |

**限制**　地面碎裂与界面退场仍按 0.2.52 截图排布。生成远景的五官和星象仪会变软，F25–26 有一次快速跳接，近景八环仍用原绘制函数。尚未选定，未做展臂、命中和归掌，未接入游戏。

## 掠崖上摇 v005

[成片](../assets/character/execution/fl2va/v005/joined.mp4) · [逐帧与相机高度](../design/GPT-execution-fl2va-v005.html) · [复现与画稿](../tools/execution/fl2va-v005.md)

**用户方向**　保留战场远景，把星蚀遗迹、坍缩的战场、无尽星渊串起来。关注普通与塔罗开头的高低变化。以下路径为新试作，尚未选定。

**试片实测**　1280 × 720，24 fps，129 帧，5.375 秒，无声。与 v004 等长。对照页按 C 切到另一版的同一时刻。

| 成片帧号 | 镜头与动作 |
|---|---|
| F0–19 | 从 0.2.52 左侧单人战场截图起步。掌心星环打开，露出同站位的 rig/v040 和星蚀遗迹。 |
| F18–36 | 裂口从右向左展开，浮石升起。取无尽星渊画稿的上部作远景，另建有厚度的石台。 |
| F34–49 | 镜头沿台外侧下探再回升，始终在崖外。角色身高约 2 个场景单位，台面高 0，F41 镜头最低 −0.84。崖沿盖住脚，画面逐渐侧倾。 |
| F50–73 | 越过台面高度，F52 切贴地近景。双脚站稳，视线经裙摆和袖口上摇，短停在仰拍侧脸。 |
| F73–128 | 以仰拍共用帧接第二段。F92 垂眸看向掌心，F109 指尖掠过星象仪左缘，八环加速。 |

**限制**　远景是透视投影的骨骼人物与立体场景，尚未解决从斜下方看人物时的身体厚度。F51–52 鞋跟、裙褶和地面纹理有跳变，上摇中间数帧的衣料有变形。近景为本机生成的两段影片，手部遮挡按本片校准。未做展臂、交会命中或归掌，未接入游戏。

## 处决远景 v001

[同站位切换](../design/GPT-execution-scene-v001.html) · [四格对照](../assets/character/execution/scene/v001/compare.jpg) · [画稿与复现](../tools/execution/scene-v001.md)

**用户方向**　处决环境换掉王城露台，贴近游戏战场和本 Mod 的画风。先比较三套静态远景，未选定。

**本轮试作**　以 0.2.52 左侧单人实战为参照，三套预览共用同一帧 rig/v040、同一相位的八环和同一脚点，角色占画高约 28%。预览只展示人物与环境。实战截图保留了敌人和界面。

- [A 星蚀遗迹](../assets/character/execution/scene/v001/ruins-astra.png) 保留树根、藤蔓石柱和完整地面。
- [B 坍缩的战场](../assets/character/execution/scene/v001/collapse-astra.png) 左侧站位不变，右侧断开，柱石悬浮。
- [C 无尽星渊](../assets/character/execution/scene/v001/starfall-astra.png) 保留脚下石台，星轨延伸至暗色天体下方。修订了初稿石台过低的问题。

**后续试验**　[掠崖上摇 v005](#掠崖上摇-v005) 用 A 接战场，B 的浮石表现失重，再用 C 的留白承接近景。v004 影片保持原样。

## 战场入镜 v004

[试片](../assets/character/execution/fl2va/v004/joined.mp4) · [对照页](../design/GPT-execution-fl2va-v004.html) · [复现与空露台画稿](../tools/execution/fl2va-v004.md)

**用户方向**　从战场远景开始，让角色所在位置接得上近景。v003 的九成画高全身构图用作中间交接位置。

**本轮试作**　以 [0.2.52 实战截图](../assets/game/0.2.52/battle.png) 为开场，角色在画面左侧近四分之一处，身高约占 28%。整段 1280 × 720、24 fps、129 帧、5.375 秒，无声。

- F0–7 留出战场对照，F8–22 从掌心展开椭圆星环遮罩，露出同站位的待机骨骼和空露台。
- F14–43 用 rig/v040 继续待机和托掌，镜头加速推进。F44 对上 v003 的首帧，保留五图版的眼神和稳定后的远景。
- F100 起接手部特写，F109–112 上手挡住部分星轨，F115 左右指尖拨环。掌心八环由原有绘制函数另外合成。

**限制**　这是按一张截图标定的离线预览。骨骼与影片交接时，发尾、肩部和裙褶仍能看出画法变化。实际触发时刻、不同站位、联机、展臂与命中都没有接入。遮罩和节奏尚未选定。

## FL2VA 推镜试片 v003

[稳定版连看](../assets/character/execution/fl2va/v003/joined.mp4) · [多关键帧同帧对照](../design/GPT-execution-fl2va-v003.html) · [生成与剪辑记录](../tools/execution/fl2va-v003.md)

**用户反馈与核对**　保留 v002 近景的认真神态，起点收近，处理推进时的模糊和背景右移，试多关键帧。查看了普通、射击、塔罗三段 A 片的 1920 × 1080 原始首帧。人物小，局部放大后眉眼和嘴的细节都有限。仅凭成片无法确认参考作者采用的生成方式。

**工作流实测**　沿用本机 FL2VA INT8、8 步、种子 30261。每条原片为 1024 × 576、24 fps、56 帧。两条均从占画高约九成的[全身](../assets/character/execution/fl2va/v003/stance.png)推到 v002 的[眉眼](../assets/character/execution/fl2va/v002/glance.png)。五图版在同一次生成中加入 F10 中远景、F16 半身、F32 胸像三张引导。只用首尾版去掉这三张，保持首尾画稿、采样设置与文字提示一致。

| 原片 | 本机执行时间 | 观察 |
|---|---:|---|
| [五图引导](../assets/character/execution/fl2va/v003/multi.mp4) | 347.08 秒 | F0–16 柱子和穹顶几乎静止。前几帧小脸仍略软。F32 前后加速，F38 左右停在眉眼和掌心同框。 |
| [只用首尾](../assets/character/execution/fl2va/v003/pair.mp4) | 301.30 秒 | F12–16 胸前菱形饰件变成细碎花纹，F26 左右已贴近眉眼。脸也比 v002 远景清楚，近景停留更长。 |

**成片处理**　五图生成仍有背景横移。按穹顶附近特征点的逐帧光流估计，F16–24 原片向右移动约 60 像素。对 F17–36 单独稳定右侧城景后，同一区间的水平位移小于 1 像素。保留左柱退出、山脊和栏杆下移以及远景虚化。后段散景淡回原片，袖口旁仍可能有轻微接缝。F56 起沿用 v002 的手部镜头，F65–68 上手短暂遮住托掌。整条 85 帧，3.54 秒，无声。试片尚未选定，未合成掌心八环或接入游戏。

## FL2VA 推镜试片 v002

[新版连看](../assets/character/execution/fl2va/v002/joined.mp4) · [逐帧对照与四张画稿](../design/GPT-execution-fl2va-v002.html) · [工作流、剪辑和画稿提示词](../tools/execution/fl2va-v002.md)

**用户反馈与核对**　v001 分段版的脸看不清，远景右侧的星象仪在推进中移动。分段版 F31–32 的左上与右下各出现一段铜环，对应 [lead3 左上格](../assets/character/execution/storyboard/v003/lead3.png) 原有的前景。整片末帧 F72 已转到手部。

**本轮试作**　重画远景、半身、脸与掌心同框、双手四张底图。去掉右侧陈设和角落的铜环，留下地砖嵌线。中间增加脸部近景，神态参考《望月星逸》。本机仍用 v001 的 INT8 模型、8 步与种子 30261，三段均原生 1024 × 576、24 fps，无声。下列耗时沿用 v001 口径。

| 原片 | 帧数 | 耗时 | 观察 |
|---|---:|---:|---|
| [露台到半身](../assets/character/execution/fl2va/v002/advance.mp4) | 56 | 186.37 秒 | 前半程人物小，五官仍软。原片 F20–21 顶边闪过黄色光斑，剪辑版用 F19 同位置天空覆盖。 |
| [推到眉眼](../assets/character/execution/fl2va/v002/focus.mp4) | 39 | 134.44 秒 | 约 F12 起能读到眉眼，F23 可看清瞳孔和嘴唇。发梢与流苏继续摆动。 |
| [移向双手](../assets/character/execution/fl2va/v002/reach.mp4) | 39 | 134.04 秒 | F10–13 上手从下方入画，短暂遮住托掌。F16 后双手拉开。 |

**剪辑与范围**　共 91 帧、3.79 秒。F35 收到半身，F36 接第二段，F54 适合检查眼神，F62 进入第三段。合成片 F71–74 手部有重叠，后续需处理八环的前后遮挡。 仍为独立试片，暂未叠加掌心八环，未接实战、展臂或命中，尚未选定。

## FL2VA 推镜试片 v001

[逐帧对照](../design/GPT-execution-fl2va-v001.html) · [分段推镜](../assets/character/execution/fl2va/v001/joined.mp4) · [远景直推](../assets/character/execution/fl2va/v001/wide.mp4) · [重跑与提示词](../tools/execution/fl2va-v001.md)

用户希望先试本机 FL2VA。采用 ComfyUI 0.47.5 和 RTX 4060 8 GB，INT8 主模型、FL2V Turbo 8 步、种子 30261。首尾帧通过本机原生节点输入，未调用外部视频服务。下表为本次工作流执行时间，包含模型加载与解码，不含启动 Python 和压制 MP4。

| 镜头 | 尺寸 | 帧数 | 耗时 | 观察 |
|---|---|---:|---:|---|
| [全身到手部](../assets/character/execution/fl2va/v001/push.mp4) | 576 × 320 | 56 | 73.52 秒 | 能看到抬手、袖口转动和柱廊视差。约 F29 两手挨得太近，会挤占星象仪的位置。 |
| 远景直推手部 | 800 × 448 | 73 | 132.18 秒 | 推进连贯，但 F31–39 龙角逐渐消失，肩饰和袖型变化明显。 |
| [远景到全身](../assets/character/execution/fl2va/v001/approach.mp4) | 576 × 320 | 56 | 72.21 秒 | 开头人物占画高约 29%，位置接近战场。尾段停留较久。 |

**剪辑对照**　用同一幅全身画衔接前后段，抽去停留较长处的部分帧，合成 73 帧、24 fps、3.04 秒的分段版。F31 与 F32 之间是剪辑点。比直推版更能保持角色特征，全身处仍能察觉减速。此轮建议优先参考分段版，尚未选定。四条影片都未插帧、未加星象仪或声音。远景是独立的露台画稿，暂未接入实际战场、后续展臂与命中。

## 星轨交会分镜 v003

[八环动态预览](../design/GPT-execution-board-v003.html) · [视频](../assets/character/execution/storyboard/v003/orrery.mp4) · [拨环](../assets/character/execution/storyboard/v003/opening.png) · [展臂至归掌](../assets/character/execution/storyboard/v003/return.png) · [绘制记录](../tools/execution/storyboard-v003.md)

**用户方向**　撤掉 v002 的投掷动作。星象仪沿用游戏八环，拨动后迅速旋转，展臂直接接交会、命中与归掌。重新画了 v002 后半页首格肩臂相接错误的姿势，正面展臂，托掌始终向上。星核留在掌心，命中处的亮点来自主环投影交会。

**试作参数**　1280 × 720、60 fps、384 帧、6.4 秒，无声。人物按八格切换，手指动作由接触亮点提示。掌心调用游戏打包使用的 `orb(t,8,2)`，两主环带星点，六辅环保留金紫色断弧。预览里独立绘制放大的环轨投影，目标仍用石像占位。

| 影片帧 | 节奏 |
|---|---|
| 0–41 | 托掌，按待机速度转动。 |
| 42–119 | 指尖在 F58 触环。到 F82 平滑升至待机的 18 倍，倍率待选。 |
| 120–189 | 先停在眼神，再回到半身。拨环的手收向腰际，掌心八环继续高速旋转。 |
| 190–243 | 两手向相反方向打开，八环的投影向外展开。 |
| 244–283 | 主环交点移至目标中心，六道辅环扫过外围。 |
| 284–301 | 在交点处反色命中，星芒与上一镜亮点对位。 |
| 302–383 | 收回投影，切回托掌。从 F302 至 F360 松回待机转速。 |

根目录运行 `node tools/execution/board-v003.mjs` 生成两页带环分镜和视频，加 `--stills` 只导出静态页。沿用本机 `.godot/rig-analysis` 的 Canvas 和 FFmpeg。已核对整片解码和浏览器跳转、慢放、播放、暂停、全段循环开关与窄屏布局。尚未制作连续人物动画、结算循环或实机接入。

## 星轨交会分镜 v002

历史方案。投掷动作与简化星环已由 v003 取代。

[分镜预览](../design/GPT-execution-board-v002.html) · [起手](../assets/character/execution/storyboard/v002/opening.png) · [动作分解](../assets/character/execution/storyboard/v002/motion.png) · [命中与收尾](../assets/character/execution/storyboard/v002/return.png) · [提示词](../tools/execution/storyboard-v002.md)

**待选方案**　Astra 用指尖拨正星象仪，使两条主环的交点落在对手身上。眼神落稳后才送出掌心的星，直到确认星光收回才松肩。以下按 30 fps 暂排 6.4 秒。预览只在静帧间切换，声音与镜头运动写在旁注。未制作连续动画、结算循环或实机逻辑。

| 帧 | 动作 | 切镜依据 |
|---|---|---|
| 0–20 | 托掌接战场，空手从身侧抬起。 | 星环从掌心展开，沿内缘揭开战场，人物暂时留在原位置。 |
| 21–41 | 托星的手收向胸口，另一手拨动外环。 | 镜头直奔双手，金边翻近，擦过画面切脸部。 |
| 42–59 | 视线落在对手上，指尖暂留在环沿。 | 平视、留白，最后六帧让目光停稳。 |
| 60–101 | 重心略沉，双手分开，托星的手经过眉侧举起，另一手向后下方展开。 | 镜头后退并降低，让双手展开的弧线从头到尾都在画内。 |
| 102–122 | 肩带肘向前，翻掌送星。 | 切侧面，手臂到水平时镜头急停，星继续向右。 |
| 123–137 | 两道环轨落到敌人剪影上。 | 切紫底剪纸，保留星的前进方向。建议按实际敌人位置放置交点。 |
| 138–146 | 四角星撑开，剪影沿星芒分离。 | 象牙白底与深紫星形反转，交点保持不动。 |
| 147–191 | 星缩回掌中，视线停留，肩膀放松。 | 用星心对位切回白边人物，右侧留给结算。之后拟仅循环呼吸、发尾、流苏与环轨。 |

**动作检查**　分解页覆盖主分镜 F48–122，固定视点复核收近、分手、举高、翻掌四个姿势，不增加片长。建议先确认 F42–122 的视线和肢体动作。生成稿的月牙肩饰有换侧或重复，手指与袖口需校准，交点在第六、七格间略有偏移。石像是占位剪影。简画两条主环，正式稿仍需衔接掌心星象仪 v004 的其余六环。浏览器已核对两个视图的格数、帧号、播放、暂停、换格、慢放和窄屏布局。

## Astra 星环起手 v001

[逐帧预览](../design/GPT-execution-v001.html) · [原速带临时音效](../assets/character/execution/v001/astra.mp4) · [四分之一速静音](../assets/character/execution/v001/slow.mp4) · [20 帧分镜](../assets/character/execution/v001/storyboard.jpg)

2026-12-12 用户同意尝试星环方案。首版只做 Astra 的 1.60 秒起手，1920×1080，60 fps，共 96 帧。以下是试作选择，尚未定稿。仅离线预览，未接击杀判断、敌人、命中或收尾。

| 帧 | 动作与镜头 |
|---|---|
| F00–23 | 用现有王城露台底图模拟战场。v040 的呼吸继续播放，抬臂、低头、闭眼；地面放出星盘。 |
| F24–55 | 追踪 `orb_anchor`，八条倾斜圆轨按各自深度透视投影，两条主环带有刻度。外环先冲出画面，城景慢移。 |
| F56–62 | 大环暗面从右侧掠过。近景只在环边扫过的区域露出。 |
| F63–80 | 六张手稿按腕部对齐，拇指最后扣下。掌心星核缩小，握紧时碎光散出。 |
| F81–95 | 抬眼亮瞳，流苏越过竖直位置。面部用闭眼、微睁、睁眼和回摆四张独立画稿，末尾停在近景。 |

首版手型和流苏采用关键画切换，慢放能看见姿势变化的间隔。音效为本地合成的试音，方便核对动作时点。未测试实机不同站位、Lord 或联机。仅使用项目素材与新稿。

在仓库根目录依次运行 `node tools/execution/astra-v001.mjs` 与 `node tools/execution/preview-v001.mjs`。需要现有 `.godot/rig-analysis` 的 Spine、Canvas、FFmpeg 依赖，v040 导出、v020 露台底图和本地 `assets/character/execution/v001/art/`。详见 [绘制与提示词记录](../tools/execution/art-v001.md)。已核对全片解码帧数，Chrome 测试了播放、逐帧、跳转、慢速、循环及静音开关。

### 最初的试镜设计

目标是用一段 1.6 秒的无敌人镜头检验从战斗站姿到近景的交接，以掌心星象仪为锚点。

| 时间 | 画面 | 验收方式 |
|---|---|---|
| 0–0.35 秒 | 截战场、人物和掌心位置。星象仪外环投影铺到地面，原站姿继续呼吸。 | 在不同站位切入，环心始终贴住手。 |
| 0.35–0.95 秒 | 以有前后深度的环轨做近景，镜头穿过外环。近环快速扫出边缘，远处星空只缓慢移动。 | 遮掉光效仍能感到镜头推进，手腕和脸不会一起等比膨胀。 |
| 0.95–1.05 秒 | 让近环的金边和暗面掠过画面，趁遮挡切到新画的低角度掌心与眼神。 | 单步检查遮挡前后环的切线、手势与视线连续。 |
| 1.05–1.60 秒 | 镜头停住，先收指，再让瞳中亮点合拢，发梢与流苏后停。 | 静音看也能读出动作。通过后再决定后续发力与命中。 |

两套衣装可共享镜头路径与命中逻辑，各自准备贴合袖口和发饰的近景。先用本项目素材验证交接，参考片、脚本和音效保持隔离。
