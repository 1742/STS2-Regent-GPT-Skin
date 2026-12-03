# GPT 龙娘 · 第一版 Spine 拆件

[逐层查看](../assets/character/rig/v001/inspect.html) · [两姿势拼合](../assets/character/rig/v001/preview/poses.png) · [附件总览](../assets/character/rig/v001/preview/parts.png) · [导出目录](../assets/character/rig/v001/export/)

## 已确定与本轮实现

用户选定 battle/v002 环臂抱胸待机。v001 提供展开双臂、掌心朝上的参考。当前 rig/v001 是制作稿，版本号独立于立绘。两张原图保留。

共 44 个透明 PNG，24 个共用附件，两种姿势各有 10 个专用附件。每个姿势显示 34 件。骨架含 40 根骨骼，头、躯干、四肢、尾巴、裙摆分别设控制点。借鉴 Claude 的做法，长而柔软的部位保留连续图块，透视变化较大的手臂和袖口换附件。

- 默认姿势与 idle_loop 为抱胸。pose_open 为抬手检查姿势。两者仅在第 0 秒切换附件。没有插值表演、呼吸、物理或游戏事件。
- cross_near / cross_far 是抱胸两臂，down / reach 是展开两臂。分别保留上臂、前臂、袖口与手。reach_wrist 可作为以后定位掌心特效的起点。
- 躯干以 v001 露出的胸前衣料为底，抱胸时叠回 v002 对应细节。两版共同遮住的位置用两张 AI 补画素材提供部分延伸。补画位于 source/，只取需要的区域。
- 后发、尾巴、三片裙布和躯干共 6 个加权网格。权重按骨链位置初始化，尚未逐顶点调整。其余为刚性附件。眼睛按整眼分离，未做独立虹膜、闭眼与嘴型变体。
- registration.json 记录原画 1024×1536 坐标、裁切偏移、顺序、所属骨骼和姿势。左上角为图像原点，向下为正。骨架原点在图像 (560,1528)，骨架 Y 轴向上。

## 查看和导入

1. 浏览器打开 inspect.html，切换抱胸与抬手，点击「隐藏双臂」检查胸前底图。可单看某个部件或切换背景、缩放。页面读取相邻 parts/，请保留目录关系。
2. 在兼容的 Spine 4.2 编辑器中尝试导入 export/regent-study.json。若图片未定位，将图片目录指向同级上方的 parts/。该 JSON 是骨架数据交换文件，未生成编辑器专用的 .spine 工程。
3. 运行库测试使用 export/ 内同名 JSON、atlas 和 PNG，图集为直通 alpha。此目录只供制作验证。不可直接覆盖原游戏骨架，尚缺 [储君接口](04-spine-regent.md)。

## 验证与限制

已用 Spine Core 4.2.120 加载导出数据，检查抱胸 → 抬手 → 抱胸的可见附件、图集尺寸、全部顶点世界坐标和 UV 配准。两姿势图按通过检查的静态布局从图集拼合。浏览器默认姿势加载 34 层。具体数字见 [检查结果](../assets/character/rig/v001/preview/check.json)。

原图比较按 alpha 大于 200 视为实心，低于 32 视为透明。抱胸对照 v002，抬手对照 v001。抬手沿用 v002 的长发、脸和下半身，两图边缘差异不能直接解释为破洞。检查不覆盖骨骼大角度转动、真实混合、游戏着色器或编辑器导入。

**尚需精修**。部分附件依赖相邻图层遮挡，隐藏双臂可见肩部、衣襟和披肩下缘的接缝。裙片、脸侧发束和袖口边缘仍有少量相邻颜色。初始权重适合做小幅测试。两套手臂直接切换会跳姿势。做连续出牌前应加一个松臂过渡姿势，按该姿势补齐肩肘、内袖和胸前边缘，调整层序，再测试回抱胸。不能将两个静态端点当作完成动画。

## 重建

从仓库根目录执行。构建会重写本版本的 parts、export、preview、坐标表和查看页。手工精修前请另建版本，保留两张补画母图和原始 battle 文件。

```powershell
npm install --prefix .godot/rig-analysis --ignore-scripts --no-audit --no-fund @esotericsoftware/spine-core@4.2.120 @napi-rs/canvas@0.1.80
node tools/rig/build.mjs
node tools/rig/check.mjs
```

[轮廓](../tools/rig/outlines.mjs)记录原图坐标，[边界归属](../tools/rig/refine.mjs)处理细部，[构建](../tools/rig/build.mjs)分配附件与被遮挡的延伸区域，[网格与打包](../tools/rig/mesh.mjs)生成初始权重和图集，[校验](../tools/rig/check.mjs)读取导出结果。这些参数只针对当前两张原图。更换图稿后应重新配准，并在登记表更新对应版本和校验值。
