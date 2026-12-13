# 星轨交会 v003 绘制记录

[动态分镜](../../design/GPT-execution-board-v003.html) · [设计与帧号](../../docs/22-execution.md#星轨交会分镜-v003)

内置 ImageGen 按下列输入生成静态人物底图。start3 是中间稿，lead3 修正了肩饰和腰侧收手。end3 取消投掷，展臂后直接交会。素材保存在 `assets/character/execution/storyboard/v003/`。运行 [board-v003.mjs](board-v003.mjs) 以 lead3 和 end3 为底图、[游戏星象仪](../vfx/orrery-orb.mjs) 为前景绘制 opening.png、return.png 和 orrery.mp4。

## start3.png

1. `assets/character/execution/storyboard/v002/opening.png`
2. `design/character/v003.png`

```text
Edit the FIRST image, a four panel 2 by 2 storyboard. Keep the exact same panel layout, borders, cinematic anime style, girl and violet observatory at sunset. Produce a CLEAN BACKGROUND PLATE for an animation compositor, with all the character art and hands but the tiny astronomical object removed everywhere: the small floating orb, glowing star, gold rings and orbital trails will be rendered in a separate layer by the game engine. Leave the empty spaces above the hands completely clear of objects or light. No streaks from her fingers. Her gaze and hands should behave as if the missing instrument were present.

Top left: keep identical relaxed full body pose facing right, open upturned palm at chest height. Remove ONLY the star and gold rings above her palm, fill in smooth background.
Top right: Keep this exact hand close-up of two elegant hands, lower palm UP and other index finger poised above it, as if lightly flicking an invisible globe between them. Remove all gold circles and glowing star, leave a blank out of focus indigo backdrop between the hands, large negative space between the fingertip above and palm below. Keep beautiful natural fingers. This negative space is essential.
Lower left: preserve the closeup of her gentle attentive open eyes and lips from the first reference, relaxed brow, clear gaze screen right.
Lower right: REPLACE only this panel with a NEW intermediate action pose, hip-up front three-quarter view, the arm on screen RIGHT with the crescent shoulder brooch has its elbow bent and PALM UP at the level of her cheek, clearly to the RIGHT of her face with ample blank background above it. The OTHER arm is attached to her bare shoulder at screen LEFT, elbow going outward, open hand separating from the first hand and moving down across the waist. Hair starts lifting left. She is about to open her arms wide. Give her exactly two arms, attached at two opposite shoulders. No object over the hands. Reference 2 for precise character design. Keep young earnest quiet expression and lighting throughout. No text, overlay, writing, arrows or numbers. Full bleed widescreen 16:9 landscape sheet with 4 equal 16:9 quadrants, same centered grid.
```

## end3.png

1. `assets/character/execution/storyboard/v002/return.png`
2. `assets/character/execution/storyboard/v003/start3.png`
3. `design/character/v003.png`

```text
Edit the FIRST image, a 2 by 2 grid of 4 wide storyboard frames for our anime. FINAL WIDESCREEN 16:9 FORMAT same grid with only thin dark borders exactly in center. Keep existing style, colors, character, and elegance. Four specific corrections for animation background plates. We will composite orbital rings electronically so don't draw the little prop. Absolutely no launched shooting star. Reference 2 is a prior keyframe of the woman for design continuity; reference 3 shows original design.

UPPER LEFT — Completely REPLACE this frame. No lean, no throwing, no streaks, no pointing. New hero shot, spectacular front-facing, symmetrical view of Astra standing tall on the observatory terrace, arms spread wide in a graceful open V, centered, framed from upper thighs to above head so BOTH open hands and ALL fingers are well inside the frame. Her entire shoulder line and collarbone are visible. Correct anatomy with two distinctly separate shoulders and two distinct arms, one growing OUT OF EACH shoulder. The arm on screen LEFT extends out to the left and slightly down, separate from body, relaxed hand, bare shoulder with plain slim gold sleeve trim. The arm on screen RIGHT extends outward and diagonally UP to the right, elbow straighter and HIGHER than the previous pose of reference 2, her palm facing UP, EMPTY, at forehead height. Leave generous SPACE ABOVE this hand for our digital prop. She turns her head a little to the right, watching her counterpart. Hair and white bell sleeve billow left. One and only one gold crescent with purple gem on screen RIGHT shoulder. Steady, quietly attentive, no smile. Strong, clear, elegantly open arm silhouette. Evening city far below, indigo sky. No gold trails or luminescent objects here.
UPPER RIGHT — retain your beautiful cutout faceless indigo rock golem and muted lavender round disc and dark violet flat graphic background. Move golem so chest sits in EXACT CENTER of its panel. REMOVE all thin gold orbital curves and white star from this panel because we will digitally add moving orbital graphics in a second pass.
BOTTOM LEFT — keep this impact frame, the inverted abstract four point starburst of deep purple on ivory paper, shards, glint at exactly the center, intact.
BOTTOM RIGHT — same layered graphic poster framing and color palette as first image, same calm expression, elegant white cutout and gold disc silhouette, looking to the right with a single upturned hand at chest height. Remove the tiny rings and white glowing star from above this open hand. Leave empty plain dark violet negative space above the hand. Her single gold crescent with pearl is on the viewer RIGHT shoulder only, the shoulder on viewer left is bare. No type anywhere, no additional panels.
```

## lead3.png

1. `assets/character/execution/storyboard/v003/start3.png`
2. `assets/character/execution/storyboard/v003/end3.png`

```text
Please refine this exact 2 × 2 storyboard, editing the LOWER RIGHT panel of the first image ONLY. Preserve the top two frames and bottom left face closeup as printed, fixed 16:9 widescreen and same layout. The astronomy instrument will be added later; all hands hold only empty air.

In lower right only, CHANGE her pose to an intermediate movement before she spreads her arms. A centered front three-quarter portrait hips to head. Looking screen right. Keep her hand at viewer RIGHT upturned level with her chin, elbow still bent, room above the empty palm for digital graphics. Her OTHER arm is clearly bent at her side and the hand at viewer LEFT is still close to her WAIST, near the belt with her elbow slightly angled out to the left, white ruffled sleeve hanging down. It has NOT reached out yet. Her hair is just beginning to flutter left. On screen LEFT the upper arm must be BARE with just a thin gold band around top of purple sleeve, absolutely no gem or shoulder pad there. The single golden moon and round purple jewel are on the far shoulder on screen RIGHT. Both arms are in the process of separating. She is just about to reach the full wingspan in the top left of the second reference. Reference 2 is for her clothing, facial design, and color continuity only. Preserve the twilight background. Keep all hands empty, no star or floating instruments, no text or numbers.
```
