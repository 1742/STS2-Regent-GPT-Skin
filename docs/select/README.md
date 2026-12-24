# 选人场景与外观切换

[场景与分层演示](../../design/select/index.html) · [清单](../../tools/inventory/ui.json) · [构建与恢复](../development/assets.md)

## 画面取舍

构图给左侧人物说明和底部头像栏留出空间，角色放在右侧。两套外观共用 Astra 探头头像，靠服装、姿态和背景区分。悬浮与回环动作参考《艾尔登法环》普兰顿桑克斯的静止感。原版储君和 Claude 愚者的选人画面可用来观察构图和小幅呼吸。参考文件只在本机查看。

- **Astra · 王城露台**　紫白礼装立于直栏边，人物与远处暖色街灯相隔一层冷色夜空。扶栏手与发根固定，发尾和宽袖末端顺风滞后。街灯沿主街转弯，薄云只在月前掠过，两者在 12 秒循环中错峰。
- **Lord · 日蚀圣所**　闭目合掌，盘尾悬坐。保持头、角、双手和上身的相对位置，用发束、裙摆和尾端表现重量。原景上浮下沉各 9 px，每 6 秒一轮。湖面反射随水纹衰减，金弧与星尘引导视线。不设置星座热点。

## 图层与导出

| 对象 | 修改位置 | 制作方式 |
| --- | --- | --- |
| [王城露台](../../assets/select/astra/v021/) | source/astra-terrace.png 是选定原画，export 里保留独立的 terrace.png、astra.png 和两份着色器 | 修图时空景和透明人物保持 1672 × 941 像素同框。空景暗部和栏杆接点仔细对齐。导出时左右拼成一张图集，terrace.gdshaderinc 负责基础风动，night.gdshaderinc 负责夜灯和云 |
| [日蚀圣所](../../assets/select/lord/v014/) | source/character.png 为 1090 × 1443 透明人物，lining.png 补后裙，export/background.png 为空景 | [拆件脚本](../../tools/game/select-parts.cjs) 延伸遮挡下的颜色，验证静止拼合零差异。按龙尾、左发、右发、后裙、左裙、躯干、双腿、右裙的顺序输出 PNG 与 parts.json。坐标从原画左上角算起 |
| [头像](../../assets/select/portrait/v003/) | source/astra.png 为批准的方形原图，旧铜橙版留在 v002 | [头像脚本](../../tools/game/select-portrait.cjs) 将原图等比缩至 152 像素，左下对齐，取 v002 铜橙按钮 (6,6) 的底色替换炭黑背景并向上补齐。正常态 132 × 196，锁定剪影 132 × 195 |

场景用 Godot 着色器驱动。[图层生成器](../../tools/game/select-layers.cjs) 把八件的位置和纹理写进 sanctuary.gdshader 的两个占位处。[场景脚本](../../tools/game/select-animated.cjs) 再注入露台函数和外观分支，输出游戏原路径 char_select_bg_regent.tscn。调整着色器结构时同步核对替换位置，确保保留父节点的颜色和透明度。

在仓库根目录运行。前两条重写对应定稿的导出和预览，第三条单独生成游戏场景。只检查现有文件可直接用[隔离验证](../ui/README.md#verify)。

```powershell
node tools/game/select-parts.cjs
node tools/game/select-portrait.cjs
node tools/game/select-animated.cjs build/select
```

完整构建把选人导出放在 Godot 首次导入之前，alternate/select 与房间及战斗贴图一起开启 mipmaps。保留原生选人页和 [AppearanceSelect.cs](../../src/GPTRegent/AppearanceSelect.cs) 的按钮定位。按钮跟随 InfoPanel，外观名中英文均为 Astra、Lord。首次进入默认 Astra，后续读取本机保存值，切换无须 RitsuLib。

## 验收

先看[过场实机](../../design/select/transition.mp4)。深靛色遮罩正常淡出 0.20 秒、淡入 0.32 秒。连点应能从当前透明度接续，外观立即保存，面板可操作。切人、重新选回和重启检查背景及已选服装是否一致。

检查发根、腰口和尾根有无漏底，确认倒影贴合水面。验证底栏遮挡和露台扶手，避免在头像下面安排重要细节。既有单人离线记录覆盖切换、重选、过场连点与保存。其他画幅和真实多人仍需复测。
