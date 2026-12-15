# 虚空拔剑 · 第四轮摄影与剪辑

[本地审片](../../../design/GPT-execution-unsheathe.html) · [制作记录](../../../docs/34-lord-unsheathe.md) · [分段观察](observations.md) · [素材指纹](SHA256SUMS.txt)

本目录基于前一轮的 [三维台与抠像](../gesture/README.md)。实际图像与工程按项目惯例留在本机 [dawn](../../../assets/character/execution/dawn/)，Git 只保存脚本、编辑表、文字提示、输入记录与校验清单。单独拉取仓库不含影像或模型。重看无需重新推理、导入 Godot 或启动服务。

## 工作环境

以下命令均在本项目根目录的 PowerShell 运行，使用本机 Blender 5.3.1 和 ComfyUI 虚拟环境。新建试验请用未占用版本号。原路径下的重建示例只适用于对应输出缺失的工作副本，不能覆盖既有输出。先做低成本预演，在确定取景后再做原画。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$blender = 'F:/Steam/steamapps/common/Blender/blender.exe'
$tool = 'tools/execution/unsheathe'
$art = 'assets/character/execution/dawn'
```

## 从预演到原画

- [blocking.py](blocking.py) 写三种动作。单位为秒的 1/24，帧号从零数。body 分髋、胸和头部，left 与 right 为胸前局部坐标，fan 控发束与裙摆走势，swing 管碎星，gate 管口子与露出长度，lens 管方位、高度、滚转、距离、取景点和焦距。各段共用直立横切的动作骨架。
- [voidmesh.py](voidmesh.py) 使用上一轮 puppet 的双段手臂求解与衣发模型，另算接触前的独立剑位、开口、手指收合和藏在界外的晶体。蓝底只用来解释姿势。裂隙和藏剑均烘焙进网格，隙中主观镜头的边缘在后期画。
- [theatre.py](theatre.py) 保存 .blend、时间标记、骨骼和两个机位。打开所选工程，用数字键盘 0 进入导演机，空格播放。固定方向的第二机跟随骨盆。骨架在 01 集合，取消隐藏并打开叠加层可见。03 集合的衣发与开口是绝对形态键，单改骨骼不会更新，需要从动作表重新烘焙。
- [rush.py](rush.py) 输出彩色预演、剪影与固定机并排片、动作板和布局 PNG。下例粗排只抽 1/3 格，用 8 帧播放。正式版本两个机位都记录完再合成。另存版本时给 theatre 和 rush 全部加相同的 `--version vNNN`。

```powershell
& $blender --background --factory-startup --python-exit-code 1 -P "$tool/theatre.py" -- span rain inside --scratch --width 672 --step 3 --render
& $py -B "$tool/rush.py" span rain inside --test 3
# 以下正式预演仅在没有对应文件时运行
& $blender --background --factory-startup --python-exit-code 1 -P "$tool/theatre.py" -- span rain inside --width 1024 --render --save
& $blender --background --factory-startup --python-exit-code 1 -P "$tool/theatre.py" -- span rain inside --width 480 --render --lock
& $py -B "$tool/rush.py" span rain inside
```

## 原画与离线生成

[prompts](prompts/) 的每个 JSON 保存一次内置 ImageGen 的完整提示、输入顺序和输出路径。姿势参考用 v246/stage/layout，脸和服饰用人设、战斗立绘或已经选中的原画。部分反打直接依据彩稿重绘，不需要补做三维。ImageGen 没有提供可重新采样的种子，原始 PNG 是复剪依据。

[shots](shots/) 记录 H3 的首尾、可选引导、帧数、提示词、种子与写入版本。它只接收完成的绿底原画。首尾 key 从 dawn 目录算起并省略 .png。raw 下每条有 .api.json 完整节点图、推理日志和原速 MP4，rgb 下同名 FFV1 保留未损失 RGB。命令行运行 [animate.py](animate.py) 时只在当前进程将前两轮的 take、render、plates 绑定到这里，复用本地离线节点。测试图可放入空目录。

```powershell
& $py -B "$tool/animate.py" --dest '.godot/lord/unsheathe/replay' --dry-run onset transom trace
```

去掉 --dry-run 后按顺序推理和归档。若是全新定义的镜头，可省略 --dest 以写入 spec 中的版本。不要让 H3、Blender 渲染和超分推理同时争用 8 GB 显存。使用项目原有 fl2va-return-wide 节点图、MiniMax H3 FL2VA INT8 ConvRot、Qwen3VL 32B NVFP4 AWQ、H3 INT8 VAE、Turbo 八步 LoRA，1024 × 576，res_multistep / simple。节点图中 12 是种子，8 是长度与文本，MiniMaxH3AddGuide 记录引导图与位置。环境或模型变化后重抽不保证逐像素一致。

## 剪片

[时间表](timeline.py) 以 24 fps、F000 为起点，列出每条原片实际用哪些格。整数取一格，元组用闭区间，可指定步长，重复索引延长曝光。camera 的数列为帧号、放大率、横纵偏移（画幅的比例）、滚转角度。lens 把剪辑帧映射到预演摄影时间，供上一轮星空底参考。cut 在人物之后画一道黑线，horizon 给出两端在不同时间的画面高度。隙中另有 [slip.py](slip.py) 的内侧开口，它从 reverse_at 那一刻才包住画幅。

1. [projector.py](projector.py) 在读源时先查本轮的镜头表，找不到再查 gesture 与 rift。A 最后 31 格仍需 v234/rgb/liftcut.mkv 与 v239/rgb/liftGuide.mkv。三条都用上一轮材质与摄影程序。工具会拒绝覆盖同名 MP4。看草剪可加 --draft，结果进入 .godot/lord/unsheathe 下的同名版本。--acting 输出中性底，隐藏后合成的切口与内侧边缘，仍保留彩稿自带的虚空和道具。
2. 保留的阶段剪辑默认为 1024 × 576。主片 --hd 复用 gesture/printproof.py，从 FFV1 母片中仅取实际需要的格进行 Real-ESRGAN x4 处理，混合权重 0.48。缓存按镜头名与格号集合保存在 .godot/lord/unsheathe/proof。改画换新镜头名，避免读到旧缓存。H.264、BT.709、1280 × 720、无音轨。edit 下的 JSON 记每帧对应的原片名与源帧，下次换镜头时可以直接定位。
3. [审片衍生](screening.py) 从 [页面](../../../design/GPT-execution-unsheathe.html) 的 candidates、refData 读取帧数和提示点。改剪先更新时间表及页面数据。slow 只将时戳翻倍，校验解码后全部画格一致。four 对齐三片和簪星出手，pairs 分别对齐横切、展臂、转背，超出部分标 HOLD。trials 生成双画面小样。study 只在 .godot 内把本地参考摆在试片旁，不要分发这些对照片。原始参考缺失时可以跳过 study。

在保留原始 rgb 与 v246 的空白工作副本，按以下顺序复剪。若只需要主片，直接运行第二行。审片页还链接阶段试剪，全部恢复才会通过网页链接检查。

```powershell
& $py -B "$tool/projector.py" v251/span v251/iris v252/ring v252/valley v256/inside v257/unison v257/weight v257/crest v257/crossing
& $py -B "$tool/projector.py" v258/span v258/rain v258/inside --hd
& $py -B "$tool/screening.py" check covers slow four pairs trials study
node "$tool/check-controls.cjs"
```

## 归档与接手

- `audit.py graphs` 在无缓存时核对原画、引用、生成节点图及每一段 raw 和 rgb 的实际可解码帧数。`audit.py sources` 只在原始 .godot/fl2va 任务缓存尚在时使用，多做一次 PNG 与 FFV1 逐帧像素全等检查。二者均支持文件名列表（省略后缀）以查单个任务。
- `audit.py record` 对 v246 至 v258 的本地资产一次建单。建单以后使用 `audit.py verify` 校验。要核对 v245 及其同轮早期素材，执行 `audit.py previous`。校验值仅用于复核已留存文件，重新压制、生成日志或保存 Blender 后会有新哈希。
- 暂存区的播放检查、预演图和超分中间片可由原件重建。下一轮不要再用 v246–v258 作为写入目标，也不要改动相同镜头名的定义。应在新版本里组合候选，由新剪辑表指向复用的源，待用户选定后再精修手和道具。
