# Astra 处决样片 v020 制作记录

[逐帧页](../../design/GPT-execution-fl2va-v020.html) · [用户反馈与后续讨论](../../docs/22-execution.md#拉远归掌-v020) · [整片](../../assets/character/execution/fl2va/v020/joined.mp4) · [无闪光循环](../../assets/character/execution/fl2va/v020/loop.mp4)

用户认可 v020 作为合格的流程样片。可以复用分段生成、跟踪合成和循环方法。画风、起手与收势还需要重新设计。本次保留原片和试片题签，未接入游戏。

## 从画稿到镜头

先画相邻镜头共用的姿势，近景留空掌和深靛色底，给合成的八环留空间。远景、上摇、拨环、归掌、循环分别生成。切换景别时用崖沿、衣袖或白场遮住接点。下表为本次剪辑，整片按 24 fps 从零计帧。所有生成段使用本机 MiniMax H3 FL2VA INT8、Turbo 8 步、1024 × 576。链接中的 API 文件保留动作提示词与种子。

| 整片 | 来源与实际剪法 |
|---|---|
| F0–44 | [dive](fl2va-dive.api.json) 从 scene/v001/collapse-astra 到 v005/step。取原片 0–25、28–43、45、48、52。先播推进，战场截图在上层碎开。[崖壁与碎岩](fl2va-v006.md) |
| F45–66 | [rise](fl2va-rise.api.json) 从 step 到 ascend，用全部 22 帧。沿衣袖上摇，接到近脸。 |
| F67–102 | [lower](fl2va-lower.api.json) 从 ascend 到 tune，用 intent 引导原片第 19 帧。去掉共用首帧。F102 按触环处理。[近景画稿与命令](fl2va-v005.md) |
| F103–129 | 继续用 lower。F109 之后放慢手部，八环、星尘和推镜仍按输出帧更新。[变速](fl2va-v008.mjs)用额外 12 帧，峰值参数 30，扩张参数 2.25。 |
| F130–168 | [八环](fl2va-v015.mjs)与四角星收至不可见，F144 同心，F146 起重新扩张，F149–150 裂开，F151 放射。背景用[暗场](fl2va-v016.mjs)，日蚀和敌人比例 0.8，关掉边缘闪光。F163 铺白，F166–168 保持白场。 |
| F169–206 | [return-wide](fl2va-return-wide.api.json) 从 v005/intent 拉到 v020/settle，用原片 0–37。空掌远景以 v007/gather 的表情和手势、v007/unfold 的角型和腰部为参考重新画。 |
| F207–358 | [vigil-wide](fl2va-vigil-wide.api.json) 首尾都用 settle。原片 0–37 每张放两帧，省去重复终姿，顺放两遍。海报和星象仪按 152 帧走完一轮。 |

## 合成与检查

1. 先检查无特效原片。用 320 × 180 联系表标记掌心、接触点和半径，乘四用于 720p。[近景合成](fl2va-closeup.mjs)处理指尖遮挡，[星象仪](../vfx/orrery-orb.mjs)用两主六辅。换片后重新标定。
2. [收尾合成](fl2va-ending.mjs)在输出分辨率下抠除深底，保留眼线和深色腰带。[本版参数和海报](fl2va-v020.mjs)按背景、横栏、人物、八环、前景、题签分层。角尖在横栏前，检查眨眼和发梢是否漏底。
3. 在逐帧页按 V 查看全片，E 单看海报，C 与 v019 同帧对照。检查 F102 触环、F143–145 隐去、F166–168 白场、F206→207 交接及 F358→207 循环。

### 用留档素材重合成

仓库根目录运行以下命令。输出到新的目录。依赖本机 .godot/rig-analysis 下的 Canvas、FFmpeg 和系统字体，合成不调用 H3。

```powershell
node tools/execution/fl2va-v020.mjs .godot/fl2va/review20
```

### 单独再生成归掌和循环

前段生成命令见 [v006](fl2va-v006.md) 与 [v005](fl2va-v005.md)。以下命令另存两条原片。合成默认仍读 v020 留档。

```powershell
$comfy='F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$models='F:\Comfy-Desktop\ComfyUI-Shared\models'
$py="$comfy\.venv\Scripts\python.exe"
$root='assets/character/execution/fl2va'
$settle="$root/v020/settle.png"
foreach ($name in 'return','vigil') {
    $first=if ($name -eq 'return') { "$root/v005/intent.png" } else { $settle }
    & $py -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow "tools/execution/fl2va-$name-wide.api.json" --first $first --source $settle --output ".godot/fl2va/retry20/$name.mp4"
    if ($LASTEXITCODE -ne 0) { throw "$name failed" }
}
```

## 游戏接入时再做

**用户决定**　左下角「星归掌心」换成实际完成斩杀的卡牌名，右侧展示同一张牌的卡面。

**实现建议**　把题签文字和右侧牌面留给游戏绘制。两者取自同一张结算卡牌，保留本局名称、语言和升级状态。先用最长牌名和升级牌测试，留出掌心八环与指尖之外的空间。当前离线片以背石甲虫和固定题签示意，不能直接当作带动态信息的结算画面。
