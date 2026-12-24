# Claude 愚者皮肤研究样本

[项目入口](../../README.md) · [骨骼数据](../character/rig.md) · [制作流程](README.md)

处决研究与本项目的镜头选择见 [画风与分镜](../execution/style.md)。下文记录本机研究样本的接口和尺寸。

研究对象为米浴发布的 [Claude 大小姐 · 愚者全替换皮肤](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。本文对应本地 **0.9.9.3** 快照。工坊介绍称其为 1.0 第二个测试版，主要在游戏 0.114.0 公测版制作。清单最低版本 0.113.0。不能由此推断 GPT 项目或其他游戏版本的兼容性。

## 本机目录

将 [反编译资料](../../../sts-2-fool-claude-skin-references/) 与储君项目放在同一父目录。本机路径为 `F:\Programs\sts-2-fool-claude-skin-references`。其中 `claude-original/` 保存原始包，`claude-assets/` 保存解包资源，`claude-source/` 保存反编译的 C# 工程。三项目录共 1,114 个文件，迁移前后逐文件 SHA-256 一致。

从储君项目根目录运行 `node tools/inspect-rigs.mjs` 或 `node tools/game/select-study.mjs`，脚本按相对路径读取同级目录。实机截图、表情总览和对照研究仍在项目内的 [references](../../references/)。外部资料仅供本机研究，需独立备份，不随工程快照或发布包分发。

## 悬停特写

本地 0.9.9.3 场景脚本与原图核对，未实机复测。[本地缩略总览](../../references/claude-expressions.jpg)仅供研究。cutin 实有 16 张脸，另有独立雏菊。

| 悬停对象 | 内容 |
|---|---|
| 战斗人物 | 停留 200 ms，头顶小框。生命比例从高到低按 ≥75%、≥50%、≥25%、其余切 smile、cold、hurt、desperate。边色在 15% 至 75% 间由红渐变至金。 |
| 本地手牌 | 停留 70 ms，头侧大框。先筛塔罗或稀有、远古牌，再查映射。普通脸映射有 13 种，缺省 keen。映射存在不保证通过筛选。塔罗另用角色半身。 |
| 篝火与商店人物 | 停留 200 ms，六图随机排除上一张，展开货品时隐藏。见 rest_site 与 merchant 下的角色场景。 |

离开宽限 120 ms。战斗脸用 1040×500 透明同机位近景，固定发束、耳饰和眼位，以眉眼口型及局部明暗区别情绪。日常用 720×480 半身环境图，以书、窗光和手势交代情境。斜框、墨滴、扫光、眼闪由着色器处理，角花独立摆动。五类开关见 Schema.cs。

### 悬停框尺寸核对

按 1920×1080 逻辑视口换算到 1280×720，比较稳定展开时斜框主体的外接矩形，不含角饰、描边和透明边距。Claude 数字由 0.9.9.3 三处场景脚本推算，未运行该模组复测。龙娘按 0.2.46 绘框坐标和实际缩放计算。[同素材比例示意](../../design/expressions/size-check.png)右列按高度匹配。

| 场景 | Claude 逻辑尺寸与缩放 | Claude 720p | 龙娘 720p |
|---|---|---|---|
| 人物 | 460×230 × 0.66 | 202×101 | 311×142 |
| 手牌脸部 | 460×230 × 0.92 | 282×141 | 420×192 |
| 篝火、商店 | 312×208 × 1 | 208×139 | 362×232 |

战斗看 _place，室外两处看 _place_outside。开框时纵向展开系数上限 1.08，face_zoom 只改变框内取景。表中两套斜框的宽高比不同。现用尺寸见[悬停制作手册](../expressions/README.md)。

## 样本分包

[原始包](../../../sts-2-fool-claude-skin-references/claude-original/)各有同名 JSON、PCK 和缩略图。仅主包有 DLL。清单声明不影响玩法，无硬性前置依赖。

| 包 | PCK 约 MiB | 职责 |
|---|---:|---|
| ClaudeFool | 68.4 | 角色、动作、战斗界面、主特效、设置 |
| ClaudeFoolCards | 30.6 | 卡面和图集映射 |
| ClaudeFoolIcons | 24.5 | 全局图标、遗物、时间线和部分演出素材 |
| ClaudeFoolText | 0.05 | 简体中文名字、介绍、时间线 |

主包结合游戏同路径资源与独立的 `claude_fool/` 目录。拆出全局图标便于单独禁用，尤其适用于皮肤切换器无法按角色隔离的资源。储君 0.2.74 使用单一安装包，0.2.75 测试版已拆出[卡面扩展](game.md#独立卡面扩展)。

卡面数量有不同口径。作者称覆盖 90 张卡面，磁盘上有 89 张独立 PNG，另有图集及映射，骨骼中有 89 个主卡牌动作。尚未逐卡核对，三种计数不应互相替代。

## 场景和脚本

[战斗场景 fool.tscn](../../../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/scenes/creature_visuals/fool.tscn) 是最重要的入口。它含 12 段内嵌 GDScript。只搜独立 GD 文件会漏掉大部分逻辑。下表是当前快照的脚本起始行，换版本后可重新搜 `script/source`。

| 行 | 职责 |
|---:|---|
| 265 | 从出牌区域识别卡牌、调度动作、处理重复触发和提前待机 |
| 1368 | 同步骨骼副本，投影、边光与打光 |
| 2876 | 稀有牌表情特写、悬停插画 |
| 4011 | 缺箭时的水墨表现 |
| 4579 | 观察敌方受击动作，补充命中反馈 |
| 4983 | 引擎实时绘制逐卡特效 |
| 14420、18018 | 终结演出和触发协调 |
| 18821、18938 | 战斗界面动态与替换 |
| 19289、19540 | 开发测试辅助、皮肤切换器适配 |

[公共脚本 core.gd](../../../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/claude_fool/core.gd) 管理纹理、Shader、日志、设置和音效。场景还需要游戏提供的节点、脚本和资源，解包目录本身不能视作可直接运行的完整工程。

[C# 入口 Mod.cs](../../../sts-2-fool-claude-skin-references/claude-source/ClaudeFool/ClaudeFool/Mod.cs) 在主线程初始化各模块。反编译工程指向 .NET 9、GodotSharp、sts2 和 Harmony。主要职责如下。

- `Settings / Schema / Bridges` 负责选项、配置与可选 RitsuLib、BaseLib 集成。无框架时使用 JSON。
- `Looks / Frames / Tarot / Text` 处理外观版本、卡框、卡图和文本。
- `Melody / Coop / Kill` 处理旋律状态、联机归属和斩杀预测。作者称演出在本地播放，联机未充分测试。

## 一张牌如何驱动演出

1. 观察手牌与 `PlayContainer`。仅靠拖出手牌的时刻无法确定实际出牌时间。
2. 识别卡牌 ID，选择 `card/<id>`。给没有通用身体动作的牌补动作。多人时先辨别本地角色。
3. 应对多段触发和提前回待机，尽量从当前进度续播。不同设置可叠加身体、手势、摆动轨道。
4. 同步角色光影副本。按卡图主题组合图块、运动轨迹、混合模式、粒子、声音和镜头。
5. 根据条件触发表情或终结演出，结束后恢复。依赖节点名和动画名的判断会受游戏更新影响。

以上逻辑高度依赖 Fool。储君按[逐卡映射](../vfx/mapping.md)分配动作和特效，挂载与结算见[游戏接入](game.md#运行入口)。

## 素材组织和美术经验

[主资源目录](../../../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/claude_fool/) 中，`act/` 有四组 PNG 与 JSON 特效图集，`cutin/` 有 16 张表情及装饰，`hover/` 存悬停插画，`tarot/` 有 12 位 AI 角色，`sfx/` 有 17 个 WAV。另有选人、商店、能量球、水墨等目录。Icons 包的演出目录还含 OGV 和分层图。

Claude 以橘发、奶油白礼服、雏菊、放射星芒和书页贯穿各尺寸。战斗图以轮廓和色块为主，近景表情、卡图和结算海报承担细节。制作龙娘时，小尺寸先检查长角和衣摆的轮廓，近景再看星图、眼神与版画纹理。

## 工具证据的边界

**是否直接绘制 SVG。** 本地解包资产未找到 SVG 源稿。[战斗场景](../../../sts-2-fool-claude-skin-references/claude-assets/ClaudeFool/scenes/creature_visuals/fool.tscn)第 1194 行注释提到单独绘制的前臂、手和 art/body_v4，第 5154 行说明 build_act_atlas.py 将素材排入图集。排图不能证明单件的绘图方法。工坊致谢说明平涂参考来源及部分立绘使用 AI，未指明战斗主体的具体流程。SVG、代码绘制位图、手绘色块或多种方式结合均有可能。

- **已见文件**。GDRE 导出日志识别主包 Godot 4.5.1。骨骼头为 Spine 4.2.43。可见场景、Shader、图集、脚本和 C# 程序集。GDRE 是本地解包工具。
- **注释线索**。`build_hybrid_rig.py`、`holy_cards.py`、`card_warp.py`、`cutin_art.py`、`build_hover.py`、`fool_options.py` 等名称支持作者用 Python 辅助生产的判断。原始工具未随包提供。
- **作者说明**。部分立绘经 AI 生成、筛选、修整与合成。工坊致谢提及 ZipZipPipe、Ninon、上善无形、魔芋板栗及《文明与地图》。
- **无法确认**。具体绘图模型、修图软件、图集打包器、是否手工使用 Spine 编辑器及完整构建方法。

## 发布前留意

原作者说明部分塔罗卡面和特写按 CC BY-NC-SA 4.0 共享，并提及非商业与署名要求。该说明不能直接推广到所有代码、图片或角色原案。另行记录 GPT 设定改编来源、授权范围、署名及所用历史图版来源。参考资源和本地拆件册不随皮肤分发。
