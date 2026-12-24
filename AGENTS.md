# 项目上下文

先读 [README](README.md) 和 [资产清单与恢复手册](docs/development/assets.md)，再按制作类别查对应专题。用户新决定优先。保留已选方案的设计意图，区分用户决定、实测结果、建议和待验证事项。阶段变化时同步 README。

## 工程边界

- 目标是《杀戮尖塔 2》的储君 Regent，纯外观 Mod，保留原版玩法和结算。Claude 愚者皮肤仅供研究，游戏接口不同。Claude 原始包、解包资源与反编译代码存放在同级目录 `../sts-2-fool-claude-skin-references/`。其他外部参考留在本机 references/，不得混入发布包。
- 普通包 0.2.76，回退包 0.2.71，工坊使用 0.2.76 四包（Lord v334，按 docs/development/game.md 使用内置 Theora 和 PCK 脚本）。发布文件在 dist/，旧包在 backups/releases/，整理前快照在 backups/projects/0.2.67/。不要用测试包覆盖发布包。真实联机、右侧站位和玩家试玩仍有待核验项。
- 先用 tools/inventory/check.py 核对清单。资产、参考、依赖和备份有大量 Git 忽略项。不能按最大版本号、Git 状态或目录名判断文件可删。先迁移依赖并验证独立重建、复剪与实机表现，再退役旧素材。
- 构建入口 [build.ps1](tools/game/build.ps1)。默认使用支持 Zstd 的 Node.js 打包。BC7 动作图集逐页压缩，特效按段压缩并按需创建纹理，特效缓存预算 64 MiB。本机 Godot 4.5.1 Mono 在 `F:\Godot_v4.5.1-stable_mono_win64`。保留 .godot/rig-analysis 和 .godot/lord/py 中的制作依赖。测试使用隔离副本和离线档 40004。

## 当前制作选择

- [人物清单](tools/inventory/character.json) 固定两套立绘、动作、房间与手势。Astra 紫白礼装用设定 v003、战斗 C 版，Lord 黑白原装用设定 v002、战斗 v016。两套均用 character.current 组的实时 Spine 待机和受击。通用攻击为 v069 第 27 轮「叠轨敕落」，通用技能为 v080「拨轮」，专属动作与死亡使用透明序列。旧通用攻击和技能不打包，白龙迫降单独生成 v043 施法帧。掌心八环星象仪跟手。完全格挡不触发受击。只有主动防御直接给自己得盾时翻掌，被动得盾只播天球。胜利不单做动作。
- 战斗特效遵循 [逐卡映射](docs/vfx/mapping.md) 与 [特效设计](docs/vfx/README.md)。白龙不随缩小效果缩放。星翼最多显示四对，形态内使用无翼施法。君王之剑水平环绕，累计铸造 15、30、50、70 增剑。追踪之刃多段只演一次。仆从打击与俯冲共用白星，捐躯和三张号令不追加专属特效。
- [卡面清单](tools/inventory/cards.json) 记录 95 张原画、版本和裁切参数。[界面清单](tools/inventory/ui.json) 记录选人、头像、计数器、三牌堆与悬停。首次默认 Astra，已保存的选择优先。王城露台与日蚀圣所使用 0.52 秒深靛色淡场。多人手势跟随本机外观。
- [游戏文本](docs/localization/README.md)按[工程清单](tools/inventory/project.json)维护简中和英文。两套外观共用 16 项角色文本和 34 条[先古之民对白](docs/localization/ancients.md)，历史线用原文。
- [处决清单](tools/inventory/execution.json) 对应 Astra《执月遮幕》和 Lord《碎星开天》v333。默认使用 Windows x64 高画质 H.264（1080p24、CRF 16），本地默认使用 A 版随包解码库和 43 张优化 JPEG，保留原始接触帧和独立交互层。单人手动攻击才预判，默认跟随外观，最低伤害默认 100（旧安装包为 0）。允许固定演出或关闭。保留战场、敌影、实际结算与回星交互。[Astra](tools/inventory/astra.json) 与 [Lord](tools/inventory/lord-cut.json) 分别从 v015、v333 制作目录复剪。Lord [完整复剪](tools/execution/lord/rebuild.py)依次生成水面倒影和白柱，再按 [游戏清单](tools/inventory/lord.json) 导出。共用母版与音效保存在 `assets/execution/lord/shared/`。新处决先读 [导演与制作流程](docs/execution/README.md)。
