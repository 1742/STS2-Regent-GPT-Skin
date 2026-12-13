# Astra 多关键帧推镜 03 · MiniMax H3 FL2VA

[同帧对照](../../design/GPT-execution-fl2va-v003.html) · [观察与限制](../../docs/22-execution.md#fl2va-推镜试片-v003)

## 两条工作流

- [五张图](fl2va-multi.api.json) 用 `MiniMaxH3ImageToVideo` 传入 F0 和 F55，在 `BasicGuider` 前串联三个 `MiniMaxH3AddGuide`，依次传入 F10、F16、F32。各节点使用同一个 AV latent 和 VAE，依次接收上一节点的 positive。引导位置按输出帧从零开始计数，图像参与模型推理，不能保证逐像素吻合。
- [只用首尾](fl2va-pair.api.json) 直接把 `MiniMaxH3ImageToVideo` 的 positive 交给 `BasicGuider`。两条工作流只改变这三张引导的输入，其余参数相同。
- 运行环境沿用 [v002](fl2va-v002.md)。`--guide` 接受单个 PNG 路径，可重复传入，文件名需匹配工作流中额外的 LoadImage 节点。首尾帧仍用 `--first` 和 `--source`。保留原片以便检查实际的画面和节奏。

## 重跑

在仓库根目录执行。保留已有输出，重新试验时换一个输出目录。

```powershell
$comfy = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$models = 'F:\Comfy-Desktop\ComfyUI-Shared\models'
$py = "$comfy\.venv\Scripts\python.exe"
$o2 = 'assets/character/execution/fl2va/v002'
$frames = 'assets/character/execution/fl2va/v003'
$o3 = '.godot/fl2va/review03'
$ff = '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
& $py -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-multi.api.json --first "$frames\stance.png" --source "$o2\glance.png" --guide "$frames\knees.png" --guide "$o2\approach.png" --guide "$frames\chest.png" --output "$o3\multi.mp4"
& $py -B tools/execution/fl2va.py --comfy $comfy --models $models --workflow tools/execution/fl2va-pair.api.json --first "$frames\stance.png" --source "$o2\glance.png" --output "$o3\pair.mp4"
node tools/execution/fl2va-v003.mjs "$o3"
```

## 成片

[剪辑脚本](fl2va-v003.mjs) 保留五图原片的全部 56 帧。F17–36 用同一条影片 F16 的右侧城景稳定穹顶，沿袖口做遮罩，分别对齐山脊和栏杆的垂直运动，逐渐虚化后淡回原片。遮罩和位移按本次原片逐帧定值，换素材或重新推理后要复查。再接 v002 的 `reach.mp4`，跳过共用首帧，保留 F1–20 和 F22–38 偶数帧。总计 85 帧，无声，未补帧。

## 画稿

F16 和 F55 分别沿用 v002 的 [半身](../../assets/character/execution/fl2va/v002/approach.png) 和 [近景](../../assets/character/execution/fl2va/v002/glance.png)。另外三张画稿由内置 ImageGen 生成，以下按实际输入顺序列出参考图与提示词。

### [stance.png](../../assets/character/execution/fl2va/v003/stance.png)

1. `assets/character/execution/fl2va/v002/approach.png`
2. `assets/character/battle/v017/source/idle.png`
3. `design/character/v003.png`

```text
Create ONE 16:9 widescreen Japanese 2D animation keyframe, full bleed. Repaint image ONE with a wider lens to show the same woman FULL LENGTH. Strictly preserve the exact look of image ONE, including the placement of scenery, clean cel-shaded character, saturated smooth blue sky. This is another frame in the VERY SAME shot. Use image TWO for the complete lower dress, stance, tail and shoes only, and image THREE for the delicate precise face.
Composition is critical: show all of her from both ivory horn tips to both shoes, taking up 81% of frame height. Top of horns at y=9%, shoes on flat ground at y=90%. Position her head on the LEFT THIRD at x=34%, with the wide sky to her right. She faces right in three quarter profile, thoughtful attentive open lavender eyes looking right, relaxed eyebrows and neutral mouth, no smile. One pointed ear, segmented ivory horns, interwoven white ornament and white hanging tassel at left, long white lilac hair streaming softly to screen left. Same pose, empty open upturned palm held out to screen right at rib height, free hand relaxed by her side. Keep her features and the cel shading extremely crisp, beautiful clean dark upper lashes. Single purple gemstone crescent on far shoulder. Same ankle-length layered pleated purple and ivory gown, ivory tail curves down behind skirt. No glow, no haze on her.
Keep exactly ONE lavender marble column and ONE hanging indigo banner, both tucked against the far LEFT border (column center x=8%, banner x=15%). All the rest behind her is smooth uninterrupted deep ultramarine sky over slim pink glowing twilight, lavender mountain ridges at y=55%, the little illuminated dome at x=72%, and a thin pale lavender flat horizontal railing with arch openings at y=65%. Same calm reflective purple marble pavement. No other columns. No right side architecture other than this distant scenery. Keep it GRAPHIC AND SIMPLE like a high quality TV anime painted background, no intricate realism, no texture noise. Absolutely no floating objects, glowing effects, wheels, rings or foreground obstructions, no text, no frame.
```

### [knees.png](../../assets/character/execution/fl2va/v003/knees.png)

1. `assets/character/execution/fl2va/v003/stance.png`
2. `assets/character/execution/fl2va/v002/approach.png`

```text
Draw a new animation in-between as one SINGLE frame, full bleed landscape 16:9. Replicate the SAME two frames' background PIXEL FOR PIXEL, especially the left edge pillar, hanging banner, purple mountains, dome at 72%, marble railing, lights, floor pattern and skyline. Do NOT scale or change anything in the scenery. Move ONLY the camera distance to the character halfway between the two provided keyframes. This is a KNEES-UP portrait, cropped through the knees by the bottom, with a narrow band of sky above the horns. The woman's face stays at horizontal 36 percent. Horn tips at 3% of frame height, eyes at 20%, neckline jewel at 32%, open palm at 39%, hips at 64%, cut off the legs at the knees. NO feet in frame.
Exactly the same character, proportions, costume and pose throughout. Her lavender eyes are open, looking attentively to screen right. Very crisp face, fine expression. Detailed white knot hairpin and white tassel, two ivory horns. Soft wind blows lavender white wavy hair to the left, elegant tail curling down behind her. Her hand is held up at the level of her ribs, palm up, fingers relaxed. Other arm hangs at side. Maintain clean high precision delicate 2D anime cel shading exactly as the two images. No changes to background. No new elements, props, or effects. No words. No panels or split screen.
```

### [chest.png](../../assets/character/execution/fl2va/v003/chest.png)

1. `assets/character/execution/fl2va/v002/approach.png`

```text
Redraw this exact anime keyframe in a tighter medium chest-up shot. 16:9 landscape single image. ZOOM the character to 1.85 times her current scale. Make a tight crop with the TOP EDGE OF THE FRAME CUTTING THROUGH THE HORNS, BOTTOM EDGE of the screen at the bottom of her ribcage. Face and upper chest fill the left half, palm in the right half. Show the entire GOLD CRESCENT WITH THE PURPLE ORB ON HER FAR SHOULDER, AND the first purple diamond on chest. No waist or legs in shot. See her upheld empty palm fully, just as in this image, fingertips pointing to the right at x=80% of image width, y=62% height. Preserve exactly the same proportions, face, white hair clip with tassel, hairstyle, costume, body pose, no changes. Her expression is quietly attentive and serious, eyes gently looking toward the right, fine eyelash detail with open purple irises. Hair gently flowing to the left in a breeze. Crisp delicate anime cel shading. The background now falls out of focus behind her, a flat expanse of deep blue sky, the distant mauve mountains now lower at y=72% and tiny glowing defocused city lights along the bottom of the image. Pillar, flag, floor and balustrade ARE ALL OUTSIDE THE SHOT. No new objects or effects, no added details. No text.
```
