# GPT 储君美化

《杀戮尖塔 2》储君（Regent）的纯外观 Mod。让托着星象仪的 GPT 龙娘接掌群星王座，为储君换上两套服装、战斗动作、卡面和界面，保留原版玩法与结算。

![Astra 的王城露台与 Lord 的日蚀圣所实机切换](design/select/transition.gif)

[选人实机录像](design/select/transition.mp4) · [中文发布介绍](发布展示/介绍.md) · [English introduction](发布展示/Introduction.md)

## Mod 内容

- **两套可切换外观。** Astra 穿紫白礼装，在王城露台登场。Lord 穿黑白原装，在日蚀圣所登场。两套各有 10 种战斗主动作，以及对应的商店、篝火造型和遗物手势。
- **18 组战斗特效。** 覆盖储君牌池全部 32 张攻击牌。代表演出包括白龙化身、七轨落星、月面射击、君王之剑的追踪群攻和虚空形态星翼。
- **单人处决（本地测试版）。** 手动打出攻击牌，预计伤害达标且能结束战斗时，Astra 播放「执月遮幕」，Lord 播放「碎星开天」。自动出牌、重复施放、被动和反伤不触发。悬停放大结算卡图，点击或按 Esc 退场，也可以等待自动退场（Astra 22 秒，Lord 30 秒）。带声实机含快速闪白。[Lord](assets/game/0.2.67/lord.mp4) · [Astra](assets/game/0.2.65/astra.mp4) · [触发条件与设置](docs/development/game.md#单人处决)
- **95 张新卡面与配套界面。** 包含储君池 91 张和衍生牌 4 张，以及香槟金牌框、头像、地图标记、能量与星辉计数器、结束回合按钮和三个牌堆。
- **悬停彩蛋与双语文案。** 战斗中有四档血量表情，26 张手牌可触发表情。商店与篝火有八张日常插画。简体中文和英文均有角色文本与部分先古之民对白改写。

## 安装与使用

1. 退出游戏，将普通安装包里的 `GPTRegent` 文件夹放进《杀戮尖塔 2》安装目录的 `mods/`。最终路径为 `mods/GPTRegent/`，其中包含 `GPTRegent.json`、`GPTRegent.dll` 和 `GPTRegent.pck`。
2. 启动游戏，进入储君选人界面，在角色说明上方点击「外观」切换。首次默认 Astra，此后沿用上次选择。
3. 可选装 RitsuLib，在「GPT 储君美化」设置页分别开关卡面、战斗悬停、商店与篝火悬停、战斗特效。四项默认开启，战斗特效开关在下一场战斗生效。[设置与实测](docs/development/game.md#玩家设置)
4. 在「单人处决」中选「从不」「跟随外观」「执月遮幕」或「碎星开天」。默认跟随外观，沿用旧版「按卡牌」的存档值。固定动画可跨外观播放。最低伤害默认 0，按最后目标扣除格挡后的多段累计伤害计算，包含溢出。

本机安装 [0.2.67 普通包](dist/0.2.67/GPTRegent-0.2.67.zip)，保留 [0.2.66 回退包](dist/0.2.66/GPTRegent-0.2.66.zip)。工坊私密版仍为 **0.2.61**，清单最低游戏版本为 `0.114.0`，`0.115.0` 有单人离线回归记录。联机特效归属仍待完整验证，多名储君同场时可能串特效。[游戏接入](docs/development/game.md) · [联机测试范围](docs/development/game.md#联机待实测)

## 开发者入口

**通用攻击采用「叠轨敕落」单次落掌。** 在隔离测试中替换「握掌碎星」的整个动作位。辐射、星尘、天际钻头和天穹之力出牌各落掌一次，逐段命中特效继续。逐次压腕试案留作对照。[Astra C 实机](references/astra-orbits/multi/single.mp4) · [Lord 实机](references/astra-orbits/multi/single-lord.mp4) · [复测方法](tools/orbits/README.md#通用攻击复测)。发布包未变。

**[人物展示页](design/character/index.html)已同步双套高清动作。** 左侧 Lord，右侧 Astra C。十种战斗动作均由骨架和原始贴图渲染为 1440 × 864，可逐项切回 0.2.67 对照。[房间演示](design/character/index.html#rooms)收录 Astra C 版商店与篝火。按[拆件流程](tools/orbits/README.md#c-版拆件试验)准备 Astra C 和 Lord 的测试骨架后，运行 `python tools/orbits/preview.py` 重新导出，房间演示与原画读取本机 `references/`。发布包未变。

**商店与篝火已接入四张 v009 日常插画。** 与四张 v005 梗图共用轮播，离线档 40004 已在两处各验证八张。[实机截图](design/expressions/daily/in-game.png) · [悬停预览](design/expressions/daily/index.html) · [八张总览](design/expressions/daily/meme-pool.png) · [四版画风对照](design/expressions/daily/four-styles.png)

**战斗悬停已接入 C 版气泡入场。** A2 框从左下角展开，换牌直接切图，移开后淡出。[思量、得意、开心](design/expressions/index.html#hand)换用现版画风新稿，其余 11 张沿用原画。[隔离实机](references/hover-bubble/live.mp4) · [四分之一速](references/hover-bubble/slow.mp4) · [制作与验证](docs/expressions/README.md)。发布包未变。

**Astra 商店 v005 和篝火 v003 已对齐 C 版画风。** [原版与新版对照](references/rooms-c/lineup.png) · [房间动作和重建方法](docs/character/rooms.md)。两处已接入构建脚本并通过隔离房间测试，现有发布包未变。

**Astra 画风 C 版已完成首轮拆件与隔离实机测试。** [战斗录像](references/astra-hurt/flat/live.mp4) · [关键帧](references/astra-hurt/flat/poses.png) · [原版与 C 版受击对照](references/astra-hurt/flat/compare.mp4)。已验证常规待机、屈膝后撤、技能瞄准取消与拨轮、打击「叠轨敕落」。[复测方法](tools/orbits/README.md#c-版拆件试验)。正式资产仍用 v017。

**Lord 已选定本轮实机测试的自然待机、屈膝后撤、拨轮和叠轨敕落。** [实机录像](references/lord-orbits/live.mp4) · [左侧 Astra C、右侧 Lord 同步对照](references/lord-orbits/pair.mp4) · [动作与复测方法](docs/character/motion.md#lord-动作适配)。沿用黑白原装，重绑双腿和斜裙片。正式包未变。

**Astra 受击已选定「屈膝后撤」小腿与裙褶修正版。** [选定骨架及拆件](assets/character/astra/rig/hurt-step/) · [小腿与裙褶交接慢放](references/astra-hurt/calf/calf.gif) · [全身对照](references/astra-hurt/calf/compare.mp4) · [前版脚踝慢放](references/astra-hurt/hem/ankle.gif) · [双腿骨骼检查](references/astra-hurt/calf/bones.png)。基于 v041 补齐遮挡区，双腿分髋、膝、踝，前后裙褶独立驱动。右脚约 210 ms 落地，470 ms 开始收步，820 ms 回稳。拖地裙片留在鞋后，上层裙褶遮住小腿。运行 `node tools/rig/hurt-legs.mjs` 生成独立 Spine 骨架与图集到 `build/astra-hurt/calf/export`，加 `--shoe` 复现鞋口版，加 `--old-hem` 复现[上版](references/astra-hurt/legs/compare.mp4)。对照帧缺失时需本机 Claude 研究样本。导出回读后检查 165 个采样点的脚踝位置和网格方向。仅离线试演，未接入游戏。

**Astra 受击早期对照。** [现版、Claude 与重心后移版同步对照](references/astra-hurt/compare.mp4)。用本机研究样本运行 `node tools/rig/hurt-review.mjs` 复现。保持 v041 待机底稿，试案 120 ms 到达后仰峰值，260 ms 睁眼，680 ms 尾尖回稳。仅作离线比较，未替换游戏资产。

**Astra 普通打击已选定第 27 轮「叠轨敕落」。** 右臂收近、翘尾，保留 v017 的掌根和拇指，四指伸直。[全身与右手近景对照](references/astra-orbits/r27/palm.mp4)。

**通用技能统一使用 v080「拨轮」。** Astra C 和 Lord 的隔离测试版把原「双手调星」动作位换成拨轮。手动、自动和关闭战斗特效时均生效，防御、号令等专属动作继续独立分派。[崇拜四组实机对照](references/astra-orbits/skill/wheel.mp4) · [动作近景](references/astra-orbits/skill/trim/80.mp4) · [复测方法](tools/orbits/README.md#技能牌--拨轮)。正式包未变。

**Astra 普通打击 · 第 22 轮。** 用户偏好 v069「叠轨敕落」，本轮收拢角色右臂、抬起龙尾，保留托印与压腕。[前后对照](references/astra-orbits/r22/compare.mp4) · [实机全景](references/astra-orbits/r22/69.mp4) · [四连打](references/astra-orbits/r22/rush-69.mp4) · [复现](tools/orbits/README.md)。以下推荐保留作历史记录，发布包未变。

**Astra 普通打击 · 第 21 轮试映。** [34 秒精选](references/astra-orbits/r21/cut.mp4) · [本机试映页](references/astra-orbits/index.html) · [试验记录与复现](tools/orbits/README.md) · [B 与六案实机](references/astra-orbits/r21/sync.mp4) · [长瞄换敌](references/astra-orbits/r21/sustain.mp4) · [人物交互试演](references/astra-orbits/r21/stage/AstraStage.exe)。独立研究 v056–076，保留 v017。建议首选 v076「星环观测」，并保留 v068「悬丝裁星」、v075「垂眸裁星」两种表演方向。离线档 40004 的脚本测试已完成，尚未定稿，普通包 0.2.67 仍用原动作。

**Astra 普通打击瞄准幅度试选。** [三列同步实机](references/astra-grip/reach.mp4) · [局部循环](references/astra-grip/reach.gif) · [A 舒臂引星全景](references/astra-grip/reach-1.mp4) · [B 举星敕落全景](references/astra-grip/reach-2.mp4)。A 用 360 ms 前移展臂，B 用 400 ms 后移高举，取消最多 320 ms，完整瞄准后约 132 ms 握紧。两版沿用 v017、v041 的待机轨和 v053–v055 的抬臂补画。隔离测试沿用下述四项操作，均通过，正式包未变。

[制作脚本、测试补丁和复测步骤](tools/aim/README.md)。B 为本轮推荐对照，尚未定稿。以下按时间倒序保留此前试演。

**Astra 普通打击试演改为瞄准时抬手。** [四段离线实机](references/astra-grip/aim.mp4) · [取消与出牌局部](references/astra-grip/aim.gif)。v017 立绘，约 320 ms 抬手，完整瞄准后约 135 ms 握紧，取消最多 280 ms 收手。隔离目录 build/aim-live，游戏副本沿用 build/grip-live/game。离线档 40004、固定 60 帧，测试脚本模拟鼠标进区和目标悬停。半抬取消、完全抬手取消、长瞄准、快速出牌均通过。仅试验手动打击，未验证真人操作、手柄、连续排队或联机。未修改正式包。

**Astra 握掌碎星减速实机试演。** [近敌 180 ms、远敌 230 ms 原速与六倍慢放](references/astra-grip/live.mp4) · [同步局部](references/astra-grip/live.gif)。隔离副本 build/grip-live 使用离线档 40004、固定 60 帧步进。两次普通打击均扣 6 点并回到待机，伤害回调约 167 ms，陨星接触约 283 ms。两版仅在隔离测试 DLL 中替换人物帧和时序，未改变结算。测试 DLL 未嵌入处决媒体，不作发布用途。此前三列对照中的右列约 120 ms 握紧。

**Astra 普通打击回到 v017 立绘上试握掌碎星。** [战斗尺寸原速](references/astra-grip/battle.gif) · [三列原速与慢放](references/astra-grip/compare.mp4) · [手部关键帧](references/astra-grip/hands.png)。从左到右为 v043 快速打击、仅调整取帧、调整取帧并前送手掌与拆开碎环。用 `node references/astra-grip/study.mjs` 在本机复现。仅比较人物，约 116 毫秒起飞与 270 毫秒命中为时间参照，尚未接入陨星、实机和连打。

**Astra 普通打击正在试选。** [五列同步对照与实时 Spine 试演](references/astra-strike/index.html) · [原速和慢放](references/astra-strike/compare.mp4)。握掌坠星 v053、挥臂落星 v054、引星敕令 v055 共用 [v050 骨架上的三条攻击轨道](assets/character/astra/motions/attack/spine-v053-v055/export/)。浏览器试演时按 F 在当前重心出手。三套均未接入场景特效、实机结算和连续出牌。0.2.67 的打击仍用 v043。

从仓库根目录运行 `node tools/rig/attack-review.mjs --build` 重建试演。单独运行 `node tools/rig/attack-study.mjs` 仅生成三条动作和手型图集。五列对照另读本机 `references/astra-claude-motion/` 下的 Claude 待机与打击采样。对照和浏览器页面仅保存在 `references/astra-strike/`，不随 Mod 发布。

**Astra 后续动作以方案 B 自然版 v050 为待机基准。** 灵动 v051、舒展 v052 留作幅度对照。[五列同步对照](references/astra-idle-b/index.html) 和 [24 秒原片](references/astra-idle-b/idle.mp4) 仅供本机研究。v050 尚未接入游戏，0.2.67 仍使用 v040 待机和 v041 受击。特殊待机留待后续制作。

在仓库根目录依次运行 `node tools/rig/idle-b.mjs`、`node tools/rig/idle-b-preview.mjs`、`node tools/rig/idle-b-review.mjs` 可重建三档骨架、渲染并合成对照。输出到 `assets/character/astra/rig/v050` 至 `v052`，中间帧在 `.godot/idle-b/`，含 Claude 的对照只写入 `references/`。最后一步需要本机 Claude 待机采样或研究样本。接入时还需核验出牌和受击衔接。

打开 [分类演示总览](design/index.html) 可查看各类定稿与实机样例。重建从 [资产清单与恢复手册](docs/development/assets.md) 开始。正式制作文件主要保存在本机，Git 中的 [选版与校验工具](tools/inventory/) 负责定位和核对。先恢复依赖，再用 [构建脚本](tools/game/build.ps1) 在独立目录打包。游戏逻辑和本地化见 [mod](mod/)。

| 制作类别 | 设计与制作方法 | 资产清单 |
| --- | --- | --- |
| 人物 | [设定、绑定与动作](docs/character/README.md) · [双套对照](design/character/index.html) | [外观与共用素材](tools/inventory/character.json) |
| 特效 | [制作手册](docs/vfx/README.md) · [逐卡映射](docs/vfx/mapping.md) · [演示](design/vfx/index.html) | [特效与共用素材](tools/inventory/vfx.json) |
| 卡面 | [画风与导出](docs/cards/README.md) · [逐张构图](docs/cards/composition.md) · [画廊](design/cards/index.html) | [95 张选版](tools/inventory/cards.json) |
| 选人 | [分层与动态场景](docs/select/README.md) · [场景演示](design/select/index.html) | [场景与图层](tools/inventory/ui.json) |
| UI | [界面手册](docs/ui/README.md) · [实机预览](design/ui/index.html) | [框体与图标](tools/inventory/ui.json) |
| 悬停 | [表情与日常](docs/expressions/README.md) · [预览](design/expressions/index.html) | [悬停图组](tools/inventory/ui.json) |
| 处决 | [导演与画风](docs/execution/README.md) · [放映室](design/execution/index.html) · [Astra 复剪](docs/execution/astra-rebuild.md) · [Lord 复剪](docs/execution/lord-rebuild.md) | [Astra](tools/inventory/astra.json) · [Lord](tools/inventory/lord-cut.json) · [永久对照](docs/execution/v156.md) |
| 游戏文本 | [角色、事件与界面用语](docs/localization/README.md) · [先古之民](docs/localization/ancients.md) | [中英文文本表](mod/localization/) |
| 开发与发布 | [制作流程与目录](docs/development/README.md) · [游戏接入与回归](docs/development/game.md) · [参考样本](docs/development/claude.md) · [发布展示](发布展示/) | [工程与发布素材](tools/inventory/project.json) |

## 制作与参考

项目使用 GPT 和 GPT Image 辅助制作。整体风格参考米浴与 Claude 的 [愚者皮肤 Mod](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。GPT 形象参考 B 站 ZipZipPipe（BV1tE9XBbErS），平涂风格参考魔芋板栗（BV1DJnZ6TEmE）。白龙、选人动作和传承之锤分别参考《艾尔登法环》的兰斯桑克斯、普兰顿桑克斯和玛丽卡石槌。

请勿直接复用本项目的美术资产。
