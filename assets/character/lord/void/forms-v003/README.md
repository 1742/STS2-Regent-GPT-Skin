# Lord · E 系列画风试装

[四版战场试装](../../../../../design/character/void-lord/forms-v003/index.html) · [720p 原尺寸](../../../../../design/character/void-lord/forms-v003/scale.png) · [暗林并排](../../../../../design/character/void-lord/forms-v003/dark-line.png) · [明沙并排](../../../../../design/character/void-lord/forms-v003/sand-line.png) · [内置 imagegen 提示词](source/prompts.json)

只比较静态画法。三张新稿以同一张 E 为造型和姿势参考。E2 另参考 [Lord v016 平涂战斗母稿](../../battle/v016/source/idle.png)。E 沿用上一轮原图，保持现有待机和失同步预览。四版透明 PNG 都是 1024 × 1536。

| 立绘 | 画法 | 暗林 | 明沙 |
|---|---|---|---|
| [E 现用稿](../forms-v002/source/E.png) | 分束白发和细线描边 | [全景](../../../../../design/character/void-lord/forms-v003/dark-E.png) | [全景](../../../../../design/character/void-lord/forms-v003/sand-E.png) |
| [E2 原版平涂](source/E2.png) | 灰阶区分发束和裙里 | [全景](../../../../../design/character/void-lord/forms-v003/dark-E2.png) | [全景](../../../../../design/character/void-lord/forms-v003/sand-E2.png) |
| [E3 黑白剪纸](source/E3.png) | 大片白发与弧形负空间 | [全景](../../../../../design/character/void-lord/forms-v003/dark-E3.png) | [全景](../../../../../design/character/void-lord/forms-v003/sand-E3.png) |
| [E4 极简矢量](source/E4.png) | 用折角概括发梢、角、发饰和尾节 | [全景](../../../../../design/character/void-lord/forms-v003/dark-E4.png) | [全景](../../../../../design/character/void-lord/forms-v003/sand-E4.png) |

四张立绘按角尖到靴底 205 px 对齐，地面中心 (320, 488)。手势、发饰和衣摆等局部有重绘差异。E4 是矢量风格的 PNG。两套实机背景仅作本地静态合成，沿用前两轮的界面与站位。原尺寸图另含 Astra 和 Lord 原版作为参照。

依赖前轮共用的画廊程序和[复测环境](../forms-v002/README.md)。在工程根目录运行 `node design/character/void-lord/forms-v003/check.cjs --export` 导出八张全景、两张近景与一张原尺寸对照。省略 --export 仅复测。新稿尚未做绑定或接入游戏。
