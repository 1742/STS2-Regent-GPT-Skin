# GPT 龙娘 · 储君皮肤

《杀戮尖塔 2》角色外观 Mod，目标是让 GPT 龙娘以君王身份呈现储君的群星主题，保留原版玩法。参考米浴发布的 [Claude 大小姐愚者皮肤](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。项目名称和发布范围尚未定稿。

## 当前状态 · 2026-12-04

**当前游戏包 0.1.2 使用 [battle/v003 平视抱胸立绘](assets/character/battle/v003/source/idle.png) 和 rig/v005 的 12 秒待机。** 已在储君战斗中验证打击和防御期间持续待机。[实机新旧对照](assets/character/rig/v005/combat/compare.png) · [录像](assets/character/rig/v005/combat/combat.mp4) · [安装包](assets/character/rig/v005/combat/GPTRegent-v005.zip) · [接入记录](docs/09-game.md)

[待机预览](design/GPT-idle.html)和[打击预览](design/GPT-strike.html)使用 v005 平视版。打击可切换近、远目标。[防御预览](design/GPT-guard.html)和[旧版推掌](design/GPT-idle.html?v=v004)仍使用 v004。两种特效均未接入游戏。见 [08 动作记录](docs/08-motion.md) 和 [基础特效](docs/02-celestial-art.md)。

## 首轮范围

先做一个角色主包，沿用原版卡面。建议先用打击和防御验证两种星图演出。

## 按任务阅读

| 我要做什么 | 从这里开始 |
|---|---|
| 画角色、判断哪些设定可以改 | [01 角色设定与战斗立绘](docs/01-character.md) |
| 设计群星特效、卡牌和演出 | [02 星图与演出语言](docs/02-celestial-art.md) |
| 研究 Claude 的分包、脚本、工具和出处 | [03 Claude 参考工程](docs/03-claude-reference.md) |
| 拆图、绑骨、接入储君动画事件 | [04 Spine 数据与储君接口](docs/04-spine-regent.md) |
| 恢复本地环境、安排后续工作和验收 | [05 工作计划与本地资料](docs/05-workflow.md) |
| 存放新版素材、选择组合、回退和分包 | [06 项目结构与资产版本](docs/06-project-layout.md) · [资产登记表](assets/catalog.json) |
| 检查 GPT 拆件、查看第一版静态绑定 | [07 第一版拆件与检查](docs/07-rig.md) |
| 播放、调节与重建通用动作 | [08 连续动作](docs/08-motion.md) |
| 构建皮肤、查看实测结果 | [09 实战接入](docs/09-game.md) |

## 早期设定与参考工具

1. [用户角色设定](design/GPT-Redesign.png)是造型依据，忽略武器。
2. [战斗概念图](design/GPT-StarChart-concept.png)是 AI 生成探索，展示掌中星与天龙座。姿势、画风和星图仍可调整。
3. [战斗尺寸对照](design/GPT-scale-study.html)将原稿、Claude 实机截图和 GPT 概念图按高度比较。
4. [Spine 拆件册](design/rig-study.html)可查贴图、骨骼、插槽和动作事件。

以上链接依赖本地文件。换机器后按 [恢复说明](docs/05-workflow.md) 检查，Git 克隆不会带齐图片和参考资源。

## 给新对话的简短交接

> 请先读根目录 README 和当前任务相关的专题。我们在做储君的 GPT 龙娘皮肤，银黑礼服、长角、藏翼、君王气质，以古典天文手稿和数学作图表现群星。忽略原设定武器。当前只保留抱胸待机，先做基础特效，保留原版卡面。Claude 是同源角色设计的技术与完成度参考。新增资产按专题 06 管理版本。

文档中的“已确认”指用户明确表达的方向，“已解析”指本地文件或代码证据，“建议”仍可讨论。每次有关键决定时，在对应专题更新依据和结果。
