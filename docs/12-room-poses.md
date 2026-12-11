# 商店、篝火与多人手势

0.2.40 按多人截图缩小人物，暂取原尺寸的 90%。[商店](../assets/game/0.2.40/shop.png)缩放从 0.36 改为 0.324，[篝火](../assets/game/0.2.40/rest.png)从 1 改为 0.9。脚底、坐姿锚点和多人排位不变。离线房间测试通过，真实多人遮挡待复核。下文为早期参数。

2026-12-08。用户选定商店 [v002 托肘思考](../assets/character/merchant/v002/thinking.png)和篝火 [v001 坐姿取暖](../assets/character/rest-site/v001/rest.png)。商店 v001 留作对照。0.2.26 已接入两个场景和四种手势。

[实机片段](../assets/game/0.2.26/rooms.mp4) · [商店](../assets/game/0.2.26/shop.png) · [篝火](../assets/game/0.2.26/rest.png) · [三幕与熄火](../assets/game/0.2.26/light.png) · [手势](../assets/game/0.2.26/hands.png) · [抓取](../assets/game/0.2.26/grab.png)

[原版姿势与四张手图](../references/regent-room-hands.png)仅供本机研究。上排为骨骼采样，分别缩放展示，未模拟完整场景混色。下排为原图等比缩小。参考作品和原版素材均不进入发布包。

## 商店

原版 `scenes/merchant/characters/regent_merchant.tscn` 的根是 NMerchantCharacter。第一个子节点是缩放 0.47 的 SpineSprite。原版共用战斗 regent.skel，另配 regent_shop 图集。进店随机起播约 13.33 秒的 relaxed_loop，侧坐朝右。多人由 NMerchantRoom 负责排位和后排压暗。未发现购买、移除卡牌另调人物动作。

商店沿用 v021 呼吸、眨眼和衣发摆动，另绘托肘、抚颏手臂，移除星象仪。24 秒循环内有两次轻微抚颏。保留原房间布局和第一子节点，储君实例改用专属骨架，缩放 0.36。两处普通材质均沿用 C。

商店内进入结算时 NGameOverScreen 调用 die 并重挂人物。专用 die 短暂停留后淡出，时长 1.3 秒。节点重入时不重新绑定骨架。

### 第二套商店 v003

本轮按皮肤 v002 的站姿托肘思考制作第二套对照。服装取自 design/character/v003，人物使用第二套身形、发束与裙片，双臂另绘露肩、金边紫袖与白色宽袖口，沿用 v002 双手的位置。两套商店的 relaxed_loop 时间线一致，24 秒内轻抚下颏两次。完整循环已离线渲染，待用户确认。

[并排视频](../assets/character/merchant/v003/preview/compare.mp4) · [循环动图](../assets/character/merchant/v003/preview/compare.gif) · [抚颏同帧](../assets/character/merchant/v003/preview/thinking.png) · [商店 Spine 导出包](../assets/character/merchant/v003/shop-v003.zip)

```powershell
node tools/game/shop.mjs --merchant-v003
node tools/rig/compare-merchant.mjs
```

### 第二套商店 v004

用户指出上一稿袖子与服装有差异。v004 对照 design/character/v003 和 battle/v017，将第二套拆件里的靛紫金边外袖及流苏贴合两侧上臂，抚颏侧复用白袖折面，托肘侧按水平前臂重画喇叭袖开口及下垂内衬。商店 v003 保留作修订前对照。用户已选定 v004 为第二套商店待机。

[袖型前后局部](../assets/character/merchant/v004/preview/sleeves.png) · [与黑白装同相位待机](../assets/character/merchant/v004/preview/compare.mp4) · [Spine 导出包](../assets/character/merchant/v004/shop-v004.zip)

```powershell
node tools/game/shop.mjs --merchant-v004
node tools/rig/compare-merchant.mjs --v004
```

## 篝火

原版 `scenes/rest_site/characters/regent_rest_site.tscn` 使用独立坐姿。根缩放约 0.76，直接子节点 SpineSprite2 位于 (7.895,11.842)。ControlRoot 下保留点击区、选中框和左右气泡。NRestSiteCharacter 遍历直接子级 SpineSprite，按幕在轨道 0 随机起播，并在多人布局中翻转位置和横向缩放。

| 幕 | 必须匹配的动画名 | 原版高光第一个颜色键 |
|---|---|---|
| 一 | overgrowth_loop | 黄绿 #EBFF51 |
| 二 | hive_loop | 金黄 #FFD52C |
| 三 | glory_loop | 青蓝 #00DDF6 |

三个循环均为 8 秒。逐项比对关键帧和曲线，十条骨骼时间线相同，只有 highlight 的 RGB 和透明度不同。颜色会随时间变化。原版另有 `_tracks/light_on` 和 `_tracks/light_off`。本地选项耗尽时，房间调用 HideFlameGlow，在轨道 1 播放 light_off 将高光透明度置零，同时压暗角色容器。休息、升级等选择由房间反馈，未发现储君专属打铁或睡眠动画调用。

选稿为坐在石上伸手取暖。网格分别控制呼吸、发梢和双手，眼睑独立。三幕共享动作，各自用对应色相和起伏的亮度模拟火光。熄火只关闭高光层。局部位置 (18,182)，缩放 1，镜像沿用游戏逻辑。

篝火内结算时游戏隐藏坐姿，另用 CreateVisuals 创建战斗外观。RoomSkin 检查结算容器中的独立储君外观，播放 v027，跳过已有战斗皮肤的节点。完整结算流程未实测。

## 多人选遗物

**[v003 已选定](../assets/character/hands/v003/preview.png)**。用户反馈 v002 手部不自然。重绘手背、指节、指甲和腕部，沿用 v002 翻袖与结徽。四张图由 tools/game/hands-v003.mjs 读取 assets/character/hands/v003/source.png 组装。0.2.27 已安装并核对三个文件，旧版备份在 .godot/game-build/before-027-hands。资源包仅四张手图改变。离线档 40004 实测 run-20261208-174720 通过指向、猜拳、跳过和抓取，未测真实联机。[实机手势](../assets/game/0.2.27/hands.png) · [抓取](../assets/game/0.2.27/grab.png)

**紫白礼装手势 v005 对照稿。** 按用户反馈重新对照 v003 设定与商店 v004，取战斗定稿 far_cuff 的白色折袖和 near_sleeve 的金边、流苏，按抬手视角组合，并露出腕环。商店版和战斗版均为衣袖参考。离线原生节点已验证四种手型和抓取，真实联机待测。[修订对照](../assets/game/0.2.55/sleeves.png) · [抓取实机](../assets/game/0.2.55/grab.png)。

**紫白礼装手势已选回 v004。** 对应服装设定 v003，使用金边白色喇叭袖、靛紫外袖、金绳和白色流苏。黑白原装沿用手势 v003。两套共用手部原画和手腕对位，抓取点、猜拳动作与跳过逻辑沿用游戏节点。构建从 `assets/character/hands/v004/` 取四张定稿。[四手型预览](../assets/character/hands/v004/preview.png) · [紫白礼装抓取实机](../assets/game/0.2.54/grab.png)。

**v002 候选稿。** 按用户要求参考 Claude 的手型和 [v002 设定](../design/character/v002.png)重画四种手势。改用自然甲色、无深色外轮廓的肤色分面、深紫窄袖和象牙白翻口。袖口用项目自己的结徽路径。生成脚本为 `tools/game/hands-v002.mjs`。v001 和 v002 均留作对照。

[四图预览](../assets/character/hands/v002/preview.png) · [游戏节点对照](../assets/character/hands/v002/game.png) · [抓取遗物](../assets/character/hands/v002/grab.png)

原图位于 `images/ui/hands/multiplayer_hand_regent_*.png`，均为 **424 × 1200 透明 PNG**。按左上角为原点、从零计数，四张图从 y=344 到底部的解码 RGBA 完全一致。可用一个长袖底稿加四种手型，导出时保留整张透明画布。建议沿用龙娘深紫袖、浅色袖口和星纹，手背朝观者。战斗手型可参考，需按大尺寸重画。

| 文件后缀 | 用途 |
|---|---|
| point | 指向、投票、退出争夺后恢复 |
| paper | 张手接近遗物，也用于出布 |
| rock | 握住并带走遗物、跳过、猜拳预备和出石头 |
| scissors | 出剪刀 |

`scenes/ui/hand_image.tscn` 的 TextureRect 为 383 × 1072，左上角 (−163,−10)，等比居中，旋转中心在控件内 (163,10)。GrabMarker 在根坐标 (12,212)。按静止布局折回原图，旋转中心约 (180,11)，抓取点约 (194,249)。指尖保持原 point 的视觉偏移，拳心和抓取点对齐。按下、抬起、移动和带走遗物均由游戏驱动。

## 多人猜拳

NHandImage.DoFightMove 用 Tween 摇拳，再按 RelicPickingFightMove 换图。四个座位分别旋转 0°、90°、−90°、180°，远端手臂还会变暗、半透明。只需一套朝上的素材。保持袖口、腕宽和拳心不跳，尤其检查布转石头时遗物是否仍在掌心。

旧版 v001 由 tools/game/hands.mjs 生成。RoomSkin 缓存纹理，给 CharacterModel 四个手图 getter 加 Harmony 前缀，仅对 Regent 返回对应纹理。保留原版投票、摇拳、抓取、座位旋转和同步。

## 构建与实测

tools/game/build.ps1 调用 rooms.ps1，依次生成商店、篝火和手势。商店依赖本地 v021、v027 素材，篝火依赖已选透明原图。保留这些受 Git 忽略的文件。pack.gd 只收录两套场景骨架、导入纹理及四张手图。核对 PCK 目录，0.2.25 的 2781 个条目摘要均未改变，新增 12 项。

2026-12-08，独立离线档 40004，1280×720。设置 GPT_REGENT_ROOMS=1 运行测试包。最终 run-20261208-172104 进入商店和第一幕篝火。商店调用 die 后模拟结算重挂，人物正常淡出。篝火在同一房间切换三幕轨道、翻转和关闭人物高光。对照图 Off 仅熄灭角色高光，背景火堆仍亮。视频为两段实机节选。

手势通过原生 NHandImage 离线检查，四图横排展示时统一朝上。检查指向、摇拳出三种结果、跳过握拳、张手抓取锚并握拳带走。沿用原版抓取点，遗物略偏拳头右下方。未实测真实多人同步、远端座位和完整非战斗结算。

run-20261208-171954 十种战斗动作通过，1225 帧。随后只降低了篝火高光，复核包内仅该纹理变化。退出仍有既有 Godot 资源清理提示。0.2.26 普通包已安装并核对三个文件的 SHA-256，旧版备份在 .godot/game-build/before-026-rooms。

重建时另行恢复以下两张本地源图。SHA-256 校验值如下。

- `assets/character/rest-site/v001/rest.png`  `9bc5660f81d7ab4eb808f15b0f245d12070cf2738477e03d9462f9ed1623678c`
- `assets/character/hands/v003/source.png`  `a4b30a443d866d0aea346e1e08e49df48f881df8bf77b0c485c7ce9e619dbec7`

### 第二套篝火 v002

第二套沿用 v001 坐在石上、双手向火取暖的姿势，换上 v003 的靛紫金边外袖、白色宽袖和流苏。两套共用八秒的呼吸、发梢与手部动作，以及三种环境火光的时间轴。闭眼贴片按新稿眼形绘制。用户已选定 v002 为第二套篝火待机。

[两套篝火待机视频](../assets/character/rest-site/v002/preview/compare.mp4) · [循环动图](../assets/character/rest-site/v002/preview/compare.gif) · [Spine 导出包](../assets/character/rest-site/v002/rest-v002.zip)

运行 `node tools/rig/compare-rest.mjs` 可从两套立绘重建导出文件和同步预览。