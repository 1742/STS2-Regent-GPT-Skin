# Astra 推镜试片 01 · MiniMax H3 FL2VA

[对照预览](../../design/GPT-execution-fl2va-v001.html) · [观察与限制](../../docs/22-execution.md#fl2va-推镜试片-v001)

用 ComfyUI 0.47.5 自带的 Python 3.13 和原生 MiniMaxH3ImageToVideo 节点跑首尾帧。模型、文本编码器、VAE 与 LoRA 的文件名、种子、英文提示词和完整采样参数在三份 API 格式的工作流里。渲染不启动 HTTP 监听，不加载自定义节点、在线节点或用户保存的工作流。每次任务的输入副本和原始帧写入独立的 `.godot/fl2va/<任务编号>/`。输出是无声 H.264，按原生 24 fps 编码，未补帧。

- [全身起步](fl2va-v001.api.json) 以 [lead3.png](../../assets/character/execution/storyboard/v003/lead3.png) 的左上格、右上格作为首尾帧。节点裁取范围为 (4,5) 和 (840,5) 起的 828 × 460 像素。脚本将整张底图作为 astra-source.png 传入。
- [远景起步](fl2va-wide.api.json) 以 [distant.png](../../assets/character/execution/fl2va/v001/distant.png) 为首帧，尾帧使用同一幅手部画稿。两片使用同一个种子，提示词、起始视距、时长和尺寸有变化，不能把效果差异单独归因于其中一项。
- [远景至全身](fl2va-approach.api.json) 从同一张远景出发，只推到全身。与第一条共用全身画稿作为中间构图。

## 重跑

在仓库根目录运行。默认使用项目已有的 Windows FFmpeg。以下输出到新文件。

```powershell
$comfy = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$models = 'F:\Comfy-Desktop\ComfyUI-Shared\models'
$python = "$comfy\.venv\Scripts\python.exe"
& $python -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-v001.api.json --output .godot/fl2va/review-push.mp4
& $python -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-wide.api.json --output .godot/fl2va/review-wide.mp4
& $python -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-approach.api.json --output .godot/fl2va/review-approach.mp4
```

## 远景首帧

使用内置 ImageGen 绘制独立远景，保留人物原来的托掌方向，在她面前留出运镜空间。输入顺序如下。

1. `assets/character/execution/storyboard/v003/lead3.png`
2. `assets/character/battle/v017/source/idle.png`

```text
Create a SINGLE 16:9 full-bleed super-wide cinematic establishing shot. This is the START FRAME of a long forward dolly shot in a Japanese animated fantasy film. NO GRID, no inset panels, no captions. Imagine the observatory terrace of the UPPER LEFT scene of the first reference, but our camera has pulled FAR, FAR BACK, to THREE TIMES the current distance. The character is a SMALL FULL BODY FIGURE in a grand landscape. See the entire broad expanse of the circular marble observatory court in front of the girl. Very important: she occupies just 30 PERCENT of the image HEIGHT horn tips to boots. Her center stands at exactly one quarter of the frame width from the LEFT; feet at 67 percent frame height, head at 37 percent. The floor below her fills the entire bottom third of the frame. The sky is a serene deep indigo with violet-pink glow over distant mountains. Tall elegant marble columns and indigo banners left and right beyond the balustrade, city lights beyond, a huge brass astronomical instrument at the far right, a few curved gold inlaid lines in the deep blue marble floor providing strong perspective lines toward the girl's location. Deep, layered perspective. Keep the center and right of the terrace empty. Artwork and twilight colors identical to upper LEFT image of reference one. No crowd, no other characters.

Exactly one distant small woman in a precise silhouette like SECOND reference: poised still, seen full-length facing SCREEN RIGHT, relaxed upper body, one forearm raised with open upturned EMPTY palm to screen right, and her other hand hangs relaxed beside her thigh. Her pearl silver hair flows to the left, segmented ivory horns, single knot at ear, pointed ear, white scaled dragon tail to left, long indigo and white gown, gold details. Preserve the lovely tiny figure's shapes from ref 2; make her pop on the background with gentle pale light. No object in her hands, no glowing magic, no star over her palm. Distant wide shot. A single uninterrupted landscape view edge to edge, NO second view, lines, cut-ins or portraits.
```

## 分段版剪辑

先用三个工作流生成原片。以下按零起始帧号从前段取 32 帧、后段取 41 帧，未混合两段的像素。路径以仓库根目录为准。

```powershell
$ff = (Resolve-Path '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe').Path
$out = '.godot/fl2va'
& $ff -loglevel error -n -i "$out\review-approach.mp4" -i "$out\review-push.mp4" -filter_complex "[0:v]select='lte(n,24)+eq(n,26)+eq(n,28)+eq(n,31)+eq(n,35)+eq(n,41)+eq(n,48)+eq(n,55)',setpts=N/(24*TB)[a];[1:v]select='eq(n,2)+eq(n,5)+between(n,7,45)',setpts=N/(24*TB)[b];[a][b]concat=n=2:v=1:a=0,format=yuv420p[v]" -map "[v]" -r 24 -an -c:v libx264 -crf 14 -movflags +faststart "$out\review-joined.mp4"
```
