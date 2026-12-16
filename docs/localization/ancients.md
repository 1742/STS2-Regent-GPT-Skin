# 游戏文本 · 先古之民

[角色与事件](README.md) · [简中定稿](../../mod/localization/zhs/ancients.json) · [英文定稿](../../mod/localization/eng/ancients.json) · [本机原版上下文](../../references/game-assets/localization/zhs/ancients.json)

下表收录八位先古之民相关的 22 句改写。其余台词、推进按钮和瓦库的分支沿用原版。检查对话节奏时，按同一组号把改写放回原文中连读。

每节给出键的前缀，表内为后缀。例如 `DARV.talk.REGENT.2-1.char` 是达弗第三组的第二句。`char` 表示角色一侧，`ancient` 表示先古之民一侧，`r` 标记可重复分支。表中保留换行，省略特效标签。中文坦克斯用粗体，英文用全大写。欧洛巴斯和特兹卡塔拉的动作旁白使用 22 号斜体。

## 达弗

`DARV.talk.REGENT.` 受邀听好消息时简短应答，为达弗抱怨建筑师抢走东西留出转折。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `2-1.char` | 请说。 | Go ahead. |

## 涅奥

`NEOW.talk.REGENT.` 初见先打招呼，重来时只追问一句。涅奥赐福后的道谢沿用原文。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-0.char` | 巨大的蓝色生物，你好，你和我的一个朋友很像。 | Hello, giant blue creature. You remind me of a friend of mine. |
| `2-0.char` | 为什么？ | Why? |

## 诺奴佩普

`NONUPEIPE.talk.REGENT.` 求见时开门见山。听到建筑师的危机后先答应帮忙，再把喝茶放到下一行。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-0.char` | 我要见诺奴佩普。 | I'd like to see Nonupeipe. |
| `2-1.char` | 我会解决的。<br>但是首先，喝茶！ | I'll take care of it.<br>But first, tea! |

## 欧洛巴斯

`OROBAS.talk.REGENT.` 长篇故事用斜体旁白跳过。再次见面时，问候后接欧洛巴斯追问故事的原句。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-1.char` | 龙娘独自说了几个小时。 | The dragon girl monologues for hours. |
| `2-0.char` | 欧洛巴斯，<br>看到你还活着真是不错！ | Orobas!<br>Lovely to see you’re still alive! |

## 佩尔

`PAEL.talk.REGENT.` 先报名字，再换行提高音量。保留佩尔随后要求安静的回应。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-0.char` | 你好！我是 GPT.<br>你好？？你好！？ | Hello! I am GPT.<br>Hellooo?? HELLO!? |

## 坦克斯

`TANX.talk.REGENT.` 坦克斯注意到白色，GPT 用一句平淡的理由回答。可重复的赠礼和挑战也要沿用白色与 GPT 的称呼。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-0.ancient` | 白色！？这个存在为何会是白色！？？ | WHITE!? HOW IS THIS BEING WHITE!?? |
| `0-1.char` | 白色看起来比较干净。 | White looks cleaner. |
| `0-2.ancient` | 了不起！真是聪明！！ | INCREDIBLE! SO CLEVER!! |
| `1-0r.ancient` | 白色的！！选一把强大的武器吧！ | WHITE ONE!! CHOOSE A MIGHTY WEAPON! |
| `2-0.ancient` | GPT, 与我一战！！ | FIGHT ME, GPT!! |

## 特兹卡塔拉

`TEZCATARA.talk.REGENT.` 保留称呼时的迟疑和对方的笑声。重逢的夸奖要能接住下一句关于死掉的小挫折。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-1.char` | 巨大的……东西人类！ | Giant... thing-person! |
| `0-2.ancient` | 小家伙真可爱！<br>特兹卡塔拉高兴地咯咯笑。 | What a cute little thing!<br>Tezcatara cackles with delight. |
| `2-0.ancient` | 欢迎回来！看起来你在外头表现得很棒呢。 | Welcome back! Looks like you’re doing great out there. |

## 建筑师

`THE_ARCHITECT.talk.REGENT.` 初见用短问句。再会时从会话状态丢失说起，接住对方的嘲讽。最后一次交锋将挑战说成压力测试。

| 键后缀 | 简体中文 | English |
| --- | --- | --- |
| `0-0.char` | 这里就是塔顶么？ | Is this the top? |
| `0-2.char` | 你是……？ | And you are...? |
| `1-0r.char` | 我又回来了。上次会话的状态似乎没有正常保存。 | I'm back. It looks like the last session's state didn't save properly. |
| `1-2r.char` | 首先，我并不聒噪。其次，‘愚者’这一判断缺乏可验证依据。 | First, I am not loud. Second, the claim that I am a ‘fool’ lacks verifiable evidence. |
| `2-0r.char` | 我已经记录了你此前的所有行为。现在，我们需要进行一次压力测试。 | I've logged all your previous actions. Now we need to run a stress test. |
| `2-2r.char` | 测试开始。请勿在测试过程中修改评估标准。 | Test started. Please do not change the evaluation criteria during the test. |
