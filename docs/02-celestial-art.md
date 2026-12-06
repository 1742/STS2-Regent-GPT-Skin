[项目入口](../README.md) · [角色设定](01-character.md)

# 星图与演出语言

## Orrery v004

用户选定 [v003 对照](../assets/character/orrery/v003/battle.gif)右侧的八环两主六辅。v004 单独归档同一方案，造型和运动不变。[掌心待机](../assets/character/orrery/v004/preview/idle.gif) · [放大](../assets/character/orrery/v004/preview/detail.gif)。

中央暖白四芒星始终清晰可见。两条亮主环各带一颗星点，六条辅环使用较暗的金色和灰紫色短弧。各环独立倾转，缺口沿环移动。按身高约 300 像素的预览尺度，外径约 50 像素。星核位于掌心上方约 34 像素，跟随延迟 0.09 秒，另有 4 秒一轮的轻微浮动。

当前是 rig/v021 离线合成，未修改骨骼或游戏包。保留 v021 对照帧后，运行 `node tools/vfx/orrery.mjs --compare`，再运行 `python tools/vfx/orrery-selected.py` 导出选定稿。两张动图均为 24 秒循环。

## 打击 v005 · 背后定星

[实战预览](../design/GPT-combat.html) · [打击视频](../assets/vfx/strike/v005/strike.mp4) · [与第一版半速对照](../assets/vfx/strike/v005/versions.gif) · [攻防交替](../assets/vfx/compare/v005/compare.mp4)

用户要求回到第一版打击风格，取消平涂，从背后发星，加强命中，参考当前防御配色。试作复用 v001 的双弧、断线和刻度。四芒星在后发旁亮起，沿月白与灰紫弧线上升再俯冲。命中时主弧变宽，交点闪光，淡金短射线和断环向外扩散。防御继续用 v004。

使用 v012 立绘与 rig/v006 的连续待机。静态背景预览在每段 0.60 秒起星，1.20 秒命中，与历史版命中时刻对齐。按 V 可从默认版切到 v001，旧版仍使用当时的立绘。[游戏版 0.1.5](09-game.md)已经接入，沿用预览曲线，按原版结算压缩起手，允许卡面遮挡星轨，见[实战录像](../assets/game/0.1.5/combat.mp4)。

运行 `node tools/vfx/strike.mjs` 和 `node tools/vfx/compare.mjs` 重建。依赖 v006 的 export、v005 的 combat/idle.png 和本地 rig-analysis。另有 v001 视频时可用 `node tools/vfx/compare-strikes.mjs --v005` 生成上下对照。

## v004 动态试作 · 裂隙星落与天球改色

[实战预览](../design/GPT-combat.html?version=v004) · [打击](../assets/vfx/strike/v004/strike.mp4) · [防御](../assets/vfx/guard/v004/guard.mp4) · [交替](../assets/vfx/compare/v004/compare.mp4)

用户指定背后裂隙、星体升空、拖尾俯冲和命中爆炸。防御沿用第一版并调整蓝色。当前试作选用带环星体、月白亮面、灰紫暗面和淡金轨道，配色与时长待确认。v003 已用于静态选型，因此动态版编号为 v004。

用 v012 立绘给内置 ImageGen 参考配色和造型，得到[参考图](../assets/vfx/strike/v004/reference.png)。按大色块分别重绘为[裂隙](../tools/vfx/rift/tear.svg)、[星体](../tools/vfx/rift/planet.svg)、[星壳](../tools/vfx/rift/shell.svg)和[星芒](../tools/vfx/rift/flash.svg)。运行时只读 SVG。尾迹沿星体路径生成，星壳、轨道和星芒分开运动。防御复用第一版的前后层、形状和时序，同步改人物受光及地面投影。

沿用 v005 实战截图作背景，角色逐帧播放 rig/v006 的 idle_loop。敌人和界面静止。每段长 3 秒，打击在段内 0.60 秒裂开，约 0.74 秒星体升空，1.20 秒命中。起手比旧版提前 0.40 秒，便于对齐命中帧。按 V 可比较同一时间的不同版本，旧版使用当时的立绘。尚未验证实机能否提供这段提前量，未修改游戏包。

在根目录分别运行 `node tools/vfx/strike.mjs --v004`、`node tools/vfx/guard.mjs`、`node tools/vfx/compare.mjs --v004`。需要 v006 的 export、v005 的 combat/idle.png 和本地 rig-analysis 依赖。改用 `--v002` 重建上版，旧打击与交替可用 `--v001`，最早的防御用 `--legacy`。已生成的媒体按资产表留在本地。

<details><summary>ImageGen 参考图提示词</summary>

Use the supplied character solely as a palette and flat shape style reference. Draw a clean square 2D fantasy game VFX reference sheet with three isolated motifs on plain charcoal grey, no character, no text. Strict flat vector-like cut paper silhouettes, large clean shapes, NO outlines, NO painterly marks, no gradients, no glow or fine engraving. Match her warm grey lavender, aubergine black, ivory, pale champagne gold. LEFT HALF: one tall jagged vertical tear in the fabric of space opening to a deep plum starry sky. Asymmetric folded ivory and lilac edges like her angular skirt panels, a few large four-point stars inside, a simple curved golden orbit crossing the opening. UPPER RIGHT: a substantial spherical celestial body, a stylized eclipsed planet with broad ivory sunlit crescent, dark violet shadow, a thin oblique gold Saturn ring passing behind then in front, single bright four-point star. LOWER RIGHT: that planet exploding into a striking angular ivory four-point starburst with a few large broken crescent shell pieces, detached gold orbital arcs and purple diamonds. Make each motif iconic and readable at 60px. Plenty of space separating the three.

</details>

## 2026-12-04 · v003 静态选型

[对比页](../design/GPT-vfx-v003.html)按 [Claude 简报](../agent-mails/2026-12-04-vfx-v003-brief.md)制作。A 用作图圆和银弧，B 用星图新月和浑天仪。两套共用星裂。打击、防御可分别选，尚未定稿。以下旧版演出保留供回看。

在仓库根目录运行 `node tools/vfx/stills.mjs`，使用本机已有的 Spine 和 Canvas 依赖重建 [样张及 SVG](../design/vfx-v003/)。全部特效直接绘制。沿用 v002 截图的背景修补方法，替换为 v006 骨架。固定姿态调整头和尾，起手与打击在渲染后局部移动虹膜，防御保留原眼位。眼位修正依赖当前姿态，换立绘或姿态后需重定位。

五张 720p 样张通过双方血条和敌方意图区域的逐像素检查。灰度拼图左 A 右 B，上打击下防御。伤害数字、其他敌人体型和动态遮挡未验证。未改游戏包。

用户希望以早期天文学家的手绘研究手稿联系群星与 GPT 的数学属性，同时保持华丽。暂用「银龙与群星」指代这一方向，发布名未定。

## 当前方案 · 2026-12-04

用户决定保持抱胸待机，暂停其他动作，先做基础特效。以下选牌、构图和参数均为建议，尚未实装。后文抬指分镜留作以后参考。

### 打击 v002 · 星陨

[实战预览](../design/GPT-combat.html?mode=strike&version=v002) · [全场视频](../assets/vfx/strike/v002/strike.mp4) · [命中画面](../assets/vfx/strike/v002/peak.png) · [透明图集](../assets/vfx/strike/v002/atlas.png)

用户希望试一版更华丽的打击，保留 v001 供比较。当前试作用内置 ImageGen 生成原创透明图集，未使用 Claude 的贴图。黄铜星盘在身前展开，蓝白彗尾随弧线弯曲。约 0.20 秒命中，星爆、断环和碎片分别退场。星爆短暂遮住敌人，截图中的意图和血条单独叠回前景。尚未验证与原版斩击、伤害数字的叠放效果。

在单独打击或攻防交替模式下按 V 切换版本，保留时间和速度。暂停并点「看峰值」可对照同一帧。防御仍为 v002。两版都只播放 v005 的 idle_loop。

[半速同步对照](../assets/vfx/strike/v002/versions.gif)上方为 v002，下方为 v001。两版视频齐备后，运行 `node tools/vfx/compare-strikes.mjs` 重建。

运行 `node tools/vfx/strike.mjs --v002` 和 `node tools/vfx/compare.mjs --v002` 重建星陨。需要本地原始 atlas.png、v005 资源及 rig-analysis 依赖。图集需单独备份，重新生图可能改变裁切位置。绘制和取样见 [starfall.mjs](../tools/vfx/starfall.mjs)。

<details><summary>图集生成提示词</summary>

Create a single square transparent RGBA 2x2 VFX sprite atlas for a lavish hand-painted fantasy card game. Exactly four isolated large sprites, each centered inside its own equal square quadrant with generous transparent gutters and all tips contained. No grid, text, labels, characters, border, landscape or background. Cohesive art direction: antique celestial copperplate engravings rendered with bold expressive ink brush shapes, luminous ivory, rich antique gold leaf, glacial cyan, deep indigo ink shadows, sharp graphic silhouettes with fine etched hatching. Strong value contrast. TOP LEFT: a perfectly front-facing circular ornate astronomical volvelle, concentric broken graduated brass rings, elaborate compass rose and tiny engraved stars, open transparent gaps between the filigree bands, centered. TOP RIGHT: a single horizontal blazing blue-white comet travelling RIGHT, brilliant diamond-shaped head at 80% width, spectacular long torn feathery ice blue and gold streaming brushstroke tail trailing to LEFT, horizontal axis through middle. BOTTOM LEFT: a huge violent asymmetric stellar impact explosion centered on a blinding four pointed ivory star, angular thick jagged ice-blue and navy ink splashes bursting outward like shattered porcelain, streaks of gold leaf and fine radial rays, tallest spike points diagonally up-right, dark negative gaps. BOTTOM RIGHT: a single broad dramatic curved crescent of shattered celestial clockwork sweeping from lower left through right to upper left, broken segments of a finely engraved gold and indigo astrolabe rim flying apart in a fan of sharp fragments and silver speed lines, hollow transparent center. All four separate sprites designed for animation and compositing. True transparent background.

</details>

### v005 实战对比与防御 v002

[统一预览](../design/GPT-combat.html?mode=compare&version=v002) · [星陨交替视频](../assets/vfx/compare/v002/compare.mp4) · [旧版交替视频](../assets/vfx/compare/v001/compare.mp4) · [平视版防御](../assets/vfx/guard/v002/guard.mp4)

防御 v002 沿用 v001 的经纬环、护面和时序，换用与打击相同的 v005 平视立绘、实战背景和显示比例。12 秒待机连续播放，第 1、4、7、10 秒依次触发防御、近处打击、防御、远处打击。暂停后切换单项模式可对照同一待机帧。旧入口仍可打开对应单项。预览未接入游戏结算。

在仓库根目录运行 `node tools/vfx/guard.mjs --v002` 生成防御 v002，运行 `node tools/vfx/compare.mjs --v002` 生成交替视频。三种模式共用 battle.mjs 与 effects.mjs，依赖 v005 的 export、combat/idle.png 和本地 rig-analysis。生成媒体只保存在本地。

### 打击动态试作 v001

[交互预览](../design/GPT-combat.html?mode=strike&version=v001) · [全场视频](../assets/vfx/strike/v001/strike.mp4) · [近处命中](../assets/vfx/strike/v001/peak.png)

使用 rig/v005 平视版的实战截图和同版 idle_loop。12 秒内交替演示近、远目标。身前定星，目标处先显虚弧，银线扫到交点后展开弧面和四芒星。远处轨迹抬高，缩短亮尾。试作约 0.20 秒命中，0.72 秒内退场。敌人和界面静止，未叠加原版斩击或结算数字，实际时序待进游戏验证。

运行 `node tools/vfx/strike.mjs --v001` 重建，需要 v005 的 export、combat/idle.png 和本地 rig-analysis 依赖。加 `--still` 只生成近处命中图。旧版交替视频用 `node tools/vfx/compare.mjs --v001` 重建。

### 旧版防御动态试作 v001

[全场视频](../assets/vfx/guard/v001/guard.mp4) · [闭合画面](../assets/vfx/guard/v001/peak.png)

本地预览以 v004 实战截图补去静态人物，逐帧绘制同版 idle_loop。12 秒内演示四次，角色待机连续，场景、敌人和界面静止。定星移向朝敌一侧，经纬环分前后层，护面闭合时亮起金星。约 0.29 秒达到峰值，0.83 秒内消散。人物受光用渐变模拟。造型与节奏待确认，未接入格挡事件，游戏包未变。

在仓库根目录运行 `node tools/vfx/guard.mjs --legacy` 重建，需要 v004 的 export、idle-only/idle.png 和本地 rig-analysis 依赖。加 `--still` 只生成闭合图。

### 第一版画面

以[实机待机图](../assets/character/rig/v004/idle-only/idle.png)为比例参考。720p 下角尖到脚底约 205 px，记为 H。角色抱胸不动，面前凭空出现一颗四芒星，像在空中落下一枚制图针。以脚底中心为原点，向敌人偏 0.23H、向上 0.66H。图中约为 (367, 354)。平时留空，出牌才亮。以后换立绘只调挂点。

共用月银主线、古金短刻度、断续辅助弧和收尖笔触。720p 主线约 2 px，辅线约 1 px，起笔星直径 10–14 px。线下垫淡墨色，辉光只给星核。每段最多三枚刻度。

| 阶段 | 打击 · 双弧定星 | 防御 · 天球合拢 |
|---|---|---|
| 起笔 | 面前亮星，短切线指向实际目标 | 同一颗星向内拐，沿肩外侧描弧 |
| 展开 | 目标附近先露一截虚弧，主弧从角色向外扫，在目标躯干与虚弧相交。远距离只保留移动的亮线头与短尾 | 一条近竖直经线从身后绕出，倾斜纬线从腰前反向合围。球壳宽约 0.85H、高约 0.94H，中心在脚上方 0.52H |
| 反馈 | 命中时交点绽开约 26 px 冰白四芒星，刻度朝交点收紧 | 获得格挡时在朝敌一侧闭合，古金锁点亮一次，脸前断线 |
| 收尾 | 约 0.20 秒内弧线先退，交点最后熄灭 | 停约 0.08 秒，再用 0.24 秒分段淡出，无常驻护罩 |

普通速度先按打击约 0.15 秒、防御约 0.25 秒预演起笔到峰值。以实机命中和格挡反馈校准。若没有提前量，直接画交点或闭合帧。高速压缩起笔和余韵。特效不延迟结算。

### 接入和验收

1. 先在实战背景试播，提供单次、连播、慢放。用 Godot Node2D 分层绘制弧线、刻度和星点。防御前后层夹住 Body，攻击层按战场坐标定位。保持 idle_loop 连续。素材按专题 06 分 common、strike、guard 的 v001。
2. 本地源码中 StrikeRegent 另行请求 vfx/vfx_attack_slash，DefendRegent 调用 GainBlock。Skin.cs 只透明化原角色显示树，不能据此判断独立命中特效已隐藏。先录制原反馈，对照新效果。若斩击抢画面，验证能否仅替换本次打击的斩击，无法隔离就保留并减弱新交点。保留数字、盾标和音效。
3. 先记录实际出牌、目标、命中和格挡时间，再选监听点，具体接口待验证。只匹配已挂皮肤的出牌者和上述两种牌，含升级版。取消选牌不触发。按每次执行区分，目标失效就跳过，退出战斗清理。其他牌维持现状。
4. 复用专题 09 离线回归，比较近远目标、连续打击、连续防御和交替出牌。检查峰值与原反馈相差不超过两帧（60 fps 录像），待机不重置、无重复闪光和残留。720p 明暗背景、灰度下仍能区分外击与内收，意图、脸、血条、手牌和结算数字可读。

通过后再评估星辰得失、裙衬星位和其他牌。首版不引入常驻粒子、全屏星盘或天龙座。

## 早期设想 · 共用抬手动作

建议只画一次「抬手、定星、收手」。让指尖成为统一发光点。身体回到待机后，场上的星线仍可独立收尾。先用同一姿势试两张牌，静音、去色后仍应能凭方向和轮廓区分。

| 示例 | 起点与轨迹 | 视觉重心 |
|---|---|---|
| 打击 | 指尖向目标延伸，两道弧线交会 | 目标处短促亮星 |
| 防御 | 弧线从指尖回绕身体，经纬线闭合 | 自身周围的天球轮廓 |

后续用星点数量、线型、延迟、作用位置和收尾方式组合变化。允许多张牌共用一个特效模板，个别牌按 ID 覆盖。卡牌插画保持原样。下面的高级演出留作素材库，不构成首轮交付清单。

## 一条贯穿角色与战斗的线索

**她把天图穿在裙内。** 待机时，黑色裙衬只有少量星点。获得星辰时，星位逐一亮起。她抬指作图，星座从裙衬延伸到战场，轨道对齐后收回。角色动作克制，天穹的运动幅度可以很大。

[第一轮概念图](../design/GPT-StarChart-concept.png)尝试了「掌中星」与「天龙座展开」。天龙座能呼应龙娘身份，适合做招牌演出。普通卡可以只使用其中一两个步骤。

## 让星图像一份正在推演的手稿

- **观测**。标星点、编号、方位和几条断续引线，保留笔压和不太规则的收笔。
- **作图**。以可见圆心画弧，取两弧交点，再连切线或轨道。让玩家能跟上图形如何形成。
- **校订**。少量手写角度、边注、划掉的旧轨迹、朱砂改记。数学标记尽量与当前图形对应。
- **显形**。主星贯通后才显现铜版排线的神话星座。手稿可在深色背景上反白，也可在特写切成纸本黑墨。
- **落定**。短暂定格，粗轮廓先消失，细小墨屑和余光最后散去。

可研究《Uranometria》的星座版画、《Harmonia Macrocosmica》的多层天球图、开普勒轨道示意、达·芬奇几何草稿、星盘与浑天仪。它们是视觉研究方向，尚未选定任何可直接发布的图版。

## 候选配色和明暗层次

| 用途 | 色值 | 分配 |
|---|---|---|
| 月银、墨黑 | `#E7E9F1`、`#191923` | 人物主体与图版底色 |
| 象牙白、冷灰紫 | `#F5EFE2`、`#8583A0` | 纸张、礼服和银发阴影 |
| 古金 | `#D6B878` | 重要刻度、王权、黄道环 |
| 冰蓝 | `#A9DFFF` | 星核高光、能量瞬间 |
| 朱砂 | `#AF3940` | 罕见的校订与裁定标记 |

同一动作选一个强调色即可。远看读主弧和亮星，中距离读星座轮廓，放大才看见排线与边注。给亮星留黑，避免全屏细线同时发光。普通动作省去纸张底和长时间后期。

## 按游戏机制选择特效

| 机制 | 候选表现 |
|---|---|
| 获得星辰 | 新观测点亮起，沿短轨迹回到裙衬 |
| 消耗星辰 | 取出星点，依次连线，完成一次几何作图 |
| 普通攻击 | 两道圆规弧在目标处相交，交点爆出四芒星 |
| 防御 | 经纬线从不同方向闭合成天球外壳 |
| 抽牌 | 纸页翻动，边注快速补全 |
| 能力 | 背后低亮度浑天仪缓慢转动，避开脸和状态图标 |
| 锻造 | 同一张构图逐步补上分度、交点和星位 |
| 高阶演出 | 天龙座等铜版画星座从轨道中显形 |
| 斩杀 | 战场定格为完成的天文图版，可附观测记录式结算 |

动态裙衬可先用预制遮罩做演示。若要精确对应剩余星辰，需另查游戏状态读取、多人归属和刷新时机。资源数量仍以原版 UI 为准。

## 一秒演出样例

| 秒 | 画面 |
|---:|---|
| 0.00 | 抬指，裙衬亮起 |
| 0.10 | 画辅助线，标出观测点 |
| 0.25 | 倾斜星盘展开，内外环错向转动 |
| 0.40 | 天龙座沿星位逐段显形 |
| 0.55 | 轨道对齐，一颗主星达到峰值 |
| 0.70 | 墨线断开，余光散落 |
| 1.00 | 收束回待机 |

这是分镜草案。原版普通攻击和施法的反馈更早，实际接入应把关键亮点对齐游戏事件，后续余韵允许被下一张牌打断。高速模式缩短或跳过演出。保留降低闪光、粒子与震动的空间。

## 制作优先级

先试粗弧、主星、铜版龙轮廓三层，再逐步加手写注记、纸纹、刻度和辉光。每加一层回到 720p 检查。保证玩家能看清目标、伤害数字、意图、血条与手牌。
