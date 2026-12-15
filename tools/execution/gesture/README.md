# Lord 动作试映 · 第三轮

[三式审片页](../../../design/GPT-execution-gesture.html) · [导演比较](../../../docs/33-lord-gesture.md) · [逐段看片手记](observations.md)

只负责起手、转肩、横切和余势。帧号从 0 开始。时间表、图像参考和版本号都相对仓库根目录。源图与视频沿用本项目的本机素材约定，根目录下的 assets 和 references 大部分不进 Git。保留本机 [dawn](../../../assets/character/execution/dawn/) 的素材树。仅拉取代码无法替代这些原件。

## 运行条件

在本项目根目录的 PowerShell 下运行。使用现有软件和模型，Blender 后台执行，H3 用本机离线节点。每个 H3 子进程退出并归档后才启动下一个。避免与 Blender 渲染、其他模型占用同一张显卡。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$blender = 'F:/Steam/steamapps/common/Blender/blender.exe'
$tool = 'tools/execution/gesture'
$art = 'assets/character/execution/dawn'
```

以下重建命令面向**空的输出位置**。日常查看直接开审片页和 .blend。改动方案用新的版本目录，保留 v232 与所有底稿。已有 H3 原片或剪辑不会被覆盖。

## 三维动作与摄影

- Blender 5.3.1。打开 v232/stage 中的 pin、bow、fall 或 kite。时间轴空格，数字键盘 0 切换机位与视口。01 机为导演视角，02 机固定方位、仰角、焦距与距离，只跟骨盆中心。剪影对照视频左边是 01 机的剪影，右边是 02 机。相机预览里的星底和黑缝在导出阶段加入。
- 骨架收在 01 集合，取消隐藏并打开叠加层查看。身体和道具以骨骼驱动。头发、眼睛、披肩、裙摆在 03 集合，使用按时间烘焙的绝对形态键。大改肩、髋和衣发要从 takes.py 重建，单独拖骨骼不会重算衣摆。
- takes.py 是以 24 fps 写的动作和摄影表。各通道用保持单调性的分段三次曲线连接，转向的两侧可以独立设拍。puppet.py 负责骨骼关系、手臂两段逆向运动学与腿的前向运动学、简模与按动作延迟的发束和衣摆。stage.py 写入工程、摄影机、时间标记与屏幕投影。playblast.py 放入简化天幕并提取重绘机位。
- 在原路径已有工作时，给 stage.py 另加 `--version vNNN`，NNN 换成闲置版本号。用 `playblast.main('pin','vNNN')` 读取该版本。低成本镜头验证可只给 stage.py 加 `--pick 12 32 54`，完整合成需要全部帧。

```powershell
& $blender --background --factory-startup --python-exit-code 1 -P "$tool/stage.py" -- pin bow fall kite --render --width 1024 --save
& $blender --background --factory-startup --python-exit-code 1 -P "$tool/stage.py" -- pin bow fall kite --render --width 480 --lock
& $py -B "$tool/playblast.py"
```

## 正式原画与 H3

- prompts 下各 JSON 记录本轮 ImageGen 的输入图顺序、完整文字与选用文件。蓝底是姿态和取景，角色设定和绿底原画定造型。图像工具未提供可复用的采样种子，复剪以留存 PNG 为准。弃用的 reprise 也有记录。
- shots 每个 JSON 提供首尾、可选的中间画帧号、随机种子、长度和提示词。H3 只读正式绿底原画。输入的路径从 dawn 开始，省略 .png。视频里 24 fps 从零数。39 格为主，短试验为 22 格。基础图为 ../fl2va-return-wide.api.json，工作流使用 MiniMaxH3ImageToVideo，可选 MiniMaxH3AddGuide。模型为 minimax_h3_fl2va_pruned_int8_convrot，文本 qwen3vl_32b_minimax_h3_nvfp4_awq，视频 VAE 为 H3 INT8，配 Turbo 8 步 LoRA，res_multistep / simple，1024 × 576。实际节点和权重全名见每条 raw 目录的 .api.json。
- animate.py 在独立进程中为现有 dawn/take.py、eclipse/render.py 和 plates.py 绑定本轮目录。沿用 ../fl2va.py 的离线执行及 .godot/fl2va 的工作目录。raw 保存原速检查片、工作流和日志，rgb 下 FFV1 存未损失的图像序列。已有 rgb 即可复剪，无需重新排队或保留推理缓存。不同环境下重新采样不承诺像素一致。

```powershell
# 示例在未使用的回放目录里生成工作流，不运行模型
& $py -B "$tool/animate.py" --dest '.godot/lord/gesture/replay' --dry-run turnFree turnout
# 去掉 --dry-run 将在该回放目录推理。新镜头以独立的 shots 文件登记，在默认路径生成时省略 --dest
```

## 复剪和试映

reels.py 的片段写作 `('shot', [(3,17),18,20,(22,37)])`，区间包括两端，单个数字按顺序曝光。一拍二会保留两张近似姿势。lens 是从剪辑帧到预演摄影时间的映射，camera 在原片基础上改变取景。roll 用于倒悬副案的整个视野。背景与示意切缝由 assemble.py 和 playblast.py 生成，沿用现成的抠像。没有为人物试片编写专用遮挡着色器。

```powershell
# 单独复剪时把临时片放到 .godot/lord/gesture/<版本>/edit
& $py -B "$tool/assemble.py" v245/pin v245/bow v245/kite --draft
# 若仅看人物，可另加 --plain，以中性底去掉星点与切口
```

三条原速剪辑按各自的原生分辨率检查动作之后，v245 统一挑出实际用到的帧做一次 720p 试映处理。printproof.py 使用现有 RealESRGAN_x4 的分块降采样，回混 48% 高清图。帧缓存写在 .godot/lord/gesture/proof，不写整套 1080p 中间片。缓存以镜头名和源帧编号区分，改用新源文件时也应换镜头名。成片是 H.264、BT.709、1280 × 720、24 fps、无声。edit 同名 JSON 有完整逐格来源，JPG 是 16 个节拍截帧。以下为归档缺失时的重建顺序。

```powershell
# 各次探索。仅在缺相应旧试剪文件时运行对应名称
& $py -B "$tool/assemble.py" v237/pin v237/quick v240/pin v240/bow v240/kite
& $py -B "$tool/assemble.py" v243/bow v243/dive v243/skyroll v244/kite
# 三条正式试片与审片衍生文件
& $py -B "$tool/printproof.py" v245/pin v245/bow v245/kite
& $py -B "$tool/review.py" trials covers slow quad
```

review.py 从审片页的 candidates 读取出手点和对照帧，修改剪辑需同步改这份表。slow 只将 PTS、DTS 和持续时间加倍，按 12 fps 解码，并与原片逐帧对比。quad 每格 768 × 432，取 24 fps 原片，按释放点裁到相同时间范围，超出部分停格。study 是可选本地研究命令，将 30 fps 的三条 Claude A 段按时间采样到 24 fps，与 Astra 组成临时观察片，输出仅在 .godot。审片页直接播放参考文件本身。

## 独立文件与依赖

- 根目录 design/GPT-execution-gesture.html 是静态页面，内嵌数据和播放器，无需启动开发服务器。双击后主试片用空格或画面播停，左右箭头暂停逐格，数字 1 至 3 切换，Home / End 跳首尾。并排播放按主片时长取景，默认对齐释放，也可对齐各自第 0 帧。右侧为本地参考原片，画面可变速，声音一律静音。浏览器实时播放的同步会受两路解码速度影响，定格和四格对照适合精看时序。
- 研究区带绿底的左右对照保留模型原生速度与失败结果。倒悬挥出试验右边有短暂闪白。三张三栏对照图只做对应姿势比较，不声称关键图和视频帧逐点一致。
- 只继续剪辑时，依赖此目录、原有 dawn / rift / eclipse 工具，以及对应 shots、rgb 和本机 Python 包。重新生成还要 keys 与本机模型。重绘时 prompts 中的设定参考包括 design 下的角色、碎星、旧版优质彩稿以及预演 layout。原画生成用内置图像工具，未装新模型或扩展。
- 本轮已经比对过全部新 H3 节点图、无损归档和推理 PNG。后者是工作副本，核对后已释放。旧日志第一行仍保留推理目录，仅为溯源，常规复剪不调用 --archive。重新推理直接由 animate.py 在新输出目录同时生成新 RGB。
