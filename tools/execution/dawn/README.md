# 碎星开天 · 复剪与独立预览

[导演笔记和版本取舍](../../../docs/30-lord-daybreak.md) · [放映室](../../../design/GPT-execution-dawn-v156.html) · [v156 目录](../../../assets/character/execution/dawn/v156/) · [锁定参数](conform.py)

本目录只制作与放映 Lord 的独立样片。游戏与 Astra 的代码、素材、存档和安装包不需要变动。当前展示的是模拟战场与五张示例牌，数值由放映室提供。命中有几次短促的黑白反相和闪白。

## 看成片

- 在完整工程中直接打开[放映室](../../../design/GPT-execution-dawn-v156.html)。离线相对路径，支持逐格、拖动、原速、慢放、片段循环、左右分屏与切换声轨。第一次看可以先选「碎星开天」，再看没有卡牌的《燕归》。搬到另一台电脑时，可解压 `Lord-screen-v156.zip`，保留目录层级。浏览器需支持本地 H.264 和 AAC。
- Windows 双击 [GPT-execution-dawn-v156.cmd](../../../design/GPT-execution-dawn-v156.cmd)，或完整解压 `Lord-Daybreak-v156-r2.zip` 后双击 `START.cmd`。独立预览只需本机 Godot 4.5.1。脚本优先使用有效的 `GODOT4` 环境变量，其次查找项目约定的 F 盘路径、启动脚本旁的 godot.exe 和 PATH。压缩包内不带引擎。
- 结算后悬停放大，移动鼠标使牌面倾斜。左右键或滚轮换牌，Tab 中英切换。鼠标左键、空格、回车、Esc、手柄 A 或 B 进入退场。R 从头，I 跳到命中，L 跳到回身，H 保留动态结算或恢复计时，F 全屏，上下键改放映室音量，Q 关闭。前 0.35 秒防误触，默认第 22 秒开始退场。退出演出后停在示例奖励，仍可按 R。
- 三份 ZIP 作用不同。放映包内已有交互 ZIP。制作包 `Lord-source-v156.zip` 含独立重建所需底稿和代码，不含已导出的成片、历史试片全集、第三方参考片、ComfyUI、模型或引擎。老试片与导演笔记中的全部对照链接留在完整工程本机。三份均供本地审阅，请勿用作 Mod 安装包。

## 复剪 v156

所有下列命令均从仓库根执行。制作包解压到**空目录**后也以该目录为根。已留档的原片可直接生成成片，无需重新推理。请保留足够空间给无损母版和视口帧，本机完整复验建议预留 20 GiB。代码拒绝覆盖已有输出。只有在解压后的空白制作树首次复剪时才直接取 v156。已有 v156 的工程另用未占用的编号，例如 v201。

本机环境为 Windows、RTX 4060 8 GB、OpenGL 3.3、Python 3.13.12、NumPy 2.5.4、SciPy 1.18.1、OpenCV 5.0.0.93、Pillow 13.0.0、ModernGL 5.13.0、glcontext 3.2.0、imageio-ffmpeg 0.7.0 自带 FFmpeg 7.1。Python 依赖见 [requirements.txt](requirements.txt)。本工程另在 `.godot/lord/py` 装了ModernGL 和 glcontext，`cinema.py` 会把这个位置加入路径。在全新环境也可以把它们装在 Python 环境中。英文数字用系统 Georgia 和 Times New Roman，中文标题优先 Noto Serif SC、思源宋体、宋体，说明文字用微软雅黑或 Noto Sans CJK SC。机器间字形、显卡和编码器可能影响字节一致性。

```powershell
$Py = 'F:\Comfy-Desktop\ComfyUI-Installs\Default\ComfyUI\.venv\Scripts\python.exe'
$D = 'tools/execution/dawn'
$V = 'v156'
$Godot = 'F:\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64.exe'
& $Py -B -u "$D/conform.py" $V music live bookends short pack
& "$D/capture.ps1" -Label $V -Part all -Engine $Godot
& $Py -B -u "$D/conform.py" $V projection comparison
& $Py -B -u "$D/negative.py" $V
& $Py -B -u "$D/gallery.py" $V
& $Py -B -u "$D/twins.py" $V acting
```

逐步运行，遇错先查本步日志。所有阶段共用 `.godot/lord/<版本>` 和 `.godot/lord/tests/` 的新工作目录。可分别调用 `conform.py` 的各阶段。输出在 `assets/character/execution/dawn/<版本>/`。主片 137，套印 25，结算人物 9，题签 1，混音 9，短片配乐 2，开场 4，纸燕 3，屋顶 5，指间 7，归塔 11。内部参数和素材批次号各自计数。

| 阶段 | 工作与后续输入 |
| --- | --- |
| music | score.py 合成 22 秒主轨和一秒退场，madrigal.py 写短片 612 格混音。两者保留分轨和逐采样声音表。 |
| live | issue.py 按 edit.py、printshop.py、coda.py 出 449 格底片、映射、曝光表、演员版与无损中间文件。图像行零在上，24 fps，1920 × 1080。 |
| bookends | feature.py、corona.py、pilgrims.py 制作《燕归》独有的首尾、星象仪靶与手心段。paperwing.py 生成纸燕的三维折面。 |
| short | release.py 按镜头首尾帧组接短片，交付含声成片、干净人物、命中、飞燕和慢放。 |
| pack | presspack.py 用无损空版与映射生成可按格寻址的 stream。独立工程加 `--stream` 读它。 |
| capture | 用 Godot 跑测试，在 1920 × 1080 视口以固定步长记录结算、悬停、点击与闭环。此步关闭实时声轨。 |
| projection | export.py 组接 film.mp4、纯视口 godot.mp4、表演、命中、结算、循环、慢放和关键帧。两片均按采样位置配音。 |
| comparison | check_projection.py 用 14 格战场、27 格目标和 22 格对照计算投影误差。 |
| negative | 从未压缩的工作画面导出 FFV1 与 PCM，按每格 RGB24 和双声道 PCM 的 SHA-256 复核。加 `--check` 可只复验现存母版。 |
| gallery / twins | 从片源抽取封面与浏览条。twins.py 用真实移位表对齐演员和成片。额外调用 `twins.py v156 early` 需要工程中原有的 v025/print/film.mp4。 |

正式交付的 HTML 与启动器固定指向 v156。若复剪到不同编号，可用 Godot 直接开对应资源。整条片的声音在 `print/screen.wav`，每格 2000 对采样。处决样片在第 420 格把鼠标移到卡上，476 格点击，505 格结束。实际预览依输入时间改变结束点。所有帧号从 0 开始，Python 剪辑函数的结束帧不含在内。

```powershell
& $Godot --path "$D/theater" -- "--reel=$V" --stream
& "$D/capture.ps1" -Label $V -Part stream -Engine $Godot
& $Py -B -u "$D/check_projection.py" $V ("pack"+$V.Substring(1)) "assets/character/execution/dawn/$V/field"
& "$D/capture.ps1" -Label $V -Part benchmark -Engine $Godot
& $Py -B -u "$D/timing.py" $V ("clock"+$V.Substring(1))
& "$D/capture.ps1" -Label $V -Part device -Engine $Godot -Run new
& $Py -B -u "$D/timing.py" $V ("win"+$V.Substring(1)+"new")
```

隐藏窗口的 benchmark 用 Godot Dummy 音频驱动。device 用 Windows WASAPI、单独的 SceneTree 和进程内静音。两者只记录样片自己的内部总线，不录系统声或话筒，不改变系统音量。计时脚本要求 48 kHz。重复运行时另给一个新的 `-Run` 后缀，分析时把同一后缀加到记录名后面。跑性能测试时避免同时进行编码和推理。输出的间隔数组依次为中位、95%、99% 和最大值。playhead_ms 为记录位置相对画格理论起点的差，包含当前格的渲染时间，未减去输出延迟。

生成可携带的预览 ZIP 用 `booth.py v156 --revision r2 --verify`。r2 在实时播放时从本次重播开始计时，并在偶发刷新迟到时保住一个短促的姿态。固定步长出片另走原来的时钟。仅在具有对应启动脚本的工程里打包。原始制作包与放映包分别由 `vault.py source v156`、`vault.py screen v156` 生成，支持 `--output` 指定新路径、`--verify-only` 校验已有包和 `--extract` 解到新目录。放映包需要原工程中各对照版本和 Godot ZIP。

## 从关键画重拍

[原画提示记录](prompts/) 共 85 份，含当次参考输入的相对路径、顺序和完整提示语。ImageGen 不返回可固定的采样种子，归档 PNG 是复剪依据。另有 [65 个镜头记录](shots/) 共 2501 个 H3 输出格，35 个额外姿势引导。每条使用 `version` 指定原片目录，`first` 和 `last` 指首尾 PNG，`guides` 逐项写明中间原画与帧号，`seed` 对应 API 的 noise_seed。raw 中的 MP4 供选片，rgb 中的 FFV1 由原始推理 PNG 直接归档，clean 中的 48 个高清镜头由 RGB 推出。raw 目录中的 API JSON 是原运行图。其余素材也包括版画、剑模型、开场输入和独立战场示例。

本机另有 ComfyUI 0.47.5、PyTorch 2.12.1+cu130、spandrel 0.4.2。图中用 MiniMax H3 FL2VA INT8、Turbo 8 步、Qwen3VL 和 H3 VAE，精确模型名见 [rise-a 图](../../../assets/character/execution/dawn/v001/raw/rise-a.api.json)。本机模型根在 `F:/Comfy-Desktop/ComfyUI-Shared/models`。重拍示例如下，试建图、推理、高清处理共用同一个新目录。图在本地离线执行，不启动服务。

```powershell
& $Py -B -u "$D/take.py" flight --dest .godot/lord/pickup-flight --dry-run
& $Py -B -u "$D/take.py" flight --dest .godot/lord/pickup-flight
& $Py -B -u "$D/take.py" flight --dest .godot/lord/pickup-flight --refine
```

可用 `--models` 与 `--upscale` 指定模型根与高清模型。H3 格数为 17k + 5，原生 1024 × 576。RealESRGAN_x4.pth 分四块保留 32 px 上下文，去重叠后按抗锯齿双三次缩至 1920 × 1080。重新生成不保证逐像素一致。换原片后请复核 [星孔](through.py)、[发束](shaders/locks.glsl)、[眼睛](cornea.py)、[收剑手](hold.py) 的轨迹和遮挡。每次换片另立版本，先比较原速再看慢放。

## 后续接入的边界

- [stream/reel.json](../../../assets/character/execution/dawn/v156/stream/reel.json) 与 [目录表](../../../assets/character/execution/dawn/v156/stream/directory.csv) 标明 492 个数据块。lord.bin 开头按顺序存 492 个无符号 32 位小端长度，随后依次是 449 张 4:4:4 JPEG，存在映射的格在其后紧跟一个无损 PNG，末尾是两张卡牌印版。另取同目录的 dawn.wav 与 parting.wav。重压包可让 `presspack.py` 的 `--master` 指向保存好的 masters/plates.mkv。
- [投影着色器](theater/reproject.gdshader) 中映射为 RGBA8 数据，左上原点，点采样，关闭 sRGB 和预乘。F000–013 战场映射的 RG 为 12 位 UV 高八位，A 的高低半字节分别是 U、V 的低四位，B 是叠加权重。F292–318 目标映射的 RG 为 8 位 UV，B 为覆盖率，A 为 1–10 的套印编号。需要外部提供战场和有透明边缘的目标纹理。
- [结算](theater/edition.gd) 接收 `bind_play([已本地化牌名, "", 伤害, 段数, 溢出, 回合], 牌图纹理)`。第二项留给放映室双语切换，后四项为非负整数。保留同一数组供迟到的伤害数据更新，支持 AtlasTexture 裁切。示例热区按 1280 × 720 逻辑坐标工作。F280 进入命中，F341 进入回身，F377 后按 72 格循环，烫金和卡牌整周期为 144 格。
- [退场](theater/return.gd) 锁定点击时的牌面中心，无牌时取画面中心。先收牌，遮满第 10 格移交画面，第 24 格清掉遮罩。跳过、计时退出与正常退出复用这一条路径。本工程没有战斗预测、改牌、伤害拦截、奖励发放或安装代码。将来进入游戏前仍需真实目标纹理、运行时语言和迟到数据、原有触发门槛、音量恢复、跳过与异常退出的单独测试。

## 校验和回退

- 同一台机器的独立重建可用 `recheck.py v156 --tree 另一个根目录` 检查 636 个文件及两条原始视口流。该命令在当前版本的 review 下新建 rebuild.json，不覆盖已有结果。`recheck.py v156 --previous v152` 只比较两个版本的无损主片、人物和未投影层。比较需要各自的中间文件仍在。
- v152 用主片 132，v156 用 137，详细组合见各自的 cut.json。开始新版本时先保存选项。启动编号为 v152 时仍走早先的组合。v153–155 的试片由 `hem.py` 分别传入 `132 133 134`、`132 135 136`、`135 137 138` 渲染。
- 完整工程中每个版本的 SHA256SUMS.txt 都以仓库根为基准，清单本身的 SHA-256 在 assets/catalog.json。PowerShell 执行 `& tools/execution/dawn/hash-dawn.ps1 -CheckOnly` 可重新读取本地媒体核验，耗时随盘速变化。`ledger.py` 默认只检查清单与登记，不改变选用或安装。制作 ZIP 和放映 ZIP 内有各自的独立校验表。
