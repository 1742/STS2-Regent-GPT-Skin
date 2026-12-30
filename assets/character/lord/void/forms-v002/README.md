# Lord 第二形态 · 第二轮黑白试稿

[战场试装](../../../../../design/character/void-lord/forms-v002/index.html) · [720p 对照](../../../../../design/character/void-lord/forms-v002/scale.png) · [参考 D](../forms-v001/source/D.png) · [内置 imagegen 提示词](source/prompts.json)

四张 1024 × 1536 透明 PNG，分别从第一轮 D 绘制。保留条纹角、白发、无面轮廓与长尾，移除常驻的青红错色和横向故障条。以下均为试稿，尚未拆件、动画绑定或接入游戏。

| 原画 | 造型 | 暗林 | 明沙 |
|---|---|---|---|
| [E 绝对黑白](source/E.png) | 落地站姿，保留完整轮廓 | [全景](../../../../../design/character/void-lord/forms-v002/dark-E.png) | [全景](../../../../../design/character/void-lord/forms-v002/sand-E.png) |
| [F 空间断层](source/F.png) | 腰间与裙摆断开，空隙透出底图 | [全景](../../../../../design/character/void-lord/forms-v002/dark-F.png) | [全景](../../../../../design/character/void-lord/forms-v002/sand-F.png) |
| [G 正负反演](source/G.png) | 白色腰腹与深色衣摆斜向交换，战场局部可同步反色 | [全景](../../../../../design/character/void-lord/forms-v002/dark-G.png) | [全景](../../../../../design/character/void-lord/forms-v002/sand-G.png) |
| [H 无重力](source/H.png) | 发梢、裙摆和尾尖向上，脚尖悬空 | [全景](../../../../../design/character/void-lord/forms-v002/dark-H.png) | [全景](../../../../../design/character/void-lord/forms-v002/sand-H.png) |

G 的战场反色由预览页绘制，默认开启。关闭后只保留人物本身的黑白变化，见[暗林](../../../../../design/character/void-lord/forms-v002/dark-G-figure.png)和[明沙](../../../../../design/character/void-lord/forms-v002/sand-G-figure.png)。四张立绘角尖到靴底均为 205 px，地面中心为 (320, 488)。H 试用离地 20 px，影子留在地面。战场为 1280 × 720 静态合成，沿用前轮明沙与暗林的界面拼合方式。

在工程根目录运行 `node design/character/void-lord/forms-v002/check.cjs`，加 `--export` 导出两张并排图、十张全景和一张原尺寸对照。依赖[上一轮](../forms-v001/README.md)的画廊脚本、复测脚本和同一套战场资产。1–4 选择 E–H，空格切换场景，Esc 返回并排。
