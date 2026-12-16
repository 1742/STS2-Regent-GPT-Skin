# GPT 储君美化

《杀戮尖塔 2》储君（Regent）的纯外观 Mod。让托着星象仪的 GPT 龙娘接掌群星王座，为储君换上两套服装、战斗动作、卡面和界面，保留原版玩法与结算。

![Astra 的王城露台与 Lord 的日蚀圣所实机切换](design/select/background/v021/transition.gif)

[选人实机录像](design/select/background/v021/transition.mp4) · [中文发布介绍](发布展示/介绍.md) · [English introduction](发布展示/Introduction.md)

## Mod 内容

- **两套可切换外观。** Astra 穿紫白礼装，在王城露台登场。Lord 穿黑白原装，在日蚀圣所登场。两套各有 10 种战斗主动作，以及对应的商店、篝火造型和遗物手势。
- **18 组战斗特效。** 覆盖储君牌池全部 32 张攻击牌。代表演出包括白龙化身、七轨落星、月面射击、君王之剑的追踪群攻和虚空形态星翼。
- **单人处决（本地测试版）。** 手动打出攻击牌，预计伤害达标且能结束战斗时，Astra 播放「执月遮幕」，Lord 播放「碎星开天」。自动出牌、重复施放、被动和反伤不触发。悬停放大结算卡图，点击或按 Esc 退场，也可以等待自动退场（Astra 22 秒，Lord 30 秒）。带声实机含快速闪白。[Lord](assets/game/0.2.67/lord.mp4) · [Astra](assets/game/0.2.65/astra.mp4) · [触发条件与设置](docs/09-game.md#execution-067)
- **95 张新卡面与配套界面。** 包含储君池 91 张和衍生牌 4 张，以及香槟金牌框、头像、地图标记、能量与星辉计数器、结束回合按钮和三个牌堆。
- **悬停彩蛋与双语文案。** 战斗中有四档血量表情，26 张手牌可触发表情。商店与篝火有八张日常插画。简体中文和英文均有角色文本与部分先古之民对白改写。

## 安装与使用

1. 退出游戏，将普通安装包里的 `GPTRegent` 文件夹放进《杀戮尖塔 2》安装目录的 `mods/`。最终路径为 `mods/GPTRegent/`，其中包含 `GPTRegent.json`、`GPTRegent.dll` 和 `GPTRegent.pck`。
2. 启动游戏，进入储君选人界面，在角色说明上方点击「外观」切换。首次默认 Astra，此后沿用上次选择。
3. 可选装 RitsuLib，在「GPT 储君美化」设置页分别开关卡面、战斗悬停、商店与篝火悬停、战斗特效。四项默认开启，战斗特效开关在下一场战斗生效。[设置与实测](docs/09-game.md#settings-050)
4. 在「单人处决」中选「从不」「跟随外观」「执月遮幕」或「碎星开天」。默认跟随外观，沿用旧版「按卡牌」的存档值。固定动画可跨外观播放。最低伤害默认 0，按最后目标扣除格挡后的多段累计伤害计算，包含溢出。

本机已安装 **0.2.67** 普通包，旧版 0.2.66 已备份。工坊私密版仍为 **0.2.61**，清单最低游戏版本为 `0.114.0`，`0.115.0` 有单人离线回归记录。联机特效归属仍待完整验证，多名储君同场时可能串特效。[版本与实测记录](docs/09-game.md) · [联机测试范围](docs/09-game.md#multiplayer)

## 开发者入口

**制作第三套处决先读 [43 · 从 Astra 和 Lord 学到的做法](docs/43-execution-workflow.md)。** 从战场到结算的分镜、[参考片](docs/43-execution-workflow.md#references)、[画风](docs/43-execution-workflow.md#art)、[Blender 双机位简模](docs/43-execution-workflow.md#layout)、[两套工作流与模型选择](docs/43-execution-workflow.md#films)、[实机验收](docs/43-execution-workflow.md#game) 和 [新对话起手稿](docs/43-execution-workflow.md#brief) 都在这里。

**Lord《碎星开天》v332 已接入 0.2.67。** 实机以当场战斗画面铺纸，投射最后目标及其倒影，结算显示实际卡牌和伤害。[单人实测](docs/09-game.md#execution-067) · [审片](design/GPT-execution-lakeline.html) · [完整有声版](assets/character/execution/dawn/v332/final/film.mp4) · [F313 对照](assets/character/execution/dawn/v332/review/pair.png) · [记录](docs/41-lord-corona.md#v332)

**Lord《碎星开天》v331 金光贯天，待审。** 斜光和水面反射持续增强，直接接入金白落柱。保留 v330。[本地审片](design/GPT-execution-crescendo.html) · [完整有声版](assets/character/execution/dawn/v331/final/film.mp4) · [左 v330 右 v331](assets/character/execution/dawn/v331/parallel.mp4) · [记录](docs/41-lord-corona.md#v331)

**Lord《碎星开天》v330 裂口透光，待审。** 仅调整开天扩张时的斜向光束，保留 v329 的剪辑和原音轨。[本地审片](design/GPT-execution-transmission.html) · [完整有声版](assets/character/execution/dawn/v330/final/film.mp4) · [左旧右新](assets/character/execution/dawn/v330/parallel.mp4) · [记录](docs/41-lord-corona.md#v330)

**Lord《碎星开天》v329 铺纸接回正片，待审。** 用户选定 v328，接回 v323 全片，1080P、24 fps、22.25 秒。开头为静态战场预演。[完整有声版](assets/character/execution/dawn/v329/final/film.mp4) · [入场抽帧](assets/character/execution/dawn/v329/entry.jpg) · [记录](docs/42-lord-imprint.md#v329)

**Lord《碎星开天》v328 铺纸，用户已选定。** 沿用 v327 B 的落墨，纸色直接扫过储君。[有声试片](assets/character/execution/dawn/v328/entry.mp4) · [左 v327 B 右 v328](assets/character/execution/dawn/v328/compare.mp4) · [记录](docs/42-lord-imprint.md#v328)

**Lord《碎星开天》v327 铺纸落墨，用户偏好 B 的画法。** [A 斜刷飞白](assets/character/execution/dawn/v327/A.mp4) · [B 留出战场人物](assets/character/execution/dawn/v327/B.mp4) · [并排原速和半速](assets/character/execution/dawn/v327/compare.mp4) · [记录](docs/42-lord-imprint.md#v327)

**Lord《碎星开天》v326 版画叠入战场，待审。** 版画提前四帧浮现，战斗人物随原片扫光消隐。[有声试片](assets/character/execution/dawn/v326/entry.mp4) · [半速](assets/character/execution/dawn/v326/slow.mp4) · [记录](docs/42-lord-imprint.md#v326)

**Lord《碎星开天》v325 王命预警，转场试样。** 在 v323 前试加半秒朱红令旗和两声金属预警。[有声试片](assets/character/execution/dawn/v325/entry.mp4) · [先 v324 B 后 v325](assets/character/execution/dawn/v325/compare.mp4) · [记录](docs/42-lord-imprint.md#v325)

**Lord《碎星开天》v324 战场到版画，转场试样。** 用户认可 v323 动画。本轮仅用静态战场预演两种铺版方式。[A 收星](assets/character/execution/dawn/v324/A-entry.mp4) · [B 横印](assets/character/execution/dawn/v324/B-entry.mp4) · [记录](docs/42-lord-imprint.md#v324)

**Lord《碎星开天》v323 入场紧凑版。** 从破画到触光由 5.25 秒缩到 3.75 秒，保留 v322。[有声开头](assets/character/execution/dawn/v323/entry.mp4) · [左 v322 右 v323](assets/character/execution/dawn/v323/compare.mp4) · [完整有声版](assets/character/execution/dawn/v323/final/film.mp4) · [剪辑记录](docs/42-lord-imprint.md#v323)

**Lord《碎星开天》v322 刃下王城接回正片，待审。** 新入场从破画到触光共 5.25 秒，暂配音效，沿用原片后 420 帧。[完整有声版](assets/character/execution/dawn/v322/final/film.mp4) · [开头 7.5 秒](assets/character/execution/dawn/v322/entry.mp4) · [接点记录](docs/42-lord-imprint.md#v322)

**Lord《碎星开天》v321 抬手引剑，待审。** 本机 MiniMax H3 从 K03 A 到 K04，前接 v319 和 v320。[三段连播](assets/character/execution/dawn/v321/joined.mp4) · [独立试片](assets/character/execution/dawn/v321/raw/starcall321.mp4) · [手部](assets/character/execution/dawn/v321/hand.jpg) · [记录](docs/42-lord-imprint.md#v321)

**Lord《碎星开天》v320 穿过版画。** 本机 MiniMax H3 从 K02 到 K03 A，未修脸。前接用户选定的 v319。[连播](assets/character/execution/dawn/v320/joined.mp4) · [独立试片](assets/character/execution/dawn/v320/raw/throughprint.mp4) · [原速与半速](assets/character/execution/dawn/v320/review.mp4) · [记录](docs/42-lord-imprint.md#v320)

**Lord《碎星开天》v319 破画连剪，用户已选定。** 比 v318 剪辑版再短 5 帧，保留远景面部修订。[选定版](assets/character/execution/dawn/v319/cut.mp4) · [左 v318 右 v319](assets/character/execution/dawn/v319/compare.mp4) · [剪辑记录](docs/42-lord-imprint.md#v319)

**Lord《碎星开天》v318 金箔破画，留作对照。** 新增断口中间帧，本机 H3 生成一条。另存缩短停顿、补回远景面部的剪辑版。[剪辑版](assets/character/execution/dawn/v318/cut.mp4) · [原速](assets/character/execution/dawn/v318/reveal.mp4) · [左 v317 右 v318](assets/character/execution/dawn/v318/compare.mp4) · [中间帧](assets/character/execution/dawn/v318/keys/rupture.png) · [记录](docs/42-lord-imprint.md#v318)

**Lord《碎星开天》v317 刃下王城，高分辨率破画对照。** MiniMax H3 从 K02 合拢后倒放，另做一条用 K02 补回远景脸部细节的对照，均未接入正片。[补脸版](assets/character/execution/dawn/v317/detail.mp4) · [模型倒放](assets/character/execution/dawn/v317/unfold.mp4) · [三版脸部](assets/character/execution/dawn/v317/detail.jpg) · [记录](docs/42-lord-imprint.md#v317)

**Lord《碎星开天》v316 刃下王城，远景变形留作对照。** 本机 MiniMax H3 从 K01A 到 K02，39 帧，无声。仅预览，未接入原片。[原速与半速](assets/character/execution/dawn/v316/review.mp4) · [原片](assets/character/execution/dawn/v316/raw/goldleaf.mp4) · [破画逐帧](assets/character/execution/dawn/v316/break.jpg) · [制作记录](docs/42-lord-imprint.md#v316)

**Lord《碎星开天》v314 版画铸剑，用户偏好 A。** A 刃下王城、B 剑作冠冕各有一组版画、破画和悬停原画，共用抬手修订稿。建议在 v312 F029 接回原表演。v310 开天至结算沿用已选版。[审片页](design/GPT-execution-imprint.html) · [内嵌预览](assets/character/execution/dawn/v314/index.html) · [A 九格](assets/character/execution/dawn/v314/review/routeA.jpg) · [B 九格](assets/character/execution/dawn/v314/review/routeB.jpg) · [制作记录](docs/42-lord-imprint.md)

**Lord《碎星开天》v313 海报式入场，两版待选。** A 星廊从掌心展开透视字带，B 落金以碎星斜切眼神版画。均接回 v312。[审片页](design/GPT-execution-broadside.html) · [A 五秒](assets/character/execution/dawn/v313/arcade.mp4) · [B 五秒](assets/character/execution/dawn/v313/aurum.mp4) · [制作记录](docs/41-lord-corona.md#v313)

**Lord《碎星开天》v312 碎星引剑，待审。** 让战场白星穿过碎片，转暖后照出指尖、袖口和脸。新版从 F029 起复用选定版 v310 的 F019 至片尾。[审片页](design/GPT-execution-lodestar.html) · [1080P 有声片](assets/character/execution/dawn/v312/final/film.mp4) · [入场四秒](assets/character/execution/dawn/v312/entry.mp4) · [对照](assets/character/execution/dawn/v312/compare.mp4) · [记录](docs/41-lord-corona.md#v312)

**Lord《碎星开天》v310 天幕投影修订，已选定为后续制作基础。** 用户已确定取消迎光特写。沿用 v309 的表演和拉远，横切前确定远景星轨方向，裂口附近保留局部偏折。[审片页](design/GPT-execution-firmament.html) · [完整有声片](assets/character/execution/dawn/v310/final/film.mp4) · [左 v309 右 v310](assets/character/execution/dawn/v310/compare.mp4) · [记录](docs/41-lord-corona.md#v310)

**Lord《碎星开天》v309 缓慢拉远，待审。** 从横切停势到王城展开连续后退约 2.2 秒。人物表演和音轨不变。[审片页](design/GPT-execution-recede.html) · [有声片](assets/character/execution/dawn/v309/final/film.mp4) · [制作记录](docs/41-lord-corona.md#v309)

**Lord《碎星开天》v308 拉远修正，待审。** 修复 F147 人物跳向左下并放大、F151 回跳的问题。保留原表演和音轨。[审片页](design/GPT-execution-pullback.html) · [有声片](assets/character/execution/dawn/v308/final/film.mp4) · [制作记录](docs/41-lord-corona.md#v308)

**Lord《碎星开天》v307 连续落剑，待审。** 横切后用本地 H3 补足 20 帧落剑，镜头随天裂持续拉远，直接进入命中。保持 v306 的 18.29 秒时长和原音轨。[审片页](design/GPT-execution-continuum.html) · [有声片](assets/character/execution/dawn/v307/final/film.mp4) · [左 v306，右 v307](assets/character/execution/dawn/v307/compare.mp4) · [制作记录](docs/41-lord-corona.md#v307)

**Lord《碎星开天》v306 无迎光试剪，待选。** 横切后直接拉远，保留空洞扩张、王城和水面直到版画命中。全片 18.29 秒。[审片页](design/GPT-execution-outward.html) · [有声片](assets/character/execution/dawn/v306/final/film.mp4) · [左 v305，右 v306](assets/character/execution/dawn/v306/compare.mp4) · [制作记录](docs/41-lord-corona.md#v306)

**Lord《碎星开天》v305 天裂修订，待审。** 空洞上下沿改为光滑弧线，金色王城沿左下尖端追上黑暗。沿用 v304 人物、顶栏、剪辑和音轨。[本机审片页](design/GPT-execution-sliver.html) · [完整有声版](assets/character/execution/dawn/v305/final/film.mp4) · [左 v304，右 v305](assets/character/execution/dawn/v305/compare.mp4) · [记录](docs/41-lord-corona.md#v305)

**Lord《碎星开天》v304 顶栏修订，待审。** 起手左上角已清理，保留生成来源信息。横剑海报新增象牙白顶栏，双角和发丝在前。沿用 v303 剪辑和音轨。[本机审片页](design/GPT-execution-crown.html) · [完整有声版](assets/character/execution/dawn/v304/final/film.mp4) · [横剑海报](assets/character/execution/dawn/v304/poster.png) · [七秒循环](assets/character/execution/dawn/v304/stillwind.mp4) · [记录](docs/41-lord-corona.md#v304)

**Lord《碎星开天》v303 完整有声后期，待审。** 1080P、24 fps、19.25 秒。保留 v302 的整段人物表演，重做取光、开天王城、声音与横剑海报。仅独立放映，未接入游戏。[本机审片页](design/GPT-execution-corona.html) · [有声成片](assets/character/execution/dawn/v303/final/film.mp4) · [横切及回眸半速](assets/character/execution/dawn/v303/slow.mp4) · [左 v225 右 v303](assets/character/execution/dawn/v303/compare.mp4) · [制作记录](docs/41-lord-corona.md)

**Lord《碎星开天》起手已选 v302 即梦 Seedance 2.5 八图试片。** 沿用 v301 的八张原画和无时间戳提示词，5 秒、720P，无视频参考。取代此前的动作和横切变速候选。[2.5 原片](assets/character/execution/dawn/v302/seedance-2.5.mp4) · [Mini 与 2.5 原速对照](assets/character/execution/dawn/v302/compare.mp4) · [逐帧检查](assets/character/execution/dawn/v302/turn-review.jpg) · [试片记录](docs/40-lord-brace.md#v302)

**Lord《碎星开天》v300 八图纯图试片，保留对照。** 即梦 Seedance 2.0 Mini，5 秒、720P，未使用视频参考。约 2.75 秒进入掠肩侧影，3.50 秒已到背面定势。[原片](assets/character/execution/dawn/v300/seedance-mini-images.mp4) · [七图与八图同速对照](assets/character/execution/dawn/v300/compare.mp4) · [逐帧检查](assets/character/execution/dawn/v300/turn-review.jpg) · [试片记录](docs/40-lord-brace.md#v300)

**Lord《碎星开天》v299 已选 F021 A 平伸与 F092 C 掠肩侧影。** 八图参考包与审片页已同步，保留其余候选。横切节奏沿用 v296 D 的约 83 毫秒。[本机审片页](design/GPT-execution-brace.html) · [八图联页](assets/character/execution/dawn/v299/night.jpg) · [选定素材](assets/character/execution/dawn/v299/reference/) · [制作记录](docs/40-lord-brace.md)

**Lord《碎星开天》v298 七帧纯图试片，保留对照。** 即梦 Seedance 2.0 Mini，5 秒、720P，未使用参考视频或额外设定图。D 版横切节奏只写入提示词。[原片](assets/character/execution/dawn/v298/seedance-mini-images.mp4) · [与 v294 同速对照](assets/character/execution/dawn/v298/compare.mp4) · [试片记录](docs/39-lord-seven.md#v298)

**Lord《碎星开天》v297 已按 D 版节奏重剪 v291 无光参考片。** 保留 v291 原片。已用七张绿底原画与新参考片核对即梦 2.5 报价，尚未生成。[5 秒动作参考](assets/character/execution/dawn/v297/acting-D.mp4) · [帧号与时间](assets/character/execution/dawn/v297/timing.json) · [剪辑记录](docs/39-lord-seven.md#v297)

**Lord《碎星开天》v296 已选 D 版横切节奏。** 即梦 Seedance 2.0 Mini 试片经本地变速，横切从 500 毫秒缩至约 83 毫秒，转身与拉远保持原速。尚未接入游戏。[D 版完整试片](assets/character/execution/dawn/v296/D-083ms.mp4) · [B / C / D 对照](assets/character/execution/dawn/v296/compare.mp4) · [选版记录](docs/39-lord-seven.md#v296)

**Lord《碎星开天》第八轮 v293 七帧原画，已用于 Mini 试片。** 沿用 v292 的 C / D / D / C，补画 F000 入场、F079 垂直俯拍和 F128 落锋悬停。设定、七张绿底与透明稿、原有无光视频和时间索引已整理在本机。[七帧审片与分镜](design/GPT-execution-seven.html) · [深底总览](assets/character/execution/dawn/v293/night.jpg) · [新旧三帧](assets/character/execution/dawn/v293/compare.jpg) · [本地参考](assets/character/execution/dawn/v293/reference/) · [作画记录](docs/39-lord-seven.md) · [重建与复核](tools/execution/seven/README.md)

**Lord《碎星开天》第七轮 v292 设定图重绘实验，默认四稿沿用于第八轮。** 以 v002 定造型与上色，v291 定姿势和镜头。只重绘触光、抬剑、展臂、横切四格，未制作新动画。[原画审片](design/GPT-execution-folio.html) · [设定与四稿](assets/character/execution/dawn/v292/sheet.jpg) · [眉眼对照](assets/character/execution/dawn/v292/faces.jpg) · [实验记录](docs/38-lord-folio.md) · [原图、提示词与重建](tools/execution/folio/README.md)

**Lord《碎星开天》第六轮 v291 肩臂与尾根修订，保留为动作基准。** 已选定的 v285 动作、摄影、取光和切口保持原来 129 格。沿用 v287 分段线色，重新画触光的右手至右肩、后腰裙褶与近身鳞片。无声，未接入游戏。[审片页](design/GPT-execution-contour.html) · [原速](assets/character/execution/dawn/v291/edit/film.mp4) · [无光人物](assets/character/execution/dawn/v291/edit/acting.mp4) · [错肩原画与修正稿](assets/character/execution/dawn/v291/gallery/shoulder.png) · [后裙对照](assets/character/execution/dawn/v291/gallery/fold.png) · [v285 同步半速](assets/character/execution/dawn/v291/half/sync.mp4) · [修订记录](docs/37-lord-contour.md) · [重建与清单](tools/execution/contour/README.md) · [v287 存档](design/GPT-execution-retouch.html)

**Lord《碎星开天》第五轮 v285 人物定稿送审。** 她从光里拔出碎星，晶体掠眼，摄影越过双角，横切后拉远至全身悬停。1920 × 1080，24 fps，5.375 秒，无声，止于第一道切口。未改游戏。[本地审片页](design/GPT-execution-aurora.html) · [原速](assets/character/execution/dawn/v285/edit/film.mp4) · [人物原片](assets/character/execution/dawn/v285/edit/acting.mp4) · [取光分层](assets/character/execution/dawn/v285/light/layers.mp4) · [越顶分解](assets/character/execution/dawn/v285/gallery/crown.jpg) · [取舍与对照片](docs/35-lord-aurora.md) · [复剪和资产清单](tools/execution/aurora/README.md)

**Lord《碎星开天》第四轮 v258 已选《隙中》越顶与《落锋》收势，三案保留作对照。** [本地审片页](design/GPT-execution-unsheathe.html) · [A 横引](assets/character/execution/dawn/v258/edit/span.mp4) · [B 落锋](assets/character/execution/dawn/v258/edit/rain.mp4) · [C 隙中](assets/character/execution/dawn/v258/edit/inside.mp4) · [三案动作板](assets/character/execution/dawn/v258/compare/contact.jpg) · [导演笔记](docs/34-lord-unsheathe.md) · [预演和复剪](tools/execution/unsheathe/README.md)。仅拍到天幕初开，无声，未接入游戏。

**Lord《碎星开天》第三轮 v245 保留作动作对照。** [本地审片页](design/GPT-execution-gesture.html) · [A 簪星](assets/character/execution/dawn/v245/edit/pin.mp4) · [B 见礼](assets/character/execution/dawn/v245/edit/bow.mp4) · [C 倒悬](assets/character/execution/dawn/v245/edit/kite.mp4) · [与 v225 同速对照](assets/character/execution/dawn/v245/compare/four.mp4) · [导演选案与技术判断](docs/33-lord-gesture.md) · [三维预演和复剪](tools/execution/gesture/README.md)

**Lord 处决《碎星开天》v156 为第二轮修订的独立对照基准，未接入游戏。** [本地放映室](design/GPT-execution-dawn-v156.html) · [处决片，含快速闪白](assets/character/execution/dawn/v156/print/film.mp4) · [短片《燕归》](assets/character/execution/dawn/v156/edit/short.mp4) · [Godot 交互预览](design/GPT-execution-dawn-v156.cmd) · [导演笔记和制作记录](docs/30-lord-daybreak.md) · [复剪流程](tools/execution/dawn/README.md) · [归档与空间记录](docs/31-lord-space.md) · [第二轮导演修订](docs/32-lord-rift.md)

复做 Astra 或查逐帧落点时看 [29 · 从一只手到回星](docs/29-execution-workflow.md)，包含人物九镜头、命中与声音对位、掌心循环、回星退场和实机复测。

运行代码在 [`mod/`](mod/)，构建入口为 [`tools/game/build.ps1`](tools/game/build.ps1)。Windows 构建需要游戏目录、.NET 9 SDK、Godot 4.5.1 Mono 和本地制作素材。部分原画、拆件和预览保存在本地，克隆仓库后需按资产登记表恢复构建所需文件。[构建步骤](docs/09-game.md#重建当前版本) · [本地素材与恢复](docs/05-workflow.md) · [资产登记表](assets/catalog.json)

| 要找什么 | 从这里开始 |
| --- | --- |
| 角色造型、选人场景和房间表现 | [角色设定](docs/01-character.md) · [选人场景](docs/13-character-select.md) · [商店、篝火与遗物手势](docs/12-room-poses.md) |
| 骨骼、动作和逐卡行为 | [Spine 与储君接口](docs/04-spine-regent.md) · [连续动作](docs/08-motion.md) · [逐牌动作映射](docs/10-card-motion.md) |
| 战斗特效、卡面和文案 | [特效设计与接入](docs/11-battle-vfx.md) · [卡面设计索引](docs/15-card-plan.md) · [角色文案](docs/21-character-text.md) |
| 处决音效与退场 | [回星 v001 带声全片](assets/character/execution/echo/v001/full.mp4) · [独立 Godot 预览](design/GPT-execution-echo-v001.cmd) · [与 0.2.64 淡出对照](assets/character/execution/echo/v001/compare.mp4) · [试听与复测](tools/execution/settlement/echo/README.md) · [实机第二击跳过](assets/game/0.2.65/impact.mp4) · 含快速闪白 |
| 处决命中试片 | [眸中日蚀 · 反相审片](design/GPT-execution-impact-v014.html) · [F 全蚀黑白全片](assets/character/execution/impact/v014/total/astra.mp4) · [F 金线减闪](assets/character/execution/impact/v014/total-soft/astra.mp4) · [D–G 原速连看](assets/character/execution/impact/v014/review/reel.mp4) · [反相时长](docs/28-astra-totality.md) · [原版 D](docs/27-astra-cadence.md) · v014 及更早版本留作对照，含快速明暗翻转 |
| 处决动画研究 | [Astra 掌心结算 · 间隔眨眼 v003](tools/execution/settlement/README.md) · [眸中日蚀 · 闪星直切白场](docs/28-astra-totality.md#命中-v015-闪星直切白场) · [Astra 人物原片 v015](assets/character/execution/eclipse/v015/astra.mp4) · [五版逐帧审片](design/GPT-execution-eclipse-v013.html) · [制作与复核](docs/25-astra-film.md) · [前期交接](docs/24-astra-eclipse.md) · [白龙近身俯冲 v020 试片](design/GPT-execution-dragon-v020.html) · [Astra 归掌 v020 流程样片](design/GPT-execution-fl2va-v020.html) · [画风标准](docs/23-animation-style.md) · [研究记录与历版预览](docs/22-execution.md) |
| 文件组织、版本变化和回归 | [项目布局与分包](docs/06-project-layout.md) · [版本与实测记录](docs/09-game.md) |

## 制作与参考

项目使用 GPT 和 GPT Image 辅助制作。整体风格参考米浴与 Claude 的 [愚者皮肤 Mod](https://steamcommunity.com/sharedfiles/filedetails/?id=3841341540)。GPT 形象参考 B 站 ZipZipPipe（BV1tE9XBbErS），平涂风格参考魔芋板栗（BV1DJnZ6TEmE）。白龙、选人动作和传承之锤分别参考《艾尔登法环》的兰斯桑克斯、普兰顿桑克斯和玛丽卡石槌。

请勿直接复用本项目的美术资产。
