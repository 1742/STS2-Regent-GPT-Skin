# 房间姿势与遗物手势

[人物制作手册](README.md) · [房间与手势演示](../../design/character/index.html#rooms) · [房间构建](../../tools/game/rooms.ps1) · [游戏接入](../../src/GPTRegent/RoomSkin.cs)

房间沿用游戏原来的直接子节点和多人布局。按房间名、父节点类型及角色识别储君，换入当前外观的骨架，按原横向缩放符号处理镜像。重复加入场景时检查 `gpt_room` 标记，避免二次绑定。交互框、投票、购买和回合结算仍交给游戏。

## 商店

Lord 本机 0.2.81 由 [rooms.mjs](../../tools/rig/lord-study/rooms.mjs) 读取已定稿的战斗待机。商店与战斗共用一张纹理，商店隐藏战斗双臂，沿用托肘、抚颏和地面阴影三块素材。双臂挂在胸骨上，保留抚颏节奏、0.306 缩放和 24 秒循环。导出时逐帧检查两脚位置、七节尾骨长度和退场透明度。[商店录像](../../design/character/081/merchant.mp4) · [假商人](../../.godot/game-build/run-20261226-163253/fake-merchant.png) · [进入战斗](../../.godot/game-build/run-20261226-163253/fake-fight.png)。篝火保留独立坐姿。

本机 C1 版使用 [Astra v006](../../assets/character/astra/merchant/v006/export/)，使用新版身体、眼睑、头发、裙摆和七节尾骨，手臂与袖口按托肘抚颏姿势重画。保留 0.306 缩放、24 秒循环与淡出退场。[商店实机](../../.godot/game-build/run-20261226-010143/shop.png) · [动画对照](../../build/c1-motion/shop/shop.mp4)。从项目根目录运行 `node tools/rig/c1-study/shop.mjs --video` 可在 build/c1-motion/shop 重建三份 Spine 文件和预览。打包读取已确认的 v006 导出。下方 v005 仍供历史版本复建。

Astra 商店 v005 使用 [C 版底图](../../assets/character/astra/merchant/v005/source/idle.png) 和 v041 的纹理布局，保留 v042 的遮挡区补画。托腮露出的发丝和袖口已适配。篝火 v003 单独重绘坐姿并匹配眼睑，火光由房间控制。[两处新旧对照](../../design/character/rooms/lineup-c.png)。

[双外观演示](../../design/character/rooms/merchant.mp4) · [托肘姿势](../../assets/character/lord/merchant/v002/source/thinking.png) · [生成器](../../tools/game/shop.mjs)

使用托肘抚颏站姿，手中没有星象仪。取各自战斗待机骨架与死亡补画，另绘弯曲手臂。Astra 的抚颏侧沿用金边紫袖、流苏与白色宽袖口，托肘侧的袖口开口按水平前臂重绘。保持两套 `relaxed_loop` 相同，24 秒内轻抚下颏两次。商店结束游戏时 `die` 短暂停顿后淡出。

运行时绑定 `NMerchantCharacter` 下的 `SpineSprite`。Astra 和 Lord 的商店缩放均定为 0.306，比 0.2.76 的 0.324 缩小约 5.6%，脚底位置保持不变。Lord 由构建脚本直接生成。Astra 读 [v005 导出](../../assets/character/astra/merchant/v005/export/)，改图后按顺序重建并检查同步动作。

```powershell
node tools/rig/build-v017.mjs --flat --merchant-v005
node tools/game/shop.mjs --merchant-v005
node tools/rig/compare-merchant.mjs
```

## 假商人事件（本地修复，未发布）

假商人直接在角色容器里创建 `NCreatureVisuals`。在 [RoomSkin.cs](../../src/GPTRegent/RoomSkin.cs) 中识别 `NFakeMerchant` 下的储君，复用当前外观的战斗待机和掌心星象仪。以脚底为原点缩放至 84%，为商人对白留出空间。转入战斗后由原有战斗入口接管。

隔离副本测试时，将 `GPT_REGENT_FAKE_MERCHANT` 分别设为 `astra` 和 `lord`，运行[离线测试](../development/game.md)。检查事件截图 `fake-merchant.png` 和触发战斗后的 `fake-fight.png`。

## 篝火

[双外观演示](../../design/character/rooms/rest-site.mp4) · [Lord 原稿](../../assets/character/lord/rest-site/v001/source/rest.png) · [Astra 原稿](../../assets/character/astra/rest-site/v003/source/rest.png) · [动画生成器](../../tools/game/rest.mjs)

两套共用坐在岩石上伸手取暖的姿势。眨眼贴图按各自眼形制作，呼吸、发梢与手部共用 8 秒循环。绑定 `NRestSiteCharacter` 下的 `SpineSprite2`，缩放 0.9，偏移 (±18,182)。按幕选择 `overgrowth_loop`、`hive_loop`、`glory_loop`，分别用黄绿、金黄、青蓝火光。保留 `_tracks/light_on` 与 `_tracks/light_off`，行动结束时火光须消失。

执行 `node tools/rig/compare-rest.mjs` 生成两套图集、同步预览并更新 Astra 导出。进入实际房间后检查左右站位、坐姿与地面接触、点击区域、气泡和行动耗尽的变暗效果。

## 手势

[Lord](../../design/character/lord/hands.png) · [Astra](../../design/character/astra/hands.png)

四种手势的资源键为 `point`、`rock`、`paper` 和 `scissors`。Lord 的 [手部原图](../../assets/character/lord/hands/v003/source/source.png) 由 [hands-v003.mjs](../../tools/game/hands-v003.mjs) 做腕部定位，拼接象牙白翻袖、紫袖与结徽。单独执行脚本会更新 Lord 定稿导出和预览，打包时直接写入临时目录。Astra 的 [v004 四张成品](../../assets/character/astra/hands/v004/export/) 是独立输入，需保留。

0.2.76 在游戏 0.115.0 与 Skin Changer 1.0.48 下复现了宝箱手臂回到原版的问题。切换器隔离了 `CharacterModel` 的四个手势贴图补丁。工作区修复改在 `NHandImage` 初始化、换手势和恢复指向后检查玩家席位，只替换使用 GPT 人物的储君原版手图，服装沿用本机选择。切换器延迟同步直接写入贴图时，在绘制前检查变化，节点退出时解除监听。

离线档 40004 在启用和关闭切换器时均逐像素核对了两套服装的四种手势，并检查跳过、抓取、恢复指向及同场铁甲战士。启用切换器时另模拟了贴图被延迟写回。真实联机仍需验证多名储君同时出现、双方外观不同、前后排切换时的手部归属。
