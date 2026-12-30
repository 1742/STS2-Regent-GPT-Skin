# Lord · 六版战场试色

[六版并排](../../../../../design/character/void-lord/scenes-v002/index.html) · [E2 待机](../../../../../design/character/void-lord/scenes-v002/idle.png) · [D6 失同步](../../../../../design/character/void-lord/scenes-v002/glitch.png) · [内置 imagegen 提示词](source/prompts.json)

按同一机位比较角色和场景的配色。沿用[第一轮](../scenes-v001/README.md)的实机前景、1280 × 720 构图与第 290 帧。F 用本机暗林截图重绘空景，细节与原截图有差异。所有图为静态合成，尚未接入游戏。

| 背景原图 | 待机 | 失同步 |
|---|---|---|
| [A 深红 · 赤湖](source/A.png) | [全景](../../../../../design/character/void-lord/scenes-v002/A-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v002/A-glitch.png) |
| [B 深蓝 · 静城](source/B.png) | [全景](../../../../../design/character/void-lord/scenes-v002/B-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v002/B-glitch.png) |
| [C 苍白 · 几何草稿](source/C.png) | [全景](../../../../../design/character/void-lord/scenes-v002/C-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v002/C-glitch.png) |
| [D 黄昏 · 暮野](source/D.png) | [全景](../../../../../design/character/void-lord/scenes-v002/D-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v002/D-glitch.png) |
| [E 青绿 · 潜庭](source/E.png) | [全景](../../../../../design/character/void-lord/scenes-v002/E-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v002/E-glitch.png) |
| [F 原景 · 暗林](source/F.png) | [全景](../../../../../design/character/void-lord/scenes-v002/F-idle.png) | [全景](../../../../../design/character/void-lord/scenes-v002/F-glitch.png) |

## 白纸草稿与数学

[切线命中示意](../../../../../design/character/void-lord/scenes-v002/construction.png)独立于六版色彩对照。以 E2 指尖 P 和敌人身上的 T 确定切线，过 T 作垂线与背景水平线相交得到 O。以 O 为圆心、OT 为半径画圆，再用 PO 的中点 M 作圆心、MP 作半径画辅助圆。两圆交于 T 和另一点。预想演出按定圆、求交、落笔的顺序显现。静态示意仅使用其中一个切点。出招方式与时序尚未选定。

## 复建

沿用第一轮工具与本地派生数据。在根目录运行 `node design/character/void-lord/scenes-v002/check.cjs --export` 导出六版全景、两张并排和切线示意。用 `node design/character/void-lord/scenes-v002/tangent.cjs` 可单独重画示意，脚本核验 T 在辅助圆上且半径垂直于切线。
