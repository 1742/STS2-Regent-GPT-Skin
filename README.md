# GPT 储君美化

《杀戮尖塔 2》储君（Regent）的纯外观 Mod。让托着星象仪的 GPT 龙娘接掌群星王座，为储君换上两套服装、战斗动作、卡面和界面，保留原版玩法与结算。

![Astra 的王城露台与 Lord 的日蚀圣所实机切换](design/select/transition.gif)

[选人实机录像](design/select/transition.mp4) · [中文发布介绍](发布展示/介绍.md) · [English introduction](发布展示/Introduction.md)

## 工程备份

在项目根目录用项目 Python 执行 `tools/inventory/check.py --record`，校验并保存当前清单。0.2.67 至 0.2.75 的工程快照共用 `backups/projects/objects/`，旧清单保存在各版本的 `snapshots/`。0.2.67 原始分卷已移除，清单内的 2,987 个文件已验证可恢复。版本范围和恢复命令见[恢复手册](docs/development/assets.md#从备份恢复)。

## Mod 内容

- **两套可切换外观。** Astra 穿紫白礼装，在王城露台登场。Lord 穿黑白原装，在日蚀圣所登场。两套各有 10 种战斗主动作，以及对应的商店、篝火造型和遗物手势。
- **18 组战斗特效。** 覆盖储君牌池全部 32 张攻击牌。代表演出包括白龙化身、七轨落星、月面射击、君王之剑的追踪群攻和虚空形态星翼。
- **单人处决（本地测试版）。** 手动打出攻击牌，预计伤害达标且能结束战斗时，Astra 播放「执月遮幕」，Lord 播放「碎星开天」。自动出牌、重复施放、被动和反伤不触发。悬停放大结算卡图，点击或按 Esc 退场，也可以等待自动退场（Astra 22 秒，Lord 30 秒）。影片含快速闪白。[Lord 有声剪辑](design/execution/index.html#lord) · [Astra 实机](assets/game/0.2.65/astra.mp4) · [触发条件与设置](docs/development/game.md#单人处决)
- **95 张新卡面与配套界面。** 包含储君池 91 张和衍生牌 4 张，以及香槟金牌框、头像、地图标记、能量与星辉计数器、结束回合按钮和三个牌堆。
- **悬停彩蛋与双语文案。** [四档额度表情与亮绿切角充值卡](design/expressions/quota-live.html)已定稿并通过离线实测，已收录到本机 0.2.68 普通包。篝火「重置 / Reset」随语言切换卡面，沿用原版回血。26 张手牌可触发表情。商店与篝火有八张日常插画。简体中文和英文均有角色文本与部分先古之民对白改写。

## 0.2.75 本地四包测试版

本机人物包已安装 [Lord v334 Marquee](docs/execution/lord-redesign.md#本机游戏包)，保留战场、实时敌影、实际斩杀卡与结算数据。切换到 Lord 并将单人处决设为跟随外观，或固定选《碎星开天》即可观看。普通构建和工坊版仍使用 v333。原人物包已备份到 [before-lord-v334-20261222](backups/installations/before-lord-v334-20261222/)。

四包源码集中在 [src/](src/)，每个目录名与 Mod ID 一致。双语资源在 [文本包](src/GPTRegentText/localization/) 内。本机已安装四包测试版。手动安装时解压到游戏的 `mods/` 下，四个目录并列。按需启用，互相没有前置依赖。测试时请停用旧版同名主包，避免 0.2.74 内置插画、界面和文本继续生效。工坊和普通发布包保持 0.2.74。

| 目录 | 内容 |
| --- | --- |
| [GPTRegent](src/GPTRegent/GPTRegent.json) | Astra、Lord、动作、特效、处决、选人、头像、地图标记、房间、手势与悬停彩蛋 |
| [GPTRegentCards](src/GPTRegentCards/GPTRegentCards.json) | 95 张插画和详情图。可搭配其他人物 |
| [GPTRegentUI](src/GPTRegentUI/GPTRegentUI.json) | 牌框与角标、正文图标、能量和星辉、三个牌堆、结束回合按钮 |
| [GPTRegentText](src/GPTRegentText/GPTRegentText.json) | 每种语言 16 项角色文本、34 条先古对白。简中和英文，历史线沿用原文 |

使用皮肤切换器时，人物和卡图分开选。完整卡图要在储君、其他（misc）和先古（ancients）组选择「GPT 储君 · 卡面」。界面和文本通过游戏 Mod 列表单独启停，改完重启。想保留其他角色的称呼和对白时关闭 GPT 文本。没有切换器时建议同时只启用一套人物。

**双立绘不需要 Skin Changer。** 使用切换器时，先选「GPT 储君 · 人物」，再用上方的「外观」切换 Astra / Lord。小人预览跟随换装，只播放待机。若同时启用 Pelleas 的 CZN 系列，Skin Changer 1.0.47 作者建议另装 [CZN × Skin Changer 独立兼容补丁](https://steamcommunity.com/sharedfiles/filedetails/?id=3858157447)，先加载切换器和 CznCore，再加载补丁，最后加载 CZN 系列皮肤并重启。GPT 四包均不依赖该补丁。

RitsuLib 可选。「GPT 储君美化」管理悬停、特效和处决，「GPT 储君界面」管理牌框和战斗界面。[兼容性测试与构建](docs/development/game.md#四包测试版)

**卡面开关**　未启用 Skin Changer 时，在 RitsuLib 的「GPT 储君卡面」里切换「自定义卡面」，重新打开卡牌页面即可。首次使用沿用旧版卡面偏好，未设置过则默认开启。没有 RitsuLib 也能单独使用卡面包。启用 Skin Changer 后，此设置页隐藏，改在「卡牌总览」各分类的「皮肤优先级」中选择，之前的开关状态会保留。

## 0.2.74 安装与使用

1. 退出游戏，将普通安装包里的 `GPTRegent` 文件夹放进《杀戮尖塔 2》安装目录的 `mods/`。最终路径为 `mods/GPTRegent/`，其中包含 `GPTRegent.json`、`GPTRegent.dll` 和 `GPTRegent.pck`。
2. 启动游戏，进入储君选人界面，在角色说明上方点击「外观」切换。首次默认 Astra，此后沿用上次选择。
3. 可选装 RitsuLib，在「GPT 储君美化」设置页分别开关卡面、战斗悬停、商店与篝火悬停、战斗特效。本机版另有「自定义战斗界面」和「自定义卡牌框」，两项默认开启。关闭后可分别恢复原版战斗界面和牌框，保留龙娘卡画。[设置与实测](docs/development/game.md#玩家设置)
4. 在「单人处决」中选「从不」「跟随外观」「执月遮幕」或「碎星开天」。默认跟随外观，沿用旧版「按卡牌」的存档值。固定动画可跨外观播放。最低伤害默认 0，按最后目标扣除格挡后的多段累计伤害计算，包含溢出。

当前普通包为 [0.2.74](dist/0.2.74/GPTRegent-0.2.74.zip)。修复假商人事件外观，Windows x64 处决随包提供 H.264 解码器。安装时请完整解压 GPTRegent 目录。可用 [0.2.71](backups/releases/0.2.71/GPTRegent-0.2.71.zip) 回退，旧包归档在 [backups/releases](backups/releases/)。[工坊公开版](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)已上传 **0.2.74**，清单最低游戏版本为 `0.114.0`，`0.115.0` 有单人离线回归记录。联机特效归属仍待完整验证，多名储君同场时可能串特效。[游戏接入](docs/development/game.md) · [联机测试范围](docs/development/game.md#联机待实测)

**0.2.74 处决兼容性** 仅 Windows x64 游戏进程尝试播放处决。其他平台自动跳过处决预加载和预判。若随包的 `GPTRegentVideo.dll` 无法加载、解码失败或取帧超时，本次游戏会停用处决，重启后重试，保留玩家设置。致命攻击时若视频尚未就绪，该次使用常规战斗表现。Windows 隔离测试已验证两套处决完整播放、结算和奖励领取，跨平台实机表现待验证。

**[0.2.72 战斗特效实录](design/vfx/index.html)**　Astra 与 Lord 各 29 段，可切换外观对照。超质量体、星界脉冲（含星灭、辐射）、空间裂隙、碎星重锤、螺旋长矛和星光连射已移除战场压暗层。保留流星雨、七星、月面射击、单颗陨石和君王之剑群攻的夜幕。

**默认构建为 0.2.75 四包测试版。** 在仓库根目录运行 `./tools/game/build.ps1`，四包并列输出至 `.godot/game-build/skin/`。战斗资源默认使用[三项存储优化](docs/development/assets.md#战斗资源存储)。动作图集逐页压缩，特效贴图分段压缩，播放时按需加载并复用纹理。两套处决默认使用 [H.264 高画质方案](docs/execution/review.md#打包前核对)，1080p、24 fps、CRF 16，构建时优化 43 张接触 JPEG，保留全部原图、动态敌影、结算卡与回星交互。Lord 仍用 v333。两套外观通用攻击和技能只走实时动作，图集省去 276 帧。[安装文件摘要](dist/0.2.74/SHA256SUMS.txt) · [独立重建与比对](docs/development/assets.md#隔离重建)

0.2.69 的离线档 40004 使用同一资源包和独立测试 DLL 验证双套受击、技能取消、手动与自动拨轮、技能接普攻、Lord 撤手后防御和处决跳过、结算卡放大、回星与奖励。[完整播放帧记录](build/local069/.godot/game-build/run-20261218-123517/draws.csv) 覆盖游戏帧 247–282 的全部 36 帧白柱改动，至第 542 帧退场。

## 开发者入口

**[Lord《碎星开天》v334 重设计](docs/execution/lord-redesign.md)**　[放映室逐帧观看](design/execution/index.html#v334) · [完整有声试剪](design/execution/lord/v334/Marquee.mp4)（本机，18.125 秒）· [制作素材](assets/execution/lord/v334/redesign/)。可分别查看终幕拼贴、开天命中与云开海报。放映室使用样例数据，本机游戏包使用当局数据。

[早期命中试剪](assets/execution/lord/v334/studies/horizon/README.md) · [《天隙》候选](assets/execution/lord/v334/studies/horizon/show/encore/bow.mp4) · [三版精剪](assets/execution/lord/v334/studies/horizon/show/encore/three.mp4) · [初轮六版](assets/execution/lord/v334/studies/horizon/show/compare.mp4)

**[处决解码 A / B / C 实验](tools/game/ffmpeg/README.md)** 仅供本机 Windows x64 对照。A 版复用 H.264 影片和精简 FFmpeg 库，B 版用 dav1d 解码 AV1，C 版用 Godot 原生播放器解码 Theora。[性能与画质对照](tools/game/ffmpeg/theora.md)。本地默认构建已选 A 版，需随包携带解码库和许可文件。默认启用 [43 张接触帧 JPEG 优化](tools/game/ffmpeg/contacts.md)，用 `-OptimizeContacts:$false` 输出原图对照。0.2.74 随附 FFmpeg 许可和源码，处决不再依赖 Media Foundation。

**龙娘双语文案已接入本机版。** 两套外观共用[选人介绍与事件](docs/localization/README.md)和[九位先古之民的 34 条对白](docs/localization/ancients.md)。催回合保留「有这时间不如多做两道题」，历史线沿用原文。此次改写已收录到本机 0.2.68 普通包。

**《碎星开天》v333。** [制作目录](assets/execution/lord/v333/)收录源镜头、动态层、音轨和游戏成片。白柱落下和命中时，背景不再向落点收缩或向外扭曲，保留镜头震动和水面倒影。[完整影片](assets/execution/lord/v333/final/film.mp4) · [白柱选段](assets/execution/lord/v333/column.mp4) · [复剪方法](docs/execution/lord-rebuild.md#v333-白柱)。自 0.2.69 起使用 v333。

**[人物与动作](design/character/index.html)**　Lord 黑白原装与 Astra C 紫白礼装并排展示十种战斗动作，可切换 0.2.67 对照。待机时双脚站稳，重心随呼吸转移，裙摆错开跟随。受击屈膝后撤并抬尾，完全格挡不触发。通用攻击「叠轨敕落」保持低尾，每张牌落掌一次。通用技能「拨轮」支持手动、自动和关闭特效。专属动作单独分派。

[人物定稿清单](tools/inventory/character.json) · [动作与分派](docs/character/motion.md) · [素材重建与隔离测试](tools/orbits/README.md) · [商店与篝火](docs/character/rooms.md)。自 0.2.69 起使用两套定稿，通用攻击使用 v069 第 27 轮，通用技能使用 v080。

**商店、篝火与战斗共用 A2 框和气泡动画。** 悬停角色 200 毫秒后，插画从左下四芒星展开，移开后淡出。房间内轮播四张 v009 日常插画和四张 v005 梗图。[实机截图](design/expressions/daily/a2-live.png) · [八张插画与入场预览](design/expressions/daily/index.html)

**战斗悬停已接入 C 版气泡入场。** A2 框从左下角展开，换牌直接切图，移开后淡出。[思量、得意、开心](design/expressions/index.html#hand)换用现版画风新稿，其余 11 张沿用原画。[隔离实机](design/expressions/hover-bubble/live.mp4) · [四分之一速](design/expressions/hover-bubble/slow.mp4) · [制作与验证](docs/expressions/README.md)。已收录到本机 0.2.68。

打开 [分类演示总览](design/index.html) 可查看各类定稿与实机样例。重建从 [资产清单与恢复手册](docs/development/assets.md) 开始。正式制作文件主要保存在本机，Git 中的 [选版与校验工具](tools/inventory/) 负责定位和核对。先恢复依赖，再用 [构建脚本](tools/game/build.ps1) 在独立目录打包。四包代码集中在 [src](src/)，子目录名称与游戏 Mod ID 一致。

| 制作类别 | 设计与制作方法 | 资产清单 |
| --- | --- | --- |
| 人物 | [设定、绑定与动作](docs/character/README.md) · [双套对照](design/character/index.html) | [外观与共用素材](tools/inventory/character.json) |
| 特效 | [制作手册](docs/vfx/README.md) · [逐卡映射](docs/vfx/mapping.md) · [演示](design/vfx/index.html) | [特效与共用素材](tools/inventory/vfx.json) |
| 卡面 | [画风与导出](docs/cards/README.md) · [逐张构图](docs/cards/composition.md) · [画廊](design/cards/index.html) | [95 张选版](tools/inventory/cards.json) |
| 选人 | [分层与动态场景](docs/select/README.md) · [场景演示](design/select/index.html) | [场景与图层](tools/inventory/ui.json) |
| UI | [界面手册](docs/ui/README.md) · [实机预览](design/ui/index.html) | [框体与图标](tools/inventory/ui.json) |
| 悬停 | [表情与日常](docs/expressions/README.md) · [预览](design/expressions/index.html) | [悬停图组](tools/inventory/ui.json) |
| 处决 | [导演与画风](docs/execution/README.md) · [放映室](design/execution/index.html) · [Astra 复剪](docs/execution/astra-rebuild.md) · [Lord 复剪](docs/execution/lord-rebuild.md) | [Astra](tools/inventory/astra.json) · [Lord](tools/inventory/lord-cut.json) |
| 游戏文本 | [角色、事件与界面用语](docs/localization/README.md) · [先古之民](docs/localization/ancients.md) | [中英文文本表](src/GPTRegentText/localization/) |
| 开发与发布 | [制作流程与目录](docs/development/README.md) · [游戏接入与回归](docs/development/game.md) · [参考样本](docs/development/claude.md) · [发布展示](发布展示/) | [工程与发布素材](tools/inventory/project.json) |

## 制作与参考

项目使用 GPT 和 GPT Image 辅助制作。整体风格参考米浴与 Claude 的 [愚者皮肤 Mod](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。GPT 形象参考 B 站 ZipZipPipe（BV1tE9XBbErS），平涂风格参考魔芋板栗（BV1DJnZ6TEmE）。白龙、选人动作和传承之锤分别参考《艾尔登法环》的兰斯桑克斯、普兰顿桑克斯和玛丽卡石槌。

请勿直接复用本项目的美术资产。
