# 项目上下文

跨对话接手时，从 [README](README.md) 了解当前进度，再按任务阅读对应专题。用户后续决定优先于文档中的旧建议。

- 目标角色是《杀戮尖塔 2》的储君 Regent。Claude 愚者皮肤是研究样本。两者的游戏接口不同。
- 用户选定掌心星象仪 orrery/v004，沿用 v003 对照右侧的八环两主六辅方案。已配合 battle/v016、rig/v021 接入游戏。参数见 [02](docs/02-celestial-art.md#orrery-v004)。
- 用户已确认 0.2.0。普通包已安装，独立离线档 40004 已完成单人实测。联机尚未实测，待核对项目见 [09](docs/09-game.md#multiplayer)。待机和受击用 Spine，出牌和死亡用透明序列，掌心星象仪跟随手部。保留打击 v005、防御 v004 和原版卡面。完全格挡不触发受击。实测及构建见 [09](docs/09-game.md)，分包见 [06](docs/06-project-layout.md)。旧版响指选 v007，v008 仅作对照。
- 新版战斗立绘已选定 `assets/character/battle/v016/source/idle.png`，设定参考 `design/character/v002.png`。用户选定 rig/v021 为新版待机，后续动作以这套骨骼为基础。保留 rig/v019、v020 对照。新版受击已选定 rig/v023 加大尾摆版，破盾共用，保留 v022 对照。死亡选定[方案 C 悬浮消散 v027](docs/08-motion.md#v027)，保留 v026 和方案 D 对照，胜利不单做动作。通用攻击选定 [v028 握掌碎星](docs/08-motion.md#v028)，单体、群体和多段共用，逐卡特效另做。主动防御选定 [v029 翻掌立盾](docs/08-motion.md#v029)，v030 手型仅作对照。通用技能选定 [v031 双手调星](docs/08-motion.md#v031)。能力施放选定 [v032 展臂觉醒](docs/08-motion.md#v032)。储君号令选定 [v033 响指召令](docs/08-motion.md#v033)，三张仆从牌共用 [v036 前指遣使抬手版](docs/08-motion.md#v036)。君王之剑选定 [v039 收臂拂袖直掌版](docs/08-motion.md#v039)。v034、v035、v037、v038 仅作对照。十种动作均已接入。rig/v018 对应旧稿 battle/v014。当前进度见 [09 实战接入](docs/09-game.md)。新版动作见 [08 连续动作](docs/08-motion.md#v023)和 [10 逐牌映射](docs/10-card-motion.md)。旧版抱胸立绘动作不适用于新版托掌立绘。07 为旧版静态拆件记录。
- `references/` 存放本地参考资料。部分素材被 Git 忽略，缺失时先核对本机文件。不要把参考作品混入发布包。
- 记录新结论时区分用户决定、文件实测、设计建议和未验证事项。阶段变化时同步 README 的进度，详细数据放对应专题。

.C# godot: F:\Godot_v4.5.1-stable_mono_win64
