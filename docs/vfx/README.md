# 储君战斗特效制作

[逐卡映射](mapping.md) · [离线画廊](../../design/vfx/index.html) · [选版与依赖清单](../../tools/inventory/vfx.json) · [资产恢复](../development/assets.md)

本机 0.2.93 进入 Lord 后使用[数学作图](void-lord.md)，按牌型、目标和段数选效。查看[连牌衔接](void-lord.md#pairs)与[实机展厅](../../design/character/void-lord/v093/index.html)。下文双套装素材保留供历史版本复建。

## 战场背景

当前源码已移除超质量体、星界脉冲（含星灭、辐射）、空间裂隙、碎星重锤、螺旋长矛和星光连射的战场压暗层。流星雨、七星、月面射击、单颗陨石、彗星和君王之剑群攻仍保留夜幕。

## 游戏内存储

0.2.71 默认将同一特效的 BC7 贴图按索引顺序分段压缩。首次显示时才上传，后续复用缓存。请继续按原九列格式导出索引，构建时自动追加分段位置。具体限制和核对方式见[战斗资源存储](../development/assets.md#战斗资源存储)。

## 先定动作和结算

从逐卡表按源码类名查主动作、目标和段数。动作负责起手，实际攻击或得盾负责接触反馈，两者可以分别中断。同一段对同一目标只播一次接触。星辉、增减益、反伤、黑洞被动和生牌、变牌等沿用原有结算与界面。只替换匹配到本角色、本牌且有可用资源的视觉，保留音效、数值、费用、选敌和原版节奏。

- 用 `CardPlayStartedEntry` 确认出牌者。格挡记录的 `CardPlay` 可以为空，不能把被动收益归给最后一张牌。星辉记录只表明谁增减了多少。用实际攻击回调确定接触时刻，用伤害记录核对承受者、来源和结果。
- 以 1280 × 720 的战斗尺寸设计。主体用银白、淡金和淡紫，暖色集中在星核与接触点。保留深色描线、晶面和清晰的四芒星轮廓。按战场后景、人物前后、目标局部分层。震屏和空间错位避开意图、血条与手牌。
- 通用攻击使用 v069 叠轨敕落。人物受击中断时停掉未发生的起手，让已命中的特效自行收尾。原版快速模式下跟随事件时钟。战斗结束、死亡和节点释放时及时回收实例。

## 美术与运动

以下为当前选用的效果。目录名对应 [assets/vfx](../../assets/vfx/)，代码和完整输入见各版本 `config.json` 与清单。画廊为离线档 40004 的游戏实录。旧版合成命令用于检查素材，不能用影片长度推算游戏结算。

### 落星与陨石系列

这四项已随 0.2.82 安装并上传工坊。[画廊](../../design/vfx/index.html)可切换 Astra、Lord 和播放速度。打击实录早于卡面「敕落」v006。单颗陨石录制时由打击触发，当前触发牌以[逐卡表](mapping.md)为准。

| 效果与触发牌 | 选版与素材 | 运动和命中 |
| --- | --- | --- |
| 打击「落星」 | [v002](../../assets/vfx/star-drop/v002/config.json) · [四角星特写](../../design/vfx/star-drop/v002/flight.gif) | [StarDrop](../../src/GPTRegent/StarDrop.cs) 调用掌心星象仪的 [Canvas.Star](../../src/GPTRegent/Canvas.cs)。小星从目标上方的屏幕外落下，星屑在各自出生的高度悬停，命中时迸出金光。 |
| 陨星、碰撞轨迹 | [单颗陨石 v021](../../assets/vfx/strike/v021/config.json) · [近端](../../design/vfx/strike/v021/astra/near.mp4) | 沿左倾椭圆轨道压向目标。接触后仍下沉，掀起的结晶和本体按各自时钟碎裂。目录名 strike 沿用旧工程标识。 |
| 彗星「长夜贯星」 | [v004](../../assets/vfx/comet/v004/config.json) · [远端](../../design/vfx/comet/v004/lord/far.mp4) | 沿用 v021 的轨迹、椭圆轨道和碎晶时钟。[晶核与彗尾](../../tools/vfx/comet/v004/paint.js)的亮芯从落点方向[逐段断开](../../tools/vfx/comet/v004/release.js)，[DrawCometThreads](../../src/GPTRegent/Meteor.cs) 接续 16 条光丝。星屑先散开再减速，四芒星最后熄灭。 |
| 轰击「天降重炮」 | [v006](../../assets/vfx/bombard/v006/config.json) · [手动](../../design/vfx/bombard/v006/astra/manual.mp4) · [自动](../../design/vfx/bombard/v006/lord/turn.mp4) | [熔岩陨石](../../tools/vfx/bombard/v006/rock.mjs)从左上角直线冲击，保留长尾、下压惯性与延迟碎裂。[右侧三块岩板](../../tools/vfx/bombard/v006/ground.mjs)的长、厚均取基准的 70%，水平初速为 1.3 倍，离地后的上升幅度为 9%。近端实录中板尖约在 720p 画面的 y=290。 |

### 本体光照 v001

[三种本体双外观实录](../../design/vfx/meteor-surface/v001/preview.mp4) · [烘焙时钟](../../tools/vfx/meteor-surface/v001/surface.js)

单颗陨石沿月坑扫过银白反光，彗星晶面错开亮起，轰击沿迎风面与主、支裂缝依次发热。光照直接烘入帧内，接触后沿碎片淡出，从落地第 6 帧起归零。单颗陨石 107 帧、彗星 68 帧、轰击 92 帧。彗星后段共用单颗陨石的碎晶。

### 人物受光 v003

[MeteorCast](../../src/GPTRegent/MeteorLight.cs) 只在施法者轮廓内提亮迎光面和手部，背光侧投影随轨迹变化。彗星为冷蓝白光，轰击为琥珀光。落星实时绘制，受光较弱。人物前方不放独立光斑。

### 文件分工与验证

- `assets/vfx/<效果>/<版本>/config.json` 记录定稿依赖。程序绘制的特效没有额外原画。原始卡图与选定提示词在 [strike_regent/v006/source](../../assets/cards/basic/strike_regent/v006/source/)，游戏用大小图在 `assets/cards/game/`。
- `tools/vfx/<效果>/<版本>/` 放专用绘制脚本。[共享陨石绘制](../../tools/vfx/meteor/)还供白龙、流星雨、七星等特效使用。运行时代码在 [src/GPTRegent](../../src/GPTRegent/)。[选版清单](../../tools/inventory/vfx.json)列出全部文件。
- `design/vfx/<效果>/<版本>/<astra|lord>/` 只放定稿实录。光照随对应招式验收。其余未改版特效仍在 `design/vfx/<外观>/<效果>/`。构建不读取画廊视频。
- 使用 [meteor-preview.ps1](../../tools/game/meteor-preview.ps1) 加 `-Compile`，在本机已有的 Lord 081 测试底包上生成 `.godot/game-build/meteor-preview/GPTRegent/`。常规构建和隔离重建都默认使用定稿光照。
- 整理前，离线档 40004 已录制双外观近远目标及轰击手动、自动出牌。Astra 轰击测试在主菜单出现过一次旧版也有的 `Invalid Task ID`，随后完成战斗测试。整理后，重建的 267 张贴图和 3 份索引与选定版逐字节一致，BC7 回读通过。未重新进游戏。

### 天体和晶体

| 目录与版本 | 画面和节奏 |
|---|---|
| strike v021 | 先握碎星象仪，再显左倾轨道。大型陨石从目标左上方压下并逐层崩解。14 片主晶体分次掀起、断开、回弹，32 片小碎晶贴地飞溅。近远目标都要检查轨迹、落点、投影和血条。 |
| meteor-shower v002 | 冷蓝夜空中连续落星，不画环轨。双敌样片有 17 个错落的前后景撞击点。游戏按敌阵宽度缩放，单敌仍多点落星，每敌按原版结算一次。 |
| seven-stars v006 | 七条轨道对应七段。七个落点在敌人脚边固定错开，每段首次接触时震碎上一簇。末击晶簇舒展约 120 毫秒后崩解。提前击杀时同样收尾。 |
| starlight v004 | 小星从背后分轨射出。命中前收掉轨迹小星，保留集中星爆。多段随实际攻击间隔发射，每张牌只落掌一次。 |
| stardust v001 | 暖金、银白、淡紫四芒星逐颗生成，五条曲线交替并加小幅偏移。先飞行，选敌后平滑修正后半程。视觉随机与选敌随机相互独立。多段命中共用一次叠轨敕落。 |
| rift v001 | 掌心引光，白金切面压冰蓝下缘。切线两侧反向滑动，在目标附近衰减。按实际命中张开切口，随后合拢。 |
| pulse v003 | 银白淡金波面扫过时，每波从手侧带出两层稍早的人物残影，向左后淡出。星界脉冲双波，星灭单波。 |
| radiate v001 | 首次实际攻击时只引星一次。按本回合本人获得的星辉确定段数，每段仅一圈，每个命中的敌人分别产生残影。零段不生成星体。 |
| lunar v003 | 贯穿月环 A。银紫月面与撞击点从两侧照亮角色，沿射线推出断环和向后飞散的碎屑，末段放大。按实际命中生成断环。 |
| supermassive v003 | 聚岩包住目标，继续吸入碎岩并向斜上方收缩，留出伤害数字。岩壳没入黑色核心，露出亮边与斜环。握掌时爆开，目标回位。只修改超质量体。 |

### 白龙和近身特效

- **吐息 v007** 使用 [龙身与火焰分层](../../assets/vfx/dragon-breath/v007/parts/)。在口部设置局部原点，颈部弯曲、头部抬升，近敌和远敌共用喷口。向右扫射时沿途翻起晶片，前排补五片，减少细碎屑以保留爆点。游戏保留战场背景和局部金光。
- **坠击 v011** 使用 [三张独立龙身](../../assets/vfx/crash-landing/v011/source/) 表现俯冲、落地与回弹。按同一组关节插值，落爪点锁地，快速运动时切换原画。巨龙头部留在画外，屈肘才露出翼根。两爪复用陨石地裂，宽度、倾角错开。暗缝延迟淡出，复归时游戏直接切回实时待机。两种白龙都不随缩小状态改变尺寸。
- **长柄碎星锤 v007** 取 [三栏锤稿](../../assets/vfx/hammer/v007/source/concepts.png) 中间的 B，沿石缝拆开悬浮碎块。保留柄端轮廓，长柄后仰、挥落、触地。传承之锤只复制牌，不能因共用画面就播放铸造。
- **螺旋星矛 v007** [螺旋稿](../../assets/vfx/lance/v007/source/spiral.png) 用于核对扁平色块和长宽。游戏以程序网格作正交投影，外螺旋和 48 帧自转共用时钟。多段加速至每秒 7.5 圈，接触后持续推进，保持前景。游戏在接触点持续喷出金白和淡紫火花，贯穿时沿矛轴触发一次裂光及局部错位。

### 格挡、常驻与仆从

五张防御牌定稿见[双外观画廊](../../design/vfx/index.html#particle-wall)和[资产恢复说明](../development/assets.md#防御牌定稿)。其余六张继续使用天球。各牌保留原版结算。

- **宇宙冷漠 v002「低头批阅」** 选定 30 帧 A 版。手动直接得盾时人物取纸写字，星象仪随手抬起，碎岩撞上护罩。笔尖跟随墨迹，腕部由笔尖反算。保留原版格挡及弃牌置顶。自动出牌不翻掌，关闭特效或缺资源时沿用通用路径。
  - [分层导出](../../tools/vfx/cosmic/export.mjs)按 60 Hz 源时间轴每隔两帧采样，时长 1.85 秒。cosmic 存放 Astra C1 和 Lord 各 56 张人物、星象仪与纸笔合成图，dome 存放共用护罩后景、撞击前景各 50 张。[运行代码](../../src/GPTRegent/Writing.cs)按手动动作的时间组合三层，结束或打断时清理。
  - 收笔后按各自待机时间继续。Astra C1 从 0 秒起，Lord 从 8.2 秒起。星象仪图集起点另加 8 秒。源帧 100 到 108 恢复人物贴图尺寸，见[原速与四分之一速对照](../../design/vfx/cosmic/v002/return.mp4)。
  - [定稿素材与重建](../development/assets.md#防御牌定稿) · [双外观实录](../../design/vfx/index.html#cosmic)。重新剪辑时用 `node tools/vfx/cosmic/gallery.mjs ASTRA_RUN LORD_RUN` 读取两个隔离录制目录，按动作时间对齐，输出 1280 × 720、40 帧/秒的实机片段。
- **所向无敌 v002「星翼环护」** 手动与自动打出都保持待机，直接得盾时由[翼腕和翼指](../../tools/vfx/invincible/mantle.mjs)先抬高再收拢。星云翼膜保留展开时的折角，收拢时鼓起，远翼先拢，近翼盖在上面。身前交叠护住腰腹，脸和星象仪留空。普通状态沿用第八轮定稿的 107 张贴图。
  - 0.2.88 及更早版本的虚空形态下，[环翼](../../src/GPTRegent/Mantle.cs)和[常驻翼定位](../../src/GPTRegent/MantlePose.cs)按实时胸骨定位，共用同一展翼姿势。以每秒 60 帧、从 0 开始计，第 0–7 帧由常驻翼展开，第 8–12 帧接入环翼，第 13–45 帧共用原合翼，第 46–52 帧回到展翼，第 53–63 帧由常驻翼收回。两组过渡共 12 张，放在背层索引 64 加对应帧号处。翼膜始终只绘制一套，星点按剩余次数重新点亮。
  - 用[双外观实录](../../design/vfx/index.html#invincible)检查手动、升级牌自动打出和虚空形态。可在[并排慢放](../../design/vfx/invincible/v002/pair-replay.mp4)中对照翼尖和星象仪。`motion.mjs` 仅用于离线研究合翼，使用旧待机立绘。

- **倒映 v001「碎镜留影」** 选定第二轮 E。直接获得正数格挡时翻掌立镜，自动打出只立镜。九片镜面从人物受光视口采样同一帧，最上方镜片保留面部。镜子位于星象仪后方。倒映生效时按原版 `ReflectPower` 的条件检查格挡量、攻击属性和来源。挡下有来源的攻击时散镜，按攻击者实际位置绘制回光。实际反伤、次数和持续回合由原版结算。
  - 反弹使用[星尘](../../src/GPTRegent/Dust.cs)的金色四芒星、拖尾和命中星芒。从镜面闪光处出发，以攻击者受击时的 `VfxSpawnPosition` 为终点，沿三次贝塞尔曲线上抛再落下。飞行 0.205 秒，随游戏速度缩放。原版即时反伤，数字先于落点出现。
  - [实时绘制](../../src/GPTRegent/ReflectEffect.cs)不另打包人物贴图。隔离测试用 `./tools/vfx/particle-wall/test-build.ps1 -Reflect`，目录 `reflect-star`，设置 `GPT_REGENT_GUARD=1` 和 `GPT_REGENT_REFLECT=1`。

- **铸墙 v002「逆向斜列」暖光增强版** 用户选定整齐的 A2 斜列和[暖光增强画法](../../tools/vfx/bulwark/painted.mjs)。八刃从掌前向敌阵延伸，远端逐片变矮，保留硬边晶面和深色描边，暖光集中在刃口、根部和移动的高光点。剑墙在人物与星象仪后方。人物受光跟随翻掌，0.208 秒最亮，0.42 至 0.84 秒渐退。普通版和升级版直接给自己正数格挡时替换天球，自动打出不翻掌，缺资源回退天球。铸造和君王之剑独立结算。
  - [游戏导出](../../tools/vfx/bulwark/export.mjs)按 60 Hz 生成 61 张非空贴图。用 `./tools/vfx/particle-wall/test-build.ps1 -Bulwark` 构建隔离包，测试目录 `bulwark-warm`，设置 `GPT_REGENT_GUARD=1` 和 `GPT_REGENT_BULWARK=1`。

- **粒子墙 v001「棱晶重壁」** 用户选定第一轮 B。菱形厚晶块拼合，中心星芒亮起后向外解体。不加入第二轮的流光与回收。只在粒子墙直接给使用者正数格挡时替换天球。沿用翻掌条件，自动打出只播墙。耗星先触发群星之子时，用墙接替已出现的天球。缺少专属资源时仍用天球。实机将晶墙两层一起向人物面朝方向移 28 个预览单位，按背光、晶块、人物和掌前星环的顺序绘制。
  - **人物受光 v002，已定稿**。参考 [Claude 研究笔记](../development/claude.md)中的同步骨骼副本、迎光轮廓和投影方法。复用[人物受光代码](../../src/GPTRegent/MeteorLight.cs)，补齐两套翻掌手指，按颜色通道限制浅色区域增亮。晶墙从 0.042 秒开始照亮人物，0.18 秒星芒最亮，0.32 至 0.605 秒渐退。只跟随翻掌，打断动作时隐藏。自动得盾不额外打光。
  - 游戏[导出](../../tools/vfx/particle-wall/export.mjs)固定使用 B，前后层按 60 Hz 裁边。人物受光和星象仪位置以实机为准。隔离测试用 `./tools/vfx/particle-wall/test-build.ps1`，以 0.2.82 工坊包的本地副本为底，使用 `particle-b` 测试目录和 `GPT_REGENT_GUARD=1`。

- **格挡天球 v004** 按实际正数得盾分前后两层绘制。仅手动打出带翻掌动作的防御牌并直接给自己正数格挡时翻掌，掌前环和天球约在 0.16 秒成形。除上述专属效果的触发条件外，被动、延迟、自动获得格挡时只播天球。完全格挡不触发受击。
- **虚空形态 v001** 普通能力用原展翼帧。首次开启及形态内施法用无翼人物帧和独立星翼，重复施放复用翼层。深紫星云、翼缘尘点和两侧星尘保持缓动。免费次数由内向外点亮，每次从外向内熄灭一对，最多四对。用尽后收窄、变暗，保留星空。化龙时随人淡出，死亡隐藏。升级游戏后复核 `VoidFormPower.Amount`、`cardsPlayedThisTurn` 和原版特效节点。
  - [常驻翼根](../../src/GPTRegent/MantlePose.cs)在角色更新后读取当前上背位置，跟随一半躯干倾角。Astra C1 与躯干着色器共用混合后的髋位移和躯干角。现行 Lord 按显示层使用 Spine 胸骨、实时 Actor 胸骨或动作帧的胸骨采样。改动逐帧动作或裁段后运行 `node tools/game/wing-sockets.mjs` 更新 [WingTracks.g.cs](../../src/GPTRegent/WingTracks.g.cs)。翻掌按实际显示帧取样，形态内能力沿用 power 轨道。
  - 隔离副本设置 `GPT_REGENT_VOID=1`，分别用 `GPT_REGENT_OUTFIT=alternate` 和 `lord` 跑 Smoke。检查各自的 `wings.csv` 和日志中六项 wing travel。保留截图时可用 `node tools/game/wing-review.mjs <Astra记录目录> <Lord记录目录>` 对齐实机片段。
- **仆从白星 v001** 仆从打击走低弧快扑，仆从俯冲走高弧翻滚。分别替换原版斩痕和俯冲节点，保留抽牌时机。仆从捐躯只随实际格挡播天球。三张号令仅用响指召令。

### 君王之剑

以 [碎星原画](../../assets/vfx/sovereign/design/v002/shattered-star.png) 为母版。每名储君共用一组剑阵，以未消耗、非临时副本中最高的基础伤害分档。

| 环绕 v002 | 1 把 | 2 把 | 3 把 | 4 把 | 5 把 |
|---|---:|---:|---:|---:|---:|
| 累计铸造 | 0 | 15 | 30 | 50 | 70 |
| 有效剑基础伤害 | 10 | 25 | 40 | 60 | 80 |

无有效剑时隐藏。720p 总长 150 像素，剑面宽度 160%，保留分节与星形镂空。剑身水平，前后穿插并轻微升降。新剑从空隙淡入，其余剑平滑等距重排。

- 铸造 v002 用暖白凝光、断缝和扫光，保留金柄与淡紫晶体。按实际铸造事件触发，覆盖生成、重铸和增剑。
- 单体出剑 v004 配拂袖直掌。飞行、贯穿、晶片和余辉为银白，空间切口细而局部。只去掉本剑重复的通用火花。
- 追踪之刃群攻 v003 仅保留敌阵区域切割。即使只剩一名敌人也用群攻。多段、剑圣重放只演一次，保留每次伤害、音效和格挡。

## 复剪与构建

从项目根目录运行。依赖本机 `.godot/rig-analysis/node_modules` 内的 Canvas、Spine 和 FFmpeg。格挡、星翼、出剑、仆从的离线演示需先备好 Lord 的 `.godot/game-build/motion-frames/`。重制场地和星翼演示时，[预览工具](../../tools/vfx/shared/legacy.mjs)在 build/vfx/legacy/ 下按需渲染历史动作。Astra 坠击单独渲染 v043 的施法帧。缺帧时按[资产恢复手册](../development/assets.md)重建人物动作。

```powershell
node tools/vfx/preview.mjs --still
node tools/vfx/preview.mjs strike dragon-breath lunar
```

[统一复剪工具](../../tools/vfx/preview.mjs) 还支持 `guard hammer starlight lance rift pulse radiate supermassive void`。不写效果名时处理全部十二类。加 `--still` 只输出采样图。独立场景用下表的命令，产物统一进入 `build/vfx/`。画廊使用下述游戏实录。

| 场景 | 独立复剪入口 |
|---|---|
| 流星雨、七星 | `node tools/vfx/meteor-shower/v002/export.mjs`、`node tools/vfx/seven-stars/v006/export.mjs` |
| 星尘、仆从 | `node tools/vfx/celestial/stardust.mjs`、`node tools/vfx/minion-v001.mjs` |
| 白龙坠击 | `node tools/vfx/landing-preview.mjs`，加 `--stills` 查关键帧，加 `--alternate` 看 Astra |
| 剑阵、铸造 | `node tools/vfx/sovereign/preview.mjs`、`node tools/vfx/blade-forge.mjs` |
| 出剑 | `node tools/vfx/blade-attack.mjs`，加 `--aoe` 看群体 |

[共享场地](../../assets/vfx/shared/arena/v001/export/) 中的 `arena.png` 和 `poses.png`、[剑阵源图](../../assets/vfx/sovereign/orbit/v002/source/) 中的六张待机图集均为已选样张。重新提取场地用 `node tools/vfx/shared/arena.mjs`，重新提取剑和人物用 `node tools/vfx/sovereign/sprites.mjs`，只提剑加 `--texture`。当前人物动作重绘的图集与样张存在差异，核对后再换。星矛去底与对齐用 `node tools/vfx/lance/concept.mjs`。这些命令只写入构建区。

游戏导出按 [build.ps1](../../tools/game/build.ps1) 的调用顺序执行。流星雨 v002、七星 v006 已迁入各自的版本目录。白龙迫降固定使用 v011 的双足晶簇和裂隙，不再需要选版参数。先由铸造脚本创建剑帧索引，再导出单体和群攻追加到同一索引。游戏资源从透明分层、帧表和实时绘制代码构建。离线 MP4、场地截图和外部参考都不能直接打包。

### 旧版清理验证

已移除单颗陨石的早期绘制、流星雨的旧落点、七星的旧时序、白龙迫降的旧姿态与地面、蓝色仆从、君王之剑旧配色和早期群攻。场地和星翼复剪仍会调用 [legacyFrames](../../tools/vfx/shared/legacy.mjs)，需保留它和动作输入。

本机离线重建覆盖两套白龙迫降施法帧、陨石系列和上述特效。1,544 张透明贴图、10 份索引及 42 个预览文件与清理前逐字节一致。[清理记录与输出摘要](../../backups/production/vfx-20261228/README.md)保存在本机。本次没有重新录制战斗。

## 双外观画廊复录

画廊共 29 项，每套外观 42 段实录。35 段来自常规录制，另有 7 段专属防御演示，独立存放在各牌版本下。

所向无敌按[防御牌复测步骤](../development/game.md#本机版-0283)单独录制。运行 `node tools/vfx/invincible/gallery.mjs $astraRun $lordRun`，传入两场含 game.log、motions.csv 和原始帧的目录。工具核对触发顺序与格挡数值，再以得盾首帧对齐，每段保留得盾前 22 帧，共 100 帧。生成六段原速实录、并排原速与半速回放，以及普通状态分帧和动图。

使用同版本的测试 DLL 和普通包 PCK，指定独立游戏副本。下面的命令以 Astra 为例。Lord 改用 `lord`，两个流程依次运行。每场记下脚本打印的目录，按下表传给编码工具。

```powershell
$env:GPT_REGENT_GALLERY='1'
$env:GPT_REGENT_OUTFIT='alternate'
try {
    ./tools/game/smoke.ps1 -Game 'F:/独立游戏副本'
} finally {
    $env:GPT_REGENT_GALLERY=$null
    $env:GPT_REGENT_OUTFIT=$null
}
# 各目录为下列四次录制实际生成的路径
node tools/vfx/gallery.mjs astra $main $meteor $comet $bombard
```

每套外观均使用离线档 40004、固定 40 帧和 1280 × 720 画面。先录常规场次（包含打击），再分别单独设置下表的一项环境变量并复录。每场结束清空对应变量。使用新隔离包时在 smoke.ps1 后加 `-TestFolder meteor-preview`。

| 录制目录 | 额外变量 | 标记 |
| --- | --- | --- |
| $main | 无 | 常规 29 段，含 star-drop/near、star-drop/far |
| $meteor | GPT_REGENT_SINGLE_METEOR_ONLY=1 | strike/near、strike/far，分别由陨星和碰撞轨迹触发 |
| $comet | GPT_REGENT_COMET_ONLY=1 | comet/near、comet/far |
| $bombard | GPT_REGENT_BOMBARD_ONLY=1 | bombard/manual、bombard/turn |

[编码工具](../../tools/vfx/gallery.mjs)按 clips.csv 切片，后传入的同名片段优先。星翼可用 `GPT_REGENT_WINGS_ONLY=1` 补录。核验每套 35 段常规录制后，将 `build/vfx/gallery/` 中对应的文件按相对路径同步到 `design/vfx/`。轰击的自动段保留标记结束前最多 103 帧，跳过等待回合的空档。

## 参考与验收

原版对照见[逐卡表的来源](mapping.md#sources)。原版虚空形态在次数用尽时缩小变暗，四道尖芒数量固定。本机 Claude 愚者的神话形态依据手牌数量点亮环绕物，用于研究前后遮挡与计数可读性。参考只留在本机，接口和资产均不复用。

先用画廊查看近远落点、晶片遮挡、光照及拖尾，再在隔离副本的离线档 40004 中核对正常和快速模式。逐项检查零段、长连击、随机换敌、提前击杀、自动出牌、跨回合得盾、追踪之刃重放、星翼叠层和死亡清理。对照原版的数值、音效和时机。单人录像不能验证真实联机、队友归属与右侧站位，这些项目仍需实测。
