# GPT 储君美化

《杀戮尖塔 2》储君（Regent）的纯外观 Mod。让托着星象仪的 GPT 龙娘接掌群星王座，为储君换上两套服装、战斗动作、卡面和界面，保留原版玩法与结算。

![Astra 的王城露台与 Lord 的日蚀圣所实机切换](design/select/background/v021/transition.gif)

[选人实机录像](design/select/background/v021/transition.mp4) · [中文发布介绍](发布展示/介绍.md) · [English introduction](发布展示/Introduction.md)

## Mod 内容

- **两套可切换外观。** Astra 穿紫白礼装，在王城露台登场。Lord 穿黑白原装，在日蚀圣所登场。两套各有 10 种战斗主动作，以及对应的商店、篝火造型和遗物手势。
- **18 组战斗特效。** 覆盖储君牌池全部 32 张攻击牌。代表演出包括白龙化身、七轨落星、月面射击、君王之剑的追踪群攻和虚空形态星翼。
- **Astra 单人处决（本地测试版）。** 预判攻击牌能结束战斗时，出牌直接进入日蚀，跳过普通攻击特效，临时屏蔽游戏音乐及战斗命中音。悬停放大掌心卡牌，点击空白或按 Esc 跳过。[实机录像，含快速闪白](assets/game/0.2.64/astra.mp4) · [触发条件](docs/09-game.md#execution-063) · [音效与帧率实测](docs/09-game.md#execution-064)
- **95 张新卡面与配套界面。** 包含储君池 91 张和衍生牌 4 张，以及香槟金牌框、头像、地图标记、能量与星辉计数器、结束回合按钮和三个牌堆。
- **悬停彩蛋与双语文案。** 战斗中有四档血量表情，26 张手牌可触发表情。商店与篝火有八张日常插画。简体中文和英文均有角色文本与部分先古之民对白改写。

## 安装与使用

1. 退出游戏，将普通安装包里的 `GPTRegent` 文件夹放进《杀戮尖塔 2》安装目录的 `mods/`。最终路径为 `mods/GPTRegent/`，其中包含 `GPTRegent.json`、`GPTRegent.dll` 和 `GPTRegent.pck`。
2. 启动游戏，进入储君选人界面，在角色说明上方点击「外观」切换。首次默认 Astra，此后沿用上次选择。
3. 可选装 RitsuLib，在「GPT 储君美化」设置页分别开关卡面、战斗悬停、商店与篝火悬停、战斗特效。四项默认开启，战斗特效开关在下一场战斗生效。[设置与实测](docs/09-game.md#settings-050)

本机已安装 **0.2.64** 普通包，工坊私密版仍为 **0.2.61**，清单最低游戏版本为 `0.114.0`，`0.115.0` 有单人离线回归记录。联机特效归属仍待完整验证，多名储君同场时可能串特效。[版本与实测记录](docs/09-game.md) · [联机测试范围](docs/09-game.md#multiplayer)

## 开发者入口

运行代码在 [`mod/`](mod/)，构建入口为 [`tools/game/build.ps1`](tools/game/build.ps1)。Windows 构建需要游戏目录、.NET 9 SDK、Godot 4.5.1 Mono 和本地制作素材。部分原画、拆件和预览保存在本地，克隆仓库后需按资产登记表恢复构建所需文件。[构建步骤](docs/09-game.md#重建当前版本) · [本地素材与恢复](docs/05-workflow.md) · [资产登记表](assets/catalog.json)

| 要找什么 | 从这里开始 |
| --- | --- |
| 角色造型、选人场景和房间表现 | [角色设定](docs/01-character.md) · [选人场景](docs/13-character-select.md) · [商店、篝火与遗物手势](docs/12-room-poses.md) |
| 骨骼、动作和逐卡行为 | [Spine 与储君接口](docs/04-spine-regent.md) · [连续动作](docs/08-motion.md) · [逐牌动作映射](docs/10-card-motion.md) |
| 战斗特效、卡面和文案 | [特效设计与接入](docs/11-battle-vfx.md) · [卡面设计索引](docs/15-card-plan.md) · [角色文案](docs/21-character-text.md) |
| 处决命中试片 | [眸中日蚀 · 反相审片](design/GPT-execution-impact-v014.html) · [F 全蚀黑白全片](assets/character/execution/impact/v014/total/astra.mp4) · [F 金线减闪](assets/character/execution/impact/v014/total-soft/astra.mp4) · [D–G 原速连看](assets/character/execution/impact/v014/review/reel.mp4) · [反相时长](docs/28-astra-totality.md) · [原版 D](docs/27-astra-cadence.md) · v014 及更早版本留作对照，含快速明暗翻转 |
| 处决动画研究 | [Astra 掌心结算 · 间隔眨眼 v003](tools/execution/settlement/README.md) · [眸中日蚀 · 闪星直切白场](docs/28-astra-totality.md#命中-v015-闪星直切白场) · [Astra 人物原片 v015](assets/character/execution/eclipse/v015/astra.mp4) · [五版逐帧审片](design/GPT-execution-eclipse-v013.html) · [制作与复核](docs/25-astra-film.md) · [前期交接](docs/24-astra-eclipse.md) · [白龙近身俯冲 v020 试片](design/GPT-execution-dragon-v020.html) · [Astra 归掌 v020 流程样片](design/GPT-execution-fl2va-v020.html) · [画风标准](docs/23-animation-style.md) · [研究记录与历版预览](docs/22-execution.md) |
| 文件组织、版本变化和回归 | [项目布局与分包](docs/06-project-layout.md) · [版本与实测记录](docs/09-game.md) |

## 制作与参考

项目使用 GPT 和 GPT Image 辅助制作。整体风格参考米浴与 Claude 的 [愚者皮肤 Mod](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。GPT 形象参考 B 站 ZipZipPipe（BV1tE9XBbErS），平涂风格参考魔芋板栗（BV1DJnZ6TEmE）。白龙、选人动作和传承之锤分别参考《艾尔登法环》的兰斯桑克斯、普兰顿桑克斯和玛丽卡石槌。

请勿直接复用本项目的美术资产。
