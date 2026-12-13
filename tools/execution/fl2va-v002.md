# Astra 推镜试片 02 · MiniMax H3 FL2VA

[逐帧对照](../../design/GPT-execution-fl2va-v002.html) · [观察与限制](../../docs/22-execution.md#fl2va-推镜试片-v002)

四张独立画稿按露台远景、半身、面部与手部排列。相邻视频共用交接画稿。三份工作流记录完整的模型名、种子、提示词与采样参数，均以 1024 × 576 原生生成。运行环境和隔离方式沿用 [v001](fl2va-v001.md)。`--first` 传入首帧，`--source` 传入尾帧。

## 重跑

在仓库根目录运行，以下输出到新的试验目录。重跑时用新目录保留旧片。

```powershell
$comfy = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$models = 'F:\Comfy-Desktop\ComfyUI-Shared\models'
$python = "$comfy\.venv\Scripts\python.exe"
$frames = 'assets/character/execution/fl2va/v002'
$o2 = '.godot/fl2va/review02'
$ff = '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
& $python -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-advance.api.json --first "$frames/courtyard.png" --source "$frames/approach.png" --output "$o2/advance.mp4"
& $python -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-focus.api.json --first "$frames/approach.png" --source "$frames/glance.png" --output "$o2/focus.mp4"
& $python -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-reach.api.json --first "$frames/glance.png" --source "$frames/fingers.png" --output "$o2/reach.mp4"
```

## 剪辑

首段 F20–21 顶边有短暂黄光，取 F19 的天空做局部遮盖。第一段保留 36 帧，第二段跳过共同首帧，取 26 帧。第三段跳过共同首帧，F1–20 全留，之后用偶数帧缩短停留。 合计 91 帧，按从零起算标号。未使用补帧或放大。

```powershell
& $ff -v error -n -i "$o2\advance.mp4" -i "$o2\focus.mp4" -i "$o2\reach.mp4" -filter_complex "[0:v]split=2[main][sky];[sky]trim=start_frame=19:end_frame=20,crop=176:100:210:0,setpts=PTS-STARTPTS[clear];[main][clear]overlay=x=210:y=0:enable='between(n,20,21)'[fixed];[fixed]select='lte(n,29)+eq(n,31)+eq(n,34)+eq(n,38)+eq(n,43)+eq(n,49)+eq(n,55)',setpts=N/(24*TB)[a];[1:v]select='between(n,1,14)+gte(n,16)*not(mod(n,2))',setpts=N/(24*TB)[b];[2:v]select='between(n,1,20)+gte(n,22)*not(mod(n,2))',setpts=N/(24*TB)[c];[a][b][c]concat=n=3:v=1:a=0,format=yuv420p[v]" -map "[v]" -r 24 -an -c:v libx264 -crf 13 -movflags +faststart "$o2\joined.mp4"
```

## 画稿

内置 ImageGen 各生成一张，以下按输入顺序列出参考图和实际提示词。

### [courtyard.png](../../assets/character/execution/fl2va/v002/courtyard.png)

1. `assets/character/execution/fl2va/v001/distant.png`

```text
Precise localized edit of this ultra-wide anime landscape illustration. Eliminate the large brass astronomical instrument and its stone plinth on the far RIGHT of the frame entirely. In the cleared space continue the same unobstructed violet sunset sky, hazy distant mountains, tiny city lights and continuous horizontal waist-high marble balcony balustrade from the middle distance, without any new objects. Keep the far-right ornate arched colonnade in the background. Maintain EVERYTHING else in the image. Preserve the small silver-haired horned woman standing on the left at 1/4 screen width, the exact same scale and pose, palm empty; preserve both of her ivory horns and long white wavy hair, purple-white dress, the white tail, the arches at left, the sky, setting, colors, camera position and reflections in the polished marble floor exactly. Retain the flush narrow gold inlay in the stone floor only. No freestanding rings, foreground decorations, wheels, globes or special effects. Full bleed 16:9 widescreen.
```

### [approach.png](../../assets/character/execution/fl2va/v002/approach.png)

1. `assets/character/execution/fl2va/v002/courtyard.png`
2. `assets/character/battle/v017/source/idle.png`
3. `design/character/v003.png`

```text
A single 16:9 horizontal high-resolution anime shot, full bleed. On the exact same terrace as the first image, advanced TOWARD the small woman, camera now at her chest level for a medium-long shot of her, from the tips of her horns at the top edge down to her knees at the bottom edge. Character's face at horizontal 36 percent of the screen; her open hand close to dead center of the screen. Keep her turned to the RIGHT. Use the second reference for her EXACT clothing and standing gesture and the third for the beautiful and delicate features of her face. Both graceful ivory segmented horns, silver lavender hair with wind blowing gently toward screen left, the white knot clip on viewer LEFT with one hanging white tassel, pointed ear below. Crisp gentle lavender eyes open and attentively looking toward the right, relaxed brows, quietly focused. Same pose as second reference, near arm is hanging down with the hand starting to lift from the thigh, other arm already bent with the empty open palm upturned in front of her at the level of her ribs. Single crescent on the far shoulder, white knot on her dark indigo collar, ivory and purple embroidered gown.
The background perspective is the continuation of reference one: to the far LEFT edge a lavender marble column with a dark banner; across the bottom a low marble balcony railing, a distant city glimmering among layered purple mountains, vast uninterrupted evening blue sky across the whole RIGHT side with a slim warm pink horizon near the bottom third. Keep all 4 corners completely clear of any foreground objects. No astronomical instruments, no brass wheels, no arcs, no floating objects, no rings, no magical effects. No words, frames or borders. A very crisp, beautiful modern Japanese anime production still, clean fine lines at the eyes, clear grouped pastel light and shadow planes exactly like reference three. No haze on subject.
```

### [glance.png](../../assets/character/execution/fl2va/v002/glance.png)

1. `assets/character/execution/fl2va/v002/approach.png`
2. `design/character/GPT-望月星逸.png`
3. `design/character/v003.png`

```text
A single breathtaking 16:9 anime film close-up on this very same terrace seconds later. Camera is MUCH CLOSER to the woman in reference ONE, eye level. Framing is from her cropped horn bases at the top edge to just below her collar at the bottom edge. Her luminous face is the main focus and LARGE, cheek and chin fully visible, eyes about 35 percent of frame height. Eye nearest us at about 34 percent frame WIDTH, face at left, turned 3/4 towards the RIGHT so we clearly see both beautiful irises. This is a quiet intimate moment. She is seriously focused on her gently upturned palm just below her eye level at the lower RIGHT of the picture. Both violet eyes open, looking slightly down and right; very delicately parted lips, brows relaxed, tender and attentive like reference TWO. Keep a soft young cheek, clear lilac eyes with a dark oval pupil and a small glint, elegant thin upper lashes. Keep the EXACT CHARACTER STYLE of the rightmost face detail in the THIRD model sheet. Fine and clean, exceptionally crisp, subtle colored lines, deliberate cel shapes in the shadows in pearl-white hair. Two ridged ivory horns cropped at top of frame, long elf ear on left and the white woven six-loop round knot and straight white tassel of reference one on her viewer LEFT temple. Hair sweeps softly towards left. A matching small knot at the neck, visible violet stand collar. Just ONE relaxed empty palm seen at lower RIGHT edge of frame, fingers pointing RIGHT, no object in the air above it. Other hand OUT OF FRAME. Do not duplicate any hands.
Behind her is only clear quiet indigo-violet sky melting into blurred mauve hills and sparse golden city lights near the bottom right edge. Keep the entire right side clear. No props, instruments, patterns, wheels, circles, halos, light effects, glow or wording. Single continuous anime frame with no borders or panels.
```

### [fingers.png](../../assets/character/execution/fl2va/v002/fingers.png)

1. `assets/character/execution/storyboard/v003/lead3.png`
2. `assets/character/execution/fl2va/v002/glance.png`

```text
Draw ONE full-bleed widescreen 16:9 anime movie keyframe. Re-draw ONLY THE TOP RIGHT PANEL of reference 1, continuing from reference 2. Magnified close-up of the SAME two elegant hands of a single anime heroine. Precisely follow the layout of the top right panel: lower hand comes from lower left white and violet sleeve, palm facing up in profile horizontal, relaxed fingers pointing diagonally up to screen right, wrist at x=34%, y=83%, fingertips entirely visible at x=85%, y=64%. Her other hand, with a white angular ruffled cuff with lavender shadows and purple silk sleeve, comes up from the left edge to the upper left quadrant, bent wrist, gracefully arched fingers. Upper index fingertip reaching towards empty air at x=53%, y=29%. Leave the large empty negative space between both hands. Anatomically correct hands, fine tapered fingers, five per hand, beautiful crisp fine linework and bright ivory pink skin, finely drawn fingernails. Only two unadorned hands and a little sleeve. Background should match the SECOND image's rich smooth deep cobalt indigo sky at dusk, a thin band of out-of-focus mauve mountains and soft blurry tiny amber lights of the distant city near bottom only. No architecture in corners. Uniform unbroken indigo upper background. Very clean polished 2D Japanese animation production frame with the exact cel shading and color design of image 2. No brass details anywhere, no rings, no arcs, no wheel, no jewelry, no foreground streaks, no props, no light effects, absolutely nothing between the hands. No face, no body, no hair. No grid, no sheet, no text and no borders.
```
