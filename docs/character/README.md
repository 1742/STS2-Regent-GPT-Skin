# 储君人物制作手册

[人物演示与设定图](../../design/character/index.html) · [资产清单](../../tools/inventory/character.json) · [项目入口](../../README.md)

Astra 穿紫白礼装，Lord 穿黑白原装。两套共用动作节奏、掌心星象仪、白龙形态和游戏逻辑，拆件与补画按各自衣形制作。演示页可以直接在本机打开，左侧是 Lord，右侧是 Astra。

| 制作任务 | 查阅 |
| --- | --- |
| 补画设定或透明战斗原画 | [神态、造型和参考](design.md) |
| 从原图恢复拆件、动作骨架与补画图集 | [绑定、重建和游戏接口](rig.md) |
| 调整动作取帧、手型和星象仪 | [动作与回到待机的时机](motion.md) |
| 调整坐姿、商店衣袖和遗物手势 | [商店、篝火与手势](rooms.md) |
| 保持化龙、吐息和复归的造型一致 | [白龙](dragon.md) |

## 文件怎么找

- [Astra](../../assets/character/astra/) 和 [Lord](../../assets/character/lord/) 各自有战斗母稿 `battle`、骨架 `rig`、八类主动或死亡动作 `motions`、商店 `merchant`、篝火 `rest-site` 和手势 `hands`。目录中的版本号沿用选定稿。
- [共用素材](../../assets/character/shared/) 包含白龙设定、号令手型与星象仪取帧参数。动作和图层的制作工具按 [清单](../../tools/inventory/character.json) 的 `tools` 字段查找。
- `source` 放原画，`parts` 放拆件，`export` 放当前导出，`config` 放动作参数。`rig` 下的 `idle` 是待机底稿，父目录的 `export` 还含受击。部分动作直接从脚本生成，修改时先从 `config/clip.json` 找到生成器。
- [设定与演示](../../design/character/) 中的原画、视频、参考与大部分 `assets` 文件仅保存在本地。还原时先核对清单和摘要。旧处决工具若仍引用早期路径，按处决清单保留相应文件。

修改前可先在项目根目录运行 `python tools/rig/rebuild.py`，以全新临时目录验证当前源文件能否复现选定导出。修改后重新检查关节、衣袖与动作收尾，再做全量打包。
