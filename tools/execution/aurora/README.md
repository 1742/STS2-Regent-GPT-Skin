# 取光、越顶、横切 · 第五轮 v285

[审片页](../../../design/GPT-execution-aurora.html) · [导演记录](../../../docs/35-lord-aurora.md) · [本机片库](../../../assets/character/execution/dawn/v285/) · [资产指纹](SHA256SUMS.txt) · [定位纸来源](sources.json) · [生成归档核对](archive-check.json)

在项目里直接打开审片页。默认 1×，空格播放或暂停，左右键逐格，Shift 加左右键跳六格，Home、End 到首尾，L 循环，F 全屏。当前目录按 1–7 切片，有共同帧号时保留位置。可从地址末尾的 `#layers@31`、`#inside@78`、`#rain@128` 开始。「审片」用 v285，「试剪」保留取舍过程。尾摆对照文件本身为 12 fps，页内 1× 还原到每秒 24 格。计时是当前格在全片的起始时刻，F128 从 5.333 秒开始，到 5.375 秒结束。

## 保留什么

版本根目录为 `assets/character/execution/dawn/`。Git 沿用项目忽略规则。本目录的源程序、提示、生成表、校验单和说明需与本机媒体一起保管。只拉取 Git 历史无法恢复图像与视频。第四轮提交为 `fe5b9214e612d452bb1d3505252d7676a659a189`。

| 位置 | 用途 |
|---|---|
| v285/master | 24 fps，129 格。actor.mkv 是 BGRA 存储的 FFV1 预乘 sRGB 透明人物，film.mkv 是 FFV1 BGR0 合成。timing.json 逐格记录参考镜头、底片帧号、替换原画、机位、遮罩选项、天幕和 RGBA 摘要，projection.json 保存合成 RGB 摘要。 |
| v285/edit、half | 1080p 无声 H.264 BT.709 yuv420p，成片与中性底人物 CRF 10。半速只把时戳和每格时长翻倍，解码后与原速逐格相等。 |
| v285/light、compare、gallery | 取光单放和分层、C 与 B 对照和 sync.json、同机位作画修订、四张分解图、八张源尺寸帧、导航胶片。 |
| v275/negative | body.mkv 与 body.json。第一轮清线的透明中间片，后续按时间重曝。保留这一组，复剪能跳过许多超分与遮罩操作。 |
| v259–284 | 早期混剪、原画、生成段、调色与节拍对照。v283 是补越顶前的全片基准。v284/keys 中有定稿必需的原画。 |
| v249、250、253–256、258 | 上轮的原画、无损镜头和 B、C 编辑表。v258/edit 下的两条 MP4 只用于左右对照。完整依赖逐项列入 SHA256SUMS.txt。 |
| [prompts](prompts/) 与 [shots](shots/) | 93 张内置 ImageGen 原画的提示、按序参考和输出位置。15 段 MiniMax H3 的镜头配置含种子、引导格号和帧数。 |

人物依据 [v002](../../../design/character/v002.png)、[战斗立绘](../../../assets/character/battle/v016/source/idle.png) 和 [神态稿](../../../design/character/GPT-望月星逸.png)。碎星以 [设定](../../../assets/vfx/sovereign/design/v002/shattered-star.png) 与 [透明贴图](../../../assets/vfx/sovereign/orbit/v001/sprite-large.png) 核形。旧版影片与外部参考只供研究和对照，未把参考片的图像或声音合进新作品。

## 验证和重建

从项目根目录运行 PowerShell。使用现有 ComfyUI 环境、RTX 4060 8 GB、Python 3.13.12、PyTorch 2.12.1+cu130、NumPy 2.5.4、OpenCV 5.0.0.93、Pillow 13.0、ModernGL 5.13 和 imageio-ffmpeg 0.7.0 自带 FFmpeg 7.1。对照字幕用 Windows 微软雅黑与 Consolas。摄影和校验成片需要 OpenGL。无需打开游戏或 Godot。

```powershell
$py = 'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe'
$tool = 'tools/execution/aurora'
$art = 'assets/character/execution/dawn'
& $py -B "$tool/catalogue.py" previous
& $py -B "$tool/catalogue.py" verify
& $py -B "$tool/catalogue.py" graphs
& $py -B "$tool/answer.py" verify compare
node "$tool/check-controls.cjs"
```

- `previous` 检查上轮 255 文件。`verify` 检查第五轮 262 项本机媒体和 24 项复用输入，共 286 项，1,721,789,567 字节。校验文件的路径均相对于仓库根。当前指纹已封存，`catalogue.py record` 仅在新建清单时运行一次。
- `graphs` 从镜头配置重建 15 份节点图，核对 raw 内记录、输入、两种底片的尺寸和帧数。缓存清理后此命令不读 PNG，报告的 PNG 检查字节数为 0。`sources` 是归档前另外做的 PNG 对照，要求当时的任务目录还在。
- `answer.py verify` 解码两条 v285 母片，检查每格并用透明人物重新生成合成色。无需超分缓存。`compare` 对 v283 的逐格表，仅允许 72、74、76、80、81、83 六次人物曝光变化。此项单独依赖 v283。
- `check-controls.cjs` 用独立时钟测试实际页面脚本的 14 条路径、速度、跳转和帧号。另在浏览器中检查画面、按键和换片。

### 从原片再出一套

写入一个空目录，不覆盖归档。命令按给定顺序执行。若只需要验看，运行上节即可。重建使用现成 FFV1 与 PNG，**无需重新生成 H3 或 ImageGen**。

```powershell
$out = '.godot/lord/aurora/print2'
if (Test-Path -LiteralPath $out) { throw 'Select a fresh output directory' }
& $py -B "$tool/answer.py" hd negative edit sync light repair gallery verify check-source --dest $out
```

1. `hd` 从 9 个源段取 138 格，再从 whisper 取 8 格。只对选中的 H3 格使用 [plates.py](../eclipse/plates.py) 和 `F:/Comfy-Desktop/ComfyUI-Shared/models/upscale_models/RealESRGAN_x4.pth`。按 512 × 288 分块，内缘 32 像素上下文，4 倍后抗锯齿双三次回到 1080p，摄影中清晰层混合值 0.88。大尺寸原画走原图采样。默认缓存 `.godot/lord/aurora/negative`，可另加 `--cache .godot/lord/aurora/fresh` 证明从空目录恢复。换源片用新的缓存目录。
2. `negative` 用 v275 基片和新清稿合成最终透明人物，生成 master/actor.mkv、timing.json。`edit` 读这两份文件，完成星空、光、曝光与第一道切口，导出另一条无损母片和两种速度。`sync light repair gallery` 生成审片衍生物。
3. `check-source` 重新从图纸与 FFV1 生成 v275 和目标版本人物，按曝光表比对摘要、摄影及 B 上身原片索引。针对现有 v285 可运行 `answer.py hd check-source`。验证环境下通过。不同机器的着色器、模型和编码器版本可能影响摘要，保留原片及逐帧数据。
4. 如 v275 本身需要重建，在缺该片的工作副本运行 `& $py -B "$tool/portrait.py"`。它固定写 v275/negative，已有同名片会拒绝覆盖。历史 v283 全片由 `project.py hd negative edit verify check-source --dest <空目录>` 生成，其衍生物用 `dailies.py sync light repair --dest <同目录>` 与 `gallery.py --dest <同目录>`。v285 只需 answer.py。

下一段取人物时从 `portrait.read_rgba(SRC/'v285/master/actor.mkv', first, last)` 读取，区间两端都含。显式给路径，默认值是 v275。OpenCV 常规视频读取会丢掉透明度。RGB 已乘透明度，叠底公式为 `rgb + background * (1 - alpha)`，不要再乘一次。中性底 MP4 只供看动作。

## 原画、动作底稿与试剪

[anchors.py](anchors.py) 的 `--traced` 按 [sources.json](sources.json) 所列的对应关系从原始 FFV1 恢复 55 张参考图。f 开头的数字指 C 片帧号，fall 对应 tuck 的外拉排片，其余是镜头名与源帧。v260 的 beat、crest 另取 C108、C110，与生成原画分开。内置 ImageGen 未提供可复抽种子，复剪以已归档 PNG 为准。

```powershell
& $py -B "$tool/anchors.py" --traced
& $py -B "$tool/animate.py" --dest '.godot/lord/aurora/outline' --dry-run tide undertow gather cradle filament catchlight ebb tuck frost tangent filigree pleat current gust whisper
```

上例只导出图。若要重新推理某段，用另一个空的 `--dest` 并去掉 `--dry-run`，保留需要的镜头名。沿用 [上一轮](../unsheathe/README.md) 的离线节点和 [宽幅工作流](../fl2va-return-wide.api.json)。H3 FL2VA INT8 ConvRot、Qwen3VL 32B NVFP4 AWQ、H3 INT8 VAE、Turbo LoRA 八步、res_multistep 与 simple。输入均为完成的 16∶9 彩稿，输出 1024 × 576，24 fps，22 或 39 格。raw 保留 .api.json、.log 与 MP4，rgb 保留完整 FFV1。底稿重新采样可能变化。8 GB 机器上串行跑 H3 和超分。

| 使用段 | 原画和控制 | 采用位置 |
|---|---|---|
| v261 catchlight，8531080 | arrival 至 take，19 插 lucent | 伸手的时序与近景前的身体运动。 |
| v265 filigree，8531871 | lucent 至 take，17 插 catch | 探入、握住与拔出。 |
| v262 tuck，8531217 | crest 至 still，无中间图 | 先翻起后发再拉远。 |
| v272 pleat，8532771 | fold114 至 train，无中间图 | 裙下半层与腿，接回原 B 上身。 |
| v278 current，8534096 | turn110 至 fold116，9、15 插 fold112、114 | 用源格 2、10、18 定位拉远中割后清稿。 |
| v279 gust，8535226 | turn100 至 turn110，7、15、22、30 插四格 | 横切奇数格的运动参照。 |
| v281 whisper，8535249 | accent 至 cross，7、15、22、30 插四格 | 掠眼处选七格，眉眼独立。 |

**改哪一层**　[splice](splice.py)、[returns](returns.py) 用 v258 的原片与摄影拼接。[clocking](clocking.py)、[cels](cels.py)、[ink](ink.py)、[resolve](resolve.py) 分步修改剪辑、原画和局部层。[plume](plume.py) 控制龙尾，[costume](costume.py) 分离腰线、裙摆和空手，[prism](prism.py) 控制近景晶体。[sunlit](sunlit.py) 调用取光与星空着色器，[balance](balance.py) 给合成片短曝光，[irises](irises.py) 保留眼神，[project](project.py) 安排切口，[answer](answer.py) 覆盖最后六格套位和尾摆，调用 [edition](edition.py)、[dailies](dailies.py) 与 [gallery](gallery.py) 出片。历史工具依赖同级 dawn、gesture、rift、unsheathe 与 eclipse 目录，保留原相对位置。

**历史试片**　只在缺少相应输出的工作副本复建。v259–267 依次为 splice、returns、registration、clocking，v269 由 tails 读取 v270 清稿，v274 先运行 costume 再运行 ink。v275 用 portrait。v276 用 `rush.py v276/light/splinter.mp4 1 --width 1024 --end 65` 与 `rush.py v276/light/gold.mp4 2 --width 1280 --end 65`，v277 用 `rush.py v277/light/fan.mp4 3 --width 1280 --end 128`。v278 到 v282 的试剪依次为 check、vigor、aperture、balance、whisper、irises。v284 由 flight 读取 v283 透明片。

## 空间与复核记录

- v259–285 媒体合计 1,477,764,786 字节，其中 v285 为 380,326,131 字节，共 28 文件。独立记录 v283 与 v285 两次完整曝光，其他大多数候选只出短片。第四轮 255 项复核通过。
- 归档前逐一验证 15 份生成图、43 份输入与 466 张输出 PNG。FFV1 解码与原始输出 RGB 逐格相同。日志推理时间共 2,061.95 秒。[核对记录](archive-check.json) 中 png_bytes 只统计输出。任务工作目录已回收，日志首行保留原路径。
- 清理只涉及本轮确认的 15 个任务目录、两套高清缓存、临时审片图、试运行和本机测试服务文件。共 1,400 个文件，逻辑 1,081,630,189 字节。F 盘清理前可用 257,011,490,816 字节，清理后 258,096,160,768 字节，增加约 1.01 GiB。
- 清理后再次核对两轮指纹、每段生成图、全片颜色和 C/B 对位记录，重建 55 张定位纸与全部 15 份节点图并与原始记录比对，随后移除这些临时副本。素材目录未动，未改旧片、模型、安装包或游戏内容。
