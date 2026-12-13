# Astra 碎岩入镜 06

[逐帧对照](../../design/GPT-execution-fl2va-v006.html) · [试片记录](../../docs/22-execution.md#碎岩入镜-v006) · [合成脚本](fl2va-v006.mjs) · [近景共用部分](fl2va-closeup.mjs)

## 离线合成

从仓库根目录执行，输出位置需为未占用的文件名。沿用项目本机的 Canvas、FFmpeg、星象仪绘制脚本和 v005 两段近景。下面一行只做合成，无需重新推理。

```powershell
node tools/execution/fl2va-v006.mjs .godot/fl2va/review06.mp4
```

- 每帧先贴推进原片。F0 用 0.2.52 单人实战图完整盖住视频。F1 起，角色附近先让位，地面分块随后沿斜向裂口向外掀起。上半屏和敌人按区域退去，手牌在石块转动前就淡去。
- 分块按疏密不同的八排种子计算 Voronoi。两侧共享边线缺口。石块顶面用遗迹地面，侧壁取 v005 的 basalt，按绕轴旋转画出厚度。大小碎块和余光均有固定随机序列。投影、站位保护范围和遮挡依赖当前截图，换图后要重新检查。
- 推进源帧依次为 0–25、28–43、45、48、52。成片 F45 起使用上摇 0–21，再接垂眸 1–55。星象仪在远景由视频模型解释，近景按 v005 的跟踪坐标合成。对照页的帧映射需与剪辑表一起调整。

## 重新生成推进原片

[工作流与英文提示词](fl2va-dive.api.json) · [首帧](../../assets/character/execution/scene/v001/collapse-astra.png) · [尾帧](../../assets/character/execution/fl2va/v005/step.png)

本机 MiniMax H3 FL2VA INT8，Turbo 8 步，种子 30261，无中间引导。1024 × 576，24 fps。首轮推理耗时 189.15 秒。初次请求 44 帧，本机 H3 的时间维度向上对齐至 17k + 5，实际保存了完整的 56 帧 PNG。旧脚本按 44 帧检查导致封装中止，本次按实得 56 帧用同样的 FFmpeg 参数封装。留档图已明确写为 56 帧，离线入口同步了对齐规则。以下命令只写临时目录，合成默认读取 v006 留档。

```powershell
$comfy='F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$py="$comfy\.venv\Scripts\python.exe"
$scene='assets\character\execution\scene\v001'
$o5='assets\character\execution\fl2va\v005'
$work='.godot\fl2va\retry06'
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-dive.api.json --first "$scene\collapse-astra.png" --source "$o5\step.png" --output "$work\dive.mp4"
```
