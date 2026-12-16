# 悬停表情与日常插画

[全部表情与牌名](../../design/expressions/index.html) · [卡牌类型对应表](../../tools/inventory/ui.json) · [隔离验证](../ui/README.md#verify)

## 画法与构图

同一张斜边三轨框贯穿战斗和房间。外沿使用深靛、金色和深紫三道线，内沿用高亮渐变，角部留出旋转星系的位置。眼睛和眉梢尽量放在中间，避开右上角遮挡。血量图通过视线、表情和内框底色逐渐加重紧张感。手牌图优先表达具体反应，日常插画留足动作与文字空间。两套外观共用这些图片。

| 类别 | 定稿和源文件 | 导出与触发 |
| --- | --- | --- |
| 战斗人物 | [hp/v003](../../assets/expressions/hp/v003/) 的 source/overview.png | 按从左至右、从上至下切成四张 720 × 400 的带框图。血量下限分别为 75%、50%、25%，最后一档低于 25%。零血量不显示。另导出 120 × 120 的 galaxy.png |
| 手牌 | [hand/v003](../../assets/expressions/hand/v003/) 的十张原图 | 同样输出 720 × 400。26 张手牌中君王之剑、追踪之刃复用 hp-1，其余使用十幅独立表情。王国资产用星眸，创世纪用神性觉醒，月面射击用暗面 |
| 商店和篝火 | [daily/v005](../../assets/expressions/daily/v005/) 的八张插画 | 每张 800 × 560。防御龙的右边缘跟随斜框，保证最后一位数字清晰。每八次打乱一组，跨组避免连续重复 |

## 制作和接入

在仓库根目录用 PowerShell 7 运行。脚本将 source 中的 PNG 重新套框并保存到对应 export，保留原图不变。手牌和房间的 source 只放选定插画，避免把总览或备选稿混入 DLL。

```powershell
./tools/game/hp-frames.ps1
./tools/game/hover-frames.ps1
./tools/game/daily-frames.ps1
```

补做[动态预览](../../design/expressions/battle.gif)时，使用安装了 ImageMagick 的环境执行 `./tools/game/hp-frames.ps1 -Preview`。这一步读取 source/hand.png 作为布局底图，帧序列放在 build/hp-preview。

[HoverFace.cs](../../mod/HoverFace.cs) 读取血量、鼠标命中区域与手牌类型。角色悬停 200 毫秒显示，手牌 100 毫秒，离开 120 毫秒收回。只响应属于该玩家且在手牌区的卡。预览框基准缩放 70%，手牌额外放大 1.35 倍。星系独立 8 秒一圈。

[DailyHover.cs](../../mod/DailyHover.cs) 在商店与篝火共用插画池，悬停 200 毫秒后出图，商店打开交易界面时隐藏。角色在屏幕右侧时插画应向左展开。

## 验收

检查恰好 75%、50%、25% 及低于各阈值的状态，确认只在对应档位换图。拖牌、左键按住、人物隐藏、设置关闭时应收起。反复更换房间检查没有残留节点。原有单人离线记录覆盖常规站位，右侧站位和真实联机仍待验证。
