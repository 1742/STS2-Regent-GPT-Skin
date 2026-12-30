# 悬停表情与日常插画

[全部表情与牌名](../../design/expressions/index.html) · [卡牌类型对应表](../../tools/inventory/ui.json) · [隔离验证](../ui/README.md#verify)

## 第二形态 · 0.2.94

战斗悬停表情只在常态下按 RitsuLib 设置显示。进入 Lord 后立即收起已显示的表情，并取消角色和手牌的悬停计时。离开形态后沿用原设置。原版提示、商店和篝火日常插画不受影响。多人开箱的指向、石头、剪刀和布固定使用 Astra 手势。

## 额度表情与篝火重置（定稿）

四档血量表情选用[分段额度条第一版](../../design/expressions/hp-quota-v001.png)，从自信、疑惑、发愣到流口水的降智小龙娘。运行 `node tools/game/quota.cjs` 将血量图导出至 `assets/expressions/quota/v001/export/`，将 [v008 亮绿双语切角边框](../../design/expressions/rest-quota-v008.png)拆分至 `assets/expressions/quota/v004/export/`。定稿沿用圆边版的亮绿色和手绘切角。旧试稿与导出已移入本机[归档清单](../../backups/production/expressions/quota-v008/manifest.csv)，可按原路径恢复。两张剑牌仍用 v004 的 hp-1，嵌入名为 blade。

储君篝火回血按钮在简繁中文使用「重置」和简中卡面，其余语言使用 Reset 和 BANK RESET。原生选项、说明与结算保持不变。[实机截图](../../design/expressions/quota-live.html)来自 v0.115.0 离线档 40004。使用 smoke.ps1 分别设置 GPT_REGENT_RESET=1 和 GPT_REGENT_HOVER=1，核验简中、英文、简中切换，30/75 回到 52/75，以及四档悬停。切换语言的测试仅覆盖简中和英文。

## 商店与篝火日常插画

已选用 [v009 四张插画](../../design/expressions/daily/index.html)。试戴发夹、最后一枚金币、看流星和分享棉花糖依次替换深度思考、上下文已满、温馨和压榨。保留降智小龙娘、五小时限制、鹈鹕和防御龙。两处房间共用八张，本机版固定为 Astra。旧图保留在素材目录。

离线档 40004 [实机测试](../../design/expressions/daily/a2-live.png)通过。商店和篝火各轮播八张，无组内重复，移出隐藏，打开交易界面时插画收起。

[v008 环境光试稿](../../assets/expressions/daily/v008/source/)保留 [v007 平涂人物](../../assets/expressions/daily/v007/source/)，参照 [v006](../../assets/expressions/daily/v006/source/) 加入窗光、柜台反射、远山与营火。[v009](../../assets/expressions/daily/v009/source/) 沿用 v008 构图，商店两张分别参考鹈鹕和防御龙，两张夜景参考五小时限制。历史画风对照运行 `pwsh -File tools/game/daily-frames.ps1 -Version v009` 套框，旧版分别指定相应版本号。四版均套框后运行 `node design/expressions/daily/preview.cjs` 生成[画风对照](../../design/expressions/daily/four-styles.png)。不带版本参数时仍处理 v005。

## 战斗悬停 v004（历史记录）

用户选定 A2 框和 [v003 画风的新三联图](../../assets/expressions/hand/v004/source/trio.png)。自上而下为思量、得意、开心。参考形象来自小叶子，表情来自喵了个猫，本机参考截图不进包。其余七张手牌和四档血量沿用原画，包括满血档。上一轮 B 版灰紫竖瞳、满血复用得意和受伤试稿均留作对照。

战斗框保留直边装饰、四芒星和独立旋转星象仪。为避免遮挡人物，定稿去掉上下两条弧形星轨。商店和篝火的 v010 导出共用这套框。

本机隔离重建核验 47 项输出、3 张预览、13 项选人文件。原缓存 lord.bin 读取被拒，隔离编译改用当时的源素材重新生成处决资源。DLL 内 23 项悬停资源摘要与选定文件一致。普通包 0.2.67 保持不变。

## 画法与构图
外沿使用深靛、金色和深紫三道线，内沿用高亮渐变，角部留出旋转星系的位置。眼睛和眉梢尽量放在中间，避开右上角遮挡。血量图通过视线、表情和内框底色逐渐加重紧张感。手牌图优先表达具体反应，日常插画留足动作与文字空间。两套外观共用这些图片。

| 类别 | 定稿和源文件 | 导出与触发 |
| --- | --- | --- |
| 战斗人物 | [四档额度原图](../../design/expressions/hp-quota-v001.png) | 按从左至右、从上至下切成四张 720 × 400 的带框图。血量下限分别为 75%、50%、25%，最后一档低于 25%。零血量不显示。沿用 hp/v003 的 120 × 120 星系 |
| 手牌 | [hand/v003](../../assets/expressions/hand/v003/) 的七张原图与 v004 三联图 | 同样输出 720 × 400。26 张手牌中君王之剑、追踪之刃复用原 hp/v004 的 hp-1，其余使用十幅独立表情。王国资产用星眸，创世纪用神性觉醒，月面射击用暗面 |
| 商店和篝火 | [v005](../../assets/expressions/daily/v005/) 与 [v009](../../assets/expressions/daily/v009/) 各四张 | [v010 导出](../../assets/expressions/daily/v010/export/) 每张 720 × 400。按原比例取景，斜边空缺用镜像补齐，保留算式、金币和防御龙的三位数字。每八次打乱一组，跨组避免连续重复 |

## 制作和接入

在仓库根目录用 PowerShell 7 运行。脚本将 source 中的 PNG 重新套框并保存到对应 export，保留原图不变。手牌和房间的 source 只放选定插画，避免把总览或备选稿混入 DLL。

```powershell
./tools/game/hp-frames.ps1
node tools/game/a2.cjs
node tools/game/quota.cjs
```

补做旧版[动态预览](../../design/expressions/battle.gif)时，使用安装了 ImageMagick 的环境执行 `./tools/game/hp-frames.ps1 -Preview`。这一步读取 source/hand.png 作为布局底图，帧序列放在 build/hp-preview。

[HoverFace.cs](../../src/GPTRegent/HoverFace.cs) 读取血量、鼠标命中区域与手牌类型。首次悬停角色 200 毫秒、手牌 100 毫秒后启动 C 版气泡。以 720 × 400 图上的四芒星 (52, 343) 为支点，180 毫秒内从 81% 放大到 103% 再回到 100%。连续换牌直接换图。移开保留 120 毫秒跨牌宽限，随后 80 毫秒淡出。按下左键立即收起。只响应属于该玩家且在手牌区的卡。预览框基准缩放 70%，手牌额外放大 1.35 倍。星系独立 8 秒一圈。

隔离副本使用离线档 40004、Astra 和普通包 0.2.67 的 PCK 配套测试 DLL。运行 smoke.ps1 时设置 GPT_REGENT_BUBBLE=1 可复现[实机录像](../../design/expressions/hover-bubble/live.mp4)和[局部慢放对应的测试](../../design/expressions/hover-bubble/slow.mp4)。脚本使用固定 60 Hz 和模拟鼠标事件，记录 502 帧，覆盖三张新表情、快速换牌、人物悬停和离开。另用 GPT_REGENT_CARD_HOVER=1 验证 26 张映射及两张无表情的手牌。真人操作、右侧站位和联机仍待验证。

[DailyHover.cs](../../src/GPTRegent/DailyHover.cs) 在商店与篝火共用插画池，通过 HoverFace.Bubble 复用战斗角色的 200 毫秒触发、180 毫秒展开、120 毫秒宽限和 80 毫秒淡出。短暂移开再回来继续显示同一张，收起后再悬停才轮换。打开交易界面、按下左键或角色离场时立即隐藏。角色在屏幕右侧时插画应向左展开。

## 验收

检查恰好 75%、50%、25% 及低于各阈值的状态，确认只在对应档位换图。拖牌、左键按住、人物隐藏、设置关闭时应收起。反复更换房间检查没有残留节点。原有单人离线记录覆盖常规站位，右侧站位和真实联机仍待验证。
