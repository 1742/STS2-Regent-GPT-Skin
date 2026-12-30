# Lord 第二形态 · v093

[展示页](../../../../../design/character/void-lord/v093/index.html) · [人物与手势](../../../../../docs/character/void-anomaly.md) · [作图与衔接](../../../../../docs/vfx/void-lord.md) · [核对清单](../../../../../tools/inventory/character.json)

| 目录 | 内容与用途 |
| --- | --- |
| [source](source/) | E2 平涂立绘、白纸拱廊 arcade、战场前景 arena、待机轨道原骨架 idle、Astra 入场用图集与骨架。立绘保持 1024 × 1536，手势与故障分区依赖原始锚点。 |
| [derived](derived/) | 预览和导出共用的四份 JS 数据。修改 source 后从仓库根目录运行 `node design/character/void-lord/v093/prepare.mjs`。 |
| [base](base/) | 固定的 0.2.86 四包基底、Astra C1 动作与骨架、dawn.wav、已验收的辅助图层 ink.bin 及其来源指纹 ink.json。旧版人物包供提取共用内容，组包时重建人物 PCK 和 DLL。 |
| [展示与绘图](../../../../../design/character/void-lord/v093/) | 四个可交互页面共用 js 和 study.css。media 存成片和分镜，实机录像的来源版本在播放器标明。 |

在仓库根目录运行 `./tools/game/build.ps1 -VoidLord -ReuseSheets`。脚本先生成 derived，再按指纹决定复用辅助图层还是重绘。修改绘图脚本后可去掉 `-ReuseSheets` 强制重绘，结果只写入 build/void-093。19 种主作图仍由游戏实时绘制。

共用渲染器、游戏代码和导出程序分别由 tools/rig、tools/vfx、src 和 tools/game 维护。Astra 处决音频与悬停立绘沿用各自选中的版本。基础包、本地图片、录像和依赖可能被 Git 忽略，迁移请按[资产手册](../../../../../docs/development/assets.md)校验。
