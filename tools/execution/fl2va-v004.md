# Astra 战场入镜 04

[逐帧对照](../../design/GPT-execution-fl2va-v004.html) · [生成脚本](fl2va-v004.mjs) · [试片记录](../../docs/22-execution.md#战场入镜-v004)

使用仓库已有的 Spine 运行库、Canvas 与 FFmpeg。在根目录执行下列命令，另存为未占用的文件名。

```powershell
node tools/execution/fl2va-v004.mjs .godot/fl2va/review04.mp4
```

脚本读取 0.2.52 的 1280 × 720 单人战场截图和 rig/v040。脚点约 (314,489)，星象仪中心约 (352,329)。远景取自游戏骨骼待机，加上发梢、尾巴和托掌的轻微调整。以相机纵深控制投影大小，地面环线按透视投影，远处城景不上横移。F44 起把 v003 的 1024 × 576 原片按 16∶9 放大至 1280 × 720，继续用游戏的 `orb(t,8,2)`，手掌跟踪表按 320 × 180 坐标填写，手部遮挡使用局部肤色遮罩。仅适用于这组画面。更换战斗站位需重取脚点和掌心，换影片需重校手部跟踪。

## 空露台

以 [v003 全身稿](../../assets/character/execution/fl2va/v003/stance.png) 为唯一参考，使用内置 ImageGen 绘制 [terrace.png](../../assets/character/execution/fl2va/v004/terrace.png)。

```text
Precise cleanup of THIS background plate for animation. Output an exact 16:9 full bleed widescreen picture. REMOVE THE ENTIRE WOMAN and every part of her, all of her white hair, horns, body, clothes, tail, shoes and residual shadows or reflection. Reveal the EMPTY terrace and distant city behind her. Preserve everything else EXACTLY, in its present position with exactly the same size, colors, perspective, brightness, and style. Very important that this still perfectly registers with the existing image. Preserve the single far left cropped marble pillar with small hanging purple pennant, the exact starless ultramarine sky and slim glowing mauve pink sunset clouds over the mountain ridge at y=59%, the lit dome at x=72% across and right town, and precisely align the top of the lilac horizontal balustrade at y=71.5%, and the floor starts at y=82%. Continue the existing railing seamlessly through where character was; same evenly spaced arches and tiny warm lamps. Continue the floor's polished lavender tiles and gold inlay. Same crisp 2D anime background art, no new objects, no new detail. No props, no people whatsoever, no particles or text.
```
