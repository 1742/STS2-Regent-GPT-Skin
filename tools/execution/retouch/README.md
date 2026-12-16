# 第六轮 · v286 局部试片与 v287 作画版

[审片](../../../design/GPT-execution-retouch.html) · [修订记录](../../../docs/36-lord-retouch.md) · [本轮清单](SHA256SUMS.txt) · [上轮来源与工作流](../aurora/README.md)

用户已确定 v285 的动作和摄影。v287 现为第一次作画修订存档，后续 [v291](../contour/README.md) 沿用这版的分段线色，另画右手、肩臂及后裙尾根。上一轮代码、原画路径、提示和流程于 99401f72f84cfbab85f4a01df87fee7648165680 提交。媒体按项目规则留在本机，单独克隆 Git 无法取回。版本目录位于 `assets/character/execution/dawn/`。v285 及之前的原画与工程不改动。

## 看片

本地打开 HTML，默认原速，空格播放或暂停，左右键逐格，Shift 加左右键跳六格，L 循环，F 全屏。数字 1–7 在当前目录切片，同一帧号可用时保留位置。可在地址末尾加 `#hand@21`、`#ink@48`、`#tail@110`。原速和半速同步均为两版锁在一条画面里，页面调速或直接打开 half/sync.mp4 均可。人物局部对照复用同一取景窗口，不改成片镜头。

| 目录 | 保留内容 |
|---|---|
| v286/proof | reach 和 waist，局部试片共 2 个文件，5,422,481 字节。 |
| v287/master | actor.mkv 是 1080p FFV1 预乘透明 sRGB 底片，film.mkv 是 RGB 合成片。timing.json 每格 retouch 记录手部、后腰、线色四参数。projection.json 是合成 RGB 摘要。 |
| v287/edit、half | 成片和无光片。H.264，BT.709，24 fps。半速采用原视频流的双倍时戳与帧时长，12 fps。half 另含同步对照。 |
| v287/compare | sync、hand、tail、ink 分别是完整成片、右手、后腰和人物线色的同格对照。对照为 1920 × 600，帧号标在画外。 |
| v287/gallery | lines.png 为 7 张源原画在相同摄影套位下的线色试样，cels.png 为 10 组实际人物修订对照，另有分镜板与 8 张 1080p 图。v287 共 28 个文件，391,309,154 字节。 |

## 复核

在仓库根目录用 PowerShell。沿用第五轮 Python 环境，另用 SciPy 样条。合成需要 OpenGL，字幕用微软雅黑和 Consolas。本轮没有新增模型、生成种子或 H3 任务。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$tool = 'tools/execution/retouch'
& $py -B tools/execution/aurora/catalogue.py verify
& $py -B "$tool/audit.py"
& $py -B "$tool/print_cels.py" verify
node "$tool/check-controls.cjs"
```

上轮清单 286 项。本轮清单 30 项，396,731,635 字节。audit 检查文件内容、视频长度、两端解码及帧率。verify 重算整段修订并与保存的透明底片和合成摘要核对，检查所有旧摄影字段。HTML 测试在 Node 内执行页面脚本，检查 14 条片目的切换、逐格定位、键盘、速率、循环和 32 个文件链接。播放器回看另用项目的 [WPF 放映工具](../impact/playback.ps1)。

## 从 v285 制作

[desk](desk.py) 读取 v285/master/actor.mkv 和 timing.json，不能把透明片先压到中性底。保留 [aurora](../aurora/) 及其相对依赖。复建完整对照还需 v285/master/film.mkv 和表中原画。旧底片若缺失，先按第五轮说明恢复。新目录需为空，以免覆盖已交付的版本。

```powershell
$out = '.godot/lord/retouch-rebuild'
& $py -B "$tool/print_cels.py" negative edit gallery verify --dest $out
& $py -B "$tool/compare.py" --dest $out
```

1. [thumb](thumb.py) 使用 960 × 540 摄影坐标和局部六倍采样。EDGES 控制中指轮廓与指间负形，POSE 控制拇指根、指腹和半径。F013–031 有结构改动。
2. [train](train.py) 的 BELT 以 1920 × 1080 像素登记裙缝。沿用 [plume](../aurora/plume.py) 的尾身、尾鳞和尾尖运动，通过局部三倍采样补近身截面、裙片与投影。F086–105、109–128 有结构改动。
3. [pigment](pigment.py) 以摄影帧号分段，四个参数依次为深墨抬升、细线修色、紫色修正和浅发亮面差值。形态学只估算窄线的覆盖，线色修订前后的 alpha 必须相同。F000–006 和 F117 以后不校色。
4. [print_cels](print_cels.py) 仍经第五轮 edition.original、projected 和 balance.bent，沿用光隙、天空、短曝光与切口。timing.json 中 sharp 为上轮母片继承值，本轮不再超分。[compare](compare.py) 从两套无损母片出对照，先出 gallery 再出原画对照。
5. [proof](proof.py) 保留第一遍试装，写入固定 v286，已有成品时不直接执行。重放试验可在导入后令模块的 TEST 指向新的空目录，再调用 hands() 与 hips()。此次试装在临时目录复建，两片均与归档 SHA-256 一致。

调试图与放映采样位于 `.godot/lord/retouch`，无需打包。改稿另开目录，保持第五轮整套清单与本轮母片可用。
