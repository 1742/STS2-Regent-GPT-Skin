[项目入口](../README.md) · [参考工程](03-claude-reference.md) · [恢复与测试](05-workflow.md)

# Spine 数据与储君接口

数据来自本地二进制解析、Godot 场景和反编译 C#。适用于当前快照，尚未用 GPT 模型做引擎验证。先打开 [拆件册](../design/rig-study.html) 查具体部件和时间线。

## 三套数据

| 指标 | Claude | Regent 主体 | Regent 普攻特效 |
|---|---:|---:|---:|
| Spine | 4.2.43 | 4.2.43 | 4.2.08 |
| 骨骼 / 插槽 | 199 / 258 | 103 / 81 | 10 / 17 |
| 附件 / 图集区域 | 298 / 235 | 78 / 54 | 16 / 3 |
| 动画 | 489 | 10 | 2 |
| IK / 变换 / 路径 / 物理约束 | 2 / 0 / 0 / 18 | 10 / 9 / 0 / 0 | 0 / 0 / 0 / 0 |
| 纹理像素 | 4096×2063 | 952×523 | 231×134 |
| 附件构成 | 298 加权网格 | 41 加权网格、2 普通网格、35 矩形 | 16 矩形 |

图块可以被多个附件复用。插槽决定绘制顺序和当前附件。骨骼控制变换，加权网格允许多个骨骼共同影响一张贴图。文件数量不能直接换算成所需原画数量。

## Claude 的可借鉴做法

199 根骨骼中 126 根以 `fx_` 或 `px_` 开头，其余 73 根含辅助挂点。拆件册按名称滤掉这些前缀及带加号的图块后显示 77 张，这是便于阅读的筛选结果。

主体沿 `root → hip → spine → chest → neck → head`，脚部有独立控制。头下挂刘海、虹膜、眼睑、嘴、侧发和发饰。胸下有双肩和持书控制节点。裙摆左中右各有三节骨链。18 个物理约束覆盖头发、耳饰、飘带和裙布等。实际绑定举例：

| 图块 | 顶点 | 影响骨骼 | 用途 |
|---|---:|---:|---|
| hair_back_outer | 216 | 5 | 一张 411×643 外层后发连到头和四节发骨 |
| hair_fringe | 42 | 4 | 整片刘海可局部摆动 |
| skirt_drape | 70 | 4 | 垂布沿三节骨链弯曲 |
| skirt_front | 36 | 7 | 横跨多个裙摆控制区 |
| torso | 35 | 3 | 髋、脊、胸连贯变形 |
| face、book | 各 4 | 各 1 | 随对应骨骼刚性运动 |

面部表情依赖眼睑、嘴型和视线变化。手有托举、指向、伸展、挥动等替换图。加权网格也可能只绑定一根骨。不要机械复制顶点数。

489 个动画包含 14 个无目录基础条目、89 个 `card/`、各 89 个 `card_prev/` 和 `card_sway/`、各 45 个 `card_mid/` 和 `card_sway_mid/`、68 个 `card_hpflip/` 以及 50 个其他变体。主体待机 8 秒，基础攻击 0.58 秒，`card/strike_fool` 约 1.117 秒。

场景脚本把主动作放在轨道 0，6 调身体版本，7 调摆动，8 切待机，9 挥手，10 部件，11 手势。主动作与叠加层共用时序。这个轨道编号是 Claude 的实现选择。

## 储君的接入边界

**重要更正**。独立的 `regent_weapon.skel` 用于普通攻击的双实例交替特效。君王之剑专属 `attack_sovereign` 位于主骨骼。原设定图里的道具与这两条游戏调用无绑定关系。

证据入口：

- [角色场景 regent.tscn](../references/game-assets/scenes/creature_visuals/regent.tscn) 和 [动画资源目录](../references/game-assets/animations/characters/regent/)。
- [CharacterModel.cs](../references/game-source/MegaCrit.Sts2.Core.Models/CharacterModel.cs) 和 [Regent.cs](../references/game-source/MegaCrit.Sts2.Core.Models.Characters/Regent.cs) 定义状态、触发名和延迟。
- [SovereignBlade.cs](../references/game-source/MegaCrit.Sts2.Core.Models.Cards/SovereignBlade.cs) 选择储君专属触发器。
- [NRegentVfx.cs](../references/game-source/MegaCrit.Sts2.Core.Nodes.Vfx/NRegentVfx.cs) 按节点路径找粒子与两个特效实例，监听 Spine 事件。

原版骨架以王座、随从和坐姿为中心，躯干从 `butt_attach → regent_cog → body` 展开。GPT 可以新建站姿或悬浮骨架。若保留原版脚本和场景，应维持它们依赖的节点、插槽、挂点、动画名和事件。改写相关脚本时重新核对。

### 场景结构

```text
Regent
├── FormVfx
├── Visuals                         SpineSprite 主体
│   ├── Weapons                     SpineSlotNode，slot_name = shadow
│   │   ├── WeaponAnim1             SpineSprite
│   │   └── WeaponAnim2             SpineSprite
│   ├── Explosion
│   ├── SpineArmBone/Particles
│   ├── SpineChestBone/Particles
│   ├── SpineChestBone/ParticlesBack
│   ├── SpineLegBoneL/Particles
│   ├── SpineLegBone/Particles
│   └── NRegentVfx
├── Bounds
├── IntentPos
└── CenterPos
```

保留 `shadow` **插槽**。四个 **骨骼** 挂点分别为 `arm_particle_attach`、`chest_particle_attach`、`leg_particle_attach_l`、`leg_particle_attach`，可跟随新身体对应区域。

原场景 Visuals 缩放 0.29。Bounds 左右约 ±115、顶部 −335，IntentPos 为 (24, −414)，CenterPos 为 (0, −178)。换模型后按脚底、角尖、尾巴范围和特效中心校准。原值只是起点。

### 主骨骼动画清单

| 名称 | 原时长（秒） | 已知用途 |
|---|---:|---|
| idle_loop | 18.667 | 常态循环 |
| attack | 1.333 | Attack |
| attack_sovereign | 1.167 | sovereignBladeTrigger |
| cast | 1.800 | Cast、PowerUp |
| hurt | 0.933 | Hit |
| die | 4.167 | 死亡 |
| low_health_loop | 18.667 | 低血循环 |
| relaxed_loop | 13.333 | 放松循环 |
| defend | 0.900 | 文件中存在，实际触发待核对 |
| inactive loop | 18.667 | 名称含空格，实际触发待核对 |

建议首版保留全部名称。角色普通攻击延迟 0.15 秒，施法和储君专属动作延迟 0.25 秒。这里的代码延迟与完整动画时长分开处理。原 [混合配置](../references/game-assets/animations/characters/regent/regent_skel_data.tres) 默认 0.05 秒，idle_loop 到 hurt 为 0.02 秒，另有若干受伤转换覆盖。

### 原版 VFX 监听的事件

| 动画 | 时间（秒） | 事件 | 效果 |
|---|---:|---|---|
| attack | 0.133 | attack1 | 两实例交替播放 attack 和 attack2，各约 0.972 秒 |
| die | 0.067 | death_particles_start | 手臂、腿粒子 |
| die | 0.333 | death_particles_start2 | 胸与背粒子 |
| die | 2.467 | death_particles_end | 停止身体粒子 |
| die | 2.500 | explode_dead | 开始爆散 |
| die | 2.967 | explode_end | 停止爆散 |

普通攻击还含 `attack_test`、`attack_end`，未在该类的事件分支看到对应处理。主骨骼 `attack_sovereign` 无事件时间线。离开 die 时脚本有粒子中断清理。新动画要保留触发语义并重新测试时序。

## 首轮只创作一个主动出牌动作

保留多个动画入口有助于兼容原版。美术只维护一份身体关键帧，暂称 `play`。建议在导出时生成下表需要的命名片段，或在运行时映射。二者尚未选型，不能假定 Spine 会自动解析别名。

| 游戏入口 | 身体表现 | 需要分别处理的内容 |
|---|---|---|
| attack | 共用 play | 保留普攻事件与约 0.15 秒的反馈节奏 |
| cast、attack_sovereign | 共用 play | 按各自入口选特效，约 0.25 秒反馈，避免误复制 attack1 |
| defend 或未请求身体动作的牌 | 若需要动作则复用 play | 先实测出牌信号。仅有防御动画文件不能保证游戏会调用它 |
| idle_loop、hurt、die 等 | 基础状态单独兼容 | 原型可用静态姿势或简化过渡，保留必要事件 |

只共享身体变换。事件、命中时点和特效选择分开管理。若保留原版普通攻击特效，检查自定义效果是否重复播放。连续出牌可以重启动作，上一张牌留在场上的短特效应能独立结束。多段命中可以重复命中特效，无需额外身体动画。

不同牌可能共享同一个游戏入口，不能只靠动画名判断卡牌。建议按稳定卡牌 ID、类别、默认特效依次回退。识别不到时保留原版反馈，不能阻塞结算。先验证信号来源与玩家归属，再决定是否需要 DLL。

## 推荐实现顺序

先做最小替换验证游戏能加载，再给新骨架补接口。躯干、头部、手势、独立龙尾和裙衬优先。柔性部件先少量骨链，观察穿插，再加物理。用同一动作验证两种特效、连续出牌、受伤打断和死亡清理，再扩充特效映射。
