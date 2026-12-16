# Lord《碎星开天》v303 · 开天见王城

[本机放映](../design/GPT-execution-corona.html) · [1080P 有声终版](../assets/character/execution/dawn/v303/final/film.mp4) · [剪辑联页](../assets/character/execution/dawn/v303/review/final.jpg) · [重建方法](../tools/execution/corona/README.md)

## 选片与范围

用户原速审片后选定 [v302](40-lord-brace.md#v302) 整段表演，结束动作探索。快速转角、掠肩露出的侧脸、剑掠画面后急速拉远均保留。v296 的 83 ms 只适用于旧试片。v303 是独立后期审片版，尚未选定或接入。没有调用即梦、重生人物、更动安装或重做《燕归》。上轮项目文本已在 32f2da5 归档。

## 放映顺序

成片共 462 帧、24 fps、19.25 秒，采用从零起算的成片帧号。完整来源表见 [edit.json](../assets/character/execution/dawn/v303/edit.json)。

| 成片帧 | 表演和摄影 | 处理 |
| --- | --- | --- |
| 000–009 | 战场碎开 | 延续 v225 的四芒闪光，沿碎片中心推进至 v302 首格，跳过旧踏水镜头 |
| 010–130 | 触光、抬眼、越顶、掠肩、横切、悬停 | v302 源 000–120 各一格。前景光池贴着指尖下沉，晶体反光从下缘退去，抬眼时保留瞳孔。沿剑掠方向放出冷白亮线，转成远方黑缝 |
| 131–153 | 仰首迎光 | v225 制作轴 206–228。借近景完成时间省略，瞳中先出现倒映，金光从颊下越过上睑 |
| 154–218 | 王城与水面 | 旧轴 229–293 重新渲染。回到远景时手臂已落下，直接承接余势。白柱落水，黑色星孔接印刷眼瞳 |
| 219–326 | 版画、倒影、背影推近与转彩 | 从 v156 无损母版取 280–356，77 格排为 108 格。眼、反射与背影多留一拍，切断和反白仍快过 |
| 327–355 | 回眸、横剑、海报建立 | 旧彩色片与 v216 透明转身按斜向切换。20 格排为 29 格。视线转向观众时才显出卡牌和数据 |
| 356–461 | 横剑停势 | 前 106 格留在成片内，另有完整 168 格循环 |

## 后期取舍

**人物。** [无光检查](../assets/character/execution/dawn/v303/acting.mp4) · [透明人物](../assets/character/execution/dawn/v303/actor.mkv) · [原始 PTS](../assets/character/execution/dawn/v303/origin.json)。原素材是 720P 压缩视频，按相邻帧颜色差约束去噪，逐格估算绿幕，沿边缘联合色差、亮度和近邻前景颜色去溢色。预乘后双三次放大，有限度恢复轮廓。保留左上 AI 标识，成片及相关 MP4 附带源 AIGC 等生成信息。原文件时间刻度不均，采用每帧一格的 24 fps 时间线，121 格约 5.042 秒，原视频轨约 5.017 秒。没有补间。原声未混入。

**光与切口。** [初试](../assets/character/execution/dawn/v303/review/look1-take.jpg) 与 [调整后](../assets/character/execution/dawn/v303/review/take.jpg)。首版取光白带过宽，盖过眼睑。终版把峰值提到闭眼前，给亮带倾角和横向衰减。旧 v291 的取光节拍作为参考，位置随 v302 手、护手和掠镜重设。星轨中心随镜头越顶偏向右下，横切后才露出水面。人物落定后没有第二次挥剑。

**双层天幕。** [左 v225 右 v303](../assets/character/execution/dawn/v303/compare.mp4) · [同步联页](../assets/character/execution/dawn/v303/review/duet.jpg)。旧片从 F075 起，两边原速并行，v225 F294 与本版 F219 同时进版画，随后能看到停留长度的差别。参考开天原片，保留倾斜星轨及局部卷曲。黑线刚形成就开始透光，两层使用独立半径、偏心和亮度曲线。外层先张满，内层继续追上。中段仍保留偏向一侧的暗楔。王城取自 v001/art/aurora.png，重定远近与地平线，近端用另一侧云团续接，修正左端拉长色带。保留释放前一瞬的压暗，桥和塔在白光前最清楚。

**海报。** [静帧](../assets/character/execution/dawn/v303/poster.png) · [循环](../assets/character/execution/dawn/v303/stillwind.mp4)。参考 Claude 的大色面和留白，去掉 v225 左上额外标题，保留横剑下缘。上方的蚀环沿用卡图的暗日造型，左侧牌名与数值斜排。初版发梢挡住回合数，终版文字提到前景并压窄墨边。使用项目君王之剑卡图和固定示例 156 伤害、71 溢出、第 9 回合。沿用 v217 稳头与衣发修订、v216 局部眨眼。7 秒两次衣发循环，一次眨眼，卡面另走反光。

**声音。** [立体声 WAV](../assets/character/execution/dawn/v303/sound.wav)。自制带通气流、失谐晶体分音、低频冲击与不等时反射，按新剪辑重新放置 v156 的布料、木击、水、金属等非音乐分轨。收短拔剑与收剑滑音，F105–107 抽空，F109 起横扫，F113 后送到低频，白场再次收声。没有铺整段配乐。最终 AAC 解码测得约 −15.5 LUFS，真峰值 −1.7 dBTP。

## 验证及局限

- 本机浏览器从头到尾原速放映，查看慢放、双片和人物步进，结算实播跨过两次循环接缝。另行解码试听完整混音，检查全部交付视频的时长、帧数、时间戳与来源标识。[校验表](../assets/character/execution/dawn/v303/verified.json) 按宽、高、帧数、帧率、SHA-256 排列。
- 720P 源高速掠镜仍有软边。第一道光的旧作画比新起手的细线更实，横剑到落锋靠侧脸切镜省略过渡。王城采用分层绘景和局部视差，无法提供任意机位的完整三维遮挡。长时间看循环能识别固定眨眼周期。
- v303 根目录的 film.mp4 为此前给出的初剪，留作近端云层修订前对照。正式审片统一用 **final/film.mp4**。新旧媒体只留在本机，不强制入 Git。

<a id="v304"></a>
## v304 · 碎星顶栏

[审片页](../design/GPT-execution-crown.html) · [成片](../assets/character/execution/dawn/v304/final/film.mp4) · [双片同步](../assets/character/execution/dawn/v304/compare.mp4) · [海报](../assets/character/execution/dawn/v304/poster.png) · [循环](../assets/character/execution/dawn/v304/stillwind.mp4)

用户认可 v303 声音，要求处理起手左上标记并恢复与塔罗、射箭、《执月遮幕》同系列的海报顶栏。v304 直接复用 v303 的 AAC 音频包和 462 格剪辑。保留 v302 原片和 v303 放映页，全程本地后期。

- 起手在抠像前单独处理左上角。绿底与发丝交界不能用固定纯色覆盖。采用原片空绿幕估计覆盖量，另用抬眼近景修正浅色区域残影。对照 [修订前](../assets/character/execution/dawn/v304/review/source.jpg) 与 [合成检查](../assets/character/execution/dawn/v304/review/neg.jpg)。保留生成元数据与审片页说明，仅供本地审片。发布时仍需按平台要求声明 AI 生成内容，见[官方水印规则](https://jimeng.jianying.com/tutorials/canvas-manual)。
- 参考品红与蓝白的塔罗、金黑射箭和 [Astra 顶栏](../assets/character/execution/dawn/v304/review/astra.jpg) 的层级，沿用角色名与处决名的双层字级。试排最右侧标题时龙角遮住副行。最终用三段碎星代替月相，把 DAYBREAK 放到双角之前，栏线从后面通过，保留原人物尺寸和横剑角度。顶栏随收剑横向进入，七秒循环内保持稳定。

<a id="v305"></a>
## v305 · 天裂的左下尖端

[审片页](../design/GPT-execution-sliver.html) · [有声成片](../assets/character/execution/dawn/v305/final/film.mp4) · [开天对照](../assets/character/execution/dawn/v305/compare.mp4)

按用户指出的轮廓重新看本机《开天》F179–280，重点放大 F205、224、243、260。原片黑暗的尖端先往左下伸出，里面的暖光前缘较圆，上下沿很快贴合。v304 的内外边缘各有起伏，拉远后右下积了一大块黑影。

v305 用两条曲率不同的光滑圆弧在左下相交，内外层共用弧形。保留空洞外的星轨弯折。第一版试渲中暗尖很快被裙摆遮住，第二版让尖端更早伸出，暖光沿斜轴追上。F154–195 是主要观察段，F172 可直接比较两版下沿。形状依据镜头观感重建，未按原片逐点描摹。

本机原速循环检查 F108–218，左 v304，右 v305。对照页时间和帧号均按全片显示。整片 1920×1080、24 fps、462 帧，逐帧解码检查时间戳，剪辑表与 AAC 音频包和 v304 相同。人物和结算循环直接引用 v304。未调用生成服务，未接入游戏。

<a id="v306"></a>
## v306 · 横切直入远景

[审片页](../design/GPT-execution-outward.html) · [完整有声版](../assets/character/execution/dawn/v306/final/film.mp4) · [横切对照](../assets/character/execution/dawn/v306/compare.mp4)

用户希望试看没有迎光侧脸的版本。v305 完整保留。试剪移除旧 F131–153，版画从新 F196 开始，后段各镜头原速原长。全片 439 帧，24 fps，18.29 秒。

直接拼旧镜头会在全身悬停后突然推近。比较两种远景起点后，选用保留水面的远机位。新 F126 起后撤，F130–131 在低频重音处切换至落锋，围绕光源短暂加入径向运动模糊。两套背影的手臂、剑和尾巴仍有姿势差异，靠快速切镜省略落剑过程。随后沿用 v305 的光滑天裂与左下尖端，连续看到光柱和版画。未生成新动作。

v303 立体声母带在新 F121–129 等功率交叉淡化，接入原片提前 23 帧的风压和冲击，不拉伸声音。检查了全片原速播放、横切至版画的混音与两版对照片。A/B 从同一次横切起播，右侧先入版画。

<a id="v307"></a>
## v307 · 横剑到落锋

[审片页](../design/GPT-execution-continuum.html) · [完整有声版](../assets/character/execution/dawn/v307/final/film.mp4) · [左 v306，右 v307](../assets/character/execution/dawn/v307/compare.mp4) · [落剑半速](../assets/character/execution/dawn/v307/slow.mp4) · [复剪](../tools/execution/corona/README.md)

用户希望撤掉迎光后减少切镜。v306 在 F130–131 同时换了持剑姿势、星轨中心和水面位置。v307 保留选定表演到 F130，在 F131–150 补出右肩放松、手腕下沉、剑尖落向右下的过程。F151 接回远景。星轨、天裂、水面和倒影随同一次拉远展开，取消接缝处的径向模糊。人物使用单层动作，随镜头改变受光。F196 起的版画、回眸和结算沿用原剪辑。

本地 MiniMax H3 FL2VA 取 v304/actor.mkv 第 120 帧与 v164/clean/fathom.mkv 第 35 帧为两端，统一绿底，1024×576。第一条 settle 共 22 帧，动作挤在开头，后半重复。第二条 drift 共 39 帧，取 1、3 至 37 的奇数帧和 38，共 20 帧，经 Real-ESRGAN 处理后合成。素材、工作流、初试与采用稿均留在 v307，剪辑表见 edit.json。未调用即梦。

实测 1920×1080、24 fps、439 帧，音频包与 v306 一致。已看原速全片和半速落剑，审片页按 A 可在两版同一时刻切换。建议关注 5.2–6.4 秒。原速时剑尖轨迹已能连读，半速下 F137–142 尾巴回卷较快，尾尖与后裙短暂重合。是否采用待用户审片。

<a id="v308"></a>
## v308 · 拉远位置修正

[审片页](../design/GPT-execution-pullback.html) · [有声片](../assets/character/execution/dawn/v308/final/film.mp4) · [左 v307，右 v308](../assets/character/execution/dawn/v308/compare.mp4) · [局部逐帧，上旧下新](../assets/character/execution/dawn/v308/review/detail.jpg)

用户指出 F145–147 位置突变。复查确认 v307 的局部时间 21、22 被误当成远景帧号再减 228，导致轨道末尾帧号倒序。F147–150 错取了远景起点，F147 人物向左下跳、放大约 18%，F151 又跳回去。v308 以局部 21、22 对应远景 249、250，重算接入远景前的运镜。已逐帧核对 F140–155，并原速复看横切至王城展开。保留 v307 的人物选帧、天象、439 帧时长和音轨。未重新生成人物。

<a id="v309"></a>
## v309 · 缓慢拉远

[审片页](../design/GPT-execution-recede.html) · [有声片](../assets/character/execution/dawn/v309/final/film.mp4) · [同步对照，左 v308 右 v309](../assets/character/execution/dawn/v309/compare.mp4) · [半速](../assets/character/execution/dawn/v309/slow.mp4)

用户希望后退慢一些、速度均匀。试过固定幅度与固定比例两条曲线。固定比例在前段过早缩小人物，固定幅度在远景收尾时略急。v309 从 F117 横切停势开始，到 F170 抵达同一远景，持续 2.21 秒。中段按均匀进度混合两种曲线，起止各留 5 帧缓动。水面同步缓慢入画，消除旧版 F163 水平线突然抬升。金光释放时保留原有反向推进。

原速对照时，落剑中段人物仍有足够的画幅，远景在金光收束前展开。最大单帧缩放量由初始画幅的 5.59% 降至 1.85%。人物帧序、裂口扩张时机、版画和结算不变，实测 439 帧，音频包与 v308 相同。待用户审片。

<a id="v310"></a>
## v310 · 同一片天幕

[本地审片](../design/GPT-execution-firmament.html) · [完整有声片](../assets/character/execution/dawn/v310/final/film.mp4) · [开天原速](../assets/character/execution/dawn/v310/sky.mp4) · [半速](../assets/character/execution/dawn/v310/slow.mp4) · [左 v309，右 v310](../assets/character/execution/dawn/v310/compare.mp4) · [关键帧对照](../assets/character/execution/dawn/v310/review/parallel.jpg)

**用户决定。** 正式取消迎光特写，保留从容落剑、持续后退和世界展开。上轮 v303–309 的工具与记录已归档至 342fa95。v309 完整保留，v310 待选，未接入游戏。

**诊断。** 原速回看 v307–309，右下椭圆在落剑时整体转向。参考片《开天》在首次切开以后，圆心仍能作参照，偏折主要出现在开口附近。v309 的 Sail 沿用 River.sky，F130–151 把旧近景与旧远景连在一起。实际送到绘制阶段的 phaseTilt 从 2.828 降到 1.358 弧度，变化约 84°，sheetDepth 从 0.69 变到 0.216，pole 从 (0.656, 0.664) 移到 (0.697, 0.602)。同段 sheetTilt 仅由 0.778 变到 0.781。投影差异在原来的迎光插镜两侧合理，接成一个镜头后产生了全局翻转。

**原速比较。** [A 固定投影](../assets/character/execution/dawn/v310/locked-sky.mp4) 借掠肩时的头发遮挡在 F095–106 转入远景方向。右下椭圆稳定，但星点在 F140 附近明显加速，拱桥也在倾转。[B 局部偏折](../assets/character/execution/dawn/v310/local.mp4) 沿用 A 的固定投影，把星点相位从裂口的时间线上分离，保持王城倾角，减少建筑缩放。原有上下缘反向偏折在接近圆心及远离裂口时衰减。采用 B。水面继续使用 v309 的入画时序，倒影采样新天空。

**交付检查。** 1920×1080、24 fps、439 帧，18.29 秒。开天预览和对照覆盖 F099–218，含横切与版画前段。已原速播放全片，另看半速、并排和关键画格。只编码 F092–195 这一段，F000–091 及 F196 至结束解码逐帧哈希与 v309 相同，AAC 音频包和来源元数据不变。人物帧和运镜沿用 v309，未运行生成模型。星空按无限远处理，仍为分层投影，王城云层有独立运动，未重建三维城市。原有人物尾巴回卷和取剑姿势未修订。
