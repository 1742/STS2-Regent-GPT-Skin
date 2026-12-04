# 储君通用出牌动作

当前游戏包只保留 idle_loop。以下双轨动作供本地制作参考，游戏状态见 [09 实战接入](09-game.md)。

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
