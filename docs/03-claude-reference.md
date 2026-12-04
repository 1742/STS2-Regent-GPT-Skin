[项目入口](../README.md) · [骨骼数据](04-spine-regent.md)

# Claude 愚者皮肤参考工程

研究对象为米浴发布的 [Claude 大小姐 · 愚者全替换皮肤](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。本文对应本地 **0.9.9.3** 快照。工坊介绍称其为 1.0 第二个测试版，主要在游戏 0.114.0 公测版制作。清单最低版本 0.113.0。不能由此推断 GPT 项目或其他游戏版本的兼容性。

## 先看发布结构

[原始包](../references/claude-original/)各有同名 JSON、PCK 和缩略图。仅主包有 DLL。清单声明不影响玩法，无硬性前置依赖。

| 包 | PCK 约 MiB | 职责 |
|---|---:|---|
| ClaudeFool | 68.4 | 角色、动作、战斗界面、主特效、设置 |
| ClaudeFoolCards | 30.6 | 卡面和图集映射 |
| ClaudeFoolIcons | 24.5 | 全局图标、遗物、时间线和部分演出素材 |
| ClaudeFoolText | 0.05 | 简体中文名字、介绍、时间线 |

主包结合游戏同路径资源与独立的 `claude_fool/` 目录。拆出全局图标便于单独禁用，尤其适用于皮肤切换器无法按角色隔离的资源。GPT 可以先做一个最小主包，后续按冲突范围拆分。

卡面数量有不同口径。作者称覆盖 90 张卡面，磁盘上有 89 张独立 PNG，另有图集及映射，骨骼中有 89 个主卡牌动作。尚未逐卡核对，三种计数不应互相替代。

## 去哪里读实现

[战斗场景 fool.tscn](../references/claude-assets/ClaudeFool/scenes/creature_visuals/fool.tscn) 是最重要的入口。它含 12 段内嵌 GDScript。只搜独立 GD 文件会漏掉大部分逻辑。下表是当前快照的脚本起始行，换版本后可重新搜 `script/source`。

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

[公共脚本 core.gd](../references/claude-assets/ClaudeFool/claude_fool/core.gd) 管理纹理、Shader、日志、设置和音效。场景还需要游戏提供的节点、脚本和资源，解包目录本身不能视作可直接运行的完整工程。

[C# 入口 Mod.cs](../references/claude-source/ClaudeFool/ClaudeFool/Mod.cs) 在主线程初始化各模块。反编译工程指向 .NET 9、GodotSharp、sts2 和 Harmony。主要职责如下。

- `Settings / Schema / Bridges` 负责选项、配置与可选 RitsuLib、BaseLib 集成。无框架时使用 JSON。
- `Looks / Frames / Tarot / Text` 处理外观版本、卡框、卡图和文本。
- `Melody / Coop / Kill` 处理旋律状态、联机归属和斩杀预测。作者称演出在本地播放，联机未充分测试。

## 一张牌如何驱动演出

1. 观察手牌与 `PlayContainer`。仅靠拖出手牌的时刻无法确定实际出牌时间。
2. 识别卡牌 ID，选择 `card/<id>`。给没有通用身体动作的牌补动作。多人时先辨别本地角色。
3. 应对多段触发和提前回待机，尽量从当前进度续播。不同设置可叠加身体、手势、摆动轨道。
4. 同步角色光影副本。按卡图主题组合图块、运动轨迹、混合模式、粒子、声音和镜头。
5. 根据条件触发表情或终结演出，结束后恢复。依赖节点名和动画名的判断会受游戏更新影响。

以上逻辑高度依赖 Fool。储君先沿用自己的动画触发，逐卡识别留到确有需求的阶段。

## 素材组织和美术经验

[主资源目录](../references/claude-assets/ClaudeFool/claude_fool/) 中，`act/` 有四组 PNG 与 JSON 特效图集，`cutin/` 有 16 张表情及装饰，`hover/` 存悬停插画，`tarot/` 有 12 位 AI 角色，`sfx/` 有 17 个 WAV。另有选人、商店、能量球、水墨等目录。Icons 包的演出目录还含 OGV 和分层图。

Claude 以橘发、奶油白礼服、雏菊、放射星芒和书页贯穿各尺寸。战斗图以轮廓和色块为主，近景表情、卡图和结算海报承担细节。GPT 可以沿用这种分工，用长角、星图和版画建立自己的识别元素。

## 工具证据的边界

**是否直接绘制 SVG。** 本地解包资产未找到 SVG 源稿。[战斗场景](../references/claude-assets/ClaudeFool/scenes/creature_visuals/fool.tscn)第 1194 行注释提到单独绘制的前臂、手和 art/body_v4，第 5154 行说明 build_act_atlas.py 将素材排入图集。排图不能证明单件的绘图方法。工坊致谢说明平涂参考来源及部分立绘使用 AI，未指明战斗主体的具体流程。SVG、代码绘制位图、手绘色块或多种方式结合均有可能。

- **已见文件**。GDRE 导出日志识别主包 Godot 4.5.1。骨骼头为 Spine 4.2.43。可见场景、Shader、图集、脚本和 C# 程序集。GDRE 是本地解包工具。
- **注释线索**。`build_hybrid_rig.py`、`holy_cards.py`、`card_warp.py`、`cutin_art.py`、`build_hover.py`、`fool_options.py` 等名称支持作者用 Python 辅助生产的判断。原始工具未随包提供。
- **作者说明**。部分立绘经 AI 生成、筛选、修整与合成。工坊致谢提及 ZipZipPipe、Ninon、上善无形、魔芋板栗及《文明与地图》。
- **无法确认**。具体绘图模型、修图软件、图集打包器、是否手工使用 Spine 编辑器及完整构建方法。

## 发布前留意

原作者说明部分塔罗卡面和特写按 CC BY-NC-SA 4.0 共享，并提及非商业与署名要求。该说明不能直接推广到所有代码、图片或角色原案。另行记录 GPT 设定改编来源、授权范围、署名及所用历史图版来源。参考资源和本地拆件册不随皮肤分发。
