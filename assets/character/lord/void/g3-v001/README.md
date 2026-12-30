# G3 · 虚空 Lord 制作源

[人物原画](source/figure.png) · [定稿修改提示词](source/request.json) · [变身与待机复测](../../../../../docs/character/void-anomaly.md)

选定的透明 G3 为 1024 × 1536。无翼、无面、赤腿，画面左侧低手正握紫剑，右侧高手正握白剑。两只脚保持承重，待机时剑尖离地。

- `source/figure.png` 是变身与待机的唯一人物原画。旧选稿已清理，`request.json` 仅记录最后一次修改的提示词，无法单独还原原画。
- `derived/` 是预览读取的本机数据，由预览目录下的准备脚本重建。inputs.js 包含 G3 和 B 眼部用图，idle-tracks.js 为现役 Lord 待机曲线，astra-entry.js 为 Astra 变身前的骨架渲染和星象仪。
- 外部画风与姿势参考保留在本机 references。原画、派生文件和外部参考均不加入发布包。

Git 按项目约定只保存本页、制作程序、文档和资产清单。换机需另带 source、项目现役资源及本机战场参考。
