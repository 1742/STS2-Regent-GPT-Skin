# Astra 掠崖上摇 05

[逐帧对照](../../design/GPT-execution-fl2va-v005.html) · [合成脚本](fl2va-v005.mjs) · [试片记录](../../docs/22-execution.md#掠崖上摇-v005)

## 离线合成

在项目根目录使用本机已有的 Spine、Canvas 和 FFmpeg。脚本拒绝覆盖现有影片。要验证合成只需运行下面一行。

```powershell
node tools/execution/fl2va-v005.mjs .godot/fl2va/review05.mp4
```

- F0–51 用 [v001 三景](scene-v001.md)、战斗截图、rig/v040 和立体石台。脚点为世界原点。合成脚本的 `move` 各列依次为帧号、水平距离、高度、方位角、画面旋转角、脚点屏幕横纵坐标。角度单位为弧度。若修改高度，在对照页同步 `elevations`。
- F52–73 取 rise 全部 22 帧，F74–128 取 lower 的 F1–55。两段共用 ascend。用 Lanczos 从 1024 × 576 放大至 1280 × 720。掌心中心和半径以 320 × 180 为坐标系，取自脚本的 `keys`。重新生成后要检查坐标、手指遮挡和 F109 的加速点。
- 八环由游戏已有的 `orb(t,8,2)` 生成。近景的手部遮罩靠局部亮度与色差分离。星象仪和接触亮点都在视频生成后绘制。

## 本机生成近景

[上摇工作流](fl2va-rise.api.json) · [垂眸工作流](fl2va-lower.api.json) · [离线入口](fl2va.py)

本轮用 MiniMax H3 FL2VA INT8、Turbo 8 步、种子 30261、24 fps。上摇取首尾两图，推理耗时 100.70 秒。垂眸另用 intent 引导第 19 帧，推理耗时 192.76 秒。下面的复跑命令会把两段另存到临时目录，合成脚本默认读取 v005 留档。

```powershell
$comfy='F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$py="$comfy\.venv\Scripts\python.exe"
$o5='assets\character\execution\fl2va\v005'
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-rise.api.json --first "$o5\step.png" --source "$o5\ascend.png" --output ".godot\fl2va\retry05\rise.mp4"
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-lower.api.json --first "$o5\ascend.png" --source "$o5\tune.png" --guide "$o5\intent.png" --output ".godot\fl2va\retry05\lower.mp4"
```

## ImageGen 画稿与输入顺序

### [step.png](../../assets/character/execution/fl2va/v005/step.png)

[v003/stance.png](../../assets/character/execution/fl2va/v003/stance.png) · [v001/starfall.png](../../assets/character/execution/scene/v001/starfall.png)

```text
ONE full bleed widescreen 16:9 very crisp 2D anime movie keyframe. A dynamic extreme low camera CLOSE UP ONLY OF THE BOOTS AND LOWER HEM of this heroine from the first reference. The camera has just swept over the outer edge of the stone in picture two and is at ankle level, looking from front toward screen right. Compose a tight shot: cut legs off halfway up the calves at the very top of frame. No knees or torso. No face. Both feet fully planted on firm ground. Near boot on left is foreshortened and larger, toe points a little toward viewer and to right, toe at x=39% y=82%, farther boot on right pointing to screen right toe at x=66% y=67%. The floor rises to the right by 10 degrees, a strong dutch angle. Show the EXACT high-heeled court shoes from reference ONE with the dark purple closed toes, white gold trimmed diamond ankle pieces and small lilac diamond gems, long outer purple gown and white folded angular floor-length panels catching the breeze toward screen left and exposing both shoes clearly. Slim glimpse of her tapered white segmented reptile tail behind the left side of her skirt. Two boots only, no movement of her feet. Small hard cast shadows attach her to the ground. Hair NOT in shot.
The ground is the top of a rugged rock island from picture TWO, dark broad irregular slate stones in desaturated midnight mauve with thin angular cracks, a single very fine golden hairline of light in the ground sweeping toward lower right. It is a void of velvety NEAR BLACK indigo beyond the cliff edge, with very few distant pinpricks. No landscape or scenery, no cities. A fine lavender rimlight from below. Clean cel shading, beautiful crisp anime fine linework, soft glowing white folds against very dark blue purple ground. No motion blur, no text, no circles, no added magical effects. This precise angle will be the first frame of a rising camera.
```

### [ascend.png](../../assets/character/execution/fl2va/v005/ascend.png)

[v003/chest.png](../../assets/character/execution/fl2va/v003/chest.png) · [v003/stance.png](../../assets/character/execution/fl2va/v003/stance.png) · [v005/step.png](../../assets/character/execution/fl2va/v005/step.png)

```text
One cinematic full-bleed 16:9 landscape 2D anime movie keyframe. Draw the same dragon woman. The most important change is the camera: a dynamic dramatic low angle looking up 25 degrees from below and very close to her near shoulder, with a subtle 10-degree counterclockwise dutch angle, the sky is now a very dark starry void. Tight WAIST UP composition, like a film camera catching her face on a fast upward sweep past her shoulder. Near upper arm in the lower left foreground angled towards the viewer. She is at the left of frame. The tips of both ivory horns are cropped by top edge. We see her chin from below, long lavender hair flying elegantly to left across frame, violet tassel and white knot swinging out. Her purple eyes open quietly focused to screen RIGHT, calm relaxed mouth, serious and thoughtful, no smile. Preserve the EXACT costume from references 1 and 2 inc the purple jewel in gold crescent on her far shoulder and white knot on her collar. Far hand is delicately held out UP, fingers pointing to the right, WITH AN EMPTY PALM below the center of the right half of the picture. Have open space above her hand. Her other hand NOT in shot. No props, effects or new objects. No wings. No scenery: Background is almost BLACK ultradeep midnight indigo void with a few faint pinprick stars like in reference THREE. Fine lavender rim light along hair contours against the dark. Very clean anime fine linework, cool cel shading like original reference 1. NO horizon. NO city, sunset, lights, architecture, rings, moon, text.
```

### [intent.png](../../assets/character/execution/fl2va/v005/intent.png)

[v002/glance.png](../../assets/character/execution/fl2va/v002/glance.png) · [v005/ascend.png](../../assets/character/execution/fl2va/v005/ascend.png)

```text
A very precise background replacement for image ONE. Produce a single widescreen full-bleed 16:9 anime keyframe. Keep image ONE's exact composition, linework, precise face, quiet earnest expression, slightly parted lips, eyebrows, violet irises gazing at her hand, exact gaze angle and every single detail of the hair, anatomy and clothing. Keep the hand in the same position. Only change the setting to deep almost-black star abyss from image two. Remove the bright blue sky and all landscape and city from picture one. All background behind her, from top edge to bottom and in between all hair strands, is now a very dark, smooth near-black midnight indigo void with only a handful of minute specks of starlight. Add a slender hint of violet edge light on outside edges of hair and hand matching the second reference. Keep the lighting of her face bright. No city, no sunset, no horizon, no landscape, no ornaments in the sky or hand, no effects, no text, no borders.
```

### [tune.png](../../assets/character/execution/fl2va/v005/tune.png)

[v002/fingers.png](../../assets/character/execution/fl2va/v002/fingers.png) · [v005/intent.png](../../assets/character/execution/fl2va/v005/intent.png)

```text
Precise background replacement of image one for an anime film. Keep the first picture's exact two hands, anatomy, sleeves, composition, shading and linework. Only change the background from blue city to extremely dark nearly black indigo night with a few tiny stars exactly matching reference two. A thin luminous violet rim on top edges of the fingers as in reference two. Single full bleed landscape 16:9 frame, two separated hands, empty between the hands. Absolutely no face, body, head, jewelry, magic effects, objects, halo, rings, lights, horizon, buildings, or text.
```

### [basalt.png](../../assets/character/execution/fl2va/v005/basalt.png)

[v001/collapse.png](../../assets/character/execution/scene/v001/collapse.png)

```text
Generate a 16:9 wide landscape rectangular GAME TEXTURE, full bleed. Orthographic straight-on side elevation CLOSEUP, pointed DIRECTLY AT THE DARK ROCK WALL at far right of first reference. For projecting on a vertical rock face: full frame must be filled with a single continuous dark broken cliff face from corner to corner. NO ground, NO horizontal surfaces visible from above or sky, NO silhouette against background, NO horizon, plants, objects, stars, text or magical gold lines. Every pixel should be painted rock. Layered chipped, sharply cut flagstones along the very top edge in the top 12%, with enormous irregular angular weathered fractured dark basalt slabs and crags below, vertical deep black cracks mixed with irregular oblique strata. NOT a repeating pattern. Broad graphic chunks of deep muted indigo, ink-blue charcoal, subtle hints of desaturated mauve; a very faint lavender bounce light from below grazing some of the lower-facing stone facets, in the shadows at midnight. Organic broken edges. Match the low-detail hand-painted dry-brush angular style and very dark values of the side of the left floating platform in the reference. Dark matte chunky boulders, not crystals, subtle value variation, no neon or geometric patterns.
```
