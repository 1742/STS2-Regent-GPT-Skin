# 储君通用出牌动作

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
