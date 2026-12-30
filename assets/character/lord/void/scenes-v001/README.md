# Lord · 变身场景试稿 v001

[四版试装](../../../../../design/character/void-lord/scenes-v001/index.html) · [E2 待机](../../../../../design/character/void-lord/scenes-v001/idle.png) · [D6 失同步](../../../../../design/character/void-lord/scenes-v001/glitch.png) · [内置 imagegen 提示词](source/prompts.json)

用户希望变身时切换场景，常驻场景可以有动态，先做静态对比。E2 和随机失同步沿用已选稿。以下动态只是建议，场景尚未选定。

| 原画 | 待机 | 失同步 | 可独立运动的部分 |
|---|---|---|---|
| [A 无限回廊](source/A.png) | [全景](../../../../../design/character/void-lord/scenes-v001/A-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v001/A-glitch.png) | 远处拱廊缓慢错位，倒梯的影子逆向经过 |
| [B 静止之海](source/B.png) | [全景](../../../../../design/character/void-lord/scenes-v001/B-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v001/B-glitch.png) | 水中倒影先动，雨滴从水面升回天空，倒城静止 |
| [C 被覆写的现实](source/C.png) | [全景](../../../../../design/character/void-lord/scenes-v001/C-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v001/C-glitch.png) | 原战场从色块里短暂渗回，可用于变身过渡 |
| [D 空白王庭](source/D.png) | [全景](../../../../../design/character/void-lord/scenes-v001/D-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v001/D-glitch.png) | 平时压暗门光，命中瞬间仅一扇门及其倒影亮起 |

## 对照方法

四张独立背景均为单层静态图。C 使用本机暗林战场作构图参考。合成时上移背景以留出站位，A、B、C、D 分别上移 72、59、10、0 像素，并延展底部地面。原图不变。按 1280 × 720 全景对齐 [E2 样片](../e2-v001/README.md) 的种子 19、第 290 帧，以开启和关闭 D6 光谱色散做同帧比较。战斗界面与敌人使用本地实机截图前景蒙版，细小边缘可能残留底色。未制作变身动画或更改游戏。

## 本机复建

沿用 E2 预览环境和 .godot/rig-analysis 的 @napi-rs/canvas。已有 E2 与 G3 的 derived 数据时只需第三条命令。去掉 --export 可只检查对照页。

```powershell
node design/character/void-lord/g3-v001/prepare.cjs
node design/character/void-lord/e2-v001/prepare.cjs
node design/character/void-lord/scenes-v001/check.cjs --export
```
