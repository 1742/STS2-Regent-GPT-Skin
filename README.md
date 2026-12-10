# GPT 龙娘 · 储君皮肤

已安装 0.2.48。王国资产用星眸，创世纪用神性觉醒，月面射击用暗面。[新版实机截图](assets/game/0.2.48/overview.jpg)。人物、手牌、篝火和商店悬停框统一缩至原来的 70%，位置移近龙娘。四档血量、26 张手牌及两处各八张日常插画已单人离线复测。[缩放前后实机对照](assets/game/0.2.47/index.html) · [测试记录](docs/09-game.md)。

2026-12-10 卡面已整理为[95 张选版总览](assets/cards/selected/overview.jpg) · [逐牌原图](assets/cards/selected/README.md) · [可搜索画廊](assets/cards/selected/gallery.html) · [设计记录](docs/15-card-plan.md)。储君池 91 张，衍生 4 张。《新生之喜》选定 v005。共享《碎屑》沿用原版。已接入游戏。[95 张实机套框画廊](assets/game/0.2.43/index.html) · [战斗手牌](assets/game/0.2.43/hand.png)。

《杀戮尖塔 2》角色外观 Mod，目标是让 GPT 龙娘以君王身份呈现储君的群星主题，保留原版玩法。参考米浴发布的 [Claude 大小姐愚者皮肤](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。项目名称和发布范围尚未定稿。

## 当前状态 · 2026-12-10

处决新增 Claude 提案[敕封星图 atlas/v001](assets/vfx/execution/atlas/v001/atlas.mp4)：战场转铜版星图，抬眼插入，敌人被测绘成星座后一刀划开图版、升天，定格海报。[关键帧](assets/vfx/execution/atlas/v001/beats.jpg)。用户放弃星图版画语法，留作对照。随后认可"近、远、近"结构，远景改为平面天体加合成光影，用户认可风格，漩涡改为右倾隧道已确认，[粗剪 structure/v005](assets/vfx/execution/structure/v005/cut.mp4) 统一碎屏画风、放大敌人；[structure/v006](assets/vfx/execution/structure/v006/cut.mp4) 抬眼特写改用 H3 视频，待确认。此前改试[固定远景剪影](assets/vfx/execution/wide/v001/wide.mp4)。战场碎开直接露出漩涡星空，龙娘悬浮、开天、坠地，始终保持同一机位。[抽帧](assets/vfx/execution/wide/v001/story.jpg) · [慢放](assets/vfx/execution/wide/v001/slow.mp4) · [制作记录](docs/11-battle-vfx.md#execution)。试剪待确认，尚未接入游戏。

旧路线留作对照。[平视起手](assets/vfx/execution/swing/v005/opening.mp4) · [起手脚本](docs/21-execution-opening.md) · [三段分镜](docs/20-execution-storyboard.md) · [五段试剪](assets/vfx/execution/cut/v001/full.mp4)。

**[0.2.43 普通包](assets/game/0.2.43/GPTRegent-0.2.43.zip)已安装。** 储君能量提示与牌面共用金色图标，星位序列和霸权已离线实测。 储君缩小时，化龙和复归的人形跟随缩小，白龙坠击与吐息保持正常比例。[十二组实机对照](assets/game/0.2.41/shrink.jpg)。

[商店和篝火](docs/12-room-poses.md)人物各缩小 10%，[帝皇蟹战斗](docs/09-game.md)跟随原版转身。单人离线验证通过，真实联机待测。

储君选人采用铜橙头像和 v014 动态日蚀圣所，保留 v012 环境，人物缩至 95%，小幅悬浮。不做星座彩蛋。已离线验证切人和重选。[实机录像](assets/game/0.2.39/select.mp4) · [接入记录](docs/13-character-select.md)。

[v005 原稿](design/select/background/v005/source.png) · [平涂对照](design/select/background/v009/compare.png) · [透明人物](design/select/background/v009/A-character.png) · [拆件建议](design/select/layer-plan.png)

[v006 收翼](design/select/background/v006/compare.png)、[v007 龙翼上提](design/select/background/v007/compare.png)和 [v008 分层重绘](design/select/background/v008/compare.png) 留作对照。v008 另有独立[日蚀圣所空景](design/select/background/v008/background.png)。

[v003 龙翼探索](design/select/background/v003/compare.png) · [无界面对照](design/select/background/v003/art.png)。拉远镜头，提高悬浮位置，用龙翼包裹身体。A 收翼沉眠，B 半展翼与碎星剑，C 收翼与水中龙影。留作对照，未接入。运行 `node design/select/preview.cjs --wings` 重建预览。

选人背景 [领主 v002 四稿](design/select/background/v002/compare.png) 参考角色设定 v001，改用碎星剑，探索加冕台、王城、阵前和日蚀圣所。[无界面对照](design/select/background/v002/art.png) · [深夜观星室 v001](design/select/background/v001/preview.png) 留作对照。均为静态构图候选，界面为近似叠图，尚未选定或接入。运行 `node design/select/preview.cjs` 重建本地对照图。

0.2.36 战斗界面 v005 已接入日落月升结束键、太阳抽牌堆、月牙弃牌堆和旋转消耗堆。[实机](assets/game/0.2.36/two.png) · [动图](assets/game/0.2.36/spin.gif) · [普通包](assets/game/0.2.36/GPTRegent-0.2.36.zip) · [实测](docs/09-game.md#piles-036)

0.2.35 将 Sol 和 Luna 费用角标简化为无天体的六瓣环，战斗计数器不变。[手牌对照](assets/game/0.2.35/compare.png) · [实测](docs/09-game.md#costs-035)

0.2.34 储君卡框选 B 香槟金，费用角标用 Sol 和 Luna 六瓣星环。单人实测覆盖双费用、零费和星辉 X 费。[六张卡](assets/game/0.2.34/cards.png) · [手牌](assets/game/0.2.34/hand.png) · [普通包](assets/game/0.2.34/GPTRegent-0.2.34.zip) · [接入记录](docs/09-game.md#frames-034)

0.2.33 统一了卡牌正文的能量和星星图标。[三张实机截图](assets/game/0.2.33/cards.png) · [接入记录](docs/09-game.md#inline-033)

[三版对照](assets/game/0.2.32/compare.png) · [实机动图](assets/game/0.2.32/counters.gif) · [录像](assets/game/0.2.32/combat.mp4) · [普通包](assets/game/0.2.32/GPTRegent-0.2.32.zip) · [实现与验证](docs/09-game.md#counters-032)

0.2.31 计数器试用 v002 B 掌心星象仪去底部计数点版（v007），留作对照。

[三版对照](assets/game/0.2.31/compare.png) · [实机动图](assets/game/0.2.31/counters.gif) · [录像](assets/game/0.2.31/combat.mp4) · [普通包](assets/game/0.2.31/GPTRegent-0.2.31.zip) · [实现与验证](docs/09-game.md#counters-031)

0.2.30 日地双盘 v006 试调亮度、大小和位置，保留 v004 A 两个纵环。720p 下放大 22%，太阳中心右移 20 px。单人实测通过，留作对照。

[原版与两版实机对照](assets/game/0.2.30/compare.png) · [录像](assets/game/0.2.30/combat.mp4) · [普通包](assets/game/0.2.30/GPTRegent-0.2.30.zip) · [测量记录](docs/09-game.md#counters-030)

0.2.29 能量和星星计数器采用 v004 A 日地双盘，保留两个纵环。独立离线档已验证出牌、得星、归零和多位数显示。卡牌费用图标未改。

[实机动图](assets/game/0.2.29/counters.gif) · [完整录像](assets/game/0.2.29/combat.mp4) · [四种读数](assets/game/0.2.29/states.png) · [普通包](assets/game/0.2.29/GPTRegent-0.2.29.zip) · [实现与验证](docs/09-game.md#counters-029)

0.2.28 [v001 C 冷脸头像和 B 龙角星徽](design/ui/v001/selected/preview.png)已接入，单人离线实测通过。[两版侧颜](design/ui/v003/compare.png)留作对照。

[战斗顶栏](assets/game/0.2.28/battle.png) · [地图](assets/game/0.2.28/map.png) · [普通包](assets/game/0.2.28/GPTRegent-0.2.28.zip) · [接入与验证](docs/09-game.md#ui-028)

0.2.27 多人手势选定 v003，离线猜拳和抓取检查通过，真实联机待测。

[手势](assets/game/0.2.27/hands.png) · [抓取](assets/game/0.2.27/grab.png) · [普通包](assets/game/0.2.27/GPTRegent-0.2.27.zip)

0.2.26 已接入商店 v002 托肘思考、篝火 v001 坐姿取暖和四种多人手势。已在离线档检查场景和原生手势节点，真实联机待测。

[实机片段](assets/game/0.2.26/rooms.mp4) · [三幕光照](assets/game/0.2.26/light.png) · [手势](assets/game/0.2.26/hands.png) · [实现与验证](docs/12-room-poses.md) · [普通包](assets/game/0.2.26/GPTRegent-0.2.26.zip)

0.2.25 用户选定待机清晰度 C。七类出牌和虚空形态无翼施法在自然收尾时对齐实时待机与星象仪。全动作、虚空形态、迫降与下砸、星尘四轮单人检查通过。放大后实时细线仍稍软。

[半速对照](docs/idle-actions.mp4) · [逐项截图](docs/idle-actions.png) · [特殊动作](docs/idle-special.png) · [实测记录](docs/09-game.md#returns-live) · [普通包](assets/game/0.2.25/GPTRegent-0.2.25.zip)

0.2.24 虚空形态接入[星翼 v001](docs/11-battle-vfx.md#void-wings)，保留两侧星尘。形态中施放能力牌时展开同一对翼。每对亮星表示一次免费出牌，最多显示四对。第一版确定的战斗特效均已接入。

[实战动图](assets/game/0.2.24/wings.gif) · [完整录像](assets/game/0.2.24/combat.mp4) · [实测记录](docs/09-game.md#void-live) · [普通包](assets/game/0.2.24/GPTRegent-0.2.24.zip)

0.2.23 [超质量体 v003 · 聚岩坍缩](docs/11-battle-vfx.md#supermassive)已接入。岩球持续吸收碎岩，缩成小黑洞后炸开。单人实测四组均为单次命中，保留原版结算，爆炸比扣血晚约 0.24 秒。

[实战动图](assets/game/0.2.23/mass.gif) · [完整录像](assets/game/0.2.23/combat.mp4) · [实测记录](docs/09-game.md#mass-live) · [普通包](assets/game/0.2.23/GPTRegent-0.2.23.zip)

0.2.22 [星尘 v001 · 背后逐星飞射](docs/11-battle-vfx.md#stardust)从第二发起使用实时握拳骨骼，呼吸、眨眼、头发、衣摆和尾巴继续播放。双敌 50 段和提前清场已实测。

[角色放大对比，左旧右新](assets/game/0.2.22/compare.gif) · [50 段实录](assets/game/0.2.22/stardust-50.mp4) · [实测记录](docs/09-game.md#stardust-live) · [普通包](assets/game/0.2.22/GPTRegent-0.2.22.zip)

超质量体离线稿保留较长蓄势，可切回 v002 地爆天星。[交互预览](design/GPT-supermassive-v003.html) · [三档对照](assets/vfx/supermassive/v003/growth.gif)

[月面射击 v003 A 贯穿月环](docs/11-battle-vfx.md#lunar)已接入，银紫月面按实际攻击连射。零段、单段、升级四段和提前击杀通过离线实测。

[四段实机动图](assets/game/0.2.20/lunar.gif) · [半速](assets/game/0.2.20/slow.mp4) · [完整实录](assets/game/0.2.20/combat.mp4) · [普通包](assets/game/0.2.20/GPTRegent-0.2.20.zip) · [实测记录](docs/09-game.md)

[辐射 v001 脉冲星](docs/11-battle-vfx.md#radiate)沿用恒星脉冲 v003 的波面和残影，可[切换中心与段数](design/GPT-radiate-v001.html)。已选定并接入，按实际攻击逐波触发。

**0.2.19** 七星落点在敌人脚下附近前后错开，保持七段节奏。 [七星 v006 七轨落星](docs/11-battle-vfx.md#seven-stars)按实际攻击落星，后一击震碎前一簇。已验证双敌、升级、途中击杀及提前结束。

[实机动图](assets/game/0.2.19/seven.gif) · [完整实录](assets/game/0.2.19/combat.mp4) · [半速](assets/game/0.2.19/slow.mp4) · [普通包](assets/game/0.2.19/GPTRegent-0.2.19.zip) · [实测记录](docs/09-game.md)

两张仆从攻击已接入[白星 Dot 俯冲](docs/11-battle-vfx.md#minion-study)。仆从捐躯沿用通用格挡。三张号令沿用响指，其他技能、能力和被动不追加特效。已接入内容保留。见[第一版范围](docs/11-battle-vfx.md#first-release)。

**0.2.17 记录。** 辐射已在离线单人验证四段、升级八段、途中击杀和跨回合零段。

[实录](assets/game/0.2.17/combat.mp4) · [八段动图](assets/game/0.2.17/radiate.gif) · [半速](assets/game/0.2.17/slow.mp4) · [普通包](assets/game/0.2.17/GPTRegent-0.2.17.zip) · [实测记录](docs/09-game.md)

**0.2.15 记录。** 君王之剑接入碎星 v002、暖白铸造 v002、银白出剑 v004 和追踪之刃次元斩 v003。累计铸造 15、30、50、70 时依次增至五剑。剑圣重放保留每次伤害，一次出牌只播一轮拂袖与剑阵。

[实机精选](assets/game/0.2.15/highlights.mp4) · [完整实录](assets/game/0.2.15/combat.mp4) · [普通包](assets/game/0.2.15/GPTRegent-0.2.15.zip) · [实测与回退](docs/09-game.md) · [设计记录](docs/11-battle-vfx.md#blade-study)

**0.2.14 记录。** 仅手动打出防御类牌并直接给自己格挡时翻掌。翻掌与天球约在 0.16 秒同步到位。被动、跨回合和自动出牌得盾只播天球。

[左新右旧半速对照](assets/game/0.2.14/compare.gif) · [实战录像](assets/game/0.2.14/combat.mp4) · [普通包](assets/game/0.2.14/GPTRegent-0.2.14.zip) · [实测与回退](docs/09-game.md)

**0.2.13 记录。** 储君实际获得格挡时统一播放天球 v004。主动、被动和跨回合得盾共用，连续触发刷新同一层。铸造与君王之剑独立模型一起规划，本版未改。

[格挡实录](assets/game/0.2.13/combat.mp4) · [连续得盾半速](assets/game/0.2.13/guard.gif) · [普通包](assets/game/0.2.13/GPTRegent-0.2.13.zip) · [实测与回退](docs/09-game.md)

**0.2.12 记录。** 决胜一击、王者之拳、王者之踢共用白龙坠击 v011，对准选中的敌人。迫降和下砸仍覆盖敌阵。储君池 32 张攻击牌已接入 27 张。

[六次出牌实录](assets/game/0.2.12/combat.mp4) · [普通包](assets/game/0.2.12/GPTRegent-0.2.12.zip) · [实测与回退](docs/09-game.md)

**0.2.11 记录。** 霸权和葬送共用[白龙吐息 v007](docs/11-battle-vfx.md#breath)，保留战场背景，不加夜空。储君池 32 张攻击牌已接入 24 张。

[近远敌实录](assets/game/0.2.11/combat.mp4) · [近敌半速](assets/game/0.2.11/breath.gif) · [普通包](assets/game/0.2.11/GPTRegent-0.2.11.zip) · [实测与回退](docs/09-game.md)

**0.2.10 记录。** 新月长矛和天际钻头共用[螺旋星矛 v007](docs/11-battle-vfx.md#lance)。游戏版试加持续火花和贯穿空间切割。储君池 32 张攻击牌已有 22 张接入特效。

[24 段实录，隐藏展示牌](assets/game/0.2.10/drill24.mp4) · [末击慢放](assets/game/0.2.10/exit-slow.mp4) · [原界面完整实录](assets/game/0.2.10/combat.mp4) · [普通包](assets/game/0.2.10/GPTRegent-0.2.10.zip) · [验证与回退](docs/09-game.md)

**0.2.8 记录。** 星界脉冲和星灭共用[恒星脉冲 v003](docs/11-battle-vfx.md#pulse)。

**0.2.7 记录。** 光子切割与伽马爆破共用[空间切割 v001](docs/11-battle-vfx.md#rift)。轰击手动和跨回合自动打出均使用单颗陨石 v021。

[实战录像](assets/game/0.2.7/combat.mp4) · [伽马爆破半速](assets/game/0.2.7/gamma.gif) · [普通包](assets/game/0.2.7/GPTRegent-0.2.7.zip) · [验证与回退](docs/09-game.md)

**沿用 0.2.6 星光射击。** 用户选定[星光射击 v004](docs/11-battle-vfx.md#starlight)。明耀打击、太阳打击、如此甚好、引导之星、天穹之力已在独立离线档实测。天穹之力一次握掌，按实际段数沿不同轨迹发射。

[游戏实录](assets/game/0.2.6/combat.mp4) · [四发半速](assets/game/0.2.6/quad.gif) · [普通包](assets/game/0.2.6/GPTRegent-0.2.6.zip) · [实测与回退](docs/09-game.md)

**沿用 0.2.5 的白龙。** [下砸和迫降共用白龙坠击 v011](docs/11-battle-vfx.md#dragon)。两牌均无夜色，复归直接淡入实时待机。下砸利用原版施法时间入场，保留临时降力量。迫降仍用碎屑填满手牌。

[游戏实录](assets/game/0.2.5/combat.mp4) · [下砸半速](assets/game/0.2.5/crush.gif) · [普通包](assets/game/0.2.5/GPTRegent-0.2.5.zip) · [实测与回退](docs/09-game.md)。普通及升级下砸已在独立离线档验证。联机和快速模式尚未实测。

保留 [0.2.2 流星雨 v002](docs/11-battle-vfx.md#shower)。打击、陨星、彗星、碰撞轨迹、轰击共用单颗陨石 v021。防御保留 v004。

**上一版 0.2.0 已确认。** 新版十种主动作均已在单人离线战斗中实测。**[联机仍待实测](docs/09-game.md#multiplayer)**。 [完整录像](assets/game/0.2.0/combat.mp4) · [君王之剑](assets/game/0.2.0/sweep.gif) · [十种动作截图](assets/game/0.2.0/motions.png) · [安装包](assets/game/0.2.0/GPTRegent-0.2.0.zip) · [测试范围和重建](docs/09-game.md)

### 新版动作选型

**君王之剑人物动作选定 [v039 收臂拂袖直掌版](assets/character/rig/v039/preview/sweep.gif)。** 空闲手收至胸前后向斜下方甩开，掌指全程伸直，另一手继续托住星象仪。[手型对比](assets/character/rig/v039/preview/hand.gif) · [制作记录](docs/08-motion.md#v039)

**储君号令选定 [v033 响指召令](assets/character/rig/v033/preview/snap.gif)。** 三种仆从牌共用 [v036 前指遣使抬手版](assets/character/rig/v036/preview/high.gif)。保留 v034 轻挥和 v035 低位前指作对照。仆从表现另做。[高度对比](assets/character/rig/v036/preview/height.gif) · [制作记录](docs/08-motion.md#v036)

**已选定 v032「展臂觉醒」作为能力施放。** [原速](assets/character/rig/v032/preview/awaken.gif) · [战斗尺寸](assets/character/rig/v032/preview/battle-size.gif) · [制作记录](docs/08-motion.md#v032)。采用 A＋D，展臂时双翼显现，收翼后星象仪回掌。

**已选定 v031「双手调星」作为通用技能。** [原速](assets/character/rig/v031/preview/tune.gif) · [上身慢放](assets/character/rig/v031/preview/slow.gif) · [战斗尺寸](assets/character/rig/v031/preview/battle-size.gif) · [制作记录](docs/08-motion.md#v031)。托掌维持星象仪，另一手并指点亮星核、向上拨环。未加逐卡特效。

**已选定 v029「翻掌立盾」作为主动防御。** [原速](assets/character/rig/v029/preview/guard.gif) · [局部慢放](assets/character/rig/v029/preview/slow.gif) · [战斗尺寸](assets/character/rig/v029/preview/battle-size.gif) · [制作记录](docs/08-motion.md#v029)。v030 手型仅保留[对照](assets/character/rig/v030/preview/compare.gif)。未加逐卡防御特效。

**已选定 v028「握掌碎星」作为通用攻击动作。** [原速](assets/character/rig/v028/preview/crush.gif) · [局部慢放](assets/character/rig/v028/preview/slow.gif) · [战斗尺寸](assets/character/rig/v028/preview/battle-size.gif) · [制作记录](docs/08-motion.md#v028)。单体、群体和多段共用一次握掌，基础打击已接入 v021。

**已选定 v027「悬浮消散」作为新版死亡动作。** [视频](assets/character/rig/v027/preview/death.mp4) · [动图](assets/character/rig/v027/preview/death.gif) · [战斗尺寸](assets/character/rig/v027/preview/battle-size.gif) · [人物 Spine 包](assets/character/rig/v027/Spine-v027.zip) · [制作记录](docs/08-motion.md#v027)。[修补对照](assets/character/rig/v027/preview/repairs.png)。星象仪和白色星屑在预览中合成。保留[方案 D 跪地托星](docs/08-motion.md#v025)对照，

**已选定 v023 加大尾摆版作为新版受击，破盾共用。** [原速](assets/character/rig/v023/preview/hurt.gif) · [慢放对照，左 v022 右 v023](assets/character/rig/v023/preview/compare.gif) · [战斗尺寸循环](assets/character/rig/v023/preview/battle-size.gif) · [制作记录](docs/08-motion.md#v023)。基于 v021 待机，预览合成 v004 星象仪。

基础动作包括待机、受击、死亡。破盾共用受击，胜利不做独立动作。[动作分类与映射表](docs/10-card-motion.md)覆盖 91 张储君牌、5 张固定衍生或状态牌，另列 66 张无色池回退。单体与群体攻击已合并。当前规划 10 种主动作，已全部选定。三张号令牌共用一个动作，三张仆从牌共用另一个动作。储君池中 15 张共用翻掌立盾。25 张共用双手调星，16 张共用展臂觉醒。其他特殊牌以后再考虑。长处决另计。

**掌心物件已选定八环星象仪，两主六辅。** [托掌待机](assets/character/orrery/v004/preview/idle.gif) · [星象仪放大](assets/character/orrery/v004/preview/detail.gif) · [选型与参数](docs/02-celestial-art.md#orrery-v004)。

**新版已选定 [battle/v016 立绘](assets/character/battle/v016/source/idle.png) 和 [rig/v021 待机](assets/character/rig/v021/preview/idle.gif)。** 后续动作以这套骨骼为基础。[Spine 包](assets/character/rig/v021/Spine-v021.zip) · [Claude 对照](references/v021-claude.gif) · [与 v020 对照](assets/character/rig/v021/preview/compare.gif) · [制作与验证](docs/08-motion.md#v021)。

保留 rig/v019、v020 作待机对照。rig/v018 对应旧稿 battle/v014。详见[立绘选型](docs/01-character.md)与[动作记录](docs/08-motion.md)。

### 历史版本

**0.1.9 · 白色星屑。** 保留 v015 跪姿。人物化为大量白色星屑，向上飞散并逐渐熄灭。普通速度约 3.75 秒。日常动作和攻防特效不变。[实战动图](assets/game/0.1.9/death.gif) · [左旧右新对照](assets/game/0.1.9/compare.mp4) · [完整录像](assets/game/0.1.9/combat.mp4) · [普通安装包](assets/game/0.1.9/GPTRegent-0.1.9.zip) · [实测记录](docs/09-game.md)

**0.1.8 · 暖金粒子。** 储君死亡时松臂、单膝跪地、撑地，随后化为暖金粒子。沿用 v015 裙摆，移除死亡演出的外围星图和光环。日常动作仍用 v010，保留原打击、防御特效和卡面。[实战动图](assets/game/0.1.8/death.gif) · [完整录像](assets/game/0.1.8/combat.mp4) · [普通安装包](assets/game/0.1.8/GPTRegent-0.1.8.zip) · [实测记录](docs/09-game.md)

**0.1.7 · 受击。** 使用 battle/v012、rig/v010，保留 v007 响指和原有攻防特效。实际掉血时播放受击，完全格挡不触发。连续命中按结算逐次响应。[普通安装包](assets/game/0.1.7/GPTRegent-0.1.7.zip) · [完整实战](assets/game/0.1.7/combat.mp4) · [半速对照](assets/game/0.1.7/slow.gif) · [实测记录](docs/09-game.md) · [本地动作预览](design/GPT-hurt.html)

**0.1.6 · 储君打击播放 rig/v007 响指**。[安装包](assets/game/0.1.6/GPTRegent-0.1.6.zip) · [实战半速](assets/game/0.1.6/slow.gif) · [近处录像](assets/game/0.1.6/near/combat.mp4) · [远处录像](assets/game/0.1.6/far/combat.mp4) · [实测记录](docs/09-game.md)

采用 battle/v012 与用户选定的 [v007](assets/character/rig/v007/Spine-v007.zip)。打击播放单次 snap，待机持续，防御只播放原有特效。沿用原版卡面。该版本已由 0.1.7 替换。

[版本组合与文件校验值](assets/catalog.json)随 Git 保存。安装包、原画、拆件和录像只保存在本地，换机器时需另行恢复。详见[项目结构](docs/06-project-layout.md)和[重建步骤](docs/09-game.md#重建当前版本)。

### 旧版与选型记录

[rig/v008 单次与连发](design/GPT-snap-motion.html) · [左右对照动图](assets/character/rig/v008/preview/compare.gif)。v008 仅供本地对照。

[方案 B 肩侧响指四格](assets/character/motion/snap/v001/sequence.png) · [早期 A/B 姿势对照](design/GPT-snap.html)。

**本地动作选型** · [方案 A 抬手敕令四格](assets/character/motion/command/v001/sequence.png) · [逐帧与慢放](design/GPT-command.html) · [制作记录](docs/08-motion.md)。以 v012 抱胸为起点，仅画上半身关键姿势，未拆件、未接入游戏。

**0.1.5 的打击星轨沿用预览曲线，允许卡面短暂遮挡。** [实战录像](assets/game/0.1.5/combat.mp4) · [半速动图](assets/game/0.1.5/slow.gif) · [安装包](assets/game/0.1.5/GPTRegent-0.1.5.zip) · [接入与实测](docs/09-game.md)

角色使用 [v012 灰紫眼立绘](assets/character/battle/v012/source/idle.png) 和 rig/v006。战斗中只播放 12 秒抱胸待机，沿用原版卡面。近、远目标打击和连续防御已在独立离线局验证。[播放待机](design/GPT-idle.html) · [Spine 拆件包](assets/character/rig/v006/Spine-v006.zip)

[本地攻防预览](design/GPT-combat.html)保留打击 v005 与防御 v004 的设计时序，按 V 可切换历史版本。旧版游戏随实际结算压缩起手。[制作记录](docs/02-celestial-art.md)

[攻防特效 v003 静态选型](design/GPT-vfx-v003.html)保留「平涂作图弧」与「夜空裁片」两套探索。

### 前期立绘与旧版实测

前期试稿 [v011](assets/character/battle/v011/source/idle.png) 以 v007 为底，用 ImageGen 画三分之四朝右的脸和 v006 风格的整套头发，再局部合成。[全身对照](assets/character/battle/v011/preview/full.png) · [与 Claude 对照](assets/character/battle/v011/preview/compare-300.png) · [切换战斗预览](design/GPT-battle-preview.html?v=v011)。用户不采用 v010 的脸。v011 已选定，调色后用于 v012。

[v008 分层 SVG](assets/character/battle/v008/source/idle.svg)是按 v007 编码重绘的试稿。可看[原图与矢量对照](assets/character/battle/v008/preview/compare.png)、[战斗尺寸](assets/character/battle/v008/preview/battle.png)和[重建说明](docs/01-character.md)。未替换游戏立绘。

[v007 细化试稿与 v006、Claude 的战斗对照](assets/character/battle/v007/preview/compare.png)已完成。可看[立绘大图对照](assets/character/battle/v007/preview/detail.png)或[切换战斗预览](design/GPT-battle-preview.html?v=v007)。尚未接入游戏。

[v006 实战背景对照](assets/character/battle/v006/preview/compare.png)将 v003、双臂调色后的 v006 与 Claude 并排展示。可在[战斗预览](design/GPT-battle-preview.html?v=v006)切换版本。v006 仅为静态试稿。

[三版立绘对照](assets/character/battle/v005/preview/compare.png)包含 v003 原图、v004 无描边平涂和 v005 平涂细化。后两版为试稿，尚未接入游戏。

旧版 0.1.2 使用 [battle/v003 平视抱胸立绘](assets/character/battle/v003/source/idle.png) 和 rig/v005 的 12 秒待机。已在储君战斗中验证打击和防御期间持续待机。[实机新旧对照](assets/character/rig/v005/combat/compare.png) · [录像](assets/character/rig/v005/combat/combat.mp4) · [安装包](assets/character/rig/v005/combat/GPTRegent-v005.zip) · [接入记录](docs/09-game.md)

旧版「星陨」打击 v002 与「双弧定星」v001 使用 v005 平视待机。[待机预览](design/GPT-idle.html) · [旧版推掌](design/GPT-idle.html?v=v004) · [08 动作记录](docs/08-motion.md) · [基础特效](docs/02-celestial-art.md)

## 首轮范围

先做一个角色主包，沿用原版卡面。已用打击和防御验证两种星图演出。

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
| 查询新版逐牌动作、生成牌、能力常驻与处决分类 | [10 储君动作映射](docs/10-card-motion.md) |
| 规划战斗特效重做、事件归属和验证顺序 | [11 战斗特效实施计划](docs/11-battle-vfx.md) |
| 商店、篝火、多人选遗物和猜拳 | [12 非战斗动作与手势](docs/12-room-poses.md) |

## 早期设定与参考工具

1. [用户角色设定](design/GPT-Redesign.png)是造型依据，忽略武器。
2. [战斗概念图](design/GPT-StarChart-concept.png)是 AI 生成探索，展示掌中星与天龙座。姿势、画风和星图仍可调整。
3. [战斗尺寸对照](design/GPT-scale-study.html)将原稿、Claude 实机截图和 GPT 概念图按高度比较。
4. [Spine 拆件册](design/rig-study.html)可查贴图、骨骼、插槽和动作事件。

以上链接依赖本地文件。换机器后按 [恢复说明](docs/05-workflow.md) 检查，Git 克隆不会带齐图片和参考资源。

## 给新对话的简短交接

> 请先读根目录 README 和当前任务相关的专题。我们在做储君的 GPT 龙娘皮肤，银黑礼服、长角、藏翼、君王气质，以古典天文手稿和数学作图表现群星。忽略原设定武器。新版采用 battle/v016、rig/v021 待机、rig/v023 受击和 orrery/v004 星象仪，通用攻击选定 v028，主动防御选定 v029，通用技能选定 v031，能力施放选定 v032，储君号令选定 v033，仆从执行选定 v036，破盾共用受击，死亡选定方案 C（v027），保留方案 D 对照，逐牌规划见专题 10。君王之剑选定 v039。已安装 0.2.24 普通包，虚空形态使用常驻星翼 v001，超质量体使用聚岩坍缩 v003，星尘使用背后逐星飞射 v001，月面射击使用贯穿月环 v003 A，七星使用七轨落星 v006，辐射使用脉冲星 v001，仆从攻击共用白星 Dot 俯冲，格挡统一按实际获得播放 v004，仅手动直接自保时翻掌，霸权和葬送共用白龙吐息 v007，不加夜空，两张穿刺共用螺旋星矛 v007，三张锤击共用 v007，星界脉冲和星灭共用恒星脉冲 v003，两张空间切割共用 v001，五张星光射击共用 v004，决胜一击、王者之拳、王者之踢与下砸、迫降共用白龙 v011，五张单颗陨石共用 v021，流星雨用 v002，十种动作已在独立离线档验证，实测见专题 09。新增资产按专题 06 管理版本。

文档中的“已确认”指用户明确表达的方向，“已解析”指本地文件或代码证据，“建议”仍可讨论。每次有关键决定时，在对应专题更新依据和结果。
