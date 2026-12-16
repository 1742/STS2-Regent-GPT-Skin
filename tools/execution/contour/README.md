# 第六轮复修 · v288–291 肩臂与尾根

[本地审片](../../../design/GPT-execution-contour.html) · [作画记录](../../../docs/37-lord-contour.md) · [此前线色](../retouch/README.md) · [v285 工作流](../aurora/README.md) · [本地媒体清单](SHA256SUMS.txt)

v291 待用户选定。已选动作与摄影的上一轮代码提交为 `99401f72f84cfbab85f4a01df87fee7648165680`。媒体根目录是仓库下的 `assets/character/execution/dawn/`。大文件由本机保管，单独克隆 Git 不包含这些文件。

## 从哪里看

直接在浏览器打开 HTML。按空格播放，方向键逐格，Shift 加方向键跳六格，Home 和 End 到首尾，L 切换循环，F 全屏。可选原速、半速和四分之一速。数字 1–7 切换当前目录中对应的片子，目标片包含当前帧时保留帧号。地址后可加 `#hand@21`、`#tail@112`、`#ink@48`。

审片目录按顺序放合成、v285 全片同步、无光人物、右臂、后腰、人物线色、v287 无光人物。右臂和后腰对照用 v287 作左栏，其他同步片用 v285 作左栏。原版与试装目录另收 v285 的原片、人物和分层，v287 合成，v290 无光以及两段局部试装。最初的错误稿只供追溯。

## 资产登记

| 版本 | 内容 | 文件数 | 字节 |
|---|---|---:|---:|
| v288 | 11 张手臂与肩线原画、4 张引导图、3 个 H3 镜头各自的 API 图、日志、MP4 与 FFV1、两段肩臂试片 | 29 | 85,351,495 |
| v289 | 3 张后裙参考、joinA 设定试稿、bend 腰部试片 | 5 | 8,258,021 |
| v290 | 发束收线前的两条原速片，保留之前分享的路径 | 2 | 38,470,713 |
| v291 | 4 项母片及元数据、2 条原速、4 条对照、5 条半速、31 张审片图 | 46 | 422,089,938 |

清单包含上述 82 个文件与 9 张前期输入图。第五轮的 286 项素材和第一次修订的 30 项素材沿用各自的清单。**保留 v285 和 v287 的 master**，还有第五轮的原画、pleat 无损源片和共用工具链。v291 单独的成片足够放映，无法替代这些复剪输入。

- `master/actor.mkv` 是 1080p FFV1 预乘 sRGB 透明片，`master/film.mkv` 是无损 RGB 合成片。两张 JSON 表保留原摄影、逐格来源及像素摘要。`timing.json` 的 `retouch` 表示继承的 v287 修订信息，实际替换项读新增的 `contour` 中的 `arm`、`vent` 和 `lock`。
- `edit` 放合成和中性底无光人物。两片均为 24 fps、129 格、1920 × 1080，无声。`compare` 放 1920 × 600 并排片，手臂 F007–035，腰部 F080–128，sync 和 ink 是全长。`half` 复用原视频流，时间戳和持续时间加倍，逐格比对解码像素。没有内插新格。
- `gallery` 中 A 是无光，F 是带光。shoulder 对照用户指出的错误试稿与改稿，arm 与 fold 取实际底片各六组。lines 比较六张原画的线色，cels 取十组实际输出。

## 复核和复剪

在仓库根目录运行 PowerShell。使用项目原有 ComfyUI Python、SciPy、OpenGL、FFmpeg、微软雅黑与 Consolas。高清层用本地 `F:/Comfy-Desktop/ComfyUI-Shared/models/upscale_models/RealESRGAN_x4.pth`。复剪无需再次推理 H3 或调用 ImageGen。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$tool = 'tools/execution/contour'
& $py -B tools/execution/aurora/catalogue.py verify
& $py -B tools/execution/retouch/audit.py
& $py -B "$tool/register.py" graphs
& $py -B "$tool/register.py"
& $py -B "$tool/saddle.py"
& $py -B "$tool/issue.py" verify
node "$tool/check-controls.cjs"
```

`register.py` 复核 91 项 SHA-256，完整解码 1,446 格审片视频。graphs 校验原画输入、H3 图和源片。`saddle.py` 在改画前复叠原腰部的各层，检查所有要改的格是否与 v285 对齐。`issue.py verify` 重做 129 格人物，核对透明母片、合成摘要、RGB 母片和 v285 原始摄影字段。实际从删除临时高清缓存后的状态运行通过。与 v287 的透明底片相比，64 格有局部改画，65 格像素未变。

复剪到全新目录。各步按顺序执行，避免覆写归档。需要复查早期 v290 时才运行第二条。

```powershell
& $py -B "$tool/issue.py" negative edit inspect verify --dest '.godot/lord/contour-rebuild'
& $py -B "$tool/issue.py" negative edit verify --workprint --dest '.godot/lord/contour-v290'
```

[stage](stage.py) 使用 [desk](../retouch/desk.py) 与第五轮摄影。读取 F000–085 的 v287 透明片，F086–128 从 v285 透明片开始重建后裙，随后统一用 [pigment](../retouch/pigment.py) 的原分段线色。`issue.py` 的 negative、edit、inspect 依次输出透明片、摄影及放映片、对照和画廊。可单独执行 verify，无需另写整套母片。

## 怎样取格

[12 份 ImageGen 记录](prompts/) 按输入顺序保存参考、提示和输出位置。内置生成工具未提供种子，复剪以留下的 PNG 为准。[H3 配置](shots/) 有实际种子。[任务记录](jobs.json) 含 UUID、时间和无损比对的原始 PNG 大小。

| 镜头 | 种子 | 格数 | 首图 → 末图 | 中间引导 | 采用情况 |
|---|---:|---:|---|---|---|
| approach | 8634542 | 22 | reach4b → shoulder21 | 9 right13，15 right17 | 手部过软，前段改用双格原画 |
| touch | 8634501 | 22 | right17 → catch | 6 shoulder21 | 合指过早，第 3 号图用作 arch19 的参考 |
| strand | 8531871 | 39 | shoulder21 → take | 17 catch | 取 2、4、5、6、7、9、10 号图入片，另取图引导 fold30 |

格号从 0 起算。离线 MiniMax H3 FL2VA INT8 ConvRot、Turbo LoRA 八步、Qwen3VL 32B NVFP4 AWQ、H3 INT8 VAE、res_multistep、simple，1024 × 576、24 fps。三条共 83 格，日志推理合计 382.86 秒。若要复查 API 图，可另指定新目录运行下例。去掉 dry-run 才会重新推理，重采样不承诺像素相同。新生成请另开版本，避免复用旧高清缓存。

```powershell
& $py -B "$tool/animate.py" approach touch strand --dry-run --dest '.godot/lord/contour-graphs'
```

1. [right_sleeve](right_sleeve.py) 的 selection 映射 F009–016 至 right09、11、13、15，F017–022 至 arch17、arch19、shoulder21，F023–029 至选中的 strand，F030–031 至 fold30。长边足够的原画直接取样，strand 仅准备前 17 格高清层，摄影混合值 0.88。手腕阶段只取小区域，肩部阶段在眼睛下方寻找差异小的接缝。原光面、短曝光和切口继续用第五轮的合成。
2. [saddle](saddle.py) 的 Gate 读取原腰带和尾身投影，以腰带下缘和局部半径作为画稿坐标。[scutes](scutes.py) 绘制有深度的近鳞，接到原投影的 0.226 处。转背速度差由 SWING 控制，到 F102 回归原弧。[dress](dress.py) 分别叠后裙、投影、近鳞、接触暗面和翻起的近侧褶边。F111、113、115 沿用原中割，F116 起从原 pleat 恢复下摆。
3. [locks](locks.py) 只修 F019、020、086、087、088、105、108、109。前两格保留完整鬓发，后六格把横穿新尾根的发束留在前面。v290 工作片跳过此步。
4. [showcase](showcase.py) 从无损母片生成审片图与同步片。Node 检查 14 条片目、50 项文件、切版帧号、速度与键盘。另用项目 [放映脚本](../impact/playback.ps1) 在原速和半速采样回看，并在浏览器实测暂停切版、逐格和尾格定位。

### 缓存与旧试装

`register.py sources` 只在初次生成的 PNG 缓存还在时使用。已将 83 张输出与 v288/rgb 逐格比对，63,687,635 字节 PNG 的图像数据完全相同，输入图也与对应底稿核对。清理后使用 graphs。record 用于首次写入清单，已有清单时拒绝重写。

移除本轮三组已核无损存档的 ComfyUI 项目内缓存、v290 重复的母片与审片附件、局部测试视频和临时高清图，共 579,179,023 字节。冷启动复核另生成约 33 MB 的 strand 与 pleat 高清缓存，可由归档重建。调试图在 `.godot/lord/contour/`，不属于交付依赖。v288/proof/right.mp4 和 shoulder.mp4 保留早期试装问题，v289/proof/bend.mp4 保留发束收线前的试装。
