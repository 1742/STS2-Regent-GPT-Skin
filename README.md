# GPT 储君美化

《杀戮尖塔 2》储君（Regent）的纯外观 Mod。让托着星象仪的 GPT 龙娘接掌群星王座，为储君换上两套服装、战斗动作、卡面和界面，保留原版玩法与结算。

![Astra 的王城露台与 Lord 的日蚀圣所实机切换](design/select/transition.gif)

[选人实机录像](design/select/transition.mp4) · [中文发布介绍](发布展示/介绍.md) · [English introduction](发布展示/Introduction.md)

## Astra 战斗立绘试稿

保留仅以[设定图](design/character/astra/design.png)生成的[第 04 稿](assets/character/astra/battle/studies/design-04/astra.png)和[提示词](docs/character/astra-04-prompt.txt)。目前仅供静态参考，游戏仍使用战斗 C 版及原有骨架与动作。

## 0.2.78 工坊版 · 顶栏头像与统一设置

[四包合集](build/unified/GPTRegent-0.2.78-unified.zip) · [校验清单](build/unified/SHA256SUMS.txt) · [替换开启](build/unified/test-1/reset-zhs.png) · [替换关闭](build/unified/test-stock/reset-zhs.png)。2026-12-25 已安装本机并上传[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，ManifestID 为 8747381687595015987。四包 20 个文件校验通过，简中和英文名称、简介与上传前一致。[安装前备份](backups/installations/before-unified-078/) · [上传配置](build/workshop-078-unified/workshop.json)。顶栏沿用选人 v003 探头头像，地图标记不变。人物、界面、卡面共用 RitsuLib「GPT 储君美化」一页，文本包没有设置项。外观下的「替换篝火休息按钮」默认开启，下次进入篝火生效。隔离副本 40004 两种状态均从 30 回到 52 HP。

## 0.2.78 工坊选人界面更新

Astra 和 Lord 共用铜橙底的 [Astra 探头头像](assets/select/portrait/v003/source/astra.png)。简中和英文简介支持滚动，遗物说明保留在面板内。2026-12-24 已上传至[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，[四包校验](build/workshop-078-portrait/SHA256SUMS.txt)。普通安装包未变。

## 工程备份

在项目根目录用项目 Python 执行 `tools/inventory/check.py --record`，校验并保存当前清单。0.2.67 至 0.2.78 的工程快照共用 `backups/projects/objects/`，旧清单保存在各版本的 `snapshots/`。0.2.67 原始分卷已移除，清单内的 2,987 个文件已验证可恢复。版本范围和恢复命令见[恢复手册](docs/development/assets.md#从备份恢复)。

## Mod 内容

- **两套可切换外观。** Astra 穿紫白礼装，在王城露台登场。Lord 穿黑白原装，在日蚀圣所登场。两套各有 10 种战斗主动作，以及对应的商店、篝火造型和遗物手势。
- **18 组战斗特效。** 覆盖储君牌池全部 32 张攻击牌。代表演出包括白龙化身、七轨落星、月面射击、君王之剑的追踪群攻和虚空形态星翼。
- **单人处决。** 手动打出攻击牌，预计伤害达标且能结束战斗时，Astra 播放「执月遮幕」，Lord 播放「碎星开天」。自动出牌、重复施放、被动和反伤不触发。悬停放大结算卡图，点击或按 Esc 退场，也可以等待自动退场（Astra 22 秒，Lord 30 秒）。影片含快速闪白。[Lord 有声剪辑](design/execution/index.html#lord) · [Astra 实机](assets/game/0.2.65/astra.mp4) · [触发条件与设置](docs/development/game.md#单人处决)
- **95 张新卡面与配套界面。** 包含储君池 91 张和衍生牌 4 张，以及香槟金牌框、头像、地图标记、能量与星辉计数器、结束回合按钮和三个牌堆。
- **悬停彩蛋与双语文案。** [四档额度表情与亮绿切角充值卡](design/expressions/quota-live.html)已定稿并通过离线实测，已收录到本机 0.2.68 普通包。篝火「重置 / Reset」随语言切换卡面，沿用原版回血。26 张手牌可触发表情。商店与篝火有八张日常插画。简体中文和英文均有角色文本与部分先古之民对白改写。

## 0.2.78 分层视差优化版

2026-12-23 已安装本机并更新[Steam 工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，ManifestID 为 3525356211346626944。四包 20 个文件与[工坊上传清单](build/workshop-078-compact/SHA256SUMS.txt)一致。仅更换人物 PCK 和两段循环视频，回退时一并恢复[优化前三个文件](backups/installations/before-compact-078/GPTRegent/)。

[交互预览](build/compact/preview.cmd) · [同步对照视频](build/compact/compare.mp4) · [四包校验](build/compact/SHA256SUMS.txt)。按 1 / 2 选择 Astra / Lord，Tab 对比原版，空格暂停循环，Esc 退出。使用示例牌和伤害数据。四包从 374,070,980 字节降至 277,261,660 字节。背景改为 1080p24 Theora Q8，人物为透明 WebP Q84，重复帧共享数据。保持原有视差幅度、画面裁切和眼部处理。

用项目 Python 运行 `tools/execution/settlement/layers.py --compact`，再追加 `--pack build/local-078/content/GPTRegent/GPTRegent.pck` 运行一次。输出在 `build/compact/`。新 PCK 与两段新 `*.loop.ogv` 必须配套，后者只包含背景。预览在 Godot 4.5.1 中运行，尚未在完整游戏内验证。

## 0.2.78 分层视差初版（优化前）

[初版人物 PCK](build/layered/GPTRegent.pck) 曾安装到本机，四包 20 个文件核验通过。Astra 从 F240 起播放 54 帧分层循环，Lord v334 从 F243 起播放 96 帧。人物随鼠标移动，背景反向平移，卡图与文字独立跟随。入场时两层分别等比放大 2.1% 和 1.5% 留出边缘。已用 Godot 4.5.1 加载新包验证整轮、跨帧回环、四角裁切、卡图放大和回星定位。下方 0.2.78 ZIP 为未加视差的基线。

2026-12-23 已更新[原工坊条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228)，Steam ManifestID 为 8038824514416381197。[四包文件校验](build/workshop-078/SHA256SUMS.txt) · [双语更新说明](build/workshop-078/workshop.json)。多人处决默认关闭。

从项目根目录用项目 Python 运行 [layers.py](tools/execution/settlement/layers.py)，再运行同一脚本加 `--pack build/local-078/content/GPTRegent/GPTRegent.pck`。输出在 `build/layered/`。无分层资源的包继续播放原循环影片。[最初无视差版备份](backups/installations/before-parallax-078/GPTRegent/GPTRegent.pck) · [上一版局部变形测试备份](backups/installations/before-layered-078/GPTRegent/GPTRegent.pck)。

## 0.2.78 视差改动前的本机基线

[本机四包](build/local-078/GPTRegent-0.2.78.zip) · [文件校验](build/local-078/SHA256SUMS.txt) · [升级前备份](backups/installations/before-0.2.78/) · [预判实测](build/forecast-077/report.md) · [触发与回退](docs/development/game.md#多人处决测试)

四包清单升至 0.2.78，沿用多人提前处决测试版 DLL。RitsuLib 的「GPT 储君美化 → 处决动画」中单人默认开，多人默认关。多人开启后，本机储君的手动攻击轮到执行时才判断能否结束战斗。预计达到门槛且能击杀最后主敌时，处决直接接管本机攻击演出，结算卡使用真实伤害。队友出牌不触发。0.2.78 隔离副本[双人排队检查](build/local-078/queue-162916/game.log)通过，实际异机联网待验证。

## 0.2.77 工坊性能版

[Steam 工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228) · [0.2.77 原包](build/local-077/GPTRegent-0.2.77.zip) · [工坊文件校验](build/workshop-077/SHA256SUMS.txt) · [构建参数](docs/development/game.md#gpu-人物与特效缓存测试)

2026-12-23 已将 0.2.77 上传到原条目。该版沿用单人处决，不包含 0.2.78 的多人预判。

人物改用 GPU 绘制，所有人物共享 96 MiB 特效纹理缓存和最多 12 个解压分段，按需读取，无后台预读。沿用下方 GPU 特效缓存测试包的程序和素材，四份清单统一升至 0.2.77。隔离副本通过双角色、四角色连续出牌检查，真实联机待验证。

Astra 和 Lord 的[商店立绘](docs/character/rooms.md#商店)缩放从 0.324 调至 0.306，脚底位置不变。已修复 Skin Changer 1.0.48 下多人宝箱手臂显示为原版的问题。两套服装通过[离线手势检查](docs/character/rooms.md#手势)，真实联机待复测。下方 0.2.76 发布包尚未包含这些改动。

## 0.2.76 普通安装包

**0.2.77 之前的 GPU 人物与特效缓存测试版**　[四包 ZIP](build/gpu-fx-076/GPTRegent-0.2.76-gpu-fx-test.zip) · [实机对照](build/gpu-fx-076/report.md) · [构建和验证](docs/development/game.md#gpu-人物与特效缓存测试)。在上一版 GPU 人物绘制基础上，全体角色共享 96 MiB 特效纹理缓存，最多保留 12 个解压分段，继续按需读取，不加后台预读。真实联机与其他显卡待验证。

**上一版 GPU 人物绘制测试包**　[四包 ZIP](build/gpu-076/GPTRegent-0.2.76-gpu-test.zip) · [实机报告](build/gpu-076/report.md) · [构建和验证](docs/development/game.md#gpu-人物绘制测试)。通用攻击与技能保留原动作解算，GPU 负责人物和星象仪的逐像素绘制。两套外观共 1,570 帧，每通道差异最多 1/255。普通构建默认仍用 CPU。

**上一版 CPU 优化测试包**　[四包 ZIP](build/performance-076/GPTRegent-0.2.76-perf-test.zip) 沿用 0.2.76 的资源，仅更新人物 DLL。通用攻击与技能起手直接计算掌心位置，逐帧绘制时跳过全透明的采样区域。两套外观 1,570 帧 RGBA 对照一致。[离线对照方法](docs/development/game.md#连续出牌性能对照) · [本机报告](build/performance-076/report.md)。

本机、安装包和工坊共用同一套美术资源。0.2.76 普通包共 243.78 MiB。Astra 与 [Lord v334](docs/execution/lord-redesign.md#本机游戏包) 使用游戏内置 Theora Q8，42 张命中帧并入正片，保留实时敌影和结算交互。星翼和护盾使用 WebP Q90。95 张卡面复用原 WebP，大小图解码后像素一致。

四包源码集中在 [src/](src/)，目录名与 Mod ID 一致。双语资源在 [文本包](src/GPTRegentText/localization/) 内。四包按需启用，互相没有前置依赖。[升级前的本机备份](backups/installations/before-0.2.76/)。

| 目录 | 内容 |
| --- | --- |
| [GPTRegent](src/GPTRegent/GPTRegent.json) | Astra、Lord、动作、特效、处决、选人、头像、地图标记、房间、手势与悬停彩蛋 |
| [GPTRegentCards](src/GPTRegentCards/GPTRegentCards.json) | 95 张插画和详情图。可搭配其他人物 |
| [GPTRegentUI](src/GPTRegentUI/GPTRegentUI.json) | 牌框与角标、正文图标、能量和星辉、三个牌堆、结束回合按钮 |
| [GPTRegentText](src/GPTRegentText/GPTRegentText.json) | 每种语言 16 项角色文本、34 条先古对白。简中和英文，历史线沿用原文 |

使用皮肤切换器时，人物和卡图分开选。完整卡图要在储君、其他（misc）和先古（ancients）组选择「GPT 储君 · 卡面」。界面和文本通过游戏 Mod 列表单独启停，改完重启。想保留其他角色的称呼和对白时关闭 GPT 文本。没有切换器时建议同时只启用一套人物。

**双立绘不需要 Skin Changer。** 使用切换器时，先选「GPT 储君 · 人物」，再用上方的「外观」切换 Astra / Lord。小人预览跟随换装，只播放待机。

RitsuLib 可选。「GPT 储君美化」管理悬停、特效和处决，「GPT 储君界面」管理牌框和战斗界面。[兼容性测试与构建](docs/development/game.md#四包测试版)

**卡面开关**　未启用 Skin Changer 时，在 RitsuLib 的「GPT 储君卡面」里切换「自定义卡面」，重新打开卡牌页面即可。首次使用沿用旧版卡面偏好，未设置过则默认开启。没有 RitsuLib 也能单独使用卡面包。启用 Skin Changer 后，此设置页隐藏，改在「卡牌总览」各分类的「皮肤优先级」中选择，之前的开关状态会保留。

## 0.2.76 安装与使用

1. 退出游戏，将旧版同名目录移出 `mods/`。订阅工坊或手动将安装包内上表四个目录并列解压到游戏的 `mods/`，避免重复安装。
2. 启动游戏，进入储君选人界面，在角色说明上方点击「外观」切换。首次默认 Astra，此后沿用上次选择。
3. 可选装 RitsuLib，在人物、卡面、界面各自的设置页调整表现。[设置与实测](docs/development/game.md#玩家设置)
4. 在「单人处决」中选「从不」「跟随外观」「执月遮幕」或「碎星开天」。默认跟随外观，沿用旧版「按卡牌」的存档值。固定动画可跨外观播放。工坊版最低伤害默认 100，已保存的设置（含 0）优先。原 0.2.76 安装包默认 0。门槛按最后目标扣除格挡后的多段累计伤害计算，包含溢出。

[0.2.76 安装包](dist/0.2.76/GPTRegent-0.2.76.zip) · [工坊公开条目](https://steamcommunity.com/sharedfiles/filedetails/?id=3854309228) · [0.2.71 回退包](backups/releases/0.2.71/GPTRegent-0.2.71.zip)。清单最低游戏版本为 `0.114.0`，`0.115.0` 有单人离线回归记录。联机特效归属仍待完整验证，多名储君同场时可能串特效。[游戏接入](docs/development/game.md) · [联机测试范围](docs/development/game.md#联机待实测)

**历史版本 0.2.74 处决兼容性** 仅 Windows x64 游戏进程尝试播放处决。其他平台自动跳过处决预加载和预判。若随包的 `GPTRegentVideo.dll` 无法加载、解码失败或取帧超时，本次游戏会停用处决，重启后重试，保留玩家设置。致命攻击时若视频尚未就绪，该次使用常规战斗表现。Windows 隔离测试已验证两套处决完整播放、结算和奖励领取，跨平台实机表现待验证。

**[0.2.72 战斗特效实录](design/vfx/index.html)**　Astra 与 Lord 各 29 段，可切换外观对照。超质量体、星界脉冲（含星灭、辐射）、空间裂隙、碎星重锤、螺旋长矛和星光连射已移除战场压暗层。保留流星雨、七星、月面射击、单颗陨石和君王之剑群攻的夜幕。

**开发构建默认使用 H.264。发布时另按[工坊构建](docs/development/game.md#0276-工坊构建)打包。** 在仓库根目录运行 `./tools/game/build.ps1`，四包并列输出至 `.godot/game-build/skin/`。战斗资源默认使用[三项存储优化](docs/development/assets.md#战斗资源存储)。动作图集逐页压缩，特效贴图分段压缩，播放时按需加载并复用纹理。两套处决默认使用 [H.264 高画质方案](docs/execution/review.md#打包前核对)，1080p、24 fps、CRF 16，构建时优化 43 张接触 JPEG，保留全部原图、动态敌影、结算卡与回星交互。Lord 仍用 v333。两套外观通用攻击和技能只走实时动作，图集省去 276 帧。[安装文件摘要](dist/0.2.76/SHA256SUMS.txt) · [独立重建与比对](docs/development/assets.md#隔离重建)

0.2.69 的离线档 40004 使用同一资源包和独立测试 DLL 验证双套受击、技能取消、手动与自动拨轮、技能接普攻、Lord 撤手后防御和处决跳过、结算卡放大、回星与奖励。[完整播放帧记录](build/local069/.godot/game-build/run-20261218-123517/draws.csv) 覆盖游戏帧 247–282 的全部 36 帧白柱改动，至第 542 帧退场。

## 开发者入口

**[Lord《碎星开天》v334 发布版](docs/execution/lord-redesign.md)**　[放映室逐帧观看](design/execution/index.html#v334) · [完整有声剪辑](design/execution/lord/v334/Marquee.mp4)（本机，18.125 秒）· [制作素材](assets/execution/lord/v334/redesign/)。可分别查看终幕拼贴、开天命中与云开海报。放映室使用样例数据，本机游戏包使用当局数据。

[早期命中试剪](assets/execution/lord/v334/studies/horizon/README.md) · [《天隙》候选](assets/execution/lord/v334/studies/horizon/show/encore/bow.mp4) · [三版精剪](assets/execution/lord/v334/studies/horizon/show/encore/three.mp4) · [初轮六版](assets/execution/lord/v334/studies/horizon/show/compare.mp4)

**[处决解码 A / B / C 实验](tools/game/ffmpeg/README.md)** 仅供本机 Windows x64 对照。A 版复用 H.264 影片和精简 FFmpeg 库，B 版用 dav1d 解码 AV1，C 版用 Godot 原生播放器解码 Theora。[性能与画质对照](tools/game/ffmpeg/theora.md)。本地默认构建已选 A 版，需随包携带解码库和许可文件。默认启用 [43 张接触帧 JPEG 优化](tools/game/ffmpeg/contacts.md)，用 `-OptimizeContacts:$false` 输出原图对照。0.2.74 随附 FFmpeg 许可和源码，处决不再依赖 Media Foundation。

**龙娘双语文案已接入本机版。** 两套外观共用[选人介绍与事件](docs/localization/README.md)和[九位先古之民的 34 条对白](docs/localization/ancients.md)。催回合保留「有这时间不如多做两道题」，历史线沿用原文。此次改写已收录到本机 0.2.68 普通包。

**《碎星开天》v333 旧版。** [制作目录](assets/execution/lord/v333/)收录源镜头、动态层、音轨和游戏成片。白柱落下和命中时，背景不再向落点收缩或向外扭曲，保留镜头震动和水面倒影。[完整影片](assets/execution/lord/v333/final/film.mp4) · [白柱选段](assets/execution/lord/v333/column.mp4) · [复剪方法](docs/execution/lord-rebuild.md#v333-白柱)。自 0.2.69 起使用 v333。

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
| 开发与发布 | [制作流程与目录](docs/development/README.md) · [游戏接入与回归](docs/development/game.md) · [Claude 研究笔记](docs/development/claude.md) · [本机反编译资料](../sts-2-fool-claude-skin-references/) · [发布展示](发布展示/) | [工程与发布素材](tools/inventory/project.json) |

## 制作与参考

项目使用 GPT 和 GPT Image 辅助制作。整体风格参考米浴与 Claude 的 [愚者皮肤 Mod](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。GPT 形象参考 B 站 ZipZipPipe（BV1tE9XBbErS），平涂风格参考魔芋板栗（BV1DJnZ6TEmE）。白龙、选人动作和传承之锤分别参考《艾尔登法环》的兰斯桑克斯、普兰顿桑克斯和玛丽卡石槌。

请勿直接复用本项目的美术资产。
