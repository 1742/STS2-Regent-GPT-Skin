# 储君人物制作手册

[G3 原位变身](../../design/character/void-lord/g3-v001/entry.html) · [双剑待机与随机闪现](../../design/character/void-lord/g3-v001/glimpse.html) · [制作与复测](void-anomaly.md) · [素材目录](../../assets/character/lord/void/g3-v001/README.md)

[人物演示与设定图](../../design/character/index.html) · [资产清单](../../tools/inventory/character.json) · [项目入口](../../README.md)

Astra 穿紫白礼装，Lord 穿黑白原装。两套共用动作节奏、掌心星象仪、白龙形态和游戏逻辑，拆件与补画按各自衣形制作。演示页可以直接在本机打开，左侧是 Lord，右侧是 Astra。

虚空 G3 暂限独立预览。[双剑连段试拍](../../design/character/void-lord/combo-v001/index.html)可在战场上逐帧看瞬身横扫、反撩、头顶交剑和双剑重劈。[动作与复测](../../design/character/void-lord/combo-v001/README.md)记录时间点和试拍边界。旧 D2 试拍的[双剑验证记录](../../design/character/void-lord/duet-live-v001/README.md)仍可供动作设计参考。

## 0.2.81 人物演示

默认片源在 [081](../../design/character/081/)。战斗与商店由 [CharacterGallery.cs](../../tools/game/CharacterGallery.cs) 在游戏的独立视口中按每秒 30 帧录制。两套外观各自运行待机与动作，按相同时间发出指令。展翼时拉远镜头，攻击、施法、受击、翻掌与死亡各自留出动作空间。实机区单独展示离线档 40004 的原始游戏画面。历史片源 `current/` 对应 Astra C，`astra/` 对应 0.2.67。

重建 Lord 时依次运行 `tools/rig/c1-study/` 的 lord-idle.mjs 和 lord-actions.mjs，再运行 `tools/rig/lord-study/` 的 attack.mjs、attack.mjs --skill、guard.mjs、command.mjs、dispatch.mjs、sweep.mjs、death.mjs 和 flow.mjs。脚本用 `node <文件> video`，施法在 video 后加 `--skill`。已有定稿导出时可直接使用 [本机打包步骤](../development/game.md)。历史试稿和逐帧对照文件不参与正式构建。

使用 `local.ps1 -Smoke` 编译隔离测试包，在每次启动 [smoke.ps1](../../tools/game/smoke.ps1) 前设置 `GPT_CHARACTER_GALLERY`。三次分别取 `attack,skill,guard,power,hurt,command,dispatch,sweep,death`、`idle`、`shop`。将返回的三个录制目录按顺序交给 [character-gallery.ps1](../../tools/game/character-gallery.ps1) 的 `-Actions`、`-Idle`、`-Shop`。该脚本只更新双人演示、选人、商店实机和母稿，保留独立录制的虚空形态实机。用 `node tools/game/check-character.cjs` 在本机 Chrome 检查播放和切换。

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
