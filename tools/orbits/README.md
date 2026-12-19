# 储君战斗动作

[动作选择](../../docs/character/motion.md) · [高清展示](../../design/character/index.html) · [人物清单](../inventory/character.json) · [重建与隔离验证](reproduce.md)

## 定稿素材

每套外观使用 `assets/character/<astra 或 lord>/` 下的文件。镜头与动作时序由两套共用。

| 目录 | 用途 |
| --- | --- |
| `rig/current/parts/` | 待机与受击的透明拆件 |
| `rig/current/source/` | 绑定、网格、待机与受击时间轴 |
| `rig/current/export/` | 配套 Spine 骨架、图集描述与纹理，整组使用 |
| `motions/orbits/` | 攻击与技能共用的 `rig.json.gz` 和 `atlas.rgba.gz`，独立 gzip 无损压缩。普通包从 DLL 加载。[动作程序](../../src/GPTRegent/Direction.cs)与[手型分派](../../src/GPTRegent/Sleeve.cs)由 [Actor.props](Actor.props) 共享给预览工具。 |

Astra C 战斗底图见 [style-c](../../assets/character/astra/battle/style-c/source/idle.png)。Astra v041 提供拆件布局，v050 提供呼吸与风摆，`rig/hurt-step` 提供受击轨和腿部骨架。`motions/attack/spine-v053-v055` 是两套出牌所需的手型、网格及图集输入。Lord 使用自身 v023 关节与 v027 补画。

## 通用攻击

`Motions.Select(card) == "attack"` 使用 v069「叠轨敕落」，参数 `Id=69, Round=27`。多段和群攻只落掌一次，命中特效独立播放。白龙形态与彗星回调遵循专属分派。[Lord 多段实机](../../design/character/current/multi-lord.mp4) · [Astra C 多段实机](../../design/character/current/multi-astra.mp4)

## 技能牌 · 拨轮

`Motions.Select(card) == "skill"` 使用 v080「拨轮」，在战斗特效开关前分派。手动持牌架环，松手拨动，取消回位。自动出牌直接拨动。连续拖牌从当前姿势过渡，保留星环转速。防御、号令等仍走独立动作。[手动与自动](../../design/character/current/wheel.mp4) · [连续出牌](../../design/character/current/chain.mp4)

自 0.2.69 起，普通包从 [src/GPTRegent/Aim.cs](../../src/GPTRegent/Aim.cs) 接入两套动作。本目录的 Aim.cs 仅供试演。未覆盖真实联机、右侧站位和所有异种卡牌的连续排队。
