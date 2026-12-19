# 战斗界面与地图标记

[动态预览](../../design/ui/index.html) · [选版清单](../../tools/inventory/ui.json) · [选人](../select/README.md) · [悬停](../expressions/README.md)

## 视觉规则

能量用暖金太阳，星辉用蓝紫月盘和四芒星。六瓣星环以深靛色衬底，外圈的光色从香槟金过渡到冰蓝。大盘保留轨道和天体，费用角标只留连续外圈，24 像素正文图标只画主要轮廓。数字直立，空值降低盘面亮度，文字转淡红。牌堆沿用相同冷暖关系，抽牌为日，弃牌为月，消耗为漩涡。

## 资源与制作

| 对象 | 文件 | 绘制和接入 |
| --- | --- | --- |
| 顶栏头像与地图标记 | [map-avatar/v001](../../assets/ui/map-avatar/v001/) | 在概念图中选头像 C、地图 B。保留头像、外轮廓和地图标记三张透明图，随 PCK 覆盖原版路径。修改时在地图浅底和暗色顶栏分别检查轮廓 |
| 计数器 | [counters/v012](../../assets/ui/counters/v012/) | 2048 × 1152 图集每格 128 px，16 列。16 至 143 存地球自转。大盘 12 秒正转，小盘 8 秒反转。保留原生读数、滑入动画和悬停，整体放大 1.22 倍，按 720p 右移 20 px |
| 费用角标与卡框 | [costs/v003](../../assets/ui/costs/v003/) | Sol 和 Luna 各 440 × 440，去掉外缘天体，保留六瓣及主图案。[CardFrames.cs](../../src/GPTRegentUI/CardFrames.cs) 用着色器把原版框调成香槟金 |
| 正文图标 | [inline/v001](../../assets/ui/inline/v001/) | 先绘制 384 px 图再缩至 24 px。[InlineIcons.cs](../../src/GPTRegentUI/InlineIcons.cs) 识别储君正文，保持费用图独立 |
| 回合键与牌堆 | [piles/v005](../../assets/ui/piles/v005/) | 日落月升按钮与发光层独立，三个牌堆共六张图。消耗牌边上的卡片静止，旋涡顺时针 18 秒一圈。[CombatHud.cs](../../src/GPTRegentUI/CombatHud.cs) 保留原生数字和交互 |

0.2.75 界面包在 RitsuLib「GPT 储君界面」提供的[两个独立开关](../development/game.md#玩家设置)分别控制战斗界面和卡牌框。关闭战斗界面美化时保留原版计数器的位置、大小、数字和交互。关闭卡牌框美化时，卡牌复用会恢复星辉角标纹理和两种角标的过滤方式。

计数器、费用和正文图标共用 [celestial-ui.cjs](../../tools/game/celestial-ui.cjs) 的描边和色板。调整时先看空值、双位能量及三位星辉，再看实机手牌和图鉴正文。分别检查普通、双费用、星辉 X 费、正文图标和独立提示框。网页使用定稿图集模拟，字体与实际游戏有差异。

从根目录运行以下命令会直接更新对应 export。牌堆输出另读 source/battle.png 生成本地布局预览，截图不进入发行包。费用、计数器和牌堆纹理为 DLL 内嵌资源，正文、头像和地图标记由 PCK 提供。

```powershell
node tools/game/counters.mjs
node tools/game/card-costs.mjs
node tools/game/inline.mjs
node tools/game/piles.mjs
```

<a id="verify"></a>
## 隔离验证

保留 [Node 依赖与本机工具](../development/assets.md)，使用 Python 3.11+、Node、PowerShell 7 和 Windows System.Drawing。在仓库根目录运行。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B tools/inventory/verify-ui.py
```

[验证脚本](../../tools/inventory/verify-ui.py) 在 build 下创建临时副本，复制制作输入和依赖，运行实际生成器，结束后清除临时目录。53 项包含头像与拆件等 11 项、13 张界面图、23 张原悬停图和[四档额度表情与双语重置按钮](../expressions/README.md)共 6 张新图。另比对 3 张界面预览和 13 项场景导出。前两组对照工作区定稿，场景对照[迁移前的 SHA-256](../../tools/inventory/select-sha256.json)。已验证这三组均无字节差异。

头像和地图标记三张透明成图、露台双层、圣所空景与着色器作为输入保留。验证不从概念图自动复原这些手工资产。全包导入和实机操作按[工程手册](../development/assets.md)另验。
