# Lord《碎星开天》复剪与导出

[v333 旧版展示](../../design/execution/index.html#v333) · [定稿与制作素材](../../assets/execution/lord/v333/) · [复剪清单](../../tools/inventory/lord-cut.json) · [游戏清单](../../tools/inventory/lord.json) · [复剪入口](../../tools/execution/lord/rebuild.py) · [比对基准](../../tools/execution/lord/baseline.json)

## 复剪范围

复剪从选定人物镜头、透明层、版画、场景、分轨和程序绘制参数开始。从[共用素材](../../assets/execution/lord/shared/)读取无损母版和十二条非音乐分轨。无须重新请求生成服务，已选人物表演、清理过的 RGB 镜头与透明层均为制作源。外部研究样本不进入复剪。

复剪清单的 `mounts` 把版本目录内的输入复制到独立工作区，旧版编号仅在工作区内作为合成脚本的寻址约定。开始时不带入任何待生成的剪辑表、混音或完整影片。先复剪出 534 格有声片，再用**这次生成的**剪辑表、声音和影片导出游戏层。普通打包用 [lord.py](../../tools/game/lord.py) 直接读取定稿文件，省去完整复剪。

## 在本机运行

从仓库根目录用 PowerShell 运行。给新工作区一个尚不存在的名称。保留 `.godot/lord/py` 的 OpenGL 依赖，以及本机的宋体、Times New Roman Bold、Arial Bold。需要 OpenGL 3.3 及支持 H.264、AAC 的 FFmpeg。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
& $py -B -X utf8 tools/inventory/check.py
if ($LASTEXITCODE) { throw '请先核对现用资产' }
& $py -B tools/execution/lord/verify_actor.py
if ($LASTEXITCODE) { throw '透明人物图层与定稿不符' }
& $py -B -X utf8 tools/execution/lord/rebuild.py lord-verify
if ($LASTEXITCODE) { throw '请查看失败的复剪步骤' }
```

[透明层核验](../../tools/execution/lord/verify_actor.py) 在临时目录从 v302 原片重建 v304 人物层。本机逐格核对 121 帧 BGRA 与时间戳，均与定稿一致。完整复剪直接读取经过核验的透明层。

工作目录为 `build/lord-verify/`。成功时写入 `verified.json`，片源在 `project/assets/character/execution/dawn/`，游戏输出在 `project/.godot/game-build/execution-media/`。对留存工作区再次核对使用 `python -B tools/execution/lord/rebuild.py lord-verify --check`。入口以独立进程切换版本和输出根目录，勿在原始素材目录直接执行引擎模块。

本机核验环境为 Python 3.13.12、PyAV 19.0.2、OpenCV 5.0.0、NumPy 2.5.4、SciPy 1.18.1、Pillow 13.0.0，imageio-ffmpeg 提供 FFmpeg 7.1。替换字体、显卡驱动或编码器可能改变结果。若校验失败，先保留差异文件，核对工具与输入，避免直接重写基准。

## v333 白柱

[v333 目录](../../assets/execution/lord/v333/)同时存放制作素材、游戏成片 `final/film.mp4` 和五秒选段 `column.mp4`。完整复剪先在工作区的 `dawn/lake/` 合成倒影，再由 [column.py](../../tools/execution/lord/column.py) 重绘白柱，输出 `dawn/v333/final/film.mp4`。游戏导出和逐帧验收都使用这份结果。

单独试调白柱时，运行 `& $py -B -X utf8 tools/execution/lord/column.py lord-v333`。此命令以现有 v333 成片为底，仅替换白柱段。输出在 `build/lord-v333/project/assets/character/execution/dawn/v333/`，其中 `sky.mp4` 是五秒选段，`parallel.mp4` 并排展示重绘前后。未修改参数时两侧画面应一致。单独试调会再次封装 MP4，整片文件哈希以完整复剪为准。游戏媒体另存于 `build/lord-v333/game/.godot/game-build/execution-media/`。

只改隔离副本里的三个着色器。flare 让天幕和裂口沿原坐标取样，lash 去掉径向推移与拖影，price 将水波折射限制在水线下方。原有裂口星轨、光照和镜头震动保留。F255–277 沿用 Zenith，F278–290 接回 Local。白柱复剪保留其余 498 帧和原始 AAC 音轨。0.2.69 已在离线档 40004 验证播放和回星。

## 画面怎样连接

下表中的帧号从零起算，各自对应所注明的剪辑表。先按镜头生成完整底片，再在关键帧边界替换局部，避免反复压缩未改动的画面。入口见 [render_step.py](../../tools/execution/lord/render_step.py)。

| 制作任务 | 素材与做法 | 验收 |
| --- | --- | --- |
| 人物拉远与海报 | v304 透明表演、v307 连续落剑、v164 至 v187 远景人物与浪花。v225 比对片取开头十帧战场，共用母版供应命中版画和转身参考，v216 与 v217 提供海报入场、头发和眨眼 | v309 生成 439 格及剪辑表。v310 重做 F092–195 的天幕投影 |
| 入场与伸手 | v312 接回原画面。用四段 RGB 镜头 rupture、throughprint、starcall321、starlight322 衔接，K02 修复人物露出时的脸部细节。由 v323 的选帧表直接取 90 格，接回 420 格原表演 | v312 为 449 格，v323 为 510 格。v322 是素材寻址与合成步骤，无需中间成片 |
| 纸面、透光与倒影 | v329 用 F000 战场与笔刷补足开场。v330 替换 F207–277 的透光，v331 修改 F255–277 的金白柱光。v333 先将原版画和共用母版对照，再以当地水线反射六张画，按停格表排入 F310–319，连同未变化的 F320 重新编码，最后重绘 F255–290 的白柱 | 后四版各 534 格，1920 × 1080，24 fps。定稿时长 22.25 秒 |
| 游戏动态层 | 去掉预演片头八格。游戏 F0–18 用黑白底求战场覆盖率，F302–343 留实际敌影与倒影，F391–419 衔接海报，F420 起附加 168 格循环 | `lord.bin` 内有 588 张画面与 61 张遮罩，卡图和数值由游戏填入 |

## 声音与校验

[resound.py](../../tools/execution/lord/engine/corona/resound.py) 读取 共用非音乐分轨，并按取帧表加入程序拟音。v303、v306 与 v312 三份双声道 PCM 各自校验。48 kHz 下每帧 2,000 个采样，伸手段按 v323 选帧缩短停顿，等功率交叉淡化保留晶体起音。纸面开场追加 24 格，游戏只取其中末 16 格。游戏版 `dawn.wav` 保留 526 格声音，共 1,052,000 个双声道采样帧。

验收比较三份 WAV、两份剪辑表和八个 MP4 的完整 SHA-256，再逐片核对时间戳、解码画面摘要及 AAC 音频包摘要。v333 还单独核对每格 YUV，出现差异时报告首个帧号。游戏版再核对 `lord.bin` 和 `dawn.wav`。成片保留来源标签及顺序。实机动态战场、目标、结算和领奖另按[离线测试流程](../development/game.md#离线测试)检查。
