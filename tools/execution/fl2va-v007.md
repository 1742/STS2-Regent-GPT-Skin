# Astra 抬眸展臂 07

[逐帧对照](../../design/GPT-execution-fl2va-v007.html) · [制作记录](../../docs/22-execution.md#抬眸展臂-v007) · [合成脚本](fl2va-v007.mjs)

## 离线合成

在仓库根目录执行。使用项目已有的 Canvas 和 FFmpeg，合成无需重新跑 H3。输出目录需避免同名影片。

```powershell
node tools/execution/fl2va-v007.mjs .godot/fl2va/review07
```

- `gesture.mp4` 从拨环后的下一帧起，`joined.mp4` 用 FFmpeg 流复制接在 v006 的 122 帧后，保留入场、上摇和拨环的编码画面。两片均为 1280 × 720，24 fps，无声。
- 掌心和眼内反光在 320 × 180 取样，再按四倍坐标合成。掌心星象仪使用原来的两主六辅绘制函数，起始相位 15.25 对应 v006 的结尾。眨眼后的两眼各裁一层星轨倒影。星核留在托掌上方，镜头推向眼睛时随掌出画，拉远时再一起入画。
- 八环投影用八个独立环面计算椭圆弧线与星点，前后高度影响投影比例。用每帧深靛色天空的亮度和色差做背景遮罩，主体挡住背后的星轨。袖前星尘和两束下缘流光另叠一层。此遮罩及跟踪数据只为本轮原片校准。
- 新段使用 lookup 的 F1–31、retract 的 F3–21、openarms 的 F1–38。retract 的 F5–9 用该段 F21 的唇形做局部羽化合成，修正拉远时短暂张嘴。spread 是以收手稿作中间引导的一镜试验，展臂太快，保留原片对照。

## 用本机 MiniMax H3 重新生成空掌原片

使用离线入口 [fl2va.py](fl2va.py)。四套工作流共用 FL2VA INT8、Turbo 8 步、种子 30261，1024 × 576、24 fps。每段的动作提示词保存在对应的 API 工作流。复跑输出用独立目录。更换近景后需重测星核和眼内反光的跟踪位置。

```powershell
$comfy='F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI'
$py="$comfy\.venv\Scripts\python.exe"
$o5='assets\character\execution\fl2va\v005'
$o7='assets\character\execution\fl2va\v007'
$work='.godot\fl2va\retry07'
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-lookup.api.json --first "$o5/tune.png" --source "$o7/resolve.png" --guide "$o5/intent.png" --output "$work/lookup.mp4"
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-retract.api.json --first "$o7/resolve.png" --source "$o7/gather.png" --output "$work/retract.mp4"
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-openarms.api.json --first "$o7/gather.png" --source "$o7/unfold.png" --output "$work/openarms.mp4"
& $py -B tools/execution/fl2va.py --comfy $comfy --models 'F:\Comfy-Desktop\ComfyUI-Shared\models' --workflow tools/execution/fl2va-spread.api.json --first "$o7/resolve.png" --source "$o7/unfold.png" --guide "$o7/gather.png" --output "$work/spread.mp4"
```

## ImageGen 画稿与输入顺序

### [resolve.png](../../assets/character/execution/fl2va/v007/resolve.png)

[v005/intent.png](../../assets/character/execution/fl2va/v005/intent.png)

```text
Create ONE full-bleed 16:9 wide cinematic anime keyframe for the next shot in this exact hand-drawn animation. Extreme closeup of this exact young woman's violet EYES as she has just raised her gaze. Match reference identity, proportions, skin, dark purple lashes and color blocking of her lavender bangs precisely. Keep her facing screen RIGHT in the same three-quarter view with the big braided knot ornament to screen LEFT. Camera punches in about 2.1x and pans left compared with this reference. The single closer eye, fully visible, near (43% width, 50% height), is the focus. Her second eye is clearly visible in perspective a little right of it. Tight crop from her forehead above her brows to the nose and upper cheeks. The mouth, chin, horns, hands, shoulders are OUTSIDE the frame. She now looks straight ahead intently towards a distant point to SCREEN RIGHT, NOT looking down anymore. Beautiful quietly attentive expression, neutral relaxed eyebrows and soft wide-clear eyes with narrow vertical dark oval pupils. No frown, no seductive look, no smugness, no exaggerated ferocity. Crisp anime cel artwork with luminous gradients, single white catchlight on rich amethyst irises. Keep highlights in the eyes sparse for post production. Hair strands blown slightly toward screen left. Minimal empty near-black deep indigo space at the far right edge. No visible magical effects or stars or gold rings in this base image. No added props, no text, no framing. Strict landscape 16:9.
```

### [unfold.png](../../assets/character/execution/fl2va/v007/unfold.png)

[v005/intent.png](../../assets/character/execution/fl2va/v005/intent.png) · [v003/stance.png](../../assets/character/execution/fl2va/v003/stance.png) · [v003/return.png](../../assets/character/execution/storyboard/v003/return.png) · [character/v003.png](../../design/character/v003.png)

```text
ONE cinematic 16:9 landscape anime action keyframe, edge-to-edge. Original character Astra, exact same heroine. First reference is the model for her FACE, haircolor, lighting, line weight and exact sparse almost black night sky background. Second reference for her detailed ceremonial white and indigo gown, golden piping, purple stone in gold crescent on SCREEN RIGHT shoulder and purple flared oversleeves with voluminous white flounces. Third reference is a storyboard: use ONLY the BODY POSE in the TOP LEFT panel, no other elements. Fourth is the character design for hair, dress and tail. Create one single new image, no panels, no borders. Slight low-angle dramatic medium-wide, entire figure visible from horn tips to mid-thigh with lower skirt cut by bottom edge. Center at 48% width. Both elegant arms have just unfurled apart in a huge sweeping diagonal. One arm reaching upward and outward towards the top RIGHT corner, elbow extended, delicate bare hand with fully open palm UP at x=84%, y=26%, fingers slightly curled upward to screen right, empty space above palm. Other arm reaches downwards to the LEFT, fingers relaxed and gently splayed, hand fully visible at x=10%, y=77%. Correct two separate arms, one per shoulder. Billowing enormous layered sleeves hanging gracefully below each wrist. She is upright, torso facing mostly forward, head turned slightly toward screen RIGHT, eyes looking intently straight into the distance to the right with a quietly earnest, soft expression. No smile, not stern. Long lavender hair fans out to the LEFT in sweeping windblown locks, her one slender tapering lavender dragon tail curling into the lower left behind the skirt. Clear silhouette. Clean soft cel shading and thin lavender rim light. The ONLY background is very deep near-black uniform midnight indigo (#0b0820) with a few tiny sparse faint stars. No horizon or architecture, no ground. Leave both palms EMPTY. Absolutely NO gold rings in the air, no floating objects, no orbits, no effects, no beams or lines. All magical effects will be added in compositing.
```

### [gather.png](../../assets/character/execution/fl2va/v007/gather.png)

[v007/unfold.png](../../assets/character/execution/fl2va/v007/unfold.png) · [v003/chest.png](../../assets/character/execution/fl2va/v003/chest.png) · [v005/intent.png](../../assets/character/execution/fl2va/v005/intent.png)

```text
Draw a single landscape 16:9 anime keyframe, the ANTICIPATION pose just BEFORE the first reference. Same young dragon woman, same precise costume, facial details and midnight near-black starry plain backdrop. Camera is closer to her, dramatic slight low-angle medium close shot from above the eyebrows down to the waist, belt visible very near bottom edge, horn tips can be cropped by the top of frame. Zoom in 1.45x compared to first reference. Her head is in upper middle slightly LEFT of center. Same three-quarter face as first reference, poised and serious but gentle, looking to distant screen right, lips parted just a little, no smile, no frown. She keeps her shoulders angled a little more to screen right. IMPORTANT CHANGE BOTH ARMS TO A COMPACT GATHERED POSE: her screen RIGHT upper arm rests close to her body with elbow low beside her ribs, forearm bent so her empty delicate upturned palm is raised near her chest to the right of her shoulder at x=78%, y=57%. Fingers gracefully extended pointing to screen right. Match the second reference's BENT arm holding up an empty palm. A large area of plain near-black negative space above it. Her OTHER arm screen left drawn inward, elbow back, its white flared inner sleeve billowing as the hand draws back just beside the waist at x=36% y=88%, relaxed graceful fingers curving down toward belt. Two anatomically separate arms. Hair swept softly toward screen left. No extra arms, no crossed arms, no hands touching. The arms have not yet spread apart. Deep solid almost black indigo background with very few tiny stars matched to first reference. No rings or light effects, no floating objects or ornaments in air; keep the purple gemstone on golden crescent on her screen right shoulder. No text, architecture or horizon. Exact polished cel anime of first reference.
```
