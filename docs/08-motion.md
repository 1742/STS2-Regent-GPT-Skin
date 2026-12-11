# 储君角色动作

新版十种主动作已随 0.2.0 接入并完成单人离线实测，联机待验证，见 [09 实战接入](09-game.md)。以下分版本记录保留各次制作时的预览和接入状态。

旧立绘曾选用 v007 响指和 v010 受击。游戏包 0.1.9 日常采用 v010，保留 v007 的待机和响指。死亡采用 v015 动作和白色星屑消散。下方带星图的本地预览保留作历史对照。v008 仅作对照。见 [09 实战接入](09-game.md)。

## rig/v015 · 下蹲时的裙褶试作

[左 v014、右 v015 半速对照](../assets/character/rig/v015/preview/compare.mp4) · [完整演出](../assets/character/rig/v015/preview/death.mp4) · [动作九格](../assets/character/rig/v015/preview/motion.png) · [Spine 数据](../assets/character/rig/v015/Spine-v015.zip)

用户反馈 v014 下蹲时像整张纸倾斜。v015 保留原待机、手部、落膝时序和星图。腰侧跟随骨盆，膝边单独弯曲，下摆贴地后继续向后铺开。约 0.53 至 0.65 秒间，站姿裙片渐变到专门绘制的内褶和外裙网格。菱形沿弯曲饰边移动。收窄深色内衬后，补画了露出的尾根。此版仅为本地候选。

在项目根目录运行 `node tools/rig/fall-preview.mjs --drape`，依赖 v014。再运行 `node tools/rig/compare-drape.mjs` 从两版半速视频裁出同步对照。用 `node tools/rig/check-idle-fall.mjs --drape` 核对待机首帧衔接、顶点、绘制顺序和落地定位。仍从待机第 4 秒切入，未接入游戏。

## rig/v014 · 从 v010 抱臂待机进入死亡

[完整视频](../assets/character/rig/v014/preview/death.mp4) · [无特效半速](../assets/character/rig/v014/preview/slow.mp4) · [衔接九格](../assets/character/rig/v014/preview/motion.png) · [拆件与 Spine 数据](../assets/character/rig/v014/Spine-v014.zip)

用户要求优先对齐 v010 的站姿、手型和裙装，暂不接入游戏。完整预览先播放原待机第 2 至第 4 秒，包含呼吸、发尾摆动和一次眨眼，随后进入死亡。半速版从待机第 3 秒开始。第 4 秒是本次预览选择的切入点。

死亡首帧继承该时刻各拆件的实际顶点和绘制顺序。头、后发、尾巴和左右裙片沿用原图。抱臂松开时，原图中搭在袖子上的手指单独跟随手腕，再换为撑地手型。裙摆保留斜襟、菱形饰边及内衬星纹，屈膝后补上原先被腿遮住的布料。手臂、腿和部分腰身仍会切换到死亡专用拆件。沿用 v013 的落地时序和白色天球。

本地 Spine 4.2 骨架含 `idle_loop` 和 `die`。压缩包内保留 parts 和 export，星图、消散和阴影仍由预览脚本合成。重建依赖 v010、v013 及 v006 的拆件坐标。运行 `node tools/rig/fall-preview.mjs --idle`，加 `--poses` 可只生成分镜。

`node tools/rig/check-idle-fall.mjs` 对照 v010 的六个待机时点，检查死亡首帧及落地后的定位。在 720 × 624 透明画布上，原待机第 4 秒与死亡首帧的预乘颜色及透明度差异均未超过 1 个色阶。该结果仅覆盖固定衔接点。任意待机时刻、响指和受击中途切入仍待处理。

## rig/v013 · 独立死亡拆件与白粉笔星图

[完整视频](../assets/character/rig/v013/preview/death.mp4) · [无特效半速](../assets/character/rig/v013/preview/slow.mp4) · [动作九格](../assets/character/rig/v013/preview/motion.png) · [演出六格](../assets/character/rig/v013/preview/poses.png) · [Spine 数据](../assets/character/rig/v013/Spine-v013.zip)

用户选定 v012 的方向，要求单独拆件、连续下跪、扩大外围白色粉笔星图，暂不接入游戏。v013 是本地试作，保留 v010 的游戏骨架和 v012 分镜。

独立骨架含 23 张附件、22 个槽。沿用 v010 的头、闭眼、后发、尾巴和部分服饰，重新绘制关节、手型和裙片。身体用骨骼变换，后发、尾巴、裙里和两片外裙用网格变形。站姿服饰和抱臂手型与游戏待机有差异，尚未制作从待机、响指或受击切入的混合。

以致命一击为零点，完整视频另有 0.38 秒前留白。

| 时间 | 动作 |
|---|---|
| 0–0.4 秒 | 略向后承力，松臂闭眼，近侧手移到胸口，另一手向前探 |
| 0.82 秒 | 后膝落地，前靴保持原位 |
| 0.96 秒 | 掌心撑地，肩膀继续下沉，触地点亮星 |
| 1.17–1.68 秒 | 裙摆先收住，尾尖和长发稍后落定 |
| 约 1.7–4.55 秒 | 暖金排线消散，白色天球收成平面手稿，指下星光最后熄灭 |

外围星图按 v012 线性尺寸的 1.54 倍绘制，前后弧分层，白线叠加固定颗粒和轻微错位的复笔。星图、人物消散和阴影在预览脚本中合成。压缩包仅含透明拆件、Spine 4.2 JSON、图集及身体动作 `die`，末帧保持跪姿。

从项目根目录运行 `node tools/rig/fall-preview.mjs` 重建，附加 `--poses` 可只看关键帧。依赖同下方预览。运行 `node tools/rig/check-fall.mjs` 用 Spine 运行时每 0.01 秒检查顶点、绘制顺序及前靴、落膝后小腿、撑地后手掌的位置。已通过本地检查，未验证游戏计时、遮挡或复活。重新打包时保留同级的 parts 和 export 目录。

## rig/v012 · 单膝跪地，天球收成手稿

[视频](../assets/character/rig/v012/preview/death.mp4) · [六格分镜](../assets/character/rig/v012/preview/poses.png) · [松臂](../assets/character/rig/v012/source/release.png) · [跪姿](../assets/character/rig/v012/source/kneel.png)

用户希望致命一击后松开双臂，尝试低头、单膝跪地、一手捂胸一手撑地。星图无需对应天龙座。本版将手稿与防御特效的空间感结合，仍待选定。已安装的 0.1.7 未变。

以致命一击为零秒，视频另有半秒前留白。0.14 秒近侧手捂胸，披肩侧的手向前探。0.66 秒掌心触地，一颗星留在指下。带刻度的天球从身侧展开，人物逐渐化成金色排线。天球收拢到同一平面，留下椭圆焦点、辅助线、边注和改写的角度。约 4 秒时指下最后一点光熄灭。

站姿来自 battle/v012。另两张是新绘的透明概念稿，身体目前直接切姿势。建议先对齐脸、龙角、胸针和前脚，再补松肘、后膝将触地、手掌承重三处过渡。落地后锁掌和前靴，肩再沉一点，发尾和裙摆稍晚贴地，避免全身同步回弹。跪姿可独立拆件换附件，保留 v010 的日常骨架。还需检查龙尾、衣纹和手指的一致性，以及游戏结算遮挡。

在项目根目录运行 `node tools/rig/death-kneel.mjs` 重建预览，或加 `--poses` 只出分镜。依赖同下方动作预览。原图和预览按仓库惯例保存在本地，校验值见资产目录。尚无死亡 Spine 时间线或实机验证。

## v011 · 星图熄灭，死亡分镜提案

[动图](../assets/character/rig/v011/preview/death.gif) · [视频](../assets/character/rig/v011/preview/death.mp4) · [关键姿势](../assets/character/rig/v011/preview/poses.png)

本地探索，尚未选定。以 v010 最初的受击承力为起点，保持抱胸、闭眼垂首，膝部不再回弹。双角之间亮起一颗星，人物从下向上化为星屑，留下天球和星座。刻度与连线依次消失，最后主星熄灭。动作约 3.62 秒，视频前后有留白。

运行 `node tools/rig/death.mjs` 可重建。die-overlay.json 仅含依赖 v010 的身体和眼睑轨道。星图、消散和阴影由预览脚本绘制。暂无独立游戏骨架包、音效或实机验证。

如采用，建议以 NCreature.StartDeathAnim 为死亡确认点。致死受击应从当前姿势衔接，避免重复后仰。免死不消散，复活时恢复身体、阴影和待机。保留原版计时，并检查结算界面实际遮挡时刻、多人倒地和中途复活。

## rig/v010 · 屈膝承力，已接入 0.1.7

[切换新旧版](../design/GPT-hurt.html) · [左旧右新三连对照](../assets/character/rig/v010/preview/revisions.gif) · [新版单次与三连](../assets/character/rig/v010/preview/compare.gif)

用户反馈 v009 上身回弹过强、下身僵直，连击时尤其明显。v010 仍从 v007 派生。胸部后移峰值从 46 降到 17 个骨架单位，取消越过站姿的反弹。髋部向后下方移动，前膝略向前弯，后腿分担重量，靴底保持接地。小腿、裙片和内衬沿同一空间渐变分配辅助骨骼权重，减少接缝错位。

单次受击约 0.19 秒压到最低，0.75 秒站稳。三连仍间隔 16 帧，第二、三击只追加短促震动和少量下沉，最后再恢复。本地三连仍是固定分镜。游戏从末次冲击提取续击片段，每次实际受伤才触发。

运行 `node tools/rig/hurt.mjs --grounded`，依赖见下方 v009。新旧三连对照需要已有 v009 的 triple.mp4。几何检查覆盖待机起点 0、2.7、4、6、8、9.2、11 秒，未发现相对待机的网格翻面，腿部最低采样点偏移小于 0.24 个骨架单位。

## rig/v009 · 抱胸受击，仅本地

[可逐帧对照](../design/GPT-hurt.html) · [单次](../assets/character/rig/v009/preview/single.mp4) · [三连](../assets/character/rig/v009/preview/triple.mp4) · [关键姿势](../assets/character/rig/v009/preview/poses.png) · [检查数据](../assets/character/rig/v009/preview/checks.json)

基于用户选定的 v007，保留其贴图、待机和响指。受击全程抱胸，胸部向后移并略微上提，头先偏后再低下。约 0.09 秒后仰最明显，约 0.17 秒半睁眼，约 0.27 秒恢复正常视线，0.55 秒结束余摆。表情只用已有眼睑附件，没有另画眉毛。裙摆位移较小，避免下摆细网格翻面。

两段预览均为 60 fps、2 秒。第 24 帧开始受击。右侧在第 40、56 帧再受击，间隔约 0.267 秒。身体在同一待机相位上叠加反应，新冲击开始时保留上一次的残余位移，并在 0.09 秒内平滑衰减。视频循环时回到预览起点。

导出中新增单次 hurt 和固定间隔的 hurt_triple。预览按采样时间把受击姿势应用在持续的 idle_loop 上，睁眼后交还待机眨眼。三连为预先计算的动作对照，未实现游戏任意时刻重入、与响指同时触发或格挡判断。没有修改 0.1.6。

运行 `node tools/rig/hurt.mjs` 重建。依赖 v007、已有 rig-analysis 下的 Spine、Canvas 和 FFmpeg。加 `--poses` 仅生成姿势表，`--audit` 只做几何采样（仍写骨架导出），可用环境变量 HURT_PHASE 改待机起点。检查中的 foot 是相对同相位待机的腿部最低顶点位移，flips 是相对待机的三角形朝向变化次数，border 是渲染边界非透明采样数。几何检查不代替游戏内验证。

## rig/v008 · 抱胸过渡优化，仅本地

[交互预览](../design/GPT-snap-motion.html) · [单次对照](../assets/character/rig/v008/preview/compare-snap.mp4) · [连发对照](../assets/character/rig/v008/preview/compare-double.mp4) · [关节检查](../assets/character/rig/v008/preview/check.png) · [Spine 资源](../assets/character/rig/v008/Spine-v008.zip)。左右对照中左侧为 v007，右侧为 v008。

起手从原立绘搭在上臂的手型开始，先滑离袖面再抬腕。肘和腕在胸部坐标中分别沿平滑曲线移动，袖长按投影调整。另一只前臂随之略微下沉，手指逐渐露出。收手时先放松手指，腕部从较低的弧线回胸，接近搭臂位置才恢复原来的袖口遮挡。手型仍有离散切换，尤其是扣响与松指处。

保留 0.16 秒扣响及双次 0.40 秒第二响。单次延长至 0.76 秒，双次至 1.00 秒。待机轨道继续播放。双次仍为固定间隔演示，未实现游戏中的任意时刻重入。

在相同待机相位、600×830 离屏画布上，比较切换整臂附件前后各 0.01 毫秒的画面。预乘颜色或透明度差值超过 24 的像素，起手由 2952 降至 618，收手由 2905 降至 531。该指标只反映两处切换，不能衡量整段动作的自然程度。另检查单次、双次事件和结束附件。未接入游戏。

复现依赖 v007 素材、v012 原图及旧版预览。依次运行 `node tools/rig/smooth-snap.mjs`、`node tools/rig/render-snap.mjs --smooth`、`node tools/rig/compare-snap.mjs`。最后一步加 `--check` 可只检查双轨事件与切换差异。归档包含 export 和 parts。

## rig/v007 · 游戏采用的肩侧响指

[单次](../assets/character/rig/v007/preview/snap.mp4) · [连发](../assets/character/rig/v007/preview/double.mp4) · [检查图](../assets/character/rig/v007/preview/check.png) · [Spine 4.2 资源](../assets/character/rig/v007/Spine-v007.zip)

用户选定 B。v007 保留 v006 的完整待机曲线。用 ImageGen 补画 [袖子、躯干与手型](../assets/character/rig/v007/source/kit.png)，结合 v012 原稿注册到胸部。增加肩、肘、腕骨骼。动作期间切换躯干和手臂附件，前臂经过胸前时缩短投影，扣响切换蓄势手和松指手，收手换放松手。抱胸与展开交界仍有附件跳换，建议慢放评审。

- 轨道 0 循环 idle_loop，轨道 1 播放 snap（0.64 秒），0.16 秒发出 snap 事件。结束恢复抱胸。
- snap_double（0.88 秒）演示抬手期间再次蓄势，在 0.16、0.40 秒各触发一次。固定间隔仅用于预览。游戏中再次打击会重新播放单次动作，快速连打的衔接尚未实测。
- 预览视频各 96 帧、60 fps，含 0.25 秒前置待机。短片循环会重置待机相位。星芒只由网页按事件时间绘制，未加入骨架或游戏，无音效。
- 已用 Spine Core 4.2 验证双轨事件次数、有限骨骼坐标和结束附件。渲染检查首尾与同相位待机像素一致。0.1.6 已在游戏中验证待机与单次响指。Spine 编辑器导入尚未验证。

复现时从根目录运行 `node tools/rig/snap.mjs` 和 `node tools/rig/render-snap.mjs`。依赖 v006、v012、本版 kit.png 和现有本地 Node/FFmpeg 环境。重建后若需分发，将 export 与 parts 两目录一同打包并更新资产登记。

## 方案 B · 肩侧响指 v001 · 早期选型记录

[四格](../assets/character/motion/snap/v001/sequence.png) · [与方案 A 同步对照](../design/GPT-snap.html) · [三姿势母图](../assets/character/motion/snap/v001/source/poses.png)

沿用 v012 抱胸起点和方案 A 的松臂方向。披肩侧手抬到脸旁，拇指与中指相抵，扣响后中指落入掌心。约 160 毫秒扣响，星芒示意持续约 65 毫秒，可关闭。收手略过蓄势格。预览仅跳切，无音效或补间。

720p 下手指细节较弱，末帧单看像向右上方指。若采用，建议以肘腕骨骼带动整手，蓄势和扣响用两张手型切换，辅以腕部短促回弹。尚未拆件，未改变游戏包或选定方案。

## 方案 A · 抬手敕令 v001 · 本地选型

[四格对照](../assets/character/motion/command/v001/sequence.png) · [逐帧与慢放](../design/GPT-command.html) · [三姿势母图](../assets/character/motion/command/v001/source/poses.png)

第一格直接取 battle/v012 的抱胸原画。其余三格由 ImageGen 参考原画绘制。披肩侧的手从对侧上臂滑至胸前，向外翻腕，再转掌向下，以两指示意目标。另一臂放低并留在腰前。只研究上半身。头发轮廓、眉眼和衣饰存在重绘差异，正式版本可继续使用原图对应区域。

按打击约 0.16 秒命中试排，四格在 0、50、100、160 毫秒切换。预览是关键帧跳切，收手暂时倒序，支持方向键和慢放。防御时序尚未适配。评审重点是翻腕幅度、留在腰前的手是否自然，以及小尺寸下两指的方向。未补画遮挡区、未拆件、未改 rig/v006 或游戏包。

## rig/v006 · 三分之四朝右

[播放](../design/GPT-idle.html) · [视频](../assets/character/rig/v006/preview/idle.mp4) · [眨眼检查](../assets/character/rig/v006/preview/check.png) · [摆动相位](../assets/character/rig/v006/preview/phases.png) · [Spine 拆件包](../assets/character/rig/v006/Spine-v006.zip)

用户要求加大头发与裙摆摆幅。保留 12 秒循环、呼吸、尾部骨骼曲线和两次眨眼时机。以 v005 为基准，后发旋转关键帧乘 2.45，裙摆乘 3，重新分配权重。按 30 fps 采样含首尾共 361 个姿势，发梢附近顶点横向行程约 100 原画像素，左右裙角约 75 和 51 像素。两个鞋底采样点静止，网格无翻面，首尾渲染逐像素一致。

32 根骨骼、10 片加权网格，另有半闭和闭眼两个附件。眨眼参考 ImageGen 局部试稿，按新眼位绘制眼睑。网格在接缝处保留少量重叠，仅适用于当前待机。交叠手臂没有补齐展开所需的遮挡区。解压后可从 Spine 4.2 导入 export/regent-study.json，保留相邻 parts 目录。未在 Spine 编辑器中实测导入。

从根目录依次运行 `node tools/rig/three-quarter.mjs`、`node tools/rig/check-profile.mjs v006`、`node tools/rig/render-three-quarter.mjs`。需要 v011 母图、v005 导出 JSON、ImageMagick 和本地 Node 依赖。最后一条加 `--check` 可跳过视频编码。

## rig/v005 · 平视待机

用户选定 battle/v003 平视稿。[交互预览](../design/GPT-idle.html?v=v005) · [眨眼检查](../assets/character/rig/v005/preview/check.png) · [游戏接入](09-game.md)

按新立绘轮廓拆出上身、后发、裙装与龙尾四片加权网格。沿用 v004 的呼吸、头部、后发、裙摆和龙尾曲线，重新分配颈部、腰部与尾根权重。睁眼沿用原稿，半闭与闭眼只覆盖可见的一侧。远眼随刘海保留。头部、角、鬓发和交叠双臂都在上身网格中，当前仅供待机，不能单独展开手臂。

恢复 battle/v003/source/idle.png、rig/v004/export/regent-study.json 和 rig/v005/source/blink.png，按下文安装 Node 依赖。依次执行 node tools/rig/profile.mjs 和 node tools/rig/check-profile.mjs 生成导出、预览数据和检查图。检查覆盖单一动作、首尾像素和眨眼切图。下文双轨流程仅适用于旧版。

## rig/v004 · 待机与出牌衔接

[交互预览](../design/GPT-idle.html?v=v004) · [纯待机](../assets/character/rig/v004/preview/idle.mp4) · [连续出牌](../assets/character/rig/v004/preview/demo.mp4) · [眨眼与姿势检查](../assets/character/rig/v004/preview/check.png) · [Spine 导出](../assets/character/rig/v004/export/)

用户同意先试 12 秒循环，沿用 v003 左手前推，本轮不加特效。v004 待看效果。预览默认在第 4 和第 8 秒出牌。切换到纯待机可随时按「立即出牌」，包括在循环结束前触发。一次动作结束后才能再次手动触发。战斗尺寸使用本地截图合成。

### 动作设计

- 胸腔每 4 秒呼吸一次，上下总行程约 5.7 个原画像素，吸气 1.65 秒、呼气 2.35 秒。双臂跟随，头部略滞后，双脚固定。
- 后发沿已有四段链错相摆动，周期 6 秒。鬓发、侧发和呆毛各有独立转轴。后发仍共用一张加权网格。三片裙摆随呼吸错开。
- 龙尾用四段链传递 12 秒的摆动，尾尖叠加小幅回摆。双眼在约 3.2 和 9.7 秒眨动，半闭和闭眼附件来自本版 source/blink.png。
- idle_loop 常驻轨道 0。play 在轨道 1 非循环播放 2.4 秒，结束清除轨道 1。待机偏移放在单独的父骨上，保留出牌时的头发、裙摆和尾巴运动。demo 仅供单轨查看。不要在收手时从零重播待机。

### 本地实测与边界

- Spine 4.2 JS 检查循环端点、六个相位的出入姿势，以及 361 个采样点的单轨演示与双轨结果。Chrome 中已查看手动出牌和拖动后的推掌姿势。
- Windows Godot 4.5.1 Mono 独立工程加载本机《杀戮尖塔 2》v0.114.0 的 Spine 扩展。750 帧中触发五次，包含跨循环出牌。收手后逐帧比对全部骨骼变换和七个可切换插槽，均与纯待机一致。隐藏袖口提前复位，避免浮点计时导致最后一帧残留偏移。
- 原生扩展直接读文件时用 .spine-json，普通 .json 在此接口被当作二进制。两个导出文件内容一致。
- 本节记录独立工程验证。后续已在真实战斗中测试，见 [09 实战接入](09-game.md)。

### 重建 v004

安装下文列出的 Node 依赖，恢复 v003 的 parts、export 和 v004/source/blink.png。在仓库根目录运行。网页直接打开即可，依赖本地 spine-core 和生成的 preview/rig.js。

```powershell
node tools/rig/idle.mjs
node tools/rig/render-idle.mjs --video
./tools/rig/native/check.ps1
```

省略 --video 可只跑检查和生成对照图。原生检查脚本支持 -Godot 和 -Game 指定可执行文件及游戏目录，在 .godot/v004-native 中运行。资产和测试用扩展均留在本地。

---


## rig/v003 · 左手向前推掌

[逐帧对比 v003 和 v002](../design/GPT-motion.html) · [视频](../assets/character/rig/v003/preview/play.mp4) · [循环动图](../assets/character/rig/v003/preview/play.gif) · [关键帧](../assets/character/rig/v003/preview/motion-check.png) · [Spine 导出](../assets/character/rig/v003/export/)

用户希望消除小臂绕肘旋转的观感，伸出后掌心向前。本稿把前方理解为画面右侧的敌人。保留抱胸待机和另一只手的动作。用户已暂定沿用本版，没有加入卡牌特效，尚未实机验证。

手腕贴近胸前移出，肘部先收近身体，再随上臂向前上方送出。小臂经过正对镜头的位置时缩短投影，袖口独立保持宽度。手指先立起，伸到肩高时略微回弹。收势先屈肘，随后把手藏回抱胸位置。特效挂点 star_anchor 移到掌前。

手型用抱胸、侧掌、推掌三张附件切换，慢放仍能看到指形变化。绘制角度差保存在附件上，避免换图时手腕反转。重点检查约 0.53 秒松手、0.77 秒推掌和 1.93 秒收手。Spine 运行库已检查循环首尾像素和中断后待机复位。

沿用下文依赖，保留 rig/v002 的 export、parts 和 rig/v003/source/hands.png。在项目根目录运行以下命令重建本版。

```powershell
node tools/rig/push.mjs
node tools/rig/render-motion.mjs --push --video
```

---

## 历史版本 · 第一版连续出牌动作 · rig/v002

[循环预览与逐帧检查](../design/GPT-motion.html) · [MP4](../assets/character/rig/v002/preview/play.mp4) · [GIF](../assets/character/rig/v002/preview/play.gif) · [关键帧对照](../assets/character/rig/v002/preview/motion-check.png) · [隐藏双臂](../assets/character/rig/v002/preview/underpaint.png)

### 这版做了什么

以 battle/v002 的抱胸姿势为基准，参照 battle/v001 的抬手姿势。保留上一版 rig/v001。新版用补画的无臂底图重建后发、肩部、衣襟、披肩和腰部搭接，另画松臂参考，结合原有袖片、抱胸手和摊掌手。为关节留了重叠，前后两只手分别切换手型。原图没有覆盖。动画起点是重新拼合的抱胸姿势，和原稿有细微差异。

[Spine 4.2 导出](../assets/character/rig/v002/export/)包含 JSON、atlas 和直通 alpha PNG。编辑器导入 JSON 时图片目录指向 ../parts/。运行库使用同目录图集。当前有 34 根骨骼和 41 张附件纹理。保留旧版柔性网格，手臂使用肩、肘、腕在胸部局部空间的独立轨迹，按投影长度调整袖片。star_anchor 是为后续特效预留的手部挂点。

### 时间与限制

- idle_loop 为静态抱胸复位。play 是一段通用动作。0–0.27 秒停留、预备，约 0.4 秒松臂，0.6–0.9 秒翻掌，1.05 秒抬至高点，约 1.43 秒开始收回，2.23 秒稳定，2.4 秒闭环。
- 这是便于检查的展示速度。尚未与游戏的 0.15 / 0.25 秒反馈对齐。后续可缩短预备、提前亮星、允许回收阶段被打断。当前没有卡牌特效或游戏事件。
- 手型使用离散附件交换。慢放时手腕翻面、交叠处和袖口仍有跳变，肩腰、发束和裙片边缘需要继续检查。补画范围针对这条动作路径，未覆盖任意转身或大幅抬臂。当前发尾和尾巴用延迟关键帧跟随。
- 已用 Spine Core 4.2.120 逐帧计算骨骼与网格，在本地软件渲染预览。首尾像素相同，动作中途以全权重切入 idle_loop 后骨骼与附件恢复。MP4 经解码为 72 帧、30 fps。浏览器播放的是导出帧，战斗背景为参考截图。未验证 Spine 编辑器、Godot 游戏内混合或联机。

### 重建

在项目根目录执行。需要两张原始战斗立绘、rig/v001 及本版 source/。重建会覆盖本版生成物，手工改动先保存为新版本。命令针对 Windows x64。

```powershell
npm install --prefix .godot/rig-analysis --ignore-scripts --no-audit --no-fund @esotericsoftware/spine-core@4.2.120 @napi-rs/canvas@0.1.80 @ffmpeg-installer/win32-x64@4.1.0
node tools/rig/motion.mjs
node tools/rig/render-motion.mjs --video
```

[动作脚本](../tools/rig/motion.mjs)生成附件、骨骼和时间线。[渲染脚本](../tools/rig/render-motion.mjs)省略 --video 时仅生成检查图并验证复位。带参数时另生成 MP4、透明帧表和 GIF。网页需与仓库中的帧表保持相对路径。更新后重新登记校验值。

## v016

2026-12-06 用户选定第一版托掌比例和灰色竖瞳。battle/v013/source/idle.png 原样归档。已安装的 0.1.9 仍用抱胸立绘。本轮只做离线预览。

[大图循环](../assets/character/rig/v016/preview/idle.gif) · [小图循环](../assets/character/rig/v016/preview/battle-size.gif) · [拆件坐标](../assets/character/rig/v016/parts/layout.json)

运行 `python tools/rig/idle_v016.py`（NumPy、Pillow）可重建。工作副本清除低透明度杂边，按可见范围初分头、后发、双臂、躯干、尾、裙腿和双靴共九块，回拼与工作副本逐像素一致。共享网格驱动呼吸、托掌、头发、尾和裙摆，另绘临时眨眼。循环 4.8 秒，共 96 帧。尚未补齐遮挡、制作独立关节或导出 Spine。响指、受击和死亡留待适配。
## v017

2026-12-06。沿用用户选定的 battle/v013，保留 v016 对照。当前仅有 Spine 4.2 的 `idle_loop`。没有调用游戏或更换安装包。

[骨骼回放](../assets/character/rig/v017/preview/idle.gif) · [小尺寸](../assets/character/rig/v017/preview/battle-size.gif) · [拆件表](../assets/character/rig/v017/preview/parts.png) · [关节对照](../assets/character/rig/v017/preview/joints.png) · [Spine 数据和贴图](../assets/character/rig/v017/Spine-v017.zip)

- 30 根骨骼含根骨，22 个插槽，23 张附件贴图。双臂分肩、肘、腕，前发、披肩、后发、龙尾和裙片可独立运动。后发和尾巴各用四段骨链，衣身与裙片按位置混合权重。双脚固定在根骨坐标系。
- 沿接缝向前景下延展颜色，并为颈后、后发根部、袖内、躯干、裙里和尾根补底。补画范围按本次待机幅度确定。拆件仍有局部借色和遮挡残片，不能直接假定适用于大幅抬臂、转身或跪姿。
- 本轮试作采用 9.6 秒循环，两次呼吸、一次尾摆、三次错时眨眼。睁眼保留原图，半闭和闭眼由眼睑插槽切换。预览底色和脚下阴影不在骨骼包中。
- 在项目根目录依次运行 `node tools/rig/build-v017.mjs`、`node tools/rig/render-v017.mjs`、`python tools/rig/package_v017.py`。前两步复用本地 rig-analysis 的 Spine Core 和 Canvas，最后一步需要 Pillow。归档包含 JSON、图集和散件，不含 Spine 编辑器工程。
- 回放从导出的 JSON 和图集重新加载，按每秒 20 帧采样。检查骨骼首尾变换、双脚、眼睑切换并报告关节中心透明度。关节对照图从左至右取 1.20、1.95、3.60、8.40 秒。这里只验证离线待机，未验证游戏运行时或其他动作。

## v018

2026-12-06。按本轮“上一版”采用保留卷发和分层裙摆的第一版手绘稿 cel-study-01，原图归档为 battle/v014。大块长发和整片裙摆的 cel-study-02 留作对照。v013、rig/v017 和已安装的 0.1.9 均保留。

[骨骼待机](../assets/character/rig/v018/preview/idle.gif) · [战斗尺寸](../assets/character/rig/v018/preview/battle-size.gif) · [本地 Claude 同场合成](../references/v018-claude.gif) · [拆件表](../assets/character/rig/v018/preview/parts.png) · [关节对照](../assets/character/rig/v018/preview/joints.png) · [Spine 包](../assets/character/rig/v018/Spine-v018.zip)

沿用 v017 的待机节奏，按新稿重划前发、袖口、披肩、发尾、尾鳍和裙片，调整眼睑及遮挡补色。新加卷发和前裙末端两根骨骼，共 32 骨、22 插槽、23 张附件。左侧裙边和尾尖按连通区域分开。补画范围限于本轮待机。尚未适配响指、受击和死亡。

在项目根目录按顺序运行以下命令。沿用 v017 的依赖。去掉两处 `--compare` 可跳过本地参考图合成。Claude 来自静态战斗截图，仅右侧角色播放骨骼动画，参考图不进归档。

```
node tools/rig/build-v017.mjs --v018
node tools/rig/render-v017.mjs --v018 --compare
python tools/rig/package_v017.py --v018 --compare
```
离线回放检查了 192 个采样时刻。首尾骨骼变换一致，脚部固定，三种眼睑状态均出现，七个关节中心未发现透明缺口。未启动游戏。

## v019

2026-12-06。用户选定 [battle/v016](../assets/character/battle/v016/source/idle.png)。按这张立绘重新描边拆件、定位关节和绘制眼睑。保留旧稿与 rig/v018。以下仅验证待机，遮挡补画范围按这套动作确定。响指、受击和死亡仍属于之前的游戏包。

[双角色待机](../references/v019-claude.gif) · [720p 尺寸](../references/v019-claude-720.gif) · [单人放大](../assets/character/rig/v019/preview/idle.gif) · [拆件表](../assets/character/rig/v019/preview/parts.png) · [关节对照](../assets/character/rig/v019/preview/joints.png) · [Spine 导出包](../assets/character/rig/v019/Spine-v019.zip)

右侧 GPT 使用 32 根骨骼、22 个插槽和 23 张附件。胸肩每 4 秒起伏一次，手掌随前臂抬落，头发、前襟和裙角略有延迟。尾巴用四段骨骼，8 秒摆动一轮。眼睑在睁眼、半闭和闭眼之间切换，一次单眨后接一次双眨。双脚固定。

左侧 Claude 从本机 ClaudeFool 提取战斗骨骼和图集，用 Spine 运行时按原速播放 idle_loop。先跑一轮让物理约束稳定，再采样下一轮。两人按发顶至脚底约 300 像素合成到战斗截图背景。对照属于离线回放，未验证游戏内材质、缩放或动作切换。Claude 素材仅用于本地对照，导出包只含 GPT 拆件、骨骼 JSON 和图集。

在项目根目录运行，沿用 v017 的 Node 与 Pillow 依赖。没有本地 Claude 参考时去掉两处 --compare。

```
node tools/rig/build-v017.mjs --v019
node tools/rig/render-v017.mjs --v019 --compare
python tools/rig/package_v017.py --v019 --compare
```

离线验证共 160 帧，每秒 20 帧。GPT 首尾骨骼变换一致，双脚固定，三种眼睑状态均出现。七处关节中心和垂手后方检查区未发现透明缺口。两种尺寸的对照 GIF 均为 8 秒循环，左右均有动作，跨循环的帧差未超过片内最大帧差。归档通过完整性检查。

## v020

按用户反馈增加长发和裙摆的摆幅，保留 v019 待对照。两版均使用 battle/v016，尚未接入游戏。

[Claude、v020、v019 同场](../references/v020-compare.gif) · [新版与 Claude](../references/v020-claude.gif) · [720p 尺寸](../references/v020-claude-720.gif) · [单人放大](../assets/character/rig/v020/preview/idle.gif) · [Spine 包](../assets/character/rig/v020/Spine-v020.zip)

发根先动，外卷发尾延迟回摆。新增裙身和下摆两根骨骼，共 34 根。外裙和内衬一起摆动，腿与靴子附近降低权重，避免带出残影。呼吸、眨眼、托掌和尾巴的时间线保持原样。

离线回放 8 秒共 160 帧。按对照图约 300 像素身高折算，左侧发束最外沿的水平移动范围从约 6 增至 20 像素，右裙边从约 4 增至 15 像素。测量取单人帧中纵坐标 290 至 450 的左轮廓和 530 至 724 的右轮廓。首尾骨骼、脚部固定、眨眼和关节遮挡检查通过。

先生成 v019 对照帧，再运行以下命令。去掉 --reuse-claude 可重新回放 Claude 骨骼。三人对照仍需 v019 帧。仅制作 GPT 时省略全部对照参数。参考作品只在本地对照图中使用。

```
node tools/rig/build-v017.mjs --v020
node tools/rig/render-v017.mjs --v020 --compare --reuse-claude
python tools/rig/package_v017.py --v020 --compare
```

## v021

用户希望减小呼吸起伏、放慢频率，并让裙子上部也有摆动。以 v020 为基础保留风吹长发、裙角、尾巴、托掌和眨眼的原有时间线。用户确认选用 v021 作为 battle/v016 的待机，保留 v019、v020 对照。已离线验证 480 帧，尚未接入游戏。

[单人待机](../assets/character/rig/v021/preview/idle.gif) · [左 v021 右 v020](../assets/character/rig/v021/preview/compare.gif) · [腰裙局部对照](../assets/character/rig/v021/preview/skirt.gif) · [Claude 对照](../references/v021-claude.gif) · [Spine 导出包](../assets/character/rig/v021/Spine-v021.zip)

- 胸部、颈部的升降和胸、头的轻微转动幅度减少四分之一。每次呼吸从 4 秒延长到 4.8 秒。五次呼吸与三轮 8 秒的其他动作在 24 秒处一起回到起点。
- 新增 upper_skirt 骨骼，细化两片外裙和内衬的网格。腰带处固定，腰下第一层褶片先动，裙角略晚跟随。开衩、腿部和垂手后方逐渐减弱权重，以免露出遮挡边缘。
- 以对照图中约 300 像素身高换算，胸骨上下位移范围约从 3.4 降至 2.6 像素。左裙片靠近原画坐标 (528, 840) 的网格点横向位移范围约从 0 增至 5.9 像素。按每秒 20 帧检查整段，两片外裙和内衬均未出现三角形翻转。

先保留 v020 的单人帧与同场对照帧，供新旧比较。只制作单人版时去掉全部对照参数。Claude 只出现在本地参考目录。

```
node tools/rig/build-v017.mjs --v021
node tools/rig/render-v017.mjs --v021 --compare --reuse-claude
python tools/rig/package_v017.py --v021 --compare
```

## v022

2026-12-07，用户选受击方案 A。破盾共用受击，暂不另做动作。此版保留对照，最终选用 v023。游戏包未变。

[原速](../assets/character/rig/v022/preview/hurt.gif) · [四分之一速](../assets/character/rig/v022/preview/slow.gif) · [战斗尺寸连续回放](../assets/character/rig/v022/preview/battle-size.gif) · [四帧对照](../assets/character/rig/v022/preview/sequence.png) · [Spine 包](../assets/character/rig/v022/Spine-v022.zip)

- 沿用 battle/v016 的 rig/v021 全部骨骼、拆件和待机曲线。新增 `hurt`，以加法叠在持续播放的 `idle_loop` 上。双脚固定，胸肩短促后仰，头稍迟到达峰值。垂手保持放松，托掌随身后移，发束、尾巴和外裙延迟回摆。
- 单次 0.44 秒。约 0.08～0.12 秒后仰最明显。沿用半闭、闭眼附件，0.04 秒闭眼，0.14 秒转半闭，0.22 秒交还待机眨眼。没有另画皱眉。预览按此时点恢复待机眼睑，后续接入也需释放眼睑覆盖，并在动作结束后移除叠加。
- 星象仪复用 v004 的八环两主六辅，取叠加后托掌位置，延迟 0.09 秒。仅在预览中合成。Spine 包含人物、原待机和受击增量，单独播放 hurt 看不到完整合成效果。
- 原速截取 3 秒，第 1 秒受击。慢放截取命中前后。短片循环时会跳回节选起点。战斗尺寸版覆盖完整 24 秒，约每 3 秒一次，共 8 次，用于检查不同待机相位。背景为纯色，无游戏命中或破盾特效。
- 检查脚底位置和关节覆盖。初试发现额外裙摆偏转会使内衬局部翻转，已让内衬沿用待机。修正后每隔 0.1 秒选一个起始相位，每次按 50 fps 采样至动作结束，240 组均无网格翻转。尚未实测游戏内连续受击与打断。

在仓库根目录重建，依赖与 v021 相同。保留 v021 原文件。

```
node tools/rig/hurt-v022.mjs
node tools/rig/check-v022.mjs
python tools/rig/package_v022.py
```

## v023

2026-12-07，用户选定 v023 加大尾摆版作为新版受击，破盾共用，保留 v022 对照。只改 hurt 的四节尾骨旋转，尾根带动，尾尖稍晚甩出和回摆。待机、躯干、眼睑、星象仪和 0.44 秒总时长不变。240 个起始相位检查通过。已离线验证，尚未接入游戏。

[原速](../assets/character/rig/v023/preview/hurt.gif) · [四分之一速对照，左 v022 右 v023](../assets/character/rig/v023/preview/compare.gif) · [单人慢放](../assets/character/rig/v023/preview/slow.gif) · [战斗尺寸](../assets/character/rig/v023/preview/battle-size.gif) · [Spine 包](../assets/character/rig/v023/Spine-v023.zip)

先保留 v022 渲染帧供对照，再给上面三条命令分别追加 `--v023`。受击区间之外可复用 v022 帧。

## v024

2026-12-07，用户要求先试死亡方案 D。此版仅保留离线预览供对照。未修改 v023 或游戏包。

[原速视频](../assets/character/rig/v024/preview/death.mp4) · [动图](../assets/character/rig/v024/preview/death.gif) · [战斗尺寸](../assets/character/rig/v024/preview/battle-size.gif) · [八帧对照](../assets/character/rig/v024/preview/sequence.png)

视频共 6 秒，30 fps。开头保留 0.6 秒待机。以下从致命命中开始计时。

| 时间 | 动作 |
|---|---|
| 0～1.5 秒 | 从 v023 受击后仰转入单膝跪地，一手撑地，另一手继续托星。尾巴落下 |
| 1.5～2.61 秒 | 抬头看向掌心。v004 八环逐层断开，最后星核缩小熄灭 |
| 2.61～3.12 秒 | 闭眼低头，托掌手垂在抬起的膝盖旁 |
| 3.12～约 5.1 秒 | 从人物轮廓内部按同一消散进度释放白色星屑，整体由下向上消失，地影随之淡出 |

**制作范围。** 读取 battle/v016 对应的 rig/v023 Spine 数据，采样原待机和受击。跪姿在蒙皮后调整头、发、手臂和尾巴，并在离线渲染中补绘躯干、腿、裙褶、袖子及撑地手。站姿与补绘短暂混合，慢放时可见衣褶变化。眼神用现有眼睑和头部角度表现。星象仪与星屑单独合成。此版没有可直接导入的死亡动画轨道，也未验证任意出牌姿势切入、复活或游戏结算遮挡。

在仓库根目录运行以下命令。第一步依赖与 v023 相同的本地 Spine 和 Canvas，第二步使用 Pillow 与 rig-analysis 下的 FFmpeg。单独查看姿态可运行 `node tools/rig/kneel-v024.mjs --poses`，其中星象仪保持完整供检查挂点。

```
node tools/rig/death-v024.mjs
python tools/rig/package_v024.py
```

## v025

用户指出 v024 从第三张关键帧起人物变形，站立转跪姿生硬，落地后双腿分得太开。v025 为第二版跪姿，保留作对照。

[原速视频](../assets/character/rig/v025/preview/death.mp4) · [动图](../assets/character/rig/v025/preview/death.gif) · [半速对照，左 v024 右 v025](../assets/character/rig/v025/preview/compare.gif) · [八帧对照](../assets/character/rig/v025/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v025/preview/battle-size.gif)

- 从站立到落地持续使用 v023 的头、眼睑、前发、胸衣、腰带和披肩。取消整身切换。手臂、撑地手型、腿和裙褶仍有离线补绘，站姿衣褶也与待机原图略有差别。
- 髋部先下沉，再屈膝落地。托星手按原骨骼上下臂长度转动，撑地手随肩下降，手指逐渐展开。落地后两靴踝部横向间距从约 226 缩至 138 个预览像素，后腿收进裙下。
- 保留八环解体、星核熄灭、低头和白色星屑消散。仍为预览，未导出独立死亡轨道或接入游戏。

重建前保留 v024 视频供对照。新版姿态在 `tools/rig/kneel-v025.mjs`，沿用 v024 合成和打包入口。

```
node tools/rig/death-v024.mjs --v025
python tools/rig/package_v024.py --v025
```

## v026

2026-12-07，用户认为方案 D 的跪姿制作难度较高，先试方案 C。保留 v024、v025 对照。v026 保留作修补前对照，未接入游戏。

[原速视频](../assets/character/rig/v026/preview/death.mp4) · [动图](../assets/character/rig/v026/preview/death.gif) · [战斗尺寸](../assets/character/rig/v026/preview/battle-size.gif) · [八帧对照](../assets/character/rig/v026/preview/sequence.png) · [人物 Spine 包](../assets/character/rig/v026/Spine-v026.zip)

视频共 6 秒，含 0.6 秒待机。命中后从 v023 受击过渡到悬浮，星象仪脱离掌心。人物闭眼仰头、双脚离地、手腕垂下。约第 2～3 秒八环解体，随后人物自下而上化为白色星屑，星核随之熄灭。

- 独立复制 v023 骨骼数据，调整长发权重，补齐双臂展开后露出的头发、衣料和靴尖。未改动已选定的 v021 和 v023。
- Spine 包含人物 `death` 轨道，起点取待机第 8 秒。星象仪、地影和消散遮罩、粒子只在预览合成。单独播放骨骼会停在悬浮姿势。任意时刻切入和游戏结算仍待验证。
- 以 30 fps 回读核对 154 个姿势的骨骼位置和眼睑，采样网格未翻转。视频可解码，两档动图时长均为 6 秒，末帧只剩背景。

重建依赖与 v023 相同，另用 rig-analysis 下的 FFmpeg。先渲染，再打包并更新登记。

```
node tools/rig/death-v026.mjs
python tools/rig/package_v026.py
```

## v027

2026-12-07，修补用户在 v026 指出的两处遮挡问题。用户选定 v027「悬浮消散」作为新版死亡动作。保留 v026 和方案 D 对照，暂不接入游戏。当前游戏包 0.1.9 仍使用 v015。

[同帧局部对照](../assets/character/rig/v027/preview/repairs.png)（左 v026，右 v027） · [视频](../assets/character/rig/v027/preview/death.mp4) · [动图](../assets/character/rig/v027/preview/death.gif) · [八帧对照](../assets/character/rig/v027/preview/sequence.png) · [人物 Spine 包](../assets/character/rig/v027/Spine-v027.zip)

- 补全右小腿到靴口的轮廓，清除裙片上遮住小腿的深色残片，补齐斜裙边和内衬。
- 清除衣身上残留的袖子轮廓，单独补一束侧发，覆盖右臂展开后露出的区域。
- 人物动画轨道与 v026 一致。星象仪和白色星屑仍仅在离线预览合成。打包时对比动画数据，局部对照需要保留 v026 的渲染帧，缺失时先运行上一节的渲染命令。

```
node tools/rig/death-v026.mjs --v027
python tools/rig/package_v026.py --v027
```

## v028

星尘多段在 0.2.22 增加[实时握拳](09-game.md#stardust-live)。起手和单发仍用本节序列，持续施法由 Spine 单独控制手臂和手型。其他牌沿用各自动作。

2026-12-07，用户选定 v028 方案 E「握掌碎星」作为通用攻击动作。基于 battle/v016、rig/v021 待机和 orrery/v004。没有卡牌投射、目标命中或伤害特效。单次和多段共用一次握掌，详见[逐牌映射](10-card-motion.md)。

[原速视频](../assets/character/rig/v028/preview/crush.mp4) · [原速动图](../assets/character/rig/v028/preview/crush.gif) · [上身三倍慢放](../assets/character/rig/v028/preview/slow.gif) · [战斗尺寸循环](../assets/character/rig/v028/preview/battle-size.gif) · [八帧对照](../assets/character/rig/v028/preview/sequence.png)

以起手为零点，约 0.36 秒握紧并碎裂，短暂握拳，约 0.68 秒重新凝聚，约 1.33 秒结束附加动作。原速片长 3 秒，前 0.8 秒为待机。短片循环会重置待机相位，战斗尺寸版连续走完 24 秒待机，每 3 秒演示一次。

预览直接采样 v021 的 idle_loop，在骨骼上加局部偏移，按手腕坐标绘制收指与握拳过渡。只在工作图集修补抬臂后露出的衣身和袖口，保留原始资产。星象仪沿用两主六辅，碎弧、星屑与重聚单独合成。手型和特效目前仅用于离线预览，未导出新的 Spine 包，未验证实战节奏、连续出牌中断或受击叠加。

重建时使用本地 rig-analysis 依赖、Pillow 和项目已有的 FFmpeg。

```
node tools/rig/crush-v028.mjs
node tools/rig/crush-v028.mjs --cycle
python tools/rig/package_v028.py
```

## v029

2026-12-07，用户选定 v029「翻掌立盾」作为主动防御，采用 A 翻掌立盾与 D 拨环成盾的组合。保留 v030 对照。这里预览主动出牌，挡住敌人攻击和破盾另按[逐牌映射](10-card-motion.md)处理。

[原速视频](../assets/character/rig/v029/preview/guard.mp4) · [原速动图](../assets/character/rig/v029/preview/guard.gif) · [上身三倍慢放](../assets/character/rig/v029/preview/slow.gif) · [战斗尺寸循环](../assets/character/rig/v029/preview/battle-size.gif) · [八帧对照](../assets/character/rig/v029/preview/sequence.png)

- 在 battle/v016、rig/v021 待机上叠加抬臂、翻腕、展指和回收。手型按腕部坐标绘制，原始骨骼与图集不变。脚部保持原位。
- orrery/v004 从掌心上方移到掌前。两主六辅由外向内依次转到同一平面，补齐弧段，保留主环星点和中央四芒星。盾面按侧视投影显示，宽约为高的 52%，外径约为待机的 1.72 倍。松手时各环错开，接回当前待机相位。
- 从起手算，约 0.39 秒全部对齐，0.65 秒开始解除，1.16 秒星象仪回位，1.38 秒人物附加动作结束。原速短片前 0.8 秒为待机。战斗尺寸版走满 24 秒循环，每 3 秒演示一次。
- 仅离线合成，无额外护盾贴图、逐卡特效或受击反馈。未导出 Spine 包，未验证游戏内出牌节奏。共享星象仪绘制函数新增可选排列参数，关闭时抽查 48 个相位、3 档解体程度，144 张均与修改前一致。

重建使用与 v028 相同的依赖。

```
node tools/rig/guard-v029.mjs
node tools/rig/guard-v029.mjs --cycle
python tools/rig/package_v029.py
```

## v030

2026-12-07，用户希望翻掌立盾伸出的手更接近立绘。v030 沿用 v029 的身体动作、八环排列和节奏，只重绘翻腕过程中的手。用户选回 v029，v030 仅供对照。仍为离线合成，未接入游戏。

[手部放大，左 v029 右 v030](../assets/character/rig/v030/preview/compare.png) · [翻腕对照慢放](../assets/character/rig/v030/preview/compare.gif) · [原速视频](../assets/character/rig/v030/preview/guard.mp4) · [原速动图](../assets/character/rig/v030/preview/guard.gif) · [上身慢放](../assets/character/rig/v030/preview/slow.gif) · [战斗尺寸](../assets/character/rig/v030/preview/battle-size.gif)

参照 v021 原手的肤色、指尖和暖色分面，用连续轮廓表现指间遮挡，补上拇指根部、掌侧和腕部的阴影。翻腕时插值手型并按袖口裁切。静态对照按四倍分辨率重新渲染第 62 帧，便于检查轮廓。实际战斗尺寸以小图为准。

重建对照需要 v029 的前 150 帧，缺失时先运行上一节第一条命令。

```
node tools/rig/guard-v029.mjs --v030
node tools/rig/guard-v029.mjs --v030 --cycle
node tools/rig/guard-v029.mjs --detail
node tools/rig/guard-v029.mjs --v030 --detail
python tools/rig/package_v029.py --v030
```

## v031

2026-12-07，用户选定 v031「双手调星」作为通用技能。此版结合 B 双指调星和 E 点亮星核。适用范围见[逐牌映射](10-card-motion.md)。

[原速视频](../assets/character/rig/v031/preview/tune.mp4) · [原速动图](../assets/character/rig/v031/preview/tune.gif) · [上身三倍慢放](../assets/character/rig/v031/preview/slow.gif) · [战斗尺寸循环](../assets/character/rig/v031/preview/battle-size.gif) · [八帧对照](../assets/character/rig/v031/preview/sequence.png)

- 以起手为零点，托掌稍向内收。另一手跨胸抬起，约 0.4 秒并指点亮星核，随后向左上拨动星环，屈肘撤回。八环交错加速、改变倾角，各自多转一周后接回待机。约 1.36 秒结束附加动作。
- 使用 battle/v016、rig/v021 的 idle_loop 和 orrery/v004。根据星核位置解算手臂角度。借用 v027 已补齐的衣身、侧发、腰裙与尾根局部，修补抬臂后露出的区域。工作图集另绘袖子，手型和星象仪在预览中合成。
- 原速短片 3 秒，前 0.8 秒为待机。战斗尺寸版覆盖 24 秒待机循环。未加入抽牌、铸造等逐卡特效，未导出新的 Spine 包，未接入游戏。

重建需要本地 v021、v027 导出和与 v028 相同的依赖。

```
node tools/rig/tune-v031.mjs
node tools/rig/tune-v031.mjs --cycle
python tools/rig/package_v031.py
```

## v032

用户选定 A＋D「展臂觉醒」作为能力施放。施放时展开隐藏的双翼，采用银紫翼骨、半透明翼膜和星图细线。已验证离线预览。

[原速](../assets/character/rig/v032/preview/awaken.gif) · [50 fps 视频](../assets/character/rig/v032/preview/awaken.mp4) · [三倍慢放](../assets/character/rig/v032/preview/slow.gif) · [全展](../assets/character/rig/v032/preview/peak.png) · [关键帧](../assets/character/rig/v032/preview/sequence.png) · [24 秒战斗尺寸](../assets/character/rig/v032/preview/battle-size.gif)

沿用 battle/v016、rig/v021 待机和 orrery/v004，借用 v027 遮挡修补。展臂时近侧手掌暂借另一侧掌型镜像。脚底固定，头发、裙摆和尾巴跟随展开稍晚摆动。

以起手为零点，短片前有 0.8 秒待机。

- 起手低头闭眼、收肩，星象仪离掌上浮。
- 约 0.3 秒开始向两侧展臂、抬胸。翼根先显形，两翼略微错开，翼膜随后撑开。
- 约 0.72 秒展至最宽，睁眼短停。星象仪悬在角与远翼之间。
- 约 1 秒起收翼、落臂，约 1.68 秒星象仪回掌，衣发和尾摆接回待机。

未做逐牌常驻特效，未导出独立 Spine 动作或接入游戏。重建依赖同 v031。

```
node tools/rig/awaken-v032.mjs
node tools/rig/awaken-v032.mjs --cycle
python tools/rig/package_v032.py
```

## v033

[并排比较响指和低位前指](../assets/character/rig/v035/preview/pair.gif)。抬手版见 [v036](#v036)。

储君号令「响指召令」。用户选定此版。适用于下去！、冲锋！！、护驾！！！。

[原速](../assets/character/rig/v033/preview/snap.gif) · [慢放](../assets/character/rig/v033/preview/slow.gif) · [关键帧](../assets/character/rig/v033/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v033/preview/battle-size.gif) · [视频](../assets/character/rig/v033/preview/snap.mp4)

空闲手抬至肩侧并指，起手后约 0.48 秒弹开。指尖留一点短光，掌上星核随即亮起，约 1.04 秒落臂。借用 v007 捏指和弹开的两张手型，镜像后接到新版袖口。肩肘运动按新版托掌姿势重做。

## v034

仆从执行「轻挥遣使」。用户看过预览后改用前指方向，本版仅作对照。

[原速](../assets/character/rig/v034/preview/wave.gif) · [慢放](../assets/character/rig/v034/preview/slow.gif) · [关键帧](../assets/character/rig/v034/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v034/preview/battle-size.gif) · [视频](../assets/character/rig/v034/preview/wave.mp4)

沿用原手型。空闲手从身侧提起，手腕先落后于前臂，约 0.32 秒向外翻出，约 0.68 秒回落。星象仪继续悬浮。

两版均以 battle/v016、rig/v021 和 orrery/v004 为底，沿用 v027 遮挡修补。短片前有 0.6 秒待机，慢放为三分之一速度。战斗尺寸沿连续 24 秒待机重复出牌。仅离线预览，未加仆从本体及逐牌特效，未导出独立 Spine 动作或接入游戏。

重建依赖同 v032，响指另需本地 v007 的 pinch 和 release 手型。依次执行下列命令更新资产记录。

```
node tools/rig/minions.mjs snap
node tools/rig/minions.mjs snap --cycle
node tools/rig/minions.mjs wave
node tools/rig/minions.mjs wave --cycle
python tools/rig/package_minions.py snap
python tools/rig/package_minions.py wave
```

## v035

仆从执行「前指遣使」，保留作低位对照。按用户要求改为空闲手向前指。仆从打击、仆从俯冲、仆从捐躯共用，仅在实际打出时播放。储君号令沿用 v033。

[原速](../assets/character/rig/v035/preview/point.gif) · [慢放](../assets/character/rig/v035/preview/slow.gif) · [关键帧](../assets/character/rig/v035/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v035/preview/battle-size.gif) · [视频](../assets/character/rig/v035/preview/point.mp4)

空闲手屈肘经过腰前，食指伸直指向敌方，约 0.31 秒到位，短暂停留后收回，约 0.76 秒接回待机。托掌略抬，错开两侧袖口。前指手型按预览比例绘制，抬臂露出的腰侧沿用 v027 修补。星象仪继续运转。仅离线预览，未加仆从本体和逐牌特效，未接入游戏。

并排预览需要先生成 v033 的短片帧和循环帧。其余依赖同 v034。

```
node tools/rig/minions.mjs point
node tools/rig/minions.mjs point --cycle
python tools/rig/package_minions.py point
```

## v036

用户选定前指遣使抬手版作为仆从执行动作。按用户要求把前指手抬至胸前，沿用 v035 手型和出指、停顿、收手节奏。为分开两侧袖口，托掌随之上移，星象仪在抬落过程中更紧地跟随掌心。仅离线预览。

[原速](../assets/character/rig/v036/preview/high.gif) · [左 v035、右 v036](../assets/character/rig/v036/preview/height.gif) · [慢放](../assets/character/rig/v036/preview/slow.gif) · [关键帧](../assets/character/rig/v036/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v036/preview/battle-size.gif) · [视频](../assets/character/rig/v036/preview/high.mp4)

并排预览需先生成 v035 短片帧。

```
node tools/rig/minions.mjs high
node tools/rig/minions.mjs high --cycle
python tools/rig/package_minions.py high
```

## v037

君王之剑人物动作「收臂拂袖」，按用户偏好的 B 方向试作，保留作高度对照。用户反馈游戏内已有独立漂浮模型，位置不固定、前摇短。本版只预览人物，未修改模型，尚未验证游戏内同步。

[原速](../assets/character/rig/v037/preview/sweep.gif) · [三倍慢放](../assets/character/rig/v037/preview/slow.gif) · [关键帧](../assets/character/rig/v037/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v037/preview/battle-size.gif) · [50 fps 视频](../assets/character/rig/v037/preview/sweep.mp4)

沿用 v021 待机、原手型、v027 遮挡修补和 v004 星象仪。脚底固定，托掌保持稳定。空闲手经过身前时缩短前臂的画面投影，袖口与手一起移动。短片先保留 0.6 秒待机，以下从起手计时。

- 约 0.12 秒屈肘收手至胸前。
- 约 0.15 至 0.31 秒向外甩开，手腕稍晚翻出。
- 短暂停留后落臂，约 0.76 秒回位，发尾和衣摆约 0.96 秒接回待机。

战斗尺寸预览沿 24 秒待机每两秒重复一次。重建依赖同 v032。

```
node tools/rig/sweep-v037.mjs
node tools/rig/sweep-v037.mjs --cycle
python tools/rig/package_v037.py
```

## v038

收臂拂袖低位版，保留作手型对照。按用户要求压低甩开时的手臂，手向斜下方展开至腰侧，手腕上翻幅度减小。沿用 v037 的收臂起势、节奏和托掌动作。仅离线预览。

[原速](../assets/character/rig/v038/preview/sweep.gif) · [左 v037、右 v038](../assets/character/rig/v038/preview/height.gif) · [慢放](../assets/character/rig/v038/preview/slow.gif) · [关键帧](../assets/character/rig/v038/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v038/preview/battle-size.gif) · [视频](../assets/character/rig/v038/preview/sweep.mp4)

高度对比需要先生成 v037 短片帧。

```
node tools/rig/sweep-v037.mjs --low
node tools/rig/sweep-v037.mjs --low --cycle
python tools/rig/package_v037.py --low
```

## v039

用户选定收臂拂袖直掌版。沿用 v038 的低位甩臂、节奏和托掌动作。空闲手使用新绘的并指手型，收臂、外甩和回落时手掌始终顺着前臂伸直。仅在待机交接时放松手指。已在 0.2.0 单人战斗中验证，[查看实战动图](../assets/game/0.2.0/sweep.gif)。

[原速](../assets/character/rig/v039/preview/sweep.gif) · [左 v038、右 v039](../assets/character/rig/v039/preview/hand.gif) · [慢放](../assets/character/rig/v039/preview/slow.gif) · [关键帧](../assets/character/rig/v039/preview/sequence.png) · [战斗尺寸](../assets/character/rig/v039/preview/battle-size.gif) · [视频](../assets/character/rig/v039/preview/sweep.mp4)

手型对比需要先生成 v038 短片帧。

```
node tools/rig/sweep-v037.mjs --straight
node tools/rig/sweep-v037.mjs --straight --cycle
python tools/rig/package_v037.py --straight
```

## v040

用户选定 [battle/v017](../assets/character/battle/v017/source/idle.png) 为第二套战斗母稿，rig/v040 为第二套托掌待机。服装依据 design/character/v003。当前安装包仍为 0.2.51。

[双套并排 MP4](../assets/character/rig/v040/preview/compare.mp4) · [循环 GIF](../assets/character/rig/v040/preview/compare.gif) · [拆件总览](../assets/character/rig/v040/preview/parts.png) · [Spine 拆件与导出包](../assets/character/rig/v040/Spine-v040.zip)

23 张附件含半闭眼和闭眼。第二套重新描出肩饰、宽袖、裙片和手腕边界，沿用 v021 的骨骼层级、待机曲线和眨眼时间线。导出另带游戏使用的 orb_anchor，父骨为 far_hand，局部坐标 (60, 38)。星象仪独立绘制，使用 v004 八环两主六辅。

离线预览左为 battle/v016 + rig/v021，右为 battle/v017 + rig/v040。同尺度、同相位，24 秒、每秒 20 帧。生成时逐项核对两侧骨骼（含掌心挂点）及完整待机时间线。对新版从 0 至 24 秒取样 481 个时点，双脚骨骼固定，全部骨骼首尾闭合。四分之一尺寸下检查颈、双肘、双腕、脊柱和髋骨中心像素，透明度均达 220/255。重建使用本机 .godot/rig-analysis 依赖。

```powershell
node tools/rig/build-v017.mjs --v040
node tools/rig/compare-v040.mjs
```

## v041

第二套受击和破盾共用一条 `hurt`。在已选 v040 上直接复制 v023 的受击时间线，按加法叠在持续播放的托掌待机上。v041 扩大托掌宽袖的拆件范围，使袖口外缘在后仰时随手腕移动。0.04 秒闭眼，0.22 秒交还待机眨眼，0.44 秒完成回稳。四节尾骨依次甩动，v004 星象仪随受击后的掌心移动。

[原速并排视频](../assets/character/rig/v041/preview/compare.mp4) · [四分之一速动图](../assets/character/rig/v041/preview/slow.gif) · [Spine 导出包](../assets/character/rig/v041/Spine-v041.zip)

左为 v023，右为 v041，原速 50 fps，第 1 秒同时命中。离线检查覆盖 240 个待机起始相位，每次以 50 fps 采样至受击结束，23 个网格均未翻面。用户已选定 v041 为第二套受击，破盾共用。

```powershell
node tools/rig/hurt-v041.mjs
node tools/rig/check-v022.mjs --v041
node tools/rig/compare-v040.mjs --hurt
```

## v042

第二套死亡预览以 v041 为底，沿用 v027 悬浮消散。长发重新绑定到发骨，悬浮展开时露出的袖底、侧发、尾根及裙内衬单独补齐。两套使用相同的死亡骨骼和眼睑时间线，分别按人物轮廓自下而上化为白色星屑。

[原速并排视频](../assets/character/rig/v042/preview/compare.mp4) · [循环动图](../assets/character/rig/v042/preview/compare.gif) · [人物 Spine 导出包](../assets/character/rig/v042/Spine-v042.zip)

左 v027，右 v042。视频 6 秒、30 fps，0.6 秒时同时受击。已离线回读 154 个骨骼姿势并检查眼睑，采样网格未翻转。人物 Spine 包收录死亡姿势轨道，完整消散遮罩、星象仪及粒子由渲染脚本合成。用户选定 v042 为第二套死亡动作，已在 0.2.52 接入。

```powershell
node tools/rig/death-v026.mjs --v042
python tools/rig/package_v026.py --v042
```

并排打包会读取本地 v027 的 180 帧；缺失时先按 v027 小节重建。

## v043

第二套通用攻击沿用 v028「握掌碎星」，单体、群体和多段共用一次握掌。v043 使用 v041 人物图集和已选待机曲线，单独修整抬肘后露出的衣身侧缘与宽袖内侧。手指、星象仪与星屑共用 v028 的手腕坐标和时间线。

[全身原速并排](../assets/character/rig/v043/preview/compare.mp4) · [上身三倍慢放](../assets/character/rig/v043/preview/slow.gif) · [攻击透明序列](../assets/character/rig/v043/attack-v043.zip)

左 v028，右 v043。原速 3 秒、50 fps，0.8 秒同时起手。透明序列按游戏攻击导出范围取第 40～108 帧，共 69 张，画布 640 × 816。用户选定 v043 为第二套通用攻击，单体、群体和多段共用。

```powershell
node tools/rig/crush-v028.mjs --v043
New-Item -ItemType Directory -Force .godot/v043-attack-alpha | Out-Null
$env:GPT_FRAME_DIR='.godot/v043-attack-alpha/'
node tools/rig/crush-v028.mjs --v043 (40..108)
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py
```

并排视频左侧使用已选 v028 的原速视频。

## v044

第二套主动防御「翻掌立盾」。沿用 v029 的展指手型、前伸翻腕和八环立盾时间线，使用 v041 人物图集及 v043 的宽袖修整。左 v029，右 v044，同尺度同相位。原速 50 fps，第 40 帧同时起手，第 62 帧八环全部对齐。预览中双脚骨位固定。

[原速并排](../assets/character/rig/v044/preview/compare.mp4) · [上身慢放](../assets/character/rig/v044/preview/slow.gif) · [透明序列](../assets/character/rig/v044/guard-v044.zip)

透明序列与现有 guard 的范围一致，第 40～103 帧，共 64 张，736 × 816。用户已选定 v044 为第二套主动防御，已在 0.2.52 接入。并排视频左侧取自 v029 的原速视频。

```powershell
node tools/rig/guard-v029.mjs --v044
New-Item -ItemType Directory -Force .godot/v044-guard-alpha | Out-Null
$env:GPT_FRAME_DIR='.godot/v044-guard-alpha/'
node tools/rig/guard-v029.mjs --v044 (40..103)
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py --v044
```

## v045

第二套通用技能沿用 v031「双手调星」。托掌维持星象仪，另一只手抬起，以双指点向星核并向上拨动，八环依次转动，随后回到托掌待机。沿用 v031 的手腕轨迹、双指手型与星核闪光。以 v041 为底，复用 v042 的侧发和尾根补件、v043 的托掌侧袖口修整，另补调星侧上臂和抬袖后露出的发束与衣侧。

[全身原速并排](../assets/character/rig/v045/preview/compare.mp4) · [上身三倍慢放](../assets/character/rig/v045/preview/slow.gif) · [透明序列](../assets/character/rig/v045/skill-v045.zip)

左 v031、右 v045。视频 3 秒，50 fps，0.8 秒同时起手。点星区间检查指尖解算点与目标的距离小于 2 个预览像素，全程检查双脚骨位。按技能导出范围保留第 40～108 帧，共 69 张透明图，640 × 816。用户选定 v045 为第二套通用技能，已在 0.2.52 接入。

```powershell
node tools/rig/tune-v031.mjs --v045
New-Item -ItemType Directory -Force .godot/v045-skill-alpha | Out-Null
$env:GPT_FRAME_DIR='.godot/v045-skill-alpha/'
node tools/rig/tune-v031.mjs --v045 (40..108)
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py --v045
```

## v046

第二套能力施放沿用 v032「展臂觉醒」。人物先收肩闭眼，再展臂仰头，两翼错开展开，星象仪离掌上浮。使用第二套掌型和 v045 展臂所需的上臂与侧发补件，复用 v042 袖底补件。星翼、睁眼时点和星象仪归掌轨迹均与 v032 共用。

[原速并排视频](../assets/character/rig/v046/preview/compare.mp4) · [三倍慢放](../assets/character/rig/v046/preview/slow.gif) · [有翼与无翼透明序列](../assets/character/rig/v046/power-v046.zip)

左 v032，右 v046。视频 4 秒，50 fps，第 0.8 秒同时起手。两组序列各 99 帧，第 40～138 帧，1280 × 960。powerBody 供虚空形态叠加独立星翼使用。用户已选定 v046 为第二套能力施放，已在 0.2.52 接入。

```powershell
node tools/rig/awaken-v032.mjs --v046
foreach ($clip in 'power','powerBody') {
    $env:GPT_FRAME_DIR=".godot/v046-$clip-alpha/"
    New-Item -ItemType Directory -Force $env:GPT_FRAME_DIR | Out-Null
    $options = if ($clip -eq 'powerBody') { '--body-only' } else { @() }
    node tools/rig/awaken-v032.mjs --v046 @options (40..138)
}
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py --v046
```

## v047

第二套储君号令沿用 v033「响指召令」。空闲手从身侧抬到肩旁扣指，起手后 0.48 秒弹开，指尖留下短光，托掌一侧的星核随即亮起。约 1.04 秒落臂。三张号令《下去！》《冲锋！！》《护驾！！！》共用。沿用第二套宽袖和侧发补件，扣指和弹指手型随手腕移动。

[原速并排](../assets/character/rig/v047/preview/compare.mp4) · [上身三倍慢放](../assets/character/rig/v047/preview/slow.gif) · [透明序列](../assets/character/rig/v047/command-v047.zip)

左 v033，右 v047。原速 3 秒，50 fps，第 30 帧起手，第 54 帧弹指。透明序列按 command 的范围导出第 30～86 帧，共 57 张，640 × 816。用户已选定 v047 为第二套储君号令，已在 0.2.52 接入。

```powershell
node tools/rig/minions.mjs snap --v047
New-Item -ItemType Directory -Force .godot/v047-command-alpha | Out-Null
$env:GPT_FRAME_DIR='.godot/v047-command-alpha/'
node tools/rig/minions.mjs snap --v047 (30..86)
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py --v047
```

## v048

第二套仆从执行动作沿用 v036「前指遣使」抬手版。《仆从打击》《仆从俯冲》《仆从捐躯》共用。空闲手抬至胸前，食指朝敌方伸出，短暂停顿后收回。托掌与星象仪同步上移，抬手时调整托掌侧袖摆的角度，让出前指的轮廓。

[全身原速并排](../assets/character/rig/v048/preview/compare.mp4) · [上身三倍慢放](../assets/character/rig/v048/preview/slow.gif) · [透明序列](../assets/character/rig/v048/dispatch-v048.zip)

左 v036，右 v048。视频 2 秒，50 fps，第 30 帧同步起手。透明序列按 dispatch 的范围导出第 30～69 帧，共 40 张，640 × 816。用户已选定 v048 为第二套三张仆从牌的共用动作，已在 0.2.52 接入。

```powershell
node tools/rig/minions.mjs high --v048
New-Item -ItemType Directory -Force .godot/v048-dispatch-alpha | Out-Null
$env:GPT_FRAME_DIR='.godot/v048-dispatch-alpha/'
node tools/rig/minions.mjs high --v048 (30..69)
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py --v048
```

## v049

第二套君王之剑动作沿用 v039「收臂拂袖直掌版」。空闲手收至胸前，再向外侧低位拂出；并拢的手指与前臂保持同向。手臂经过身前时缩短画面上的前臂投影，宽袖、袖口和手腕一起移动。另一手继续托住星象仪。

[原速并排](../assets/character/rig/v049/preview/compare.mp4) · [三倍慢放](../assets/character/rig/v049/preview/slow.gif) · [透明序列](../assets/character/rig/v049/sweep-v049.zip)

左 v039，右 v049。视频 2 秒、50 fps，第 30 帧同时起手。按游戏 sweep 的取帧范围导出第 28～72 帧，共 45 张，640 × 816。用户已选定 v049 为第二套君王之剑动作，已在 0.2.52 接入。

```powershell
node tools/rig/sweep-v037.mjs --v049
New-Item -ItemType Directory -Force .godot/v049-sweep-alpha | Out-Null
$env:GPT_FRAME_DIR='.godot/v049-sweep-alpha/'
node tools/rig/sweep-v037.mjs --v049 (28..72)
Remove-Item Env:GPT_FRAME_DIR
python tools/rig/package_v043.py --v049
```


## 0.2.53 站姿腿部轮廓

两套站姿共用裙片与内衬的网格生成器。每套按本稿的前后腿开衩位置，把开衩两侧贴着腿部线稿的顶点绑定到对应腿骨；向外用 38 个描图像素平滑过渡回裙骨。左右裙片与内衬都使用同一保护区，外摆、呼吸和受击沿用各自的动作曲线。

[黑白原装修正前后](../assets/game/0.2.53/v021.gif) · [紫白礼装修正前后](../assets/game/0.2.53/v040.gif)。每张动图左为修正前、右为修正后，两个画面同步播放 8 秒裙摆周期。以每秒 12 帧读取放大图中的大腿皮肤横截面，黑白装 126 条有效扫描线原有 14 条宽度变化，紫白装 124 条原有 30 条变化；修正后两套在这些扫描线上的宽度变化都为 0 像素。
