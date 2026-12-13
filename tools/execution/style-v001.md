# Astra 动画造型研究 v001 绘制记录

[研究页](../../design/GPT-execution-style-v001.html) · [观察与取舍](../../docs/23-animation-style.md)

使用内置 ImageGen，以下按输入顺序记录本地参考、透明背景开关和实际提示词。结果保存在 `assets/character/execution/style/v001/`。图像为独立生成的研究稿。用于风格分析的两张本地输入分别是射击起手第 31 帧和待机离线渲染。生成研究页所需参考以及这两张输入的命令为 `node tools/execution/style-v001.mjs`。参考素材请留在本机，勿打包。overview.png 是研究页截图。

## bust.png

透明背景 `false`

1. `assets/character/battle/v017/source/idle.png`
2. `.godot/cel-study/shot31.png`

```text
Draw a single striking widescreen 16:9 anime animation production still. It is a NEW, dedicated hand-drawn animation model for the adult dragon empress ASTRA in the FIRST reference. The FIRST reference alone specifies her features, stance direction, anatomy and outfit. SECOND reference ONLY shows the desired economy of line, angular color planes, graphic eyelash, broad grouping of flowing hair and matte cel treatment. Do NOT include any person, items, flowers, book, costume colors, setting or composition from the second image. Imagine the restrained, beautifully designed 2D cut of a prestige Japanese animated film.

Framing: a real CHEST-UP CLOSE SHOT of Astra looking intently towards screen RIGHT at her opponent, three-quarter view, just slightly from below, head level, eyes steady, chin very slightly lowered. She is quietly resolute, serious, adult, regal, completely attentive. Relaxed closed lips, level brows that lower very subtly toward nose. No smile, no teasing, no anger or sleepy sultriness. Torso turns toward screen right. Her face takes center stage a little left of center. Crop above the sternum jewel and through the tips of horns. Keep both eyes clearly visible. No hands or prop. Full-bleed landscape frame. Simple continuous SOLID matte midnight indigo background (#181931), totally empty. No particles, magic, architectural elements, horizon line, words, labels or border.

Preserve the FIRST image's distinctive silver lavender bangs, a single large asymmetric blade-like curved center bang dipping between eyes, two outward flicks at cheek level, two segmented ivory horns, long elf ear pointing left, single flat black and white round six-loop interlocked knot hair ornament at the base of the horn on screen LEFT with one long straight white tassel. Rich lavender eyes with darker upper third, paler lower third and narrow violet vertical pupils. A tiny geometric glint per eye. Strong deep aubergine wedge-shaped tapered upper lashes and fine understated lower lash. Nose reduced to one small warm angular shadow, mouth two tiny tapered marks. Pale long hair lifts in a breeze to screen LEFT, composed of four or five bold graphic, wide sweeping ribbons and clear negative spaces. Keep the high indigo stand collar with a second white interlocking knot brooch, champagne-gold trim, white center, open shoulders and beautiful sculptural gold crescent cradling violet gem on screen RIGHT shoulder. Precise match to first design.

ART DIRECTION: Truly graphic hand drawn animation cels. Shape-first and almost lineless. Edges defined by adjacent LOCAL COLORS. Fine colored hairline at only the important interior overlaps. One clear, slightly warm key light from upper right. Carve beautiful broad connected lavender shadows into the cool pale silver hair, ONE crisp angular fringe shadow and one polygonal cool shadow beneath the chin. No painted airbrush modeling anywhere, NO gradients or blush, no sparkle lacquer, no shiny metallic rendering. Two tones plus a small angular accent per material. Broad quiet fields of pure pale lilac, deep blue purple, ivory, muted gold; elegant contrast, sculpted economy, exceptionally clear silhouette. Keep it grown-up and as graphic and uncluttered as an animation model cel. No glossy gacha illustration, no ornament added, no glow.
```

## full.png

透明背景 `true`

1. `assets/character/execution/style/v001/bust.png`
2. `assets/character/battle/v017/source/idle.png`

```text
Draw a single new, beautifully resolved HEAD-TO-TOE FULL BODY animation production CEL of the adult dragon empress Astra, a battle idle standing drawing. Portrait 2:3. Transparent background with clean silhouette for size-testing at 200 pixels. Reference ONE is the master for the face and ART STYLE. Zoom out from this exact cel, preserve its calm stern focused facial expression and geometric simplicity. Reference TWO is the guide for the complete COSTUME, pose, proportions, horns, tail and silhouette ONLY. Use the new face and stronger graphic cel color separations in reference ONE. This is a flat, almost lineless frame from a hand-drawn animation, not a detailed painting. Be very deliberate about this simplification. No soft gradients, airbrush, glossy materials, texture, inked contours or rim light. Large connected flat colors, just one cool violet shadow plane per form. Minimal accents. Precise, angular wedge-shaped eyelashes, alert lowered brows, violet slit pupils and short neutral closed mouth exactly like reference ONE. Cool white-lilac hair with clean angular muted purple inset shadows and large negative spaces.

Fit ENTIRE tall slender figure from both horn tips to heels, shoes and complete tail and hands in frame, a small safe margin on all sides. Natural mature proportions and neck length exactly as reference TWO. Three-quarter standing facing screen RIGHT, calm upright royal bearing, eyes level on an opponent to the right. Her far arm on image RIGHT extends gently forward to present a graceful OPEN empty upward palm, her near arm on image left relaxed. Beautiful long hair flowing left in 4 distinct broad silhouettes. Both faceted swept horns and the single little curled forelock, blade bang, pointed ear, white tassel and dark knot on screen LEFT temple, same white interwoven knot at throat, crescent shoulder jewel on screen RIGHT. Long tapered lightly segmented ivory dragon tail behind skirt curving left. EXACT purple-white-gold royal gown construction of reference TWO, simplify into large flat shapes: deep indigo high collar, dark purple side panels, white central panel, champagne gold trim, a single simple gold crescent with violet gem, wide split sleeves in dark purple OVER white separate flounced inner sleeves, layered white ivory full length flowing side skirts plus two long dark indigo gold-edged panels with white knot badges at their tips, diamond brooches and violet heeled ankle boots. Keep foreground sleeve distinct from underskirt. Preserve original coverage, no added jewelry, no fluttering extra ribbons. No props, sphere or magic, no light effects, no text, no border, no floor, no shadow underneath, no other person. A legible, memorable, graphic anime silhouette.
```

## medium.png

透明背景 `false`

1. `assets/character/execution/style/v001/bust.png`
2. `assets/character/execution/style/v001/full.png`

```text
A new original Japanese 2D anime PRODUCTION CEL of the same adult dragon empress Astra. Reference 1 is our exact style and face master. Reference 2 is the costume sheet for the white and dark violet gown. Draw ONE CONTINUOUS WIDESCREEN 16:9 film frame, KNEE-UP MEDIUM SHOT from a slightly low point of view. Keep the same profound quiet authority, serious and respectful, slightly lowered eyebrows, both violet eyes sharply focused on her opponent offscreen RIGHT. Her body turns through three-quarters toward screen right, a sense of weight settling over one leg, her far arm at screen RIGHT sweeps OUT and UP to shoulder level in an elegant clear command gesture, palm up and open, fingers anatomically correct with five digits. Her other arm lower at her side, showing her other hand. This is the poised held moment before she raises the palm overhead. The heavy violet outer bell sleeve and separate white inner flounce fall under gravity in bold angular shapes from her raised arm, long hair sweeps screen left as an elegant trailing shape. A few broad curved locks, strongly grouped. Her tapering pale segmented dragon tail curves behind her on lower left. Slight upward angle and fabric movement, no exaggerated foreshortening. Make the figure fill the height, top of the horns JUST inside top edge and bottom edge cuts through dress around the knees. Compose her head at about 40% from left, ample space for the entire raised hand on right. No floor, prop, magic, FX, horizon or scenery. Uniform very dark midnight-indigo background (#191930). No text, no frame.

Draw with the same strong simplicity as reference ONE. Face keeps the tapered dark lash silhouette, violet irises with narrow slit pupils, angular cheeks, short neutral lips. Match both curled segmented horns, central curved ahoge, asymmetrical central blade bang, cheek flicks, long pointed ear, one black and white interlocked knot on LEFT temple and straight white tassel in the breeze. Retain the white knot on high indigo collar, crescent with violet gemstone on screen RIGHT shoulder, bare shoulders above detached flowing sleeves, white central bodice, gold trim on the large navy-violet outer sleeves, minimal diamond details. Preserve 2nd reference outfit and coverage. Silver-lavender hair using one deep lilac shadow and one pale solid base. Beautiful shape design and color separation above all. Almost lineless drawing, color against color. Eliminate tiny unnecessary lines in fabric and hair. Extremely controlled, FLAT graphic 2-tone planes and one crisp cast shadow. No outlines except a very fine local color line at a few overlaps. No painterly volume, soft shadows, gradients, hair shine, particle lights, glowing effects, cosmetics, added jewelry, breast exaggeration, smile or playful expression.
```

## knees.png

透明背景 `false`

1. `assets/character/execution/style/v001/bust.png`
2. `assets/character/execution/style/v001/full.png`
3. `assets/character/execution/style/v001/medium.png`

```text
Create a new animation cel, VERTICAL PORTRAIT 4:5, single figure of the same adult Astra. Reference 1 = correct style & facial model. Reference 2 = precise complete costume and proportions. Reference 3 = inspiration for the lifting hand and sleeve only. FRAME DIFFERENTLY from 3. A true AMERICAN COWBOY SHOT FROM THE KNEES UP. Show her whole head with both horn tips entirely inside frame, BOTH hands and waist, ALL of the hanging sleeves, the FULL LENGTH of both thighs to BOTH KNEES, including the white dress and dark skirt panels; bottom edge cuts through just below the knees, NOT at the waist or hips. Pull back. Her head excluding horns should be only one fifth of picture height. Keep air above both horns. Background solid flat very dark midnight indigo (#191930), no effects whatsoever. No lettering. Pose: strong 3/4 front view, in the act of stepping forward on her near leg, torso straightening with quiet authority, near shoulder rotating away from camera, calm intent face looking RIGHT. Raise the arm at screen RIGHT diagonally to about her temple level, a soft bend at the elbow with elegantly spread fingers, five anatomically correct digits, palm up and open, absolutely no objects or magic. Her arm on screen LEFT is traveling out from her body just a little in counterbalance, fingers pointing downward. Graceful balance of body weight, diagonal from lowered fingertips through shoulders to raised palm. The single long segmented ivory dragon tail swings wide behind skirt on left. Her elegant heavy long silver lavender hair trails behind in just 4 sweeping broad graphic locks like reference one. Purple and white robe panels flaring left in clean big planes from the step, keep her legs covered as in ref 2. Let the heavy white inner sleeve fall down naturally within the gold-edged purple bell sleeve.

Match EXACTLY reference 1 near-lineless flat cel style. Confident shape language, quiet large color fields, one crisp shadow tone, preserve the cool dark violets against ivory white. Strong wedge shaped dark lashes, slightly lowered eyebrows, narrow lavender pupils, serious neutral mouth, attentive, no smile or disdain. Keep the central tapered bang, curled forelock, pointy ear, two faceted swept horns and single white tassel under the black & white interwoven 6 loop knot at screen LEFT temple. High collar with white knot and crescent holding violet orb on screen RIGHT shoulder. All ornament in simplified flat shapes, broad serene white surfaces on skirt, each fold with ONE angular inset shadow, do NOT multiply ruffles or add tiny details. No soft shading, no gradients, no floating jewelry, no rim lights. Crisp original feature animation.
```

## eyes.png

透明背景 `false`

1. `assets/character/execution/style/v001/bust.png`

```text
New drawing: the EXTREME CLOSE-UP of the eyes for the next cut of this same Japanese animated feature. Landscape widescreen 16:9, edge to edge. Follow the provided cel model EXACTLY. Only show the region from just above her eyebrows to tip of the nose: temple strands, the central blade-shaped curved fringe, both eyes, eyebrows and bridge of nose. Mouth and chin and top of head are well OUTSIDE the frame. The eye nearer the viewer fills almost HALF of the frame width. No ornament or clothing needs to be shown. Perspective changes just a little as she turns to look slightly more head-on at the opponent on screen RIGHT, with her chin a little lowered. Keep her expression calm, intensely attentive, dignified, absolutely without a smile, smugness, coyness or fury. Slightly more resolved brows. Her eyes hold steady.

Geometric and nearly lineless, clean TWO-TONE flattened anime cel rendering, the exact same sharp violet upper lashes, central broad pale lavender bang curling over the brow, lean elegant anatomy and skin colors. Increase resolution only in the irises and tapered corners of the eyelids: both dark delicate elongated vertical DRAGON SLIT PUPILS clearly visible, irises shaded deep violet on the upper half and pale lilac on the lower half using sharp graphic blocks, a single tiny controlled ivory pinprick diamond reflection on each eye. The distinctive wedge of the upper lid with one small secondary point at the outer edge, spare bottom lash. Minimal, exactly like a pristine high-quality line-cleaned hand-drawn anime cel ready for animation. No magical effect, no beams or external glow, no lens flares, no glitter, no rim light, no blush marks, no colored lighting effects, no wet lips, no makeup, no 3D, no brush effects, no words or borders. Preserve the character's identity from the reference.
```

## simple.png

透明背景 `true`

1. `assets/character/execution/style/v001/full.png`
2. `assets/character/execution/style/v001/bust.png`
3. `.godot/cel-study/idle.png`

```text
Create one ALTERNATIVE, radically graphic LINELESS 2D animation sprite for the adult silver haired dragon queen Astra. Study image 1 for exact character identity, colors, proportions, purple-white court gown and empty palm-up stance. Image 2 is her closeup model for her face, bangs, posture and gaze. Image 3 is only a sample of deliberately SIMPLIFIED shape grouping and flatness at battle size. Absolutely no red character, book, cape, orange or flower from image 3. Only draw the original silver-haired empress in 1.

IMPORTANT: Redesign the DRAWING of image 1 for 200-pixel height, reducing internal shape count by HALF. Make it a visibly different and much more simplified cel. Think traditional animation key visual, crisp planar color blocks, paper cut, no outline anywhere except eyes, not a polished fantasy pinup. A great silhouette first. Keep her angular mature elegant alert face much like 2. Serious expression, fine eyebrow, violet irises, long tapered lashes. Her small eyes look intently to screen RIGHT. Long neck and same mature proportions. Head and body facing right 3/4 as in 1. Lowered hand on screen left, other hand palm up above cuff on right.

1. Her skirt MUST read as one long unbroken ivory area from waist to ground with ONLY TWO or THREE HUGE SHARP FOLD SHAPES. Remove the repetitive stair-step zigzags and stacked ruffles and all the extra skirt highlights on 1. Fewer, larger outer polygons. Preserve a side slit, and the two large separate dark indigo pointed side panels, one champagne gold edge and one flat pale small six loop knot at each bottom point. Skirt reaches ankles above elegant navy gold heels. Keep white segmented tail curving separately to left from behind skirt. Do not merge with hair.
2. Replace tiny diamonds, bevels, and glints with single FLAT gold graphic shapes. LARGER, deeper violet sleeves grouped together, one warm gold stripe, sharp white undersleeve and just one dark lilac shadow. One white tassel hanging per sleeve. Preserve crescent with purple orb on right shoulder and white knot on high collar.
3. Simplify long silver hair into THREE or FOUR broad white lilac ribbon locks waving left, with a deep purple shadow mass behind and just one geometric highlight on the bang. Preserve faceted curled lilac horns and little stray curled lock on top, pointed ear and ONE DARK interwoven knot above long white tassel on LEFT temple.

Use MINIMAL NUMBER OF SHAPES and strong value design, NO gradients, NO texture, NO thin decorative lines or glossy highlights. Solid matte, a flat base and one hard shadow color per material. Whole figure fully in frame with clear margin including both horns, hand, tail, and heels. Plain transparent background. NO text, no floor, no glow, no shadow, no prop, no second figure. Vertical portrait 2:3.
```

## balanced.png

透明背景 `true`

1. `assets/character/execution/style/v001/simple.png`
2. `assets/character/execution/style/v001/full.png`
3. `assets/character/execution/style/v001/bust.png`

```text
Produce one refined full-body 2D animation cel of the original adult dragon empress Astra. Start from reference ONE, the very simplified drawing. It has excellent clarity but became too much like a geometric icon. Recover SELECT costume construction and hand-drawn anatomical nuance from reference TWO, retain the elegant clear shapes and solid colors of ONE. Reference THREE is her precise face and palette in the same production. Goal: this should look like the full shot belonging to the closeup, feature animation quality. Preserve identical 3/4 standing orientation facing screen RIGHT, relaxed near arm and open upward palm on screen RIGHT. Graceful tall adult proportions, determined quiet regal composure. Preserve complete figure WITH CLEAR SPACE above the horns and below the heels. Portrait 2:3 transparent background.

SPECIFIC DRAWING CORRECTIONS:
- Preserve the FIRST image's clarity. Slightly more natural faceted swept segmented horns like ref 3. Center curved forelock, one large swept blade of bangs, pointed ear, the same white interlaced knot on dark medallion at screen LEFT temple with hanging long ivory tassel and a dark narrow band. Small serious face, steady violet eyes and crisp tapering lashes exactly as reference 3. Flowing silver lilac hair in FOUR clean tapering winglike locks, one or two breaks of negative space. Make the eyes as readable as in the first image. Preserve pale segmented curving dragon tail.
- Make the gold hem stripes of the first image HALF AS THICK. Pale champagne gold, not yellow. Keep white throat knot and gold crescent holding a faceted violet orb on the screen RIGHT shoulder. Restore the clean fitted royal waist construction from 2: white chest framed by dark indigo side panels, a single large purple diamond in a gold bezel beneath the throat, angular gold V-shaped waist trim with a slender diagonal belt and hanging purple diamond drop. Keep bare shoulders, long double-layer sleeves, distinct creamy-white inner bell sleeves with ONE folded corner of sharp lilac shadow under each dark purple exterior sleeve, a gold edge and one ivory tassel on each sleeve. Clarify the anatomically graceful fingers and wrists.
- Skirt: Preserve the big unbroken ivory grouping of 1. Give it an elegant flowing hem, include only TWO large asymmetric angular drape folds with cool lilac undersides like ref 2. No dense concertina frills. Keep the slit. Two separate dark indigo LONG side panels as in 2, a small gold four point star above the white interlaced knot near EACH hem. Keep lower legs well defined and refined violet heels, a single gold diamond strap at each ankle.
- A real hand-drawn anime sprite in near-lineless matte cel style. SOLID flat colors, bold, clean graphic decisions. One strong inset shadow per material and just a handful of angular accents. No gradients, bevelled trim, high gloss, extra patterns, busy strands, black outlines, effects, props, ground shadow, words, or other figures.
```

## lift.png

透明背景 `false`

1. `assets/character/execution/style/v001/balanced.png`
2. `assets/character/execution/style/v001/bust.png`

```text
Draw a new animation cel of the same adult dragon queen Astra from image ONE, for the cut immediately after her standing pose. EXACT model sheet in 1. Reference TWO clarifies her FACE ONLY. THIS DRAWING IS AN ORIGINAL RECOMPOSED MEDIUM SHOT CROPPED AT THE KNEES. Vertical 4:5 frame from tips of both horns (with 5% margin above) down to knee, no feet, no shins. SOLID matte flat midnight indigo background #191930 like ref TWO.

Action and camera: new slightly LOW ANGLE on the queen. She stands with chest lifted, straightening and turning more toward camera. Maintaining settled steady gaze toward the opponent to screen RIGHT. Her far arm on image RIGHT makes a clear long rising diagonal, lifted up and OUT from her body in a soft arc, open palm poised just ABOVE her forehead height. Five delicate fingers. Her near hand on screen LEFT opens a little to counterbalance the lift but hangs low by her hip, cuff and wrist clearly defined. Show both hands in frame. The wide heavy bell sleeve is pulled up at the wrist and drops toward the ground, a beautiful angular cascade showing the ivory inner sleeve. The breeze lifts long hair and front panel of the skirt to screen left in clean large graphic silhouettes; the segmented tail sweeps wide to the left. Loose white tassel trails gently to the left. Allow the silhouette to breathe. Do not draw any effects.

Preserve the calm focused faintly lowered eyebrows, upturned wedge of tapered dark lashes, violet slit pupils and absolutely serious neutral mouth of image 2. Curved lilac center blade bang between eyes, outward cheek flicks, swept segmented horns, stray curled lock at center, long elf ear and large six-loop black and white knot with one ivory tassel on LEFT temple, throat clasp knot. Precisely the clothes of IMAGE ONE: one SINGLE simple large purple diamond on ivory chest under knot, no more jewels on torso, gold edged V shaped waist band, thin diagonal belt crossing to screen right with 2 purple diamonds and a single pale tassel, one small gold crescent with violet orb at right shoulder, flared dark indigo sleeves with pale golden hem and white flounced inner sleeve. Long plain white skirt with a single big pale lilac shadow fold AND two dark indigo side panels. Keep the original high level of coverage of 1, no bodice or skirt redesign.

Hand drawn feature anime style, extremely precise sparse flat graphic colors. NO painted gradients, glossy effects, lighting overlay, glow, ornament clutter, contour lines, or shadows on background. Only one hard edged shadow shape per form. No text, scenery, stars, UI or props.
```
