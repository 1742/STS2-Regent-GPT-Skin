# Lord · E2 平涂待机 v001

[随机预览](../../../../../design/character/void-lord/e2-v001/index.html) · [复现样片时序](../../../../../design/character/void-lord/e2-v001/index.html#19-usual) · [战场](../../../../../design/character/void-lord/e2-v001/arena.mp4) · [近景](../../../../../design/character/void-lord/e2-v001/near.mp4) · [循环动图](../../../../../design/character/void-lord/e2-v001/idle.gif)

选用 [E2 原版平涂](../forms-v003/source/E2.png)。保留原姿势，只使用 D 的随机失同步。八套颜色逐次独立抽取，可重复。预览含局部快速闪烁。频率和错位幅度为试验参数。

## 待机与分色

沿用 [E 待机](../e-v001/README.md) 的 Lord 动作采样、网格与时钟。E2 双靴中心在原画的 (513, 1525)，映射到 720p 战场的 (320, 488)，人物高约 205 像素。靠尾巴的手臂单独运动，手指下补齐尾鳞。暗林里前伸的手指与背景对比较低。

失同步只使用 E2 的两个时刻。取早两帧的姿势，按局部明暗差和透明边界做左右分色，用不等高横条交错显示当前姿势与延迟姿势。闪现期间待机继续，结束后回到当前帧。没有调用旧 D 立绘、F 空间断层或 G 反演。

## 样片

两个视频均为 1280 × 720，30 fps，24 秒，12 秒时从暗林切到明沙。使用种子 19 的偶发档，五次闪现共 74 帧。交互页可独立选场景、单次回放、关掉闪现或指定配色。默认每次循环重抽，勾选「循环本段」会固定时序与配色。

| 起始秒 | 帧数 | 场景 | 配色 |
|---|---|---|---|
| 1.90 | 17 | 暗林 | D1 青红原版 |
| 5.53 | 15 | 暗林 | D7 纯黑纯白 |
| 9.37 | 15 | 暗林 | D6 光谱色散 |
| 13.20 | 14 | 明沙 | D8 多段变色 |
| 17.87 | 13 | 明沙 | D5 紫罗兰金 |

## 本机复测

沿用 [E 的本机依赖](../e-v001/README.md)。如已生成 G3 的 idle-tracks.js，可略过第一步。第二步嵌入原始 PNG 供本地网页读取。第三步省略 --video 可只跑检查。最后一步从近景视频生成循环动图。均为实机背景合成，未改游戏和发布包。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/e2-v001/check.cjs --video
node design/character/void-lord/e2-v001/clip.cjs
```
