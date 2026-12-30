# Lord 第二形态 · E2 与 J

[白纸拱廊展厅](../../design/character/void-lord/v093/index.html) · [逐帧查看 J](../../design/character/void-lord/v093/entry.html) · [原件与复建](../../assets/character/lord/void/v093/README.md) · [数学作图](../vfx/void-lord.md)

## 实机状态

0.2.93 常态固定为紫白 Astra。单人战斗首次打出虚空形态、创世纪、封印王座或剑圣时进入 E2，持续至战斗结束。同场后续触发牌不重播 J。需要开启自定义战斗特效和 Lord 第二形态。Lord 期间暂不播放处决。自 0.2.94 起，角色和手牌的悬停表情在 Lord 期间自动隐藏。

| 阶段 | 画面 | 调整位置 |
| --- | --- | --- |
| J 异常扩散 | E2 原位显形，掌心异常向外扩散。旧战场逐块素描化，过渡线稿收净后换成白纸拱廊。 | [入场](../../design/character/void-lord/v093/js/entry-scene.js) · [扩散](../../design/character/void-lord/v093/js/spread.js) |
| 待机 | 保持 E2 无面平涂与原有站姿，发梢、衣摆和手部随待机轨道运动。 | [立绘](../../assets/character/lord/void/v093/source/E2.png) · [拆件](../../design/character/void-lord/v093/js/flat.js) |
| 失同步 | 短暂分离色块，随机抽取分色。常驻轮廓保持清楚，避开攻击命中。 | [配色](../../design/character/void-lord/v093/js/palette.js) · [循环](../../design/character/void-lord/v093/media/idle.gif) |
| 出牌 | 人物留在场上，手势叠加于待机。随牌型切换手势和数学作图，后景分层显稿。 | [技能、防御与能力](../../design/character/void-lord/v093/rules.html) · [游戏内选效](../../src/GPTRegent/Void/Selection.cs) |

## 复核

展示页可选样片时序、重抽待机分色、切换人物近景。预览和实机都含快速闪烁。实机复测按[本机版 0.2.93](../development/game.md#本机版-0293)进行，重点检查重复触发、长连段后接牌、回合切换及战斗结束清场。展示用的命中时序仅供对照，实际伤害仍由原版结算。
