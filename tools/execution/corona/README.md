# Lord · v303 本地后期

[剪辑与审片结论](../../../docs/41-lord-corona.md) · [审片页](../../../design/GPT-execution-corona.html)

从仓库根目录运行。默认输出 assets/character/execution/dawn/v303。重建时用新的空目录，避免覆盖放映版。需要项目本机素材、现有 dawn 和 rift 的 Python 依赖、可用的 OpenGL 3.3、Windows 宋体和 Times New Roman Bold。本轮在 RTX 4060 上以本机 ComfyUI 虚拟环境里的 Python 执行。脚本只用媒体处理和图形库，不启动生成服务。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$env:CORONA_OUT = 'assets/character/execution/dawn/v303-rebuild'
if (Test-Path -LiteralPath $env:CORONA_OUT) { throw '请指定一个新目录' }
foreach ($step in 'key','exposure','coronacut','resound','release','verify') {
    $options = @()
    if ($step -eq 'exposure') { $options = @('1920') }
    & $py -B -X utf8 "tools/execution/corona/$step.py" @options
    if ($LASTEXITCODE) { throw $step }
}
Remove-Item Env:CORONA_OUT
```

- key.py 解码 121 格，记录来源元数据和逐格时间戳，输出直通 alpha 的 actor.mkv。颜色与透明度放大时预乘，交付时恢复直通。读取请指定 BGRA 或 RGBA，普通播放器可能显示黑底。
- exposure.py 通过 rift/opal.py 复用 Ember、星轨折射、镜头、侧脸、湖面及浪花。只在本轮输出目录生成 vault.frag。cel.frag 管起手，city.glsl 管远景。快速看图可运行 `exposure.py 768 test`。全尺寸输出 sky.mkv 209 格，需保留 v156 和第二轮的本地源图层。
- coronacut.py 写 edit.json、locked.mp4、poster.png 和 stillwind.mp4。poster.py 与 plate.frag 排印牌图和示例数值。用旧版 v156/masters/lord.mkv、v216/folio、v217/plume、v225/match/film.mp4 与 assets/cards/game/sovereign_blade.big.webp。演示数值在 lettering 中。
- resound.py 引用同一份剪辑表和 v156/sound/stems 非音乐分轨，生成 48 kHz 双声道 sound.wav。随机种子 303。时间单位为成片帧，每帧 2000 个采样。
- release.py 封装 final/film.mp4，输出半速、双片和人物版并抽封面。verify.py 逐帧解码检查，写 verified.json 和两张联页。HTML 的链接检查指向正式 v303 目录。study.py 单独执行时才需要本地参考片。
- 本轮保留 actor.mkv、原始时间戳、剪辑表、混音、成片和审片素材。sky.mkv 和 locked.mp4 是可再生中间文件。当前审片页直接引用正式文件，重建到其他目录不会切换审片页。

## v304 顶栏版

沿用上面的 Python 和运行位置，指定新的空目录。下面两次 banner 参数用于直接封装上一版混音、切换整片同步对照和校验音频包。需要本机保留 v303/final/film.mp4。未指定输出目录时，只有 retake.py 和 crown.py 自动指向 v304，故全流程都请显式指定 CORONA_OUT。

```powershell
$env:CORONA_OUT = 'assets/character/execution/dawn/v304-rebuild'
if (Test-Path -LiteralPath $env:CORONA_OUT) { throw '请指定一个新目录' }
& $py -B tools/execution/corona/retake.py
& $py -B tools/execution/corona/exposure.py 1920
& $py -B tools/execution/corona/crown.py film
& $py -B tools/execution/corona/release.py banner
& $py -B tools/execution/corona/verify.py banner
Remove-Item Env:CORONA_OUT
```

crown.py 不给 film 时可比较两种顶栏试排。第一版缩小人物，右角压字。采用第二版，保留 v303 人物比例并让小剑与字标在双角左侧结束。成片、人物和循环见 [v304 放映页](../../../design/GPT-execution-crown.html)。

## v305 天裂

复用 v304 的 actor.mkv、final/film.mp4、edit.json 和 origin.json，以及上文场景和海报素材。sliver.py 为本版单独替换空洞边界函数，sliver.glsl 的 nearFront 控制左下追光。无参数运行先看 review/lens.jpg。沿用上文 Python，从项目根目录运行。

```powershell
$env:CORONA_OUT = 'assets/character/execution/dawn/v305-rebuild'
if (Test-Path -LiteralPath $env:CORONA_OUT) { throw '请指定一个新目录' }
& $py -B tools/execution/corona/sliver.py
& $py -B tools/execution/corona/sliver.py film
& $py -B tools/execution/corona/irisprint.py
Remove-Item Env:CORONA_OUT
```

irisprint.py 直接封装上版音轨，生成全片和 F108–218 同步对照并验证。带 check 参数可单独复核。sky.mkv、locked.mp4 是可重建的中间片。[v305 审片页](../../../design/GPT-execution-sliver.html) 使用正式目录。

## v306 无迎光试剪

在 v305 依赖之上使用 v305/final/film.mp4 和 v303/sound.wav。以新空目录为 CORONA_OUT，运行 `& $py -B tools/execution/corona/outward.py film`，单独校验用 `check`，无参数只出拉远分镜。沿用原始 sky 索引，跳过 121–143，按 edit.json 的 n 读取新版时间。输出 final/film.mp4、compare.mp4 和 sound.wav。确认后可清理本版中间文件 locked.mp4。

## v307 连续落剑

复剪沿用 v306 工作环境和 v306/final/film.mp4 音轨。保留 v307/rgb/drift.mkv、clean/drift.mkv 与两端原素材，即可在项目根目录重建，无须再次推理。默认使用 v307 存档，若输出目录内有同名 rgb 文件，优先使用该目录的 rgb 和 clean。

```powershell
$env:CORONA_OUT = 'assets/character/execution/dawn/v307-rebuild'
if (Test-Path -LiteralPath $env:CORONA_OUT) { throw '请指定一个新目录' }
& $py -B tools/execution/corona/channel.py
& $py -B tools/execution/corona/channel.py check
Remove-Item Env:CORONA_OUT
```

镜头预览单独运行 `continuum.py drift`。初试用 `continuum.py settle`。v307 自有输出包含两版未超分的试片，正式版使用 drift 的超分图层。channel.py 的比较片从全片 F099 起播，slow.mp4 从 F108 起播。locked.mp4 为临时无声片。

重新生成时使用本地 ComfyUI 的 Python。span.py 从 v304/actor.mkv 第 120 格和 v164/clean/fathom.mkv 第 35 格生成同绿底的 v307/keys。按 shots/settle.json 或 shots/drift.json 调用现有离线节点，参数、工作流与日志见 raw。下面命令输出到新的目录。首次生成会占用显存，串行处理，重采样可能有差异。

```powershell
& $py -B tools/execution/corona/span.py --dest .godot/lord/drift-test drift
& $py -B tools/execution/corona/span.py --dest .godot/lord/drift-test --refine drift
```

## v308 拉远修正

沿用 v307 的环境与人物素材，音轨读取 v307/final/film.mp4。在项目根目录将 CORONA_OUT 指向新的空目录，运行 `& $py -B tools/execution/corona/channel.py v308`，单独校验在末尾添加 `check`。JoinedRiver 检查运镜帧号递增、连续缩小以及接入远景的位置和倍率。省略 v308 参数仍按 v307 复剪。

## v309 缓慢拉远

沿用 v308 环境和 v307 的 drift 素材，音轨读取 v308/final/film.mp4。设置 CORONA_OUT 为新空目录，运行 `& $py -B tools/execution/corona/channel.py v309`。加 `check` 单独校验。recede.py 的 Sail.pose 使用成片帧号，线性缩放占 60%，等比例缩放占 40%。单独运行 recede.py 出两条极端曲线的对照片 travel.mp4，左为线性，右为等比例。

## v310 天幕投影

从仓库根目录运行。沿用 v309 环境，另需 v309/final/film.mp4 作为原始前后段和音轨。保留 v304/actor.mkv、v307 的 drift 素材、既有远景人物和天空绘景。使用上文的 $py 和原版 FFmpeg 编码环境。

```powershell
$env:CORONA_OUT = 'assets/character/execution/dawn/v310-rebuild'
if (Test-Path -LiteralPath $env:CORONA_OUT) { throw '请指定一个新目录' }
& $py -B tools/execution/corona/fixedsky.py
& $py -B tools/execution/corona/fixedsky.py local
& $py -B tools/execution/corona/skycut.py
& $py -B tools/execution/corona/skycut.py check
Remove-Item Env:CORONA_OUT
```

前两步分别生成 960×540 的投影验证和局部折射试片，正式复剪可省略。fixedsky.py 继承 Sail，在三段共同的 cloud 入口使用成片帧号，从旧轴 268 即 F170 读取六项投影参数。F106 起锁住投影，星点基础相位每帧前进 0.006 圈。Local.profile 仅在本版本编译的着色器中调整折射距离、中心保护、王城倾角和尺度。保留 v305 的双弧、左下尖端与暖光追赶。exposure.json 可核对逐格投影与星点相位。

skycut.py 按 v309 的 H.264 关键帧边界替换 F092–195。要求两段编码参数、时间基、解码顺序兼容，检查不通过时不要强拼。复用 v309/edit.json 的镜头来源和帧序。check 解码检查画幅、帧数和时间戳，比对前后段画面、音频包和元数据。校验后中间片 sky-gop.mp4 可清理。原速、半速、并排片各 120 格，前两条在 24 和 12 fps 播放，均为无声预览。

<a id="v312"></a>
## v312 · 碎星引剑

[审片页](../../../design/GPT-execution-lodestar.html) · [选片说明](../../../docs/41-lord-corona.md#v312)

沿用上文 Python、OpenGL 及 FFmpeg 环境。从仓库根目录执行。需要 v310/final/film.mp4、v309/edit.json、v306/sound.wav、v304/actor.mkv 和 Gate.entry 原有的天空素材。只取透明母版前九格，使用 dawn/fracture.py 的 Shards 与 corona/lodestar.frag。三版共享时长和星光路径。camera 只做等比取景和位移，position 为成片归一化坐标。交接光池前先把取景烘入同一张透明图，以免袖口发生双像。

```powershell
$env:CORONA_OUT = 'assets/character/execution/dawn/v312-rebuild'
if (Test-Path -LiteralPath $env:CORONA_OUT) { throw '请指定一个新目录' }
& $py -B -X utf8 tools/execution/corona/lodestar.py
& $py -B -X utf8 tools/execution/corona/lodestar.py check
Remove-Item Env:CORONA_OUT
```

脚本输出两份 540P 有声试片、1080P 正片、四秒入场和并排、声音母带、edit.json、封面及分镜。拼片从 v310 F019 的关键帧接回，编码器参数或时间基不同会中止。check 校验解码帧、时间戳、来源标签、音频长度与 PCM 接点。匿名临时目录只用于片头和无声复剪，退出时清理。

<a id="v313"></a>
## v313 · 海报入场

沿用 v312 环境、v304/actor.mkv、v001/art/vesper.png、v293/reference/alpha/F048.png、v312/final/film.mp4 和 v312/sound.wav。启动前将 CORONA_OUT 指向新空目录。执行 `& $py -B -X utf8 tools/execution/corona/broadside.py`，加 test 只做低清海报，check 只复核交付。字体为本机 timesbd.ttf 与 arialbd.ttf。

broadside.frag 绘制两组印刷图形，breakprint.frag 处理碎裂和沿刃展开，接回 lodestar 的星光。arcade 和 aurum 子目录各放一份完整影片，根目录同名 MP4 是五秒有声片，compare.mp4 是从战场同步开始的静音对照。保留原片来源元数据。

### v313 兼容放映

两条完整片、两条五秒预览及并排片在本机 FFmpeg 严格软解与 D3D11VA 解码均通过。用户反馈编辑器与审片页均未能加载，原因未确认。沿用本节环境，从仓库根目录运行 `& $py -B -X utf8 tools/execution/corona/portable.py`。先准备 v312/entry.mp4 和 v313 原片，兼容稿在 v313/portable 下，已存在的转码文件直接复用。主审片页可切换 H.264 Main / AAC 和 VP9 / Opus。单文件 index.html 内嵌两版五秒预览，all.html 含六段，均使用原生控件，不需要跨目录读取。两张 GIF 仅供画面速览。内嵌视频和 JPEG 已离线提取解码，未在用户的 VS Code 中实测。
