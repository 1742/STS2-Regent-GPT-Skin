# 游戏文本 · 角色与事件

Astra 与 Lord 共用 GPT 的称呼、选人介绍、事件台词和[先古之民对白](ancients.md)。游戏仍按 `REGENT` 查找储君。历史线沿用原文，外观名只用于区分两套服装。

## 写作与场景

龙娘习惯替人解难题，碰到怪问题尤其来劲，偶尔也会算错。两套外观共用同一口吻。英文保留笑点和停顿，按英文语序断句。

- **多人催结束回合**的气泡属于发出提醒的存活角色。死亡分支仍用原文。
- **多人事件**中，玩家点了会让自己死亡的选项时，游戏拦住这次点击，在按钮旁显示角色心声。此时角色还没有支付代价。
- **混沌芳香**选「维持理智」后，结果页会连续插入三次信条。文本表只写一次，保留波动与橙色标签。「放任自流」走另一段梦境。
- **怪物图鉴**用于见过但还没打败的敌人，避免写死某个敌人或战斗经过。
- **淹水金库**打开受诅咒的第二个箱子才会出现独白。前后旁白提到买空商店与花钱消灾，龙娘惦记着商店里试戴过的发夹。

## 双语定稿

[简中角色表](../../src/GPTRegentText/localization/zhs/characters.json) · [英文角色表](../../src/GPTRegentText/localization/eng/characters.json)

下表省略键前缀 `REGENT.` 和排版标签。修改时以两个 JSON 为准，更新对应行并保留解锁条件 `{Prerequisite}`，由游戏填入前置角色。

| 场景与键名 | 简体中文 | English |
| --- | --- | --- |
| 全称<br>`title` | GPT | GPT |
| 简称<br>`shortTitle` | GPT | GPT |
| 宾格名称<br>`titleObject` | GPT | GPT |
| 主语<br>`pronounSubject` | GPT | GPT |
| 宾语<br>`pronounObject` | GPT | GPT |
| 所有格<br>`pronounPossessive` | GPT 的 | GPT's |
| 物主形容词<br>`possessiveAdjective` | GPT 的 | GPT's |
| 选人介绍<br>`description` | 一位自称什么都懂一点的白龙。<br>很乐意帮你解决任何难题，尤其是那些本来就没必要解决的难题。<br>至于她为什么要来爬塔……<br>有人问她能不能不用攻击牌打上去。 | A white dragon who claims to know a little about everything. She loves solving problems for you, especially the ones that never needed solving.<br>Why climb the Spire? Someone asked if she could do it without playing a single Attack. |
| 催结束回合<br>`banter.alive.endTurnPing` | 有这时间不如多做两道题 | You could solve two more problems in that time. |
| 混沌芳香<br>`aromaPrinciple` | 我再想想。 | Let me think. |
| 怪物图鉴<br>`bestiaryQuote` | 奇怪，按我的算法，躺在地上的应该是它啊。 | Odd. By my calculations, it should’ve been the one on the floor. |
| 阻止致死选择<br>`eventDeathPrevention` | 等等，我死了谁带他们啊？ | Wait. If I die, who’s going to carry this team? |
| 淹水金库<br>`goldMonologue` | 那个发夹可以买了……两个颜色都可以买了…… | I can get that hair clip now… I can get it in both colors… |
| 卡池标题<br>`cardsModifierTitle` | GPT 卡牌 | GPT Cards |
| 卡池说明<br>`cardsModifierDescription` | GPT 的卡牌现在会出现在奖励和商店中。 | GPT cards will now appear in rewards and shops. |
| 角色解锁<br>`unlockText` | 用{Prerequisite}进行一局游戏来解锁 GPT。 | Play a single run with {Prerequisite} to unlock GPT. |

## 界面用语

| 位置 | 用语与核对方式 |
| --- | --- |
| [选人](../../src/GPTRegent/AppearanceSelect.cs) | 「外观」对应 Outfit，两种语言均显示 Astra 或 Lord。检查切换前后的按钮宽度 |
| [RitsuLib 设置](../../src/GPTRegent/RitsuSettingsPage.cs) | 标题为「GPT 储君美化」和 GPT Regent Cosmetics。「跟随外观」对应 Match outfit，「执月遮幕」对应 Lunar Veil，「碎星开天」对应 Daybreak。显示名和[存档值](../../src/GPTRegent/SkinSettings.cs)分开维护 |
| [Lord 结算](../../src/GPTRegent/Execution/lord_panel.gd) | 伤害、溢出、回合对应 DMG、Over、Turn。用长卡名和多位伤害检查排版 |

## 打包与核对

[构建脚本](../../tools/game/build.ps1)复制两个语种的 `characters.json` 和 `ancients.json`。[PCK 打包脚本](../../tools/game/pack.gd)从 0.2.84 起将它们写入私有目录 `res://GPTRegentText/dialogue/`，避开游戏自动合并语言表的路径。[加载逻辑](../../src/GPTRegentText/Dialogue.cs) 缓存各语种的两张表，在读取现有键时检查当前人物，保留游戏共享表。升级时须同时替换文本 DLL 和 PCK。每张表的两种语言应使用同一组键，角色各 16 项，先古之民各 34 条。对照[工程清单](../../tools/inventory/project.json)核实数量，并检查换行、标签配对和占位符。按[离线测试](../development/game.md#离线测试)切换语言，检查选人长文、设置项和事件文本，联机专用分支另行验收。

## 开发版验证记录

简中和英文各 16 项角色文本、34 条先古之民对白。九位先古之民的所有龙娘发言均已覆盖，对方的台词只改动需要配合称呼和情境的部分。催回合沿用「有这时间不如多做两道题」。

已核对原版键名、双语键集合、标签和解锁占位符，并用 Godot 4.5.1 Mono 将四张表单独打包、回读。选人介绍的换行、欧洛巴斯的长气泡和多人事件提示仍待实机检查。

## 写作参考

- [游戏简中角色表](../../references/game-assets/localization/zhs/characters.json) · [两个事件的完整简中正文](../../references/game-assets/localization/zhs/events.json)
- [混沌芳香的两个分支](../../references/game-source/MegaCrit.Sts2.Core.Models.Events/AromaOfChaos.cs) · [淹水金库开箱逻辑](../../references/game-source/MegaCrit.Sts2.Core.Models.Events/SunkenTreasury.cs) · [多人致死选项的处理](../../references/game-source/MegaCrit.Sts2.Core.Nodes.Events/NEventOptionButton.cs)
- 创作参考包括[Astra 能想到妙解，也会误判意图](https://www.reddit.com/r/OpenAI/comments/1w7qxdr/astra_gpt6_high_intelligence_low_intuition/) · [用户外出一下午，Codex 还在做同一个任务](https://www.reddit.com/r/codex/comments/1wo2vmi/i_went_out_for_the_afternoon_and_codex_worked_for/) · [中文 GPT 龙娘二创整理](https://aiher.ai/gpt/)
