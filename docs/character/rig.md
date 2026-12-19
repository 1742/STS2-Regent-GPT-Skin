# 从透明原画到游戏骨架

[人物制作手册](README.md) · [动作手册](motion.md)

## 从空目录复核

在项目根目录使用能运行 Python 3 的解释器和 Node.js。当前工具通过 `.godot/rig-analysis/node_modules` 加载 Canvas 与 Spine 4.2，依赖版本以该目录的 `package-lock.json` 为准。

```powershell
python tools/rig/rebuild.py
```

[隔离校验](../../tools/rig/rebuild.py) 只复制工具、依赖与必要原稿到 `build/` 下的临时目录。它重建两套待机、受击、死亡图集、Astra 房间图集及 Lord 手势，逐字节比较 126 个输出，退出后清理本次临时目录。死亡还检查了每套 154 个姿势、眼睑状态与网格方向。Astra 手势、完整透明序列和游戏封包需另行核对。

## 制作次序

下面的命令会**写回当前版本的拆件与导出**。只有修改了原画或曲线，需要重新生成时才运行。要做新版本，先修改 [路径表](../../tools/rig/paths.mjs) 并留好本次输入。

```powershell
node tools/rig/build-v017.mjs --v021
node tools/rig/hurt-v022.mjs --v023 --export-only
node tools/rig/build-v017.mjs --v040
node tools/rig/hurt-v041.mjs
node tools/rig/death-v026.mjs --v027 --export-only
node tools/rig/death-v026.mjs --v042 --export-only
```

| 加工层 | 输入与输出 |
| --- | --- |
| 待机 | [Lord 轮廓](../../tools/rig/v019.mjs) 与 [Astra 轮廓](../../tools/rig/v040.mjs) 各配自己的原画，由 [骨架生成器](../../tools/rig/build-v017.mjs) 生成 `rig/v023/idle`、`rig/v041/idle`。分别对应待机 v021、v040。 |
| 受击 | [Lord](../../tools/rig/hurt-v022.mjs) 从待机叠加受击曲线。[Astra](../../tools/rig/hurt-v041.mjs) 先重画托手侧袖口的归属区域，再读取 Lord 受击曲线。结果位于两套 `rig` 版本根目录。 |
| 死亡及补画 | [浮起姿势](../../tools/rig/float-v026.mjs) 取受击骨架，分出侧发、尾根、袖下与衣身。结果位于 `motions/death/v027` 和 `motions/death/v042`。两套其他动作仍要读取其中的 `export`。 |
| 游戏图集 | [atlas.mjs](../../tools/game/atlas.mjs) 从受击版骨架和拆件重排图集，附加星象仪挂点并处理星尘握拳、闭眼和受击曲线。 |

## 拆件与权重

1. 在半尺寸 512 × 768 坐标系描轮廓，导出回到双倍坐标。按前后遮挡分配像素，先圈定手与袖，再分头发、衣身、尾巴、靴子和内衬。袖边与手腕用局部颜色判断修正。
2. 面向运动方向补画关节内侧，遮挡边缘延展 13 像素。补色限制在原本被遮住的区域。睁眼直接使用头部图，只另画半闭与闭眼。
3. 主链为 `root → hip → spine → chest → neck → head`。腿骨独立接根骨，四节长发与四节尾骨渐变分权。裙片和内衬的网格间距为 16，其余为 38。开衩两侧顶点跟随腿骨，在 38 个描图像素内平滑过渡到布料，防止风吹动腿宽。
4. [网格打包](../../tools/rig/mesh.mjs) 使用宽 2048 的图集与直通透明度。骨架 JSON、Atlas、PNG 及同内容的 `.spine-json` 必须配套。当前每套待机由 23 张拆件、22 个槽位组成。
5. 死亡的独立骨架在 [death-v026.mjs](../../tools/rig/death-v026.mjs) 中生成。`--export-only` 只刷新骨架与图集，存档中的 `parts` 是拆件参考。修改死亡补画后按 Atlas 的 `bounds` 同步裁出参考拆件。

## 储君的游戏接口

[Skin.cs](../../src/GPTRegent/Skin.cs) 在储君的 `NCreatureVisuals` 下增加 `GPTRegent` 层，创建自身的 SpineSprite，人物缩放 0.205，轨道 0 循环 `idle_loop`。原游戏的 `Visuals`、事件监听与战斗结算留在原位。独立的普通攻击特效和主骨骼上的君王之剑动画是两条调用链。修改行为时先看 [BattleEffects.cs](../../src/GPTRegent/BattleEffects.cs) 与 [Motions.cs](../../src/GPTRegent/Motions.cs)。

核对原版接口可看本地 `references/game-assets/scenes/creature_visuals/regent.tscn` 与 `references/game-source` 下的 `Regent.cs`、`NRegentVfx.cs`。Claude 的控制轨道、卡牌动画和储君的事件命名各自独立。只借鉴网格权重和动作组织方式。

验收时至少检查一整轮 24 秒待机、受击起止、袖摆露底、尾尖和两个腿部开衩。再看攻击收尾、转身和缩小状态下的脚底与挂点是否连续。
