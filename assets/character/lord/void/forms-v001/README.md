# Lord 第二形态 · 四版试稿

[战场试装](../../../../../design/character/void-lord/forms-v001/index.html) · [双背景原尺寸](../../../../../design/character/void-lord/forms-v001/scale.png) · [G3 参考稿](../g3-v001/source/figure.png) · [内置 imagegen 提示词](source/prompts.json)

四张透明 PNG 均为 1024 × 1536。候选稿各自独立，未替换 G3 动画和游戏资源。

| 原画 | 构图 | 暗林全景 | 明沙全景 |
|---|---|---|---|
| [A 黑日](source/A.png) | 黑日衬白发，双手自然下垂 | [暗林](../../../../../design/character/void-lord/forms-v001/dark-A.png) | [明沙](../../../../../design/character/void-lord/forms-v001/sand-A.png) |
| [B 切线](source/B.png) | 紫色圆面与两道斜刃，抬起空掌 | [暗林](../../../../../design/character/void-lord/forms-v001/dark-B.png) | [明沙](../../../../../design/character/void-lord/forms-v001/sand-B.png) |
| [C 空洞](source/C.png) | 发间与裙内连成星河，胸口留四角星 | [暗林](../../../../../design/character/void-lord/forms-v001/dark-C.png) | [明沙](../../../../../design/character/void-lord/forms-v001/sand-C.png) |
| [D 失同步](source/D.png) | 青红错色与横向断层，伸出的手在暗林对比度偏低 | [暗林](../../../../../design/character/void-lord/forms-v001/dark-D.png) | [明沙](../../../../../design/character/void-lord/forms-v001/sand-D.png) |

在 1280 × 720 战场用 (320, 488) 为脚底锚点。四版角尖到靴底均设为 205 px。Astra 取 G3 变身前第 25 帧，G3 取静态原画。并排视图放大 2.5 倍。保留暗林界面与 G3 明沙预览拼合规则，背景只用于本机审稿。各稿的附加图形和错色都画在同一层，未拆件、未做动画或实机挂接。

从工程根目录运行 `node design/character/void-lord/forms-v001/check.cjs` 检查页面。加 `--export` 导出两组近景、八张全景和原尺寸对照。依赖本机 Chrome、.godot/character-check 的 Playwright、references/void-fitting-v001 里的 sand.png 和 scene.png。缺少 Astra 数据时先运行 `node design/character/void-lord/g3-v001/prepare-entry.mjs`。
