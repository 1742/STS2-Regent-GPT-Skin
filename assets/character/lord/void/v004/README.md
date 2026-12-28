# 双剑剪影 · v004 制作源

[离线选稿](../../../../../design/character/void-lord/v004/index.html) · [42 张原稿与生成记录](../../../../../design/character/void-lord/v004/history.html) · [四姿总览](../../../../../design/character/void-lord/v004/overview.png) · [短交接](../../../../../docs/character/void-lord-v004.md)

双击画廊即可浏览，无需服务器。左右键切换站姿，C 切同姿配色，B 切战场，T 看透明母稿，Z 切原寸与适窗。原寸在窄屏可拖动查看。每个编号有独立入口，例如 `index.html#A07` 和 `history.html#A07`。

## 八份透明母稿

| 姿态 | 黑面 | 白面 | 母稿画布 |
| --- | --- | --- | --- |
| 悬裁 | [A07 · 首推](master/A07.png) | [B07](master/B07.png) | 1318 × 1318 |
| 留锋 | [Z06](master/Z06.png) | [W06](master/W06.png) | 1600 × 1088 |
| 双垂 | [R04](master/R04.png) | [V04 · 本姿推荐](master/V04.png) | 1838 × 951 |
| 执矩 | [T02](master/T02.png) | [W02](master/W02.png) | 1318 × 1318 |

- `source/<编号>.png` 为 42 张生成原图。`prompts/<编号>.json` 记录工具、完整英文提示词、透明背景、输入顺序与原始文件名。原图按编号保存。S01 用本地画法示例第 03 格与 Lord 设定，其他请求仅引用 v004 原图。Kimi 的第一阶段任务书、画廊与交接用于学习评审，Gemini 的赤蚀用于研究变身力度。二者没有进入出图参考或归档。
- `master/` 保留全分辨率，在每侧加 32 px 透明区，角色与两剑完整。无地影、背景或特效。八图的透明度值与原图中心区逐像素相同，透明度 ≥ 8 的可见边缘距离画布至少 34 px。透明抗锯齿与生成图的细小色差保留。旧稿 Y06 存在雾状残留，只用于失败对照。
- `stage/` 同时保存实机截帧、空场、游戏图层合成的明沙、独立界面和地影。[测量](stage/measure.json)给出截图取样值和场景坐标，[配准](stage/fit.json)记录原图摘要、缩放、透明边距和位置，[复核](stage/review.json)记录握点、剑长、尾根间隙、遮挡与母稿摘要，[浏览器验收](stage/acceptance.json)记录本机离线核对结果。
- [工具目录](../../../../../tools/rig/void-lord-v004/)中 `layout.json` 每行为水平锚点、角尖行、最低鞋底行、悬浮距离及可选高度。行号包含首尾。`landmarks.json` 使用无补边原图坐标，紫、白剑各按拳心、护手、尖端排列。`notes.json` 按问题分组，生成顺序及参考以请求和素材关系为准。
- [展示目录](../../../../../design/character/void-lord/v004/)的 `field/` 是 84 张 1280 × 720 合成图，`focus/` 固定裁取 (92, 182, 456, 352)，`scale/` 是缩小后的透明角色，`near/` 是 8 稿各三种近身模拟，`proof/` 是比较图和标注图。

## 场景来源与参数

暗林主帧出自本项目 `.godot/game-build/run-20261228-144633/battle.png`。Astra、D2 和空位来自 `build/duet-test/take3/` 下的 `battle.png`、`f00509.jpg`、`f00552.jpg`，从 v003 保存的原截图核对复制。明沙使用蜂巢场景资源，详见[图层摘要](stage/scene-assets.json)。原卡面与左移位置分别在旧实录 `center.mp4` 的 0.50 秒和 `live.mp4` 的 14.90 秒取帧。用左移帧中干净的卡面覆盖两个位置。`occluder-center.png` 只记录原位截取，保有旧画面重叠，未用于最终对照。

储君主场景的 Visuals 偏移 (2, −20)，缩放 0.29。Bounds 横向 ±115，纵向 −335 至 0。单人位置按战斗房间与 PositionPlayersAndPets 计算，1920 × 1080 下为 (480, 740)。折算后 x = 320，y 约 493.3。另按实机可见靴底末行 488 校正。对截图窗口 x ∈ [230, 397)、y ∈ [258, 494) 取红、蓝通道最大值大于 100 的范围，空位无检出。它是画面估测，不能代替原始透明通道。

近身横移取旧 `frames.csv` 的三连斩首击 381.5 px，取整为 382。只有待机图平移，未绘制挥剑帧。画廊展示的卡牌位置与旧试拍一致。S01 至当前所有预览均为 720p，P05 屈膝可见高度估为 176 px，其他均为 205 px。地影左上角 (268, 482)，悬浮时取一半不透明度。

## 恢复与复核

本机独立制作归档为 `backups/production/void-lord-v004-selection.zip`，同目录另有压缩包 SHA-256。解压到空目录，保持层级，从 `design/character/void-lord/v004/index.html` 进入。内部 `v004-files.sha256` 可核对各文件。包内有版本目录、场景成图、画廊、工具、任务书、交接和画廊引用的本项目设定与示例。没有游戏、其他项目、v003 误稿或工具依赖。图片受 Git 忽略，只恢复代码会缺图。

重建请在独立副本根目录操作。需要 Node 26、ImageMagick 7、本机 Chrome 与项目既有的 Canvas、Playwright Core。可在原工程打开 PowerShell，将 `NODE_PATH` 设为原工程下 `.godot/rig-analysis/node_modules` 与 `.godot/character-check/node_modules` 的绝对路径，用分号分隔，再切换到解压目录。浏览本身不需要这些依赖。

```powershell
$tool = 'tools/rig/void-lord-v004'
node "$tool/fit.cjs"
node "$tool/review.cjs"
node "$tool/catalog.cjs"
node "$tool/print.cjs"
node "$tool/verify.cjs"
```

如需从底层游戏资源重做场景，在完整项目副本里先执行 `measure.cjs`、`plates.cjs`。普通复原直接读取随包底图即可。重新生成原画时可能有随机变化，准确还原请使用保存的原图。`archive.ps1` 仅在完整工程里创建新制作归档并解压验证，不覆盖既有包。正式基线 `tools/inventory/files.sha256` 未刷新。
