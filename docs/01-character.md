[项目入口](../README.md) · [星图演出](02-celestial-art.md) · [骨骼与拆件](04-spine-regent.md)

# 角色设定与战斗立绘

## 角色气质

**神态参考**　用户指定[《望月星逸》原图](../design/character/GPT-望月星逸.png)，最重要的是她看起来很认真。她会认真对待所有事物，即便面对最弱的对手也同样专注，没有玩味或轻慢。画表情时不再以威严、神性为目标。见[处决表演方向](22-execution.md#处决表演方向)。

用户确定处决画风以 [Lord 设定 v002](../design/character/v002.png) 和 [Astra 设定 v003](../design/character/v003.png) 为准。用户说明 Astra 的设计沿革为[《望月星逸》](../design/character/GPT-望月星逸.png) → 设定 v003 → 战斗立绘 v017。沿用已选定的 battle/v016 和 battle/v017。

## battle/v016 · 调整头身比例

用户认为 v015 放进战斗画面后显得偏幼，希望保留 v002 的五官，身形更接近 Claude 局内立绘。用 ImageGen 参考 v002、Claude 战斗截图与 v015 重绘，缩小头部，拉长颈部和四肢，收窄后发。五官为重绘，未逐像素复用。2026-12-06 用户确认选用 v016，作为后续拆件和动作制作的母稿。用户选定 [rig/v021 待机](08-motion.md#v021)，尚未接入游戏。

[透明原稿](../assets/character/battle/v016/source/idle.png) · [局内对照](../assets/character/battle/v016/preview/compare.png) · [720p 尺寸](../assets/character/battle/v016/preview/compare-720.png) · [脸部](../assets/character/battle/v016/preview/faces.png) · [完整画面](../assets/character/battle/v016/preview/battle.png)。左为 Claude 实机截图，中为 v016，右为 v015。两版 GPT 均为静态合成，按发顶到鞋底约 300 像素对齐。含参考作品的图片仅供本地对照。

## battle/v015 · v002 设定的少女比例试稿

用户更喜欢 [v002](../design/character/v002.png) 的脸部大小和表现，希望参考 Claude 从魔芋板栗原型到模组商店立绘的年龄感变化。本次用 ImageGen 重画，沿用 v014 摊掌站姿，脸转向观者一些，保留半垂眼、尖耳和大块卷发。保留作比例对照，未拆件或接入游戏。与死亡动作 rig/v015 独立。

[透明原稿](../assets/character/battle/v015/source/idle.png) · [全身](../assets/character/battle/v015/preview/compare.png) · [脸部](../assets/character/battle/v015/preview/faces.png) · [商店动图对照](../assets/character/battle/v015/preview/compare.gif)。从左到右为 Claude、v015、v014，按发顶至鞋底约 320 像素对齐，忽略龙角和呆毛。只有 Claude 播放用户提供的原动作。含参考作品的对照图仅供本地研究。

## v012 灰紫眼 · 已制作待机

用户选定 v011 的脸和发型，要求眼睛再灰一点。保留原稿，局部降低双眼虹膜饱和度，保留灰紫底色与深色瞳孔。[调色前后](../assets/character/rig/v006/preview/eyes.png) · [透明母图](../assets/character/battle/v012/source/idle.png) · [rig/v006 待机](08-motion.md)。以下试稿说明按制作时的状态保留。

## v011 三分之四朝右 · ImageGen 与局部合成

用户不采用 v010 的脸，保留三分之四朝右。本轮以 v007 为底，整套发型参考 v006。ImageGen 根据两张图重绘，取新脸、刘海、鬓发和后发合回 v007，处理角根、颈肩和发梢交界。发型随转头有所调整。保留原图的抱胸、礼服、星图、龙尾和靴子。当前是透明 PNG 试稿，尚未矢量化、绑定或接入。

[透明整图](../assets/character/battle/v011/source/idle.png) · [生成原稿](../assets/character/battle/v011/source/imagegen.png) · [头部对照](../assets/character/battle/v011/preview/heads.png) · [全身对照](../assets/character/battle/v011/preview/full.png) · [战斗对照](../assets/character/battle/v011/preview/compare-300.png)。储君为静态合成，Claude 为实机截图。重建合成和预览分别运行 `node tools/vector/hybrid.mjs` 和 `node tools/vector/hybrid-preview.mjs`。

## v010 三分之四朝右

用户确认后续沿用分层 SVG，刘海偏好 v006。本轮仅采纳[旧 brief](../agent-mails/2026-12-04-battle-v004-brief.md)第一节第 1 项。以 v008 为底，重画整束刘海、脸部透视和远侧眉眼，保持平视和抱胸。未调整站姿、长发轮廓、尾巴或待机。v009 已有另一份脚本使用，本稿独立编号。新版造型待确认。

[SVG](../assets/character/battle/v010/source/idle.svg) · [头部对照](../assets/character/battle/v010/preview/heads.png) · [约 200 像素](../assets/character/battle/v010/preview/compare-200.png) · [约 300 像素](../assets/character/battle/v010/preview/compare-300.png) · [全场](../assets/character/battle/v010/preview/battle.png)。储君为静态合成，Claude 为实机截图，仅供本地对照。

先运行 `node tools/vector/turn.mjs` 生成 SVG，再运行 `node tools/vector/turn-preview.mjs` 渲染预览。后者同时检查 1024×1536 画布从 y=370 到底部与 v008 逐像素一致。

## v008 分层 SVG 试稿

[矢量母图](../assets/character/battle/v008/source/idle.svg) · [透明 PNG](../assets/character/battle/v008/source/idle.png) · [全身对照](../assets/character/battle/v008/preview/compare.png) · [头肩细节](../assets/character/battle/v008/preview/details.png) · [战斗尺寸](../assets/character/battle/v008/preview/battle.png) · [可切换预览](../design/GPT-battle-preview.html?v=v008)

依照 v007 的 1024×1536 坐标，用曲线、多边形和纯色重绘。结徽从原图提取轮廓并拟合成二次曲线，两处复用。其余形状直接用坐标描述。没有调用生图或嵌入位图。SVG 使用 Inkscape 图层标记，29 个中文命名图层、128 个 path 元素，均已逐层渲染检查。部分图层包含多个形状。遮挡区未按动画需要补全，移动部件可能露缝，尚未绑定或接入游戏。

原图和矢量渲染各取 alpha ≥ 128 的像素，交集 737885，合集 746978，交并比 98.78%。这只反映可见区域，不能衡量五官或配色。刘海、袖褶、领扣和裙摆有区别。战斗对照借用 Claude 截图，仅供本地研究。

在项目根目录执行 `node tools/vector/regent.mjs` 可重建 SVG，仅依赖 Node 和同目录的 knot.path。配色、绘制顺序和形状见[生成代码](../tools/vector/regent.mjs)。重复生成会覆盖该 SVG，编辑器手改请另存或同步回代码。当前代码重复运行得到相同 SHA-256。执行 `node tools/vector/preview.mjs` 可重建 PNG 和对照图，需要本地 v007、参考截图及拆件工具使用的 @napi-rs/canvas。

## v007 平涂细化试稿

用户认为 v006 比 Claude 更简单，希望再增加一些细节。[v007 透明整图](../assets/character/battle/v007/source/idle.png)由 ImageGen 以 v006 为底，参考 v003 和 Claude 拆件重绘。刘海、耳朵、披肩和肘部增加折面，裙边恢复局部菱形饰线，尾巴用大色块分节。缩图观察到双袖明度差比 v006 略小。尚未选定或接入。

[前后大图](../assets/character/battle/v007/preview/detail.png) · [与 Claude 对照](../assets/character/battle/v007/preview/compare.png) · [全场静态合成](../assets/character/battle/v007/preview/battle.png)。含参考截图的预览仅用于本地研究。

### 如何复用 v007 的画风

**本次实际过程。** v004 用 ImageGen 大幅删线，v005 以它为底恢复饰件，v006 局部试色后用蒙版调袖色，v007 再用 ImageGen 整图细化。六色分区只做过对照。v007 没有经过描摹、SVG 转换或全局减色。透明 PNG 与生成结果相同。

**重走最后一步。** 使用透明背景编辑，按顺序输入 [v006](../assets/character/battle/v006/source/idle.png)、[v003](../assets/character/battle/v003/source/idle.png)、Claude 拆件对照。第三张是本地临时图 `.godot/detail.png`，可从[拆件册](../design/rig-study.html)按顺序取 hair_fringe、cape_l、arm_r_upper 横排重建。参考作品不随包发布。下方保留当次英文提示词。相同输入无法保证再次得到相同像素。

<details>
<summary>展开 v007 实际提示词</summary>

```text
Refine the FIRST image into a slightly richer, beautifully resolved LINELESS flat-color game sprite. One full-body silver dragon queen, transparent portrait 2:3, entire horns through heels visible. Keep image 1 as master: exact silhouette, proportions, calm level gaze right, crossed arms, fingers, foreground sleeve lighter charcoal plum than rear sleeve, long windswept hair left, two horns, pointed ear, smooth finned tail, high collar, short ivory cape, asymmetrical skirt, exposed leg, boots. Preserve both black six-loop interwoven knot emblems exactly, the four-point star buckles, and the orbit and stars on dark lining. Image 2 is ONLY for selecting a few original design details to bring back. Image 3 shows the target economy of sharp angular fold shadows and small shapes. Do not import any orange designs.
Make a noticeable but restrained increase in medium-scale detail across the first sprite, especially at game size. Add a few distinct tapered fringe locks, angular silver glints on the bangs, small inner ear plane, subtle iris glint and fine eyebrow. Slightly articulate the existing horn segments with alternating side facets. Keep the broad flowing hair masses, add a couple of darker overlapping locks underneath. Give the cape a folded mauve underside and a crisp triangular crease leading to the clasp. Add a slim silver fastening from collar to clasp, small diamond motif on ivory cuff, one or two angular fold shadows at elbows. Maintain the sleeve value contrast. Give the layered skirt graceful long angular lavender fabric shadows, a sparse narrow silver geometric hem accent with a single diamond on selected ivory panels, and a second fine partial orbit inside dark lining. A few large interlocking pale planes along the tail. Keep generous uninterrupted solid areas. Prioritize face and costume construction. Use only clean, solid, hard-edged shapes, no contour strokes anywhere except facial features, no traced edges, no gradients, no texture, no soft modeling, no metallic rendering, no dense pattern. Match image 1's matte flat cut-paper visual language, with a little more finesse. No ground, glow, background, text, comparison or other figures.
```
</details>

**后续建议。** 延续画风时直接用 v007 做第一张风格和身份参考，另给姿势或局部草图并说明只借动作。把上面的整图细化要求换成当次改动，避免每轮累加细节。优先复用已有拆件，局部改动用蒙版合回。徽记、星轨、四芒星等重复元素可单独做 SVG 母版。脸和发束保留原图。全身缩至 200、300 像素核对视线、前后袖、肩徽和裙摆层次。

**取色参考。** v007 原图中抽取的 RGB 样点，未合成背景。银发 #D3C3CF，发影 #7B667C，肤色 #FCCFBE，象牙白 #FBEDE5，前袖 #675165，后袖 #4B384B，深色裙衬 #433241。原图各区域有轻微色差，这些值可用于配色起点。

## v006 双臂明暗调整

[透明立绘](../assets/character/battle/v006/source/idle.png)沿用 v005。按用户要求提亮前臂、压暗后臂。用 ImageGen 局部试色后，仅将色差映射到原图的两块袖面。逐像素检查有 9373 个像素的 RGB 变化，透明度完全一致。[袖子调整前后](../assets/character/battle/v006/preview/arms.png)

[并排对照](../assets/character/battle/v006/preview/compare.png)中 v003 和 v006 使用 Claude 局内截图补背景后静态合成，Claude 保留截图原貌。可看[v006 全场](../assets/character/battle/v006/preview/battle.png)或[v003 全场](../assets/character/battle/v006/preview/original.png)。参考截图仅供本地研究。尚未替换游戏立绘。

## v005 平涂细化试稿

用户希望保留 v004 的无描边平涂，恢复部分细节。[透明整图](../assets/character/battle/v005/source/idle.png)以 v004 为底，由 ImageGen 参考 v003 重绘。双角用色块分节，长发增加亮面和卷曲发束，腰扣与靴饰恢复四芒星。缩小时两只袖子交叠处的明度仍接近。

[三版并排](../assets/character/battle/v005/preview/compare.png) · [约 300 像素](../assets/character/battle/v005/preview/300.png) · [约 200 像素](../assets/character/battle/v005/preview/200.png)。从左到右为 v003、v004、v005。均为静态对照。battle/v005 尚未选定，与游戏当前使用的 rig/v005 分开编号。

## v004 平涂试稿

[透明整图](../assets/character/battle/v004/source/idle.png)由 ImageGen 参考 v003 和 Claude 战斗拆件、截图重绘。保留平视抱胸，简化双角、长发、裙褶和尾部。可看[并排大图](../assets/character/battle/v004/preview/compare.png)、[约 300 像素](../assets/character/battle/v004/preview/300.png)和[约 200 像素](../assets/character/battle/v004/preview/200.png)。缩图为静态预览。试稿尚未选定，游戏仍用 v003。

## 平涂质感对照 · 2026-12-04

[本地对照图](../design/flat-study.png)含参考作品，仅供研究，不进发布包。左上来自局内截图，左下来自实际战斗 Spine 图集。可在[拆件册](../design/rig-study.html)查 `hair_fringe`、`cape_l`、`arm_r_upper` 和 `skirt_drape`。前三件可见刘海局部亮面、披肩底面的整片暗色和肘部楔形折面。长裙用很长的尖角投影，大片布面没有勾边。眼睫、花饰等仍有小形状。`act` 图集主要是演出素材，单凭成品无法确定作者是否做过矢量化。

**对照实测。** 将 v003 按 RGB 最近色归入六色（241f2a、554b60、95889f、c5b8ca、f1e9ee、ffdac9），保留透明度，无抖动。黑袖的前后层次消失，角环、裙边细线仍在。只测试了全局减色，未测试矢量描摹。

**待试建议。** 保留姿势、脸型和大束发形。先在头肩和交叠手臂上试局部重画。用不同明度区分前后袖，角节靠明暗交界表达，披肩保留一枚实色结徽。每种材质先用底色和一档阴影，按需加亮面。缩到全身高 200 和 300 像素检查视线、抱胸和肩徽。尚未选定新版本。

## 待机整图 v003 · 平视前方

用户希望消除后仰、仰视感。[平视定稿](../assets/character/battle/v003/source/idle.png) 保留抱胸姿势，收低下巴，头部稍向前，脸更偏侧面，视线朝画面右侧。远侧眼睛大部分被遮住。可看[头部与缩小对照](../assets/character/battle/v003/preview/compare.png)和[720p 静态合成](../assets/character/battle/v003/preview/battle-720.png)。用户已选定本版。已按新脸重做眨眼并以 rig/v005 接入游戏，见[实机对照](../assets/character/rig/v005/combat/compare.png)。

## 待机整图 v002 · 环臂抱胸

用户选定环臂抱胸作为待机方向。[v002 透明整图](../assets/character/battle/v002/source/idle.png) 保留原站姿、朝向与肩徽，已据此完成[第一版拆件和初始绑定](07-rig.md)。[战斗预览](../design/GPT-battle-preview.html) 可切回 v001。后续拆件时注意前后臂交叠、袖口、手掌及胸前被遮住的衣料。v001 可作为展开手臂时的参考。

## 待机整图 v001 · 旧版托手

[透明原图](../assets/character/battle/v001/source/idle.png) 为 1024×1536 单层 PNG。角色朝右，空掌托起，头发与尾巴向后展开。掌心没有烘焙星光，便于后续各牌共用。尚未拆件或绑定。

[战斗预览](../design/GPT-battle-preview.html) 仅在浏览器中替换参考截图的角色区域。1080p 约高 300 像素，720p 约高 200 像素。双角、长发和掌心轮廓可读，较小尺寸下眉眼和裙内星线偏细。定稿前检查手型、徽记与尾根遮挡。拆件时需扩展画布给角尖和脚底留运动余量，补齐披肩下的上臂、发后躯干、尾根及裙内衬。

## 用户已经确定的方向

以 [GPT-Redesign.png](../design/GPT-Redesign.png) 为基准。它改自 B 站 ZipZipPipe 的 AI 系列 GPT 娘，与 Claude Mod 采用的角色原案同源。Claude 包中也有一张 [GPT 特写](../references/claude-assets/ClaudeFool/claude_fool/tarot/gpt.png)，对应塔罗「皇帝」。这张旧图可用来理解血统和气质的变化。

- 保留龙娘特征。银白长发、长尖耳、加长双角、可见龙尾，龙翼隐藏。
- 银色和黑色主导。由无袖礼服改为正式礼服。原稿中的黑色高领长袖、单肩白披肩、交织结徽记、不对称裙摆和深色星图内衬，是当前识别重点。
- 从少女气质转向君王。应让人感到她能够调度群星。
- **忽略设定图里的武器**。空手动作可以继续探索，原版卡牌「君王之剑」的游戏触发仍需兼容。
- 星空以古典天文学手稿、星图和数学作图呈现，避免炫彩星云。希望达到 Claude 皮肤的演出丰富度。

早期提议的薄荷绿主色已由用户的银黑方案取代。称号、具体姿势、点缀色与成套卡面风格均可继续讨论。

## 为什么战斗版需要重画

[实机参照](../references/claude-exhibition/局内-2分31秒.png)中 Claude 在 1920×1080 下约高 300 像素。按同一比例，到 720p 只有约 200 像素。GPT 的角占据了部分高度，银发、脸、披肩和尾巴又集中在相近明度。直接缩放原稿，最先损失的是神态、星图纹样和身体各层的边界。

[尺寸对照页](../design/GPT-scale-study.html)按角尖至鞋底对齐参考高度。它展示不同画面的独立裁取。浏览器缩放、系统显示比例和最终游戏镜头都会影响观感。

### 早期战斗立绘建议（历史记录，不用于处决神态）

1. 画朝右的三分之四侧身。挺直躯干，略抬下巴，视线落在敌人方向。用很小的腕部动作发号施令。掌中悬星可用于出牌，待机采用抱胸。
2. 试做原比例与头部放大约 10%～15% 两版，保持成年感和角长。比较眉眼在 200 像素下是否仍有表情。
3. 用大束银发和硬边冷灰紫阴影，披肩偏象牙白。让黑色上衣和裙衬形成连续暗面。脸、肩徽、腰扣按重要性分配对比。
4. 让尾巴向身后弯出独立轮廓，和裙摆留出负空间。鳞片归成几段明暗，背脊用深色强调。避免头发、龙尾、衣摆同向重叠。
5. 战斗图保留粗星线、亮星和少量刻度。精细纹章、花边与手写批注留给选人、卡面和特写。

[现有概念图](../design/GPT-StarChart-concept.png)验证了银黑轮廓与绿色暗背景的关系。它仍有细线偏多、脸偏小、星图偏几何而手稿笔触不足的问题。还需在浅色和暖色背景上验证。

## 拆件草案

以下是工作量估计，允许合并。先按实际姿势遮挡关系分前后层，再决定数量。

| 区域 | 估计图块 | 绘制要点 |
|---|---:|---|
| 脸 | 16–20 | 脸底补齐额头，左右眼白、虹膜、睫毛、眼睑独立，另备闭眼与嘴型 |
| 发 | 7–10 | 前刘海、侧发、内外后发。大束保留连续画面，弯曲交给网格 |
| 角、耳、饰品 | 5–8 | 两角独立，清楚区分远近。徽记避免镜像变形 |
| 躯干 | 4–6 | 颈、胸、腰、领口，补齐肩后和披肩下方 |
| 双臂和手 | 12–18 | 上臂、前臂、袖口、放松手、托举手、指向手。补齐袖口下的腕部 |
| 下半身 | 8–12 | 前后裙片、黑色内衬、腿、鞋。星图遮罩单独保留 |
| 披肩与飘带 | 4–6 | 内外分层，留出抬臂时会露出的部分 |
| 龙尾 | 按姿势单列 | 保留完整弧线和尾根，可分前后遮挡层，沿中线布置骨链 |
| 星体和装饰 | 按演出单列 | 与身体解耦，便于独立调亮或关闭 |

所有图层共用画布原点，保留未裁切母版或记录裁切偏移。检查抬臂、低头、后仰、尾巴反摆四个极限姿态。对透视变化大的手和袖子画替换图。先完成小尺寸验证，再投入完整分层。

## 判断一版是否值得继续

隐藏特效仍能认出银龙君王。缩到 200 像素仍能分开角、脸、披肩和尾巴。剪影朝向清楚，手势与脸没有重叠。放进明暗场景后，眼睛和肩徽至少有一个稳定焦点。
