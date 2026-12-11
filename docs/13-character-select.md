# 选人场景与拆件研究

## 0.2.58 默认 Astra 与外观过场

正式包已安装。无外观键时默认为 Astra，已保存的 Lord 或 Astra 优先生效。已在独立离线档验证初始画面和选项重载，安装后三个模组文件的 SHA-256 与正式包一致。

用户已选定 v021 露台，在 v020 上加入沿主街转弯的夜行灯和局部掠月的薄云。两者共用 12 秒周期，出场时间错开。[带原生选人面板的实机录像](../design/select/background/v021/select.mp4)。

双向切换采用深靛色淡场，背景在 0.20 秒内淡出，换景后用 0.32 秒显现。选项即时保存，面板持续可操作。离线测试已验证双向切换、淡出中再次点击及切人重选。[过场实机录像](../design/select/background/v021/transition.mp4)。

### 露台选版与拆件

以 [v016 直栏露台](../design/select/background/v016/astra-terrace.png)为构图，v017 高塔和 v018 圆台留作对照。选定 [v019 风格化原画](../design/select/background/v019/astra-terrace.png)，人物发束和袖褶参考 Lord 的画法。v020 将人物与空景拆为两层。发梢和宽袖下缘随风，肩部轻微呼吸，扶栏的手固定。导出的 1280×720、24 fps 循环在第 0 秒与第 12 秒逐像素一致。v021 在这套拆件上加入主街夜行灯与薄云。[v020 动态预览](../design/select/background/v020/terrace.mp4)

## 0.2.57 Lord 与 Astra

中英文界面共用 Lord 和 Astra 两个外观名。按钮跟随原生 InfoPanel 移动，位于面板左上沿。点击使用空焦点边框。Astra 的中间调衰减至 86%，高亮平滑过渡回原强度。单人离线测试通过鼠标按下与释放切换外观、焦点样式、切人重选，以及三种窗口尺寸。[实机对照](../assets/game/0.2.57/compare.jpg)。

## 0.2.56 紫白礼装选人立绘 v015

[透明立绘](../design/select/background/v015/regalia.png) · [黑白装与紫白装实机对照](../assets/game/0.2.56/select-compare.jpg)。内置 ImageGen 以 v009 A 的闭目合掌悬浮坐姿为姿态参考，以 design/character/v003 为服装参考，保留侧脸、抬膝与身下盘尾。两套共用 v014 圣所的站位、尺度、上下浮动和湖面倒影，紫白版另对发梢与尾端施加局部摆动。

已在离线游戏中验证外观切换、切人后重选及三种窗口尺寸。测试目录为 .godot/game-build/run-20261211-133120。

## 0.2.52 双外观

[选人实机对照](../assets/game/0.2.52/select-compare.jpg) · [战斗](../assets/game/0.2.52/battle.png) · [商店](../assets/game/0.2.52/shop.png) · [篝火](../assets/game/0.2.52/rest.png)

选中储君后，点击人物说明上方的「外观」可在黑白原装与紫白礼装之间切换。日蚀圣所立即预览所选人物，0.2.52 初版的紫白预览使用 battle/v017 托掌母稿。重新选人或启动游戏会读取本机上次选择，旧配置默认黑白原装。外观和四个可选设置共用配置文件，选人按钮可独立于 RitsuLib 使用。

战斗使用各自的待机、受击与破盾、死亡和七种出牌动作。紫白礼装使用商店 v004、篝火 v002。掌心星象仪、白龙、卡牌特效、牌面和悬停表情共用。自 0.2.54 起，多人遗物手势也跟随本机外观选择。外观选择保存在观看者本机，真实联机待测。

## 0.2.39 动态选人已安装

[实机录像](../assets/game/0.2.39/select.mp4) · [七格截图](../assets/game/0.2.39/full-row.png) · [重选](../assets/game/0.2.39/reselect.png)

2026-12-09，Lord 选定 v014，沿用 v005 构图、v009 A 人物和铜橙头像。选人沿用铜橙头像和锁定剪影。[导出脚本](../tools/game/select-animated.cjs)与预览共用八件坐标和着色器，游戏实时绘制，保留外层转场调色和透明度，无星座热点。完整构建已更新。此次从 0.2.36 基包增量生成 PCK，逐项校验 2822 个条目，普通 DLL 沿用原版发布 DLL。安装后三文件 SHA-256 相符，旧包备份在 .godot/game-build/before-039-sanctuary。

离线档 40004，run-20261209-032759。设置 GPT_REGENT_SELECT=1 和 GPT_REGENT_SELECT_VIDEO=1 运行 smoke.ps1 可采帧。切出和重选通过，测试临时显示全部七格，尾尖局部被头像栏遮挡。窗口切换后实际渲染仍为 16:9，其他画幅、多人和特殊入口未验证。未见着色器编译错误。退出时资源警告与 0.2.38 同样报告 61 项，未单独定位。

## v014 小幅悬浮

[全景视频](../design/select/background/v014/sanctuary.mp4) · [同步对照，左 v012 右 v014](../design/select/background/v014/compare.mp4)

用户选回 v012 环境，要求减小人物上下幅度。试版把原景整体位移从 ±15 px 调至 ±9 px，720p 下总行程约 14 px，中心位置和 6 秒周期不变。头发、裙摆、尾巴局部摆动与环境沿用 v012，倒影跟随。用户已确认，接入 0.2.39。复用 v012 的生成和编码脚本，参数传 v014。

## v013 日蚀流光（留作对照）

[全景视频](../design/select/background/v013/sanctuary.mp4) · [局部同步对照，上旧下新](../design/select/background/v013/compare.gif)

用户认可其他动效，指出 v012 日蚀只看得出明暗起伏。v013 沿原画弧线移动白金亮点和两侧暖光，后方拖出短光尾，每 4 秒经过一次。降低整体明暗起伏。其余着色逻辑和时序保持不变。Godot 渲染整周期端点一致，待确认，未安装。

沿用下方流程，生成与编码时分别运行 node stage.cjs v013 和 node encode.cjs v013，独立项目目录为 .godot/sanctuary-preview-v013。

## v012 日蚀圣所环境动效

[1080p 视频](../design/select/background/v012/sanctuary.mp4) · [循环图](../design/select/background/v012/sanctuary.gif) · [着色器](../design/select/background/v012/sanctuary.gdshader)

Godot 4.5.1 独立场景预览，尚未安装。沿用 v011 的六秒悬浮和八件变形。十二秒内日蚀弧光、水环亮点缓移，水纹扰动柱影和尾影，金色星尘在人物附近升起淡出。左侧文字区不发射星尘。云、断柱固定，无星座和鼠标热点。1080p 实际渲染 360 帧，整周期终点与起点逐像素相同，编码省去重复终帧。

在 v012 运行 node stage.cjs 生成 .godot/sanctuary-preview，进入该项目用 Godot --headless --import 导入。直接运行场景可实时播放，使用 --script capture.gd 可固定时间采帧，再回到 v012 运行 node encode.cjs。游戏内切人、不同宽高比和性能待接入后验证。

## v011 全景悬浮试片

[视频](../design/select/background/v011/hover.mp4) · [循环预览](../design/select/background/v011/hover.gif) · [生成脚本](../design/select/background/v011/hover.cjs)

沿用 v010 位置与 95% 比例。试片每 6 秒一轮，原景上下各 15 px，折合 720p 总行程约 23 px。发根和腰部保持贴合，发梢、裙摆和尾尖逐渐滞后，水面倒影随动。渲染首帧与整周期终点逐像素一致，编码时省去重复终帧。仅供看动作，未接入游戏。

## 0.2.38 与 v010 拆件初稿

[实机](../assets/game/0.2.38/full-row.png) · [缩放对照](../assets/game/0.2.38/compare.png)

以 v009 A 人物可见边界中心为锚点缩至 95%，空景和水线固定，重新计算倒影。1280×720 下角尖距顶约 27 px，尾巴仍有一段在头像栏后。游戏用 v010/source.png 静态图。沿用 0.2.37 的普通 DLL，从 0.2.36 基包增量重建并校验 2806 项。独立离线档 40004 的 run-20261209-030836 验证切换、重选和临时显示七格。安装后三文件摘要一致，备份在 `.godot/game-build/before-038-scale`。

[拆件图](../design/select/background/v010/parts-preview.png) · [小幅错位检查](../design/select/background/v010/joint-check.gif) · [透明件与坐标](../assets/game/0.2.38/select-parts.zip)

按遮挡把左右白裙分开，共八件。parts.json 按从后到前排列，偏移和试转中心均以 1090×1443 原画左上为原点。头、角、上身和双手保持一片，双腿和靴子保持一片。隐藏后裙取自补画稿，其他接缝向遮挡下延色。发根、腰口和尾根的补边只按小幅运动准备，较大变形仍需检查。检查 GIF 用各件绕试转中心轻转，尚未绑定 Spine。

依次运行 `node design/select/background/v010/compose.cjs` 和 `node design/select/background/v010/parts.cjs`。拆件先清理透明噪点，将 alpha ≤10 置零、≥235 置满。重新读取八张 PNG 原位拼合，与清理后的母图逐像素一致。与直接使用原透明图的游戏静态合成相比，RGB 每通道平均绝对差约 0.19/255。当前游戏未使用拆件。

## 0.2.37 静态接入

[完整七格](../assets/game/0.2.37/full-row.png) · [锁定状态](../assets/game/0.2.37/unselected.png) · [再次选中](../assets/game/0.2.37/reselect.png)

- [场景](../tools/game/select-static.tscn)覆盖储君背景，直接显示 v009 A-source。用屏幕 UV 保持 16:9 原构图，避开外层二次放大。其他比例预设窄屏偏右裁切，宽屏延展两侧景物。保留游戏信息面板和切换逻辑。当前无动画和星座热点。
- [导出](../tools/game/select-static.cjs)使用铜橙定稿，按绿色原稿的轮廓生成锁定剪影。完整构建已更新 build.ps1 和 pack.gd。本机旧特效缓存不全，本次由 Godot 4.5.1 导入新增资源后，以 [增量工具](../tools/game/select-increment.cjs) 从 0.2.36 PCK 新增场景、三组导入映射与纹理。逐项比对 2799 个原条目和 7 个新增条目。普通包与测试包共用同一 PCK，普通 DLL 不含测试入口。安装后三文件 SHA-256 一致。回退包在 `.godot/game-build/before-037-select`。
- 设置 `GPT_REGENT_SELECT=1` 运行 smoke.ps1，独立离线档 40004，记录 run-20261209-030548。核对锁定、选中、切到战士、重选储君。七格截图通过测试代码临时解锁按钮并显示随机项，未授予存档解锁。退出有资源释放提示，未见选人脚本或着色器错误。
- 1280×720 下角尖距顶约 10 px，脸、合手和靴子可见，尾巴左段被按钮遮住。若后续悬浮，需给角尖留余量。改变窗口大小后实际截图仍为 16:9，其他画幅、极速、恐惧、联机及多人读档未实测。下方为前期研究和后续建议。

## 本地回放

[储君](../references/select-study/regent-animation.gif) · [星座悬停](../references/select-study/hover.png) · [Claude 普通](../references/select-study/claude-animation.gif) · [Claude 恐惧](../references/select-study/claude-dread.gif)

运行 `node tools/game/select-study.mjs --render --hover`。脚本读取两份 Spine 二进制、图集和动画轨道，输出 JSON 与约 12 fps 的循环 GIF。按普通 16:9 场景估算取景，保留网格和透明度。未复现 Godot 粒子、完整染色、混合、界面和恐惧滤镜。悬停图右侧把七种状态合在同一帧，部分在画外。参考图只留在本机 references。

## 原版储君

[场景](../references/game-assets/scenes/screens/char_select/char_select_bg_regent.tscn) · [图集](../references/game-assets/animations/character_select/regent/characterselect_regent.atlas) · [悬停代码](../references/game-source/MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect/NRegentCharacterSelectBg.cs)

- Spine 4.2.40，41 个图块，48 根骨骼，41 个槽。唯一动画 animation 长 6.67 秒，共 55 条轨道。头、眼、肩、手臂、腿、王座等分件，躯干和背景旋纹有网格变形。七组星点和掌光有颜色轨道。场景另有一个容量 300、寿命 3 秒的 CPU 星尘发射器。
- 七个 Control 接收鼠标进入和退出，切换皮肤并恢复槽位。对应球形守护者、Deca、哨卫、异蛇、邪教徒、几何组合与 amogus。平时已有星座连线，悬停才叠出蓝色轮廓。热点是固定矩形，各比例下的可见性有差异。
- 直接换人物图集会留下依赖旧节点名和皮肤名的脚本。若重建场景，应一并处理这些交互。

## Claude 愚者

[场景及内嵌脚本](../references/claude-assets/ClaudeFool/scenes/screens/char_select/char_select_bg_fool.tscn) · [图集清单](../references/claude-assets/ClaudeFool/claude_fool/select/claude_select.spatlas)

- 同路径替换愚者背景场景。深色 TextureRect 垫底，Spine 内有暗、亮两张背景，场景外加飘灰、两层光斑、萤火和两组小光点，共六个粒子节点。
- Spine 4.2.43，整套 12 个图块、29 根骨骼、12 个槽，包含普通和恐惧两套，各循环 9 秒。普通版主要人物 fig 是一张 405 顶点的加权网格，手、袖口、冠、书、书光单列。头发和裙摆可以在主图内部变形。
- 普通版 20 条轨道。身体纵向缩放关键值 1 至 1.008，头部局部旋转约 ±0.8°，左发三段依次约 ±1.2°、±2.2°、±3.6°，裙摆约 ±0.7°。亮背景和书光透明度在 0 至 1 间变化。大部分动作幅度很小。
- 恐惧版有另一张人物网格、轮廓光和手袖。内嵌 ClaudeDreadPick 按祖先节点名选择循环，进入恐惧时隐藏 GrayScaler，退出恢复。原版 NSpineAutoPlayer 要求恰好一条动画，多条会抛异常。Claude 场景仍挂该节点，实际日志未核实。自制双动画时应直接指定播放项。

## 游戏接入

[模型路径](../references/game-source/MegaCrit.Sts2.Core.Models/CharacterModel.cs) · [切换角色](../references/game-source/MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect/NCharacterSelectScreen.cs) · [容器缩放](../references/game-source/MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect/NCharacterSelectScreenBg.cs) · [普通界面](../references/game-assets/scenes/screens/character_select_screen.tscn)

1. 建议在 PCK 内提供同路径 `res://scenes/screens/char_select/char_select_bg_regent.tscn`，根为 Control，内部资源放在自有目录。场景独立实例化，避免挂原版七热点脚本却缺少其子节点。先用静态 A 验证路径覆盖、预加载和裁切，再接独立选人 Spine。现有 tools/game/pack.gd 需显式加文件，检查导入依赖和同路径模组冲突。
2. 游戏把背景实例放进 AnimatedBg，常规切人时清理旧实例。随机揭晓也会实例化背景。文字、遗物、按钮、震屏、音效和开始游戏的转场由外层处理。场景动画随节点销毁，装饰层忽略鼠标，只给互动区域接事件。
3. 普通界面在 1920×1080 下，AnimatedBg 为 2560×1200，左上偏移 (-388,-80)，围绕 (1280,600) 放大 1.1。储君子场景再以中心锚点偏移 (-960,-521)。按此推算，子场景局部 (149,48) 附近才对应屏幕左上，可见宽高约 1745×982。窗口比例变窄时，缩放回调最高到 1.2683。旧预览是直接铺屏。应将人物按目标屏幕位置反算，空景向两侧补宽，分别检查角尖、尾尖和黑边。未发现该容器脚本实现鼠标视差。
4. [极速](../references/game-source/MegaCrit.Sts2.Core.Nodes.Screens.Blitz/NBlitzScreen.cs)、[恐惧](../references/game-source/MegaCrit.Sts2.Core.Nodes.Screens.Dread/NDreadScreen.cs)、[多人读档](../references/game-source/MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect/NMultiplayerLoadGameScreen.cs)也加载 CharacterSelectBg。首版建议共用一个循环，保留原版恐惧灰度。测试四类入口、连续切人、随机揭晓、返回重进、16:9、16:10、4:3 和超宽屏。
5. 铜橙头像和锁定剪影分别走 `res://images/packed/character_select/char_select_regent.png` 与 `char_select_regent_locked.png`。确认后的遮罩另走 `res://materials/transitions/regent_transition_mat.tres`，本地材质引用 ironclad_transition.png。以上资源均独立于背景。

## A 稿拆件建议

[标注图](../design/select/layer-plan.png) · [透明人物](../design/select/background/v009/A-character.png) · [空景](../design/select/background/v008/background.png) · [现有合成](../design/select/background/v009/compose.cjs)

先按七组试绑。组是遮挡关系，一组可用多根骨骼。以静止帧能还原 A 为准。用 `node design/select/plan.cjs` 重建标注。

| 组 | 处理 |
|---|---|
| 头、胸、合手 | 一片加权网格。保留闭眼、角、肩徽、披肩、两手接触。颈肩轻动，手跟胸，徽记附近保持刚性 |
| 左发 | 发根压在头后，补手臂和发束交界，末端两段缓摆 |
| 右发 | 保住卷发负形，按宽发束分配权重。若交叉处拉扯，再单独取出最前一束 |
| 后裙 | 连同星图内衬，补腿后缺口，星纹随布面 |
| 前裙 | 白色折边按遮挡放在后裙前，腰口固定。跨腿的小片按实际前后顺序分槽 |
| 腿靴 | 双腿保持一组，膝盖交叠不变，脚尖微滞后 |
| 龙尾 | 补足裙后尾根，用连续骨链摆到尾尖。鳞片随网格，避免逐片拆 |

第一轮建议 12 秒无缝循环。按 1080p 试整体上下 ±6 px，6 秒一次呼吸，12 秒一次长发和尾尖慢摆。优先检查角尖上方余量、指缝、发束孔洞、尾根和裙摆穿插。先做人物灰底回放，再叠场景。

空景先保留一张。日蚀弧、水环已画在底图上，可用窄遮罩增亮，水面只做局部横向扰动。尾影随尾巴更新，首选只画尾部的低分辨率镜像。星尘单独发射，避开文字。云层和断柱暂不切。想保留原版彩蛋时，把七组星座做成独立淡线和悬停轮廓，按新天空重新布点，先验证 UI 不挡鼠标。后续已决定不做彩蛋。
