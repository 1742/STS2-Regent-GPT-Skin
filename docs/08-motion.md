# 储君角色动作

用户选定 v007 响指和 v010 受击。游戏包 0.1.7 采用 v010，保留 v007 的待机和响指。v008 仅作对照。见 [09 实战接入](09-game.md)。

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
